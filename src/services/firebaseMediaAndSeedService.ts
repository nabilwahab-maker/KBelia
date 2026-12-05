import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  where,
  writeBatch
} from 'firebase/firestore';
import { signInAnonymously } from 'firebase/auth';
import { auth, db } from '../lib/firebase';
import { PortalMediaItem, UserProfile } from '../types';
import {
  PORTAL_MEDIA_CATALOG,
  getHydratedPortalMediaList,
  setPortalMediaCache
} from '../utils/visualAssets';
import {
  DEFAULT_PORTAL_SETTINGS,
  getDeletedIds,
  isProductionAuthenticated
} from './dataService';
import { DemoSyncDoc, SyncEntityType, broadcastSyncUpdate } from './realtimeSync';
import {
  LIFELIKE_ALL_USERS,
  LIFELIKE_B2B_LISTINGS,
  LIFELIKE_BUSINESSES,
  LIFELIKE_CAPSULE_BOOKINGS,
  LIFELIKE_CAPSULE_SLOTS,
  LIFELIKE_CASHFLOW_RECORDS,
  LIFELIKE_COMMUNITY_POSTS,
  LIFELIKE_COMMUNITY_REPLIES,
  LIFELIKE_EVENT_BOOKINGS,
  LIFELIKE_GRANT_APPLICATIONS,
  LIFELIKE_GRANT_ENDORSEMENTS,
  LIFELIKE_MAINTENANCE_TICKETS,
  LIFELIKE_MENTEE_GRANT_CHECKS,
  LIFELIKE_MENTORING_LOGS,
  LIFELIKE_MENTORSHIP_REGISTRATIONS,
  LIFELIKE_MENTOR_PROFILES,
  LIFELIKE_NOTIFICATIONS,
  LIFELIKE_PORTAL_NEWS,
  LIFELIKE_PRODUCTS,
  LIFELIKE_PROGRAMS,
  LIFELIKE_PROGRAM_REGISTRATIONS,
  LIFELIKE_YOUTH_EVENTS
} from '../data/lifelikeSeedDataset';

export interface SeedProgressInfo {
  stage: string;
  completed: number;
  total: number;
}

export interface SeedResult {
  ok: boolean;
  mediaCount: number;
  recordCount: number;
  mode: 'production' | 'demo' | 'local';
  error?: string;
}

const DEMO_FIREBASE_SEED_FLAG = 'kbelia_demo_fb_seeded_v4';
const PROD_FIREBASE_SEED_FLAG = 'kbelia_seeded_v34';
const MEDIA_SYNC_REVISION = '2026-12-04-clean-photos-notext-v2';
const MAX_BATCH_OPS = 260;
let anonymousAuthDisabled = false;

async function ensureAnonSessionIfEnabled(): Promise<boolean> {
  if (auth.currentUser) return true;
  if (anonymousAuthDisabled) return false;
  try {
    await signInAnonymously(auth);
    return Boolean(auth.currentUser);
  } catch (err: any) {
    const code = err?.code || '';
    if (code === 'auth/operation-not-allowed' || code === 'auth/admin-restricted-operation') {
      anonymousAuthDisabled = true;
    }
    return false;
  }
}

const ALLOWED_USER_FIELDS: (keyof UserProfile)[] = [
  'userId', 'fullName', 'email', 'phone', 'whatsapp', 'district', 'role', 'mentorId',
  'avatarUrl', 'logoUrl', 'icNumber', 'businessName', 'category', 'ssmNumber', 'ssmStatus',
  'businessStage', 'businessHours', 'businessAddress', 'businessStatus', 'facebook',
  'instagram', 'tiktok', 'bankName', 'bankAccountNumber', 'bankAccountHolder',
  'notifyWhatsApp', 'notifyEmail', 'hidePhonePublic', 'department', 'expertise',
  'designation', 'institution', 'passwordHash', 'passwordUpdatedAt', 'createdAt', 'updatedAt'
];

function sanitizeSyncId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128);
}

function stripUndefined<T extends Record<string, any>>(obj: T): T {
  const out: Record<string, any> = {};
  for (const [k, v] of Object.entries(obj || {})) {
    if (v !== undefined) out[k] = v;
  }
  return out as T;
}

function sanitizeFirestoreUser(profile: UserProfile): Record<string, any> {
  const out: Record<string, any> = {};
  for (const k of ALLOWED_USER_FIELDS) {
    const v = profile[k];
    if (v !== undefined && v !== '') {
      out[k] = v;
    }
  }
  return out;
}

function stripSensitiveDemoFields(payload: Record<string, any>): Record<string, any> {
  const cleaned: Record<string, any> = {};
  const entries = Object.entries(payload || {}).slice(0, 38);
  for (const [key, val] of entries) {
    if (val === undefined) continue;
    if (key === 'pin') continue;
    if (key === 'applicantMyKad' || key === 'icNumber') {
      cleaned[key] = typeof val === 'string' && val ? '******-**-****' : '';
      continue;
    }
    if (key === 'bankAccountNumber') {
      cleaned[key] = typeof val === 'string' && val.length > 4 ? `****${val.slice(-4)}` : '****';
      continue;
    }
    cleaned[key] = val;
  }
  return cleaned;
}

export async function compressImageToDataUrl(
  sourceUrl: string,
  options: { maxWidth?: number; maxBytes?: number } = {}
): Promise<{ dataUrl: string; mimeType: string; width: number; height: number; byteSize: number }> {
  const maxWidth = options.maxWidth ?? 640;
  const maxBytes = options.maxBytes ?? 44000;

  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return { dataUrl: sourceUrl, mimeType: 'image/jpeg', width: 640, height: 480, byteSize: sourceUrl.length };
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const naturalW = img.naturalWidth || maxWidth;
        const naturalH = img.naturalHeight || Math.round(maxWidth * 0.75);

        const tryEncode = (targetMaxWidth: number): { dataUrl: string; mimeType: string; w: number; h: number } => {
          const scale = naturalW > targetMaxWidth ? targetMaxWidth / naturalW : 1;
          const w = Math.max(1, Math.round(naturalW * scale));
          const h = Math.max(1, Math.round(naturalH * scale));
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            return { dataUrl: sourceUrl, mimeType: 'image/jpeg', w, h };
          }
          ctx.drawImage(img, 0, 0, w, h);

          for (const q of [0.76, 0.6, 0.46]) {
            const webp = canvas.toDataURL('image/webp', q);
            if (webp.startsWith('data:image/webp') && webp.length <= maxBytes) {
              return { dataUrl: webp, mimeType: 'image/webp', w, h };
            }
          }
          for (const q of [0.74, 0.56, 0.42]) {
            const jpeg = canvas.toDataURL('image/jpeg', q);
            if (jpeg.startsWith('data:image/jpeg') && jpeg.length <= maxBytes) {
              return { dataUrl: jpeg, mimeType: 'image/jpeg', w, h };
            }
          }
          const fallback = canvas.toDataURL('image/jpeg', 0.36);
          return { dataUrl: fallback, mimeType: 'image/jpeg', w, h };
        };

        let result = tryEncode(maxWidth);
        if (result.dataUrl.length > maxBytes) {
          result = tryEncode(Math.min(400, maxWidth));
        }

        resolve({
          dataUrl: result.dataUrl,
          mimeType: result.mimeType,
          width: result.w,
          height: result.h,
          byteSize: result.dataUrl.length
        });
      } catch {
        resolve({ dataUrl: sourceUrl, mimeType: 'image/jpeg', width: 640, height: 480, byteSize: sourceUrl.length });
      }
    };
    img.onerror = () => {
      resolve({ dataUrl: sourceUrl, mimeType: 'image/jpeg', width: 640, height: 480, byteSize: sourceUrl.length });
    };
    img.src = sourceUrl;
  });
}

let cachedCompressedMediaPromise: Promise<PortalMediaItem[]> | null = null;

export async function buildCompressedPortalMediaItems(
  onProgress?: (completed: number, total: number) => void
): Promise<PortalMediaItem[]> {
  const existingHydrated = getHydratedPortalMediaList();
  if (
    existingHydrated.length >= PORTAL_MEDIA_CATALOG.length &&
    existingHydrated.every((m) => m.dataUrl?.startsWith('data:image/'))
  ) {
    onProgress?.(PORTAL_MEDIA_CATALOG.length, PORTAL_MEDIA_CATALOG.length);
    return existingHydrated;
  }

  if (cachedCompressedMediaPromise) {
    return cachedCompressedMediaPromise;
  }

  cachedCompressedMediaPromise = (async () => {
    const total = PORTAL_MEDIA_CATALOG.length;
    const now = new Date().toISOString();
    const results: PortalMediaItem[] = [];
    let completed = 0;

    for (let i = 0; i < total; i += 4) {
      const slice = PORTAL_MEDIA_CATALOG.slice(i, i + 4);
      const encodedSlice = await Promise.all(
        slice.map(async (entry) => {
          const maxWidth = entry.category === 'avatar' ? 320 : 640;
          const maxBytes = entry.category === 'avatar' ? 28000 : 44000;
          const compressed = await compressImageToDataUrl(entry.sourceUrl, { maxWidth, maxBytes });
          completed += 1;
          onProgress?.(completed, total);
          return {
            id: entry.id,
            title: entry.title,
            detailCaption: entry.detailCaption,
            category: entry.category,
            mimeType: compressed.mimeType,
            dataUrl: compressed.dataUrl,
            byteSize: compressed.byteSize,
            width: compressed.width,
            height: compressed.height,
            updatedAt: now
          } satisfies PortalMediaItem;
        })
      );
      results.push(...encodedSlice);
    }

    setPortalMediaCache(results);
    return results;
  })();

  try {
    return await cachedCompressedMediaPromise;
  } catch (err) {
    cachedCompressedMediaPromise = null;
    throw err;
  }
}

interface BatchWriteOp {
  collectionName: string;
  docId: string;
  data: Record<string, any>;
  merge?: boolean;
}

async function commitBatchedWrites(
  ops: BatchWriteOp[],
  onChunkCommitted?: (writtenCount: number) => void
): Promise<number> {
  let committed = 0;
  for (let i = 0; i < ops.length; i += MAX_BATCH_OPS) {
    const chunk = ops.slice(i, i + MAX_BATCH_OPS);
    const batch = writeBatch(db);
    for (const op of chunk) {
      const ref = doc(db, op.collectionName, sanitizeSyncId(op.docId));
      if (op.merge) {
        batch.set(ref, op.data, { merge: true });
      } else {
        batch.set(ref, op.data);
      }
    }
    await batch.commit();
    committed += chunk.length;
    onChunkCommitted?.(committed);
  }
  return committed;
}

function syncLocalStorageCaches() {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem('kbelia_businesses_cache', JSON.stringify(LIFELIKE_BUSINESSES));
    localStorage.setItem('kbelia_slots_cache', JSON.stringify(LIFELIKE_CAPSULE_SLOTS));
    localStorage.setItem('kbelia_products_cache', JSON.stringify(LIFELIKE_PRODUCTS));
    localStorage.setItem('kbelia_programs_cache', JSON.stringify(LIFELIKE_PROGRAMS));
    localStorage.setItem('kbelia_mentor_profiles', JSON.stringify(LIFELIKE_MENTOR_PROFILES));
    localStorage.setItem('kbelia_mentorship_registrations', JSON.stringify(LIFELIKE_MENTORSHIP_REGISTRATIONS));
    localStorage.setItem('kbelia_portal_users_v1', JSON.stringify(LIFELIKE_ALL_USERS));
    localStorage.setItem('kbelia_demo_bookings', JSON.stringify(LIFELIKE_CAPSULE_BOOKINGS));
    localStorage.setItem('kbelia_demo_grants', JSON.stringify(LIFELIKE_GRANT_APPLICATIONS));
    localStorage.setItem('kbelia_demo_maintenance_tickets', JSON.stringify(LIFELIKE_MAINTENANCE_TICKETS));
    localStorage.setItem('kbelia_mentor_endorsements_v1', JSON.stringify(LIFELIKE_GRANT_ENDORSEMENTS));
    localStorage.setItem('kbelia_mentor_logs_v1', JSON.stringify(LIFELIKE_MENTORING_LOGS));
    localStorage.setItem('kbelia_mentor_grant_checks_v1', JSON.stringify(LIFELIKE_MENTEE_GRANT_CHECKS));
    localStorage.setItem('kbelia_b2b_listings', JSON.stringify(LIFELIKE_B2B_LISTINGS));
    localStorage.setItem('kbelia_demo_news_v1', JSON.stringify(LIFELIKE_PORTAL_NEWS));
    localStorage.setItem('kbelia_demo_community_posts_v1', JSON.stringify(LIFELIKE_COMMUNITY_POSTS));
    localStorage.setItem('kbelia_demo_community_replies_v1', JSON.stringify(LIFELIKE_COMMUNITY_REPLIES));
    localStorage.setItem('kbelia_youth_events_v1', JSON.stringify(LIFELIKE_YOUTH_EVENTS));
    localStorage.setItem('kbelia_event_bookings_v1', JSON.stringify(LIFELIKE_EVENT_BOOKINGS));
    localStorage.setItem('kbelia_program_registrations_v1', JSON.stringify(LIFELIKE_PROGRAM_REGISTRATIONS));
    localStorage.setItem('kbelia_live_notifications', JSON.stringify(LIFELIKE_NOTIFICATIONS));
    localStorage.setItem(
      'kbelia_cashflow_records_demo-tenant-1',
      JSON.stringify(LIFELIKE_CASHFLOW_RECORDS.filter((c) => c.ownerId === 'demo-tenant-1'))
    );
    localStorage.setItem('kbelia_portal_settings', JSON.stringify(DEFAULT_PORTAL_SETTINGS));
  } catch {
    // ignore storage quota limits
  }
}

function buildCoreDemoSyncOps(
  actorId: string,
  deletedSet: Set<string>
): BatchWriteOp[] {
  const now = new Date().toISOString();
  const ops: BatchWriteOp[] = [];

  const pushEntity = (entityType: SyncEntityType, recordId: string, rawPayload: Record<string, any>) => {
    if (deletedSet.has(recordId)) return;
    const syncId = sanitizeSyncId(`${entityType}__${recordId}`);
    const cleaned = stripSensitiveDemoFields(rawPayload);
    const docData: DemoSyncDoc<Record<string, any>> = {
      id: syncId,
      entityType,
      actorId,
      scope: 'demo',
      payload: {
        ...cleaned,
        id: (cleaned as any).id || recordId,
        updatedAt: (cleaned as any).updatedAt || now
      },
      deleted: false,
      updatedAt: now
    };
    ops.push({ collectionName: 'demo_sync', docId: syncId, data: docData, merge: true });
  };

  for (const u of LIFELIKE_ALL_USERS) {
    pushEntity('user_account', u.userId, { ...u, id: u.userId });
  }
  for (const m of LIFELIKE_MENTOR_PROFILES) pushEntity('mentor', m.id, m);
  for (const b of LIFELIKE_BUSINESSES) pushEntity('business', b.id, b);
  for (const p of LIFELIKE_PRODUCTS) pushEntity('product', p.id, p);
  for (const s of LIFELIKE_CAPSULE_SLOTS) pushEntity('slot', s.id, s);
  for (const bk of LIFELIKE_CAPSULE_BOOKINGS) pushEntity('booking', bk.id, bk);
  for (const g of LIFELIKE_GRANT_APPLICATIONS) pushEntity('grant', g.id, g);
  for (const pr of LIFELIKE_PROGRAMS) pushEntity('program', pr.id, pr);
  for (const prg of LIFELIKE_PROGRAM_REGISTRATIONS) pushEntity('program_registration', prg.id, prg);
  for (const cf of LIFELIKE_CASHFLOW_RECORDS) pushEntity('cashflow', cf.id, cf);
  for (const t of LIFELIKE_MAINTENANCE_TICKETS) pushEntity('ticket', t.id, t);
  for (const ms of LIFELIKE_MENTORSHIP_REGISTRATIONS) pushEntity('session', ms.id, ms);
  for (const end of LIFELIKE_GRANT_ENDORSEMENTS) pushEntity('endorsement', end.id, end);
  for (const log of LIFELIKE_MENTORING_LOGS) pushEntity('log', log.id, log);
  for (const chk of LIFELIKE_MENTEE_GRANT_CHECKS) pushEntity('grant_check', chk.id, chk);
  for (const b2b of LIFELIKE_B2B_LISTINGS) pushEntity('b2b', b2b.id, b2b);
  for (const n of LIFELIKE_PORTAL_NEWS) pushEntity('news', n.id, n);
  for (const cp of LIFELIKE_COMMUNITY_POSTS) pushEntity('community_post', cp.id, cp);
  for (const cr of LIFELIKE_COMMUNITY_REPLIES) pushEntity('community_reply', cr.id, cr);
  for (const ev of LIFELIKE_YOUTH_EVENTS) pushEntity('event', ev.id, ev);
  for (const eb of LIFELIKE_EVENT_BOOKINGS) pushEntity('event_booking', eb.id, eb);
  for (const nt of LIFELIKE_NOTIFICATIONS) pushEntity('notification', nt.id, nt);
  pushEntity('settings', 'global', DEFAULT_PORTAL_SETTINGS);

  return ops;
}

function buildMediaPackSyncOps(
  actorId: string,
  mediaItems: PortalMediaItem[]
): BatchWriteOp[] {
  const now = new Date().toISOString();
  const validItems = mediaItems.filter((m) => m.dataUrl?.startsWith('data:image/'));
  const ops: BatchWriteOp[] = [];
  const PACK_SIZE = 5;

  for (let i = 0; i < validItems.length; i += PACK_SIZE) {
    const chunk = validItems.slice(i, i + PACK_SIZE);
    const packIndex = Math.floor(i / PACK_SIZE);
    const syncId = `settings__media_pack_${packIndex}`;
    const docData: DemoSyncDoc<Record<string, any>> = {
      id: syncId,
      entityType: 'settings',
      actorId,
      scope: 'demo',
      payload: {
        id: syncId,
        kind: 'portal_media_pack',
        revision: MEDIA_SYNC_REVISION,
        packIndex,
        items: chunk,
        updatedAt: now
      },
      deleted: false,
      updatedAt: now
    };
    ops.push({ collectionName: 'demo_sync', docId: syncId, data: docData, merge: true });
  }

  ops.push({
    collectionName: 'demo_sync',
    docId: 'settings__media_revision',
    data: {
      id: 'settings__media_revision',
      entityType: 'settings',
      actorId,
      scope: 'demo',
      payload: {
        id: 'settings__media_revision',
        kind: 'media_revision',
        revision: MEDIA_SYNC_REVISION,
        updatedAt: now
      },
      deleted: false,
      updatedAt: now
    },
    merge: true
  });

  return ops;
}

function buildDedicatedMediaSyncOps(
  actorId: string,
  mediaItems: PortalMediaItem[]
): BatchWriteOp[] {
  const now = new Date().toISOString();
  const ops: BatchWriteOp[] = [];
  for (const media of mediaItems) {
    if (!media.dataUrl?.startsWith('data:image/')) continue;
    const syncId = sanitizeSyncId(`media__${media.id}`);
    const docData: DemoSyncDoc<Record<string, any>> = {
      id: syncId,
      entityType: 'media',
      actorId,
      scope: 'demo',
      payload: {
        ...media,
        updatedAt: media.updatedAt || now
      },
      deleted: false,
      updatedAt: now
    };
    ops.push({ collectionName: 'demo_sync', docId: syncId, data: docData, merge: true });
  }
  return ops;
}

function buildProductionOps(
  mediaItems: PortalMediaItem[],
  deletedSet: Set<string>
): BatchWriteOp[] {
  const ops: BatchWriteOp[] = [];

  for (const media of mediaItems) {
    if (!media.dataUrl.startsWith('data:image/')) continue;
    ops.push({ collectionName: 'portal_media', docId: media.id, data: media, merge: true });
  }
  for (const u of LIFELIKE_ALL_USERS) {
    if (!deletedSet.has(u.userId)) {
      ops.push({ collectionName: 'users', docId: u.userId, data: sanitizeFirestoreUser(u), merge: true });
    }
  }
  for (const m of LIFELIKE_MENTOR_PROFILES) {
    if (!deletedSet.has(m.id)) ops.push({ collectionName: 'mentor_profiles', docId: m.id, data: stripUndefined(m), merge: true });
  }
  for (const b of LIFELIKE_BUSINESSES) {
    if (!deletedSet.has(b.id)) ops.push({ collectionName: 'businesses', docId: b.id, data: stripUndefined(b), merge: true });
  }
  for (const p of LIFELIKE_PRODUCTS) {
    if (!deletedSet.has(p.id)) ops.push({ collectionName: 'products', docId: p.id, data: stripUndefined(p), merge: true });
  }
  for (const s of LIFELIKE_CAPSULE_SLOTS) {
    if (!deletedSet.has(s.id)) ops.push({ collectionName: 'capsule_slots', docId: s.id, data: stripUndefined(s), merge: true });
  }
  for (const bk of LIFELIKE_CAPSULE_BOOKINGS) {
    if (!deletedSet.has(bk.id)) ops.push({ collectionName: 'capsule_bookings', docId: bk.id, data: stripUndefined(bk), merge: true });
  }
  for (const g of LIFELIKE_GRANT_APPLICATIONS) {
    if (!deletedSet.has(g.id)) ops.push({ collectionName: 'grant_applications', docId: g.id, data: stripUndefined(g), merge: true });
  }
  for (const pr of LIFELIKE_PROGRAMS) {
    if (!deletedSet.has(pr.id)) ops.push({ collectionName: 'programs', docId: pr.id, data: stripUndefined(pr), merge: true });
  }
  for (const prg of LIFELIKE_PROGRAM_REGISTRATIONS) {
    if (!deletedSet.has(prg.id)) ops.push({ collectionName: 'program_registrations', docId: prg.id, data: stripUndefined(prg), merge: true });
  }
  for (const cf of LIFELIKE_CASHFLOW_RECORDS) {
    if (!deletedSet.has(cf.id)) ops.push({ collectionName: 'cashflow_records', docId: cf.id, data: stripUndefined(cf), merge: true });
  }
  for (const t of LIFELIKE_MAINTENANCE_TICKETS) {
    if (!deletedSet.has(t.id)) ops.push({ collectionName: 'maintenance_tickets', docId: t.id, data: stripUndefined(t), merge: true });
  }
  for (const ms of LIFELIKE_MENTORSHIP_REGISTRATIONS) {
    if (!deletedSet.has(ms.id)) ops.push({ collectionName: 'mentor_sessions', docId: ms.id, data: stripUndefined(ms), merge: true });
  }
  for (const end of LIFELIKE_GRANT_ENDORSEMENTS) {
    if (!deletedSet.has(end.id)) ops.push({ collectionName: 'mentor_endorsements', docId: end.id, data: stripUndefined(end), merge: true });
  }
  for (const log of LIFELIKE_MENTORING_LOGS) {
    if (!deletedSet.has(log.id)) ops.push({ collectionName: 'mentor_logs', docId: log.id, data: stripUndefined(log), merge: true });
  }
  for (const chk of LIFELIKE_MENTEE_GRANT_CHECKS) {
    if (!deletedSet.has(chk.id)) ops.push({ collectionName: 'mentor_grant_checks', docId: chk.id, data: stripUndefined(chk), merge: true });
  }
  for (const b2b of LIFELIKE_B2B_LISTINGS) {
    if (!deletedSet.has(b2b.id)) ops.push({ collectionName: 'b2b_listings', docId: b2b.id, data: stripUndefined(b2b), merge: true });
  }
  for (const n of LIFELIKE_PORTAL_NEWS) {
    if (!deletedSet.has(n.id)) ops.push({ collectionName: 'portal_news', docId: n.id, data: stripUndefined(n), merge: true });
  }
  for (const cp of LIFELIKE_COMMUNITY_POSTS) {
    if (!deletedSet.has(cp.id)) ops.push({ collectionName: 'community_posts', docId: cp.id, data: stripUndefined(cp), merge: true });
  }
  // Note: community_replies placed after community_posts so parent post exists on commit
  for (const cr of LIFELIKE_COMMUNITY_REPLIES) {
    if (!deletedSet.has(cr.id)) ops.push({ collectionName: 'community_replies', docId: cr.id, data: stripUndefined(cr), merge: true });
  }
  for (const ev of LIFELIKE_YOUTH_EVENTS) {
    if (!deletedSet.has(ev.id)) ops.push({ collectionName: 'youth_events', docId: ev.id, data: stripUndefined(ev), merge: true });
  }
  for (const eb of LIFELIKE_EVENT_BOOKINGS) {
    if (!deletedSet.has(eb.id)) ops.push({ collectionName: 'event_bookings', docId: eb.id, data: stripUndefined(eb), merge: true });
  }
  for (const nt of LIFELIKE_NOTIFICATIONS) {
    if (!deletedSet.has(nt.id)) ops.push({ collectionName: 'notifications', docId: nt.id, data: stripUndefined(nt), merge: true });
  }
  ops.push({
    collectionName: 'portal_settings',
    docId: 'global',
    data: stripUndefined(DEFAULT_PORTAL_SETTINGS),
    merge: true
  });

  return ops;
}

export async function seedAllFirebaseDemoData(options: {
  onProgress?: (progress: SeedProgressInfo) => void;
  forceRefresh?: boolean;
} = {}): Promise<SeedResult> {
  const { onProgress, forceRefresh = false } = options;

  try {
    onProgress?.({ stage: 'Memampatkan gambar portal & katalog...', completed: 0, total: PORTAL_MEDIA_CATALOG.length });
    const mediaItems = await buildCompressedPortalMediaItems((done, total) => {
      onProgress?.({ stage: 'Memampatkan gambar portal & katalog...', completed: done, total });
    });

    syncLocalStorageCaches();
    const deletedSet = forceRefresh ? new Set<string>() : new Set(getDeletedIds());

    if (!auth.currentUser) {
      await ensureAnonSessionIfEnabled();
    }

    const currentUser = auth.currentUser;
    if (!currentUser) {
      broadcastSyncUpdate('all');
      return {
        ok: true,
        mediaCount: mediaItems.length,
        recordCount: LIFELIKE_ALL_USERS.length + LIFELIKE_BUSINESSES.length + LIFELIKE_PRODUCTS.length,
        mode: 'local'
      };
    }

    const prodAuth = isProductionAuthenticated();
    const coreDemoOps = buildCoreDemoSyncOps(currentUser.uid, deletedSet);
    const mediaPackOps = buildMediaPackSyncOps(currentUser.uid, mediaItems);
    const dedicatedMediaOps = buildDedicatedMediaSyncOps(currentUser.uid, mediaItems);

    const safeDemoBatch = [...coreDemoOps, ...mediaPackOps];
    let totalWritten = 0;

    if (prodAuth) {
      const prodOps = buildProductionOps(mediaItems, deletedSet);
      const estimatedTotal = safeDemoBatch.length + prodOps.length;
      onProgress?.({ stage: 'Menyimpan 50 Belia, 10 Mentor & media ke Firebase...', completed: 0, total: estimatedTotal });

      await commitBatchedWrites(safeDemoBatch, (written) => {
        onProgress?.({ stage: 'Menyimpan rekod hidup & gambar ke Firebase...', completed: written, total: estimatedTotal });
      });
      totalWritten += safeDemoBatch.length;

      // Best-effort sync of dedicated media docs + primary collections
      await commitBatchedWrites(dedicatedMediaOps).catch(() => 0);

      try {
        await commitBatchedWrites(prodOps, (written) => {
          onProgress?.({
            stage: 'Menyimpan koleksi penuh ke Firebase...',
            completed: safeDemoBatch.length + written,
            total: estimatedTotal
          });
        });
        totalWritten += prodOps.length;
        try {
          localStorage.setItem(PROD_FIREBASE_SEED_FLAG, 'true');
        } catch {
          // ignore
        }
      } catch (prodErr: any) {
        console.debug('Production primary batch fallback notice:', prodErr?.message || prodErr);
      }

      try {
        localStorage.setItem(DEMO_FIREBASE_SEED_FLAG, 'true');
      } catch {
        // ignore
      }
      broadcastSyncUpdate('all');
      return { ok: true, mediaCount: mediaItems.length, recordCount: totalWritten, mode: 'production' };
    }

    onProgress?.({ stage: 'Menyimpan data & media terkompres ke Firebase...', completed: 0, total: safeDemoBatch.length });
    await commitBatchedWrites(safeDemoBatch, (written) => {
      onProgress?.({ stage: 'Menyimpan rekod hidup & gambar ke Firebase...', completed: written, total: safeDemoBatch.length });
    });
    totalWritten += safeDemoBatch.length;

    // Best-effort mirror to dedicated media__ docs when rules allow 'media' entityType
    await commitBatchedWrites(dedicatedMediaOps).catch(() => 0);

    try {
      localStorage.setItem(DEMO_FIREBASE_SEED_FLAG, 'true');
    } catch {
      // ignore
    }
    broadcastSyncUpdate('all');
    return { ok: true, mediaCount: mediaItems.length, recordCount: totalWritten, mode: 'demo' };
  } catch (error: any) {
    console.warn('seedAllFirebaseDemoData notice:', error?.message || error);
    return {
      ok: false,
      mediaCount: 0,
      recordCount: 0,
      mode: 'local',
      error: error?.message || 'Ralat menulis data ke Firebase'
    };
  }
}

let activeDemoSeedPromise: Promise<boolean> | null = null;

export async function ensureDemoFirebaseSeeded(): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  if (activeDemoSeedPromise) return activeDemoSeedPromise;

  activeDemoSeedPromise = (async () => {
    try {
      syncLocalStorageCaches();

      if (!auth.currentUser) {
        const ok = await ensureAnonSessionIfEnabled();
        if (!ok) return false;
      }

      const [userMarker, mediaPackMarker, mediaRevisionMarker] = await Promise.all([
        getDoc(doc(db, 'demo_sync', 'user_account__belia-50')).catch(() => null),
        getDoc(doc(db, 'demo_sync', 'settings__media_pack_0')).catch(() => null),
        getDoc(doc(db, 'demo_sync', 'settings__media_revision')).catch(() => null)
      ]);

      const packRevision = mediaPackMarker?.exists() ? mediaPackMarker.data()?.payload?.revision : undefined;
      const revMarkerVal = mediaRevisionMarker?.exists() ? mediaRevisionMarker.data()?.payload?.revision : undefined;

      if (
        userMarker?.exists() &&
        revMarkerVal === MEDIA_SYNC_REVISION &&
        packRevision === MEDIA_SYNC_REVISION
      ) {
        try {
          localStorage.setItem(DEMO_FIREBASE_SEED_FLAG, 'true');
        } catch {
          // ignore
        }
        return true;
      }

      const result = await seedAllFirebaseDemoData({ forceRefresh: true });
      return result.ok;
    } catch (err) {
      console.debug('ensureDemoFirebaseSeeded notice:', err);
      return false;
    } finally {
      activeDemoSeedPromise = null;
    }
  })();

  return activeDemoSeedPromise;
}

function extractMediaFromSettingsSnap(snap: any): PortalMediaItem[] {
  const items: PortalMediaItem[] = [];
  if (!snap) return items;
  snap.forEach((d: any) => {
    const data = d.data() as DemoSyncDoc<any>;
    if (
      data &&
      !data.deleted &&
      data.payload?.kind === 'portal_media_pack' &&
      Array.isArray(data.payload.items)
    ) {
      for (const m of data.payload.items) {
        if (m?.id && m?.dataUrl) items.push(m as PortalMediaItem);
      }
    }
  });
  return items;
}

export async function fetchPortalMediaOnce(): Promise<PortalMediaItem[]> {
  try {
    const collected: PortalMediaItem[] = [];
    const prodSnap = await getDocs(collection(db, 'portal_media')).catch(() => null);
    if (prodSnap) {
      prodSnap.forEach((d) => {
        const data = d.data() as PortalMediaItem;
        if (data?.dataUrl) collected.push({ ...data, id: data.id || d.id });
      });
    }
    if (auth.currentUser) {
      const [demoMediaSnap, demoPackSnap] = await Promise.all([
        getDocs(query(collection(db, 'demo_sync'), where('entityType', '==', 'media'))).catch(() => null),
        getDocs(query(collection(db, 'demo_sync'), where('entityType', '==', 'settings'))).catch(() => null)
      ]);
      if (demoPackSnap) {
        collected.push(...extractMediaFromSettingsSnap(demoPackSnap));
      }
      if (demoMediaSnap) {
        demoMediaSnap.forEach((d) => {
          const data = d.data() as DemoSyncDoc<PortalMediaItem>;
          if (data?.payload?.dataUrl && !data.deleted) {
            collected.push({ ...data.payload, id: data.payload.id || d.id.replace('media__', '') });
          }
        });
      }
    }
    if (collected.length > 0) {
      setPortalMediaCache(collected);
    }
    return collected;
  } catch {
    return [];
  }
}

export function subscribePortalMedia(onUpdate?: (items: PortalMediaItem[]) => void): () => void {
  let prodItems: PortalMediaItem[] = [];
  let demoMediaItems: PortalMediaItem[] = [];
  let demoPackItems: PortalMediaItem[] = [];

  const emitMerged = () => {
    const map = new Map<string, PortalMediaItem>();
    for (const item of [...demoPackItems, ...demoMediaItems, ...prodItems]) {
      if (item?.id && item.dataUrl) {
        map.set(item.id, item);
      }
    }
    const merged = Array.from(map.values());
    if (merged.length > 0) {
      setPortalMediaCache(merged);
      onUpdate?.(merged);
    }
  };

  const unsubProd = onSnapshot(
    query(collection(db, 'portal_media'), limit(60)),
    (snap) => {
      const next: PortalMediaItem[] = [];
      snap.forEach((d) => {
        const data = d.data() as PortalMediaItem;
        if (data?.dataUrl) next.push({ ...data, id: data.id || d.id });
      });
      prodItems = next;
      emitMerged();
    },
    (err) => {
      console.debug('Portal media listener notice:', err?.message || err);
    }
  );

  let unsubDemoMedia = () => {};
  let unsubDemoPack = () => {};
  if (auth.currentUser) {
    unsubDemoMedia = onSnapshot(
      query(collection(db, 'demo_sync'), where('entityType', '==', 'media'), limit(60)),
      (snap) => {
        const next: PortalMediaItem[] = [];
        snap.forEach((d) => {
          const data = d.data() as DemoSyncDoc<PortalMediaItem>;
          if (data?.payload?.dataUrl && !data.deleted) {
            next.push({
              ...data.payload,
              id: data.payload.id || d.id.replace('media__', '')
            });
          }
        });
        demoMediaItems = next;
        emitMerged();
      },
      (err) => {
        console.debug('Demo media listener notice:', err?.message || err);
      }
    );

    unsubDemoPack = onSnapshot(
      query(collection(db, 'demo_sync'), where('entityType', '==', 'settings'), limit(25)),
      (snap) => {
        demoPackItems = extractMediaFromSettingsSnap(snap);
        emitMerged();
      },
      (err) => {
        console.debug('Demo media pack listener notice:', err?.message || err);
      }
    );
  }

  return () => {
    unsubProd();
    unsubDemoMedia();
    unsubDemoPack();
  };
}
