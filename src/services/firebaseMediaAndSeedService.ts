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
import {
  auth,
  db,
  isFirestoreNetworkError,
  reportFirestoreOffline,
  reportFirestoreOnline
} from '../lib/firebase';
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
  LIFELIKE_ADMIN_USERS,
  LIFELIKE_ALL_USERS,
  LIFELIKE_BELIA_USERS,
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
  LIFELIKE_MENTOR_USERS,
  LIFELIKE_NOTIFICATIONS,
  LIFELIKE_PORTAL_NEWS,
  LIFELIKE_PRODUCTS,
  LIFELIKE_PROGRAMS,
  LIFELIKE_PROGRAM_REGISTRATIONS,
  LIFELIKE_YOUTH_EVENTS
} from '../data/lifelikeSeedDataset';
import {
  createUniqueAvatarSvgDataUrl,
  createUniqueBusinessBannerSvgDataUrl,
  createUniqueProductCardSvgDataUrl,
  isUniqueGeneratedSvgUrl
} from '../utils/uniqueVisualGenerator';
import { getUniqueDemoAvatarUrl } from '../utils/visualAssets';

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

export interface SmartSyncResult {
  ok: boolean;
  addedUsers: number;
  addedMentors: number;
  addedBusinesses: number;
  addedProducts: number;
  updatedDuplicateImages: number;
  keptAdmins: number;
  keptExisting: number;
  mode: 'production' | 'demo' | 'local';
  error?: string;
}

export interface CleanResetResult {
  ok: boolean;
  deletedDocs: number;
  deletedUsers: number;
  deletedBusinesses: number;
  deletedProducts: number;
  deletedOtherModules: number;
  rewrittenDocs: number;
  keptAdmins: number;
  mode: 'production' | 'demo' | 'local';
  skippedAlreadyDone?: boolean;
  error?: string;
}

export interface DatabaseAuditStats {
  source: 'firebase' | 'local';
  beliaCount: number;
  mentorUserCount: number;
  mentorProfileCount: number;
  adminCount: number;
  businessCount: number;
  productCount: number;
  duplicateUsers: number;
  duplicateMentors: number;
  duplicateBusinesses: number;
  duplicateProducts: number;
  totalDuplicateImages: number;
  missingBelia: number;
  missingMentors: number;
  missingBusinesses: number;
  missingProducts: number;
  manualRecordCount: number;
  manualUsers: number;
  manualBusinesses: number;
  manualProducts: number;
  manualOtherModules: number;
  checkedAt: string;
}

export const CLEAN_RESET_DONE_FLAG = 'kbelia_clean_reset_done_v1';
export const CLEAN_RESET_SENTINEL_ID = 'settings__clean_reset_v1';
const PROTECTED_ADMIN_EMAIL = 'nabilwahab03020302@gmail.com';

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write'
}

function logFirestoreSyncError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous
    },
    operationType,
    path
  };
  console.error('Firestore Sync Error:', JSON.stringify(errInfo));
}

const DEMO_FIREBASE_SEED_FLAG = 'kbelia_demo_fb_seeded_v5';
const PROD_FIREBASE_SEED_FLAG = 'kbelia_seeded_v35';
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

function getAdditionalBeliaBundle() {
  const users = LIFELIKE_BELIA_USERS.filter((u) => {
    const match = /^belia-(\d+)$/.exec(u.userId);
    if (!match) return false;
    const num = Number(match[1]);
    return num >= 51 && num <= 100;
  });
  const idSet = new Set(users.map((u) => u.userId));
  const businesses = LIFELIKE_BUSINESSES.filter((b) => idSet.has(b.ownerId));
  const products = LIFELIKE_PRODUCTS.filter((p) => idSet.has(p.ownerId));
  return { users, businesses, products };
}

function mergeMissingIntoStorage<T extends Record<string, any>>(
  storageKey: string,
  itemsToAppend: T[],
  idKey: keyof T,
  deletedSet: Set<string>
) {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return;
    const existing = JSON.parse(raw);
    if (!Array.isArray(existing)) return;
    const existingIds = new Set(existing.map((item) => String(item?.[idKey] ?? '')));
    const missing = itemsToAppend.filter((item) => {
      const id = String(item?.[idKey] ?? '');
      return id && !existingIds.has(id) && !deletedSet.has(id);
    });
    if (missing.length > 0) {
      localStorage.setItem(storageKey, JSON.stringify([...existing, ...missing]));
    }
  } catch {
    // ignore storage parse/quota limits
  }
}

function syncLocalStorageTopUpCaches() {
  if (typeof window === 'undefined') return;
  try {
    if (!localStorage.getItem('kbelia_portal_users_v1')) {
      syncLocalStorageCaches();
      return;
    }
    const deletedSet = new Set(getDeletedIds());
    const { users, businesses, products } = getAdditionalBeliaBundle();
    mergeMissingIntoStorage('kbelia_portal_users_v1', users, 'userId', deletedSet);
    mergeMissingIntoStorage('kbelia_businesses_cache', businesses, 'id', deletedSet);
    mergeMissingIntoStorage('kbelia_products_cache', products, 'id', deletedSet);
  } catch {
    // ignore storage quota limits
  }
}

async function seedAdditionalBeliaTopUp(): Promise<SeedResult> {
  syncLocalStorageTopUpCaches();
  const deletedSet = new Set(getDeletedIds());
  const { users, businesses, products } = getAdditionalBeliaBundle();

  if (!auth.currentUser) {
    await ensureAnonSessionIfEnabled();
  }
  const currentUser = auth.currentUser;
  if (!currentUser) {
    broadcastSyncUpdate('all');
    return {
      ok: true,
      mediaCount: 0,
      recordCount: users.length + businesses.length + products.length,
      mode: 'local'
    };
  }

  const now = new Date().toISOString();
  const demoOps: BatchWriteOp[] = [];
  const pushTopUpEntity = (entityType: SyncEntityType, recordId: string, rawPayload: Record<string, any>) => {
    if (deletedSet.has(recordId)) return;
    const syncId = sanitizeSyncId(`${entityType}__${recordId}`);
    const cleaned = stripSensitiveDemoFields(rawPayload);
    const docData: DemoSyncDoc<Record<string, any>> = {
      id: syncId,
      entityType,
      actorId: currentUser.uid,
      scope: 'demo',
      payload: {
        ...cleaned,
        id: (cleaned as any).id || recordId,
        updatedAt: (cleaned as any).updatedAt || now
      },
      deleted: false,
      updatedAt: now
    };
    demoOps.push({ collectionName: 'demo_sync', docId: syncId, data: docData, merge: true });
  };

  for (const u of users) pushTopUpEntity('user_account', u.userId, { ...u, id: u.userId });
  for (const b of businesses) pushTopUpEntity('business', b.id, b);
  for (const p of products) pushTopUpEntity('product', p.id, p);

  await commitBatchedWrites(demoOps);
  let totalWritten = demoOps.length;

  if (isProductionAuthenticated()) {
    const prodOps: BatchWriteOp[] = [];
    for (const u of users) {
      if (!deletedSet.has(u.userId)) {
        prodOps.push({ collectionName: 'users', docId: u.userId, data: sanitizeFirestoreUser(u), merge: true });
      }
    }
    for (const b of businesses) {
      if (!deletedSet.has(b.id)) {
        prodOps.push({ collectionName: 'businesses', docId: b.id, data: stripUndefined(b), merge: true });
      }
    }
    for (const p of products) {
      if (!deletedSet.has(p.id)) {
        prodOps.push({ collectionName: 'products', docId: p.id, data: stripUndefined(p), merge: true });
      }
    }
    if (prodOps.length > 0) {
      await commitBatchedWrites(prodOps).catch((err) => {
        console.debug('Production top-up batch fallback notice:', err?.message || err);
        return 0;
      });
      totalWritten += prodOps.length;
    }
  }

  broadcastSyncUpdate('all');
  return {
    ok: true,
    mediaCount: 0,
    recordCount: totalWritten,
    mode: isProductionAuthenticated() ? 'production' : 'demo'
  };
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
      onProgress?.({ stage: 'Menyimpan 100 Belia, 10 Mentor & media ke Firebase...', completed: 0, total: estimatedTotal });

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

function normalizeImageKey(url?: string): string {
  const trimmed = (url || '').trim();
  if (!trimmed) return '';
  return trimmed;
}

function isLegacyUnmarkedSvg(url?: string): boolean {
  const trimmed = (url || '').trim();
  return trimmed.startsWith('data:image/svg+xml') && !isUniqueGeneratedSvgUrl(trimmed);
}

function inferGenderFromName(name?: string): 'M' | 'F' {
  return /\b(binti|bt|siti|nur|nurul|syafiqah|aminah|izzah|farah|aisyah|puan|cik|aina|nadia|hajar|wani|farisha|anis|nadhirah|balqis|husna|sofia|syahirah|hazirah|mardiah|norazila|rosmawati|fazlin|iman|khadijah|mariam|afiqah|izyan|zulaikha|huda|mei|chloe|jessica)\b/i.test(
    name || ''
  )
    ? 'F'
    : 'M';
}

function readLocalArray(key: string): Record<string, any>[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function countDuplicatesInField(items: Record<string, any>[], field: string): number {
  const seen = new Set<string>();
  let dupes = 0;
  for (const item of items) {
    const val = normalizeImageKey(item?.[field]);
    if (!val || isLegacyUnmarkedSvg(val)) {
      dupes += 1;
      continue;
    }
    if (seen.has(val)) {
      dupes += 1;
    } else {
      seen.add(val);
    }
  }
  return dupes;
}

const CANONICAL_BELIA_IDS = new Set(LIFELIKE_BELIA_USERS.map((u) => u.userId));
const CANONICAL_MENTOR_USER_IDS = new Set(LIFELIKE_MENTOR_USERS.map((u) => u.userId));
const CANONICAL_MENTOR_PROFILE_IDS = new Set(LIFELIKE_MENTOR_PROFILES.map((m) => m.id));
const CANONICAL_BUSINESS_IDS = new Set(LIFELIKE_BUSINESSES.map((b) => b.id));
const CANONICAL_PRODUCT_IDS = new Set(LIFELIKE_PRODUCTS.map((p) => p.id));

interface CanonicalCollectionSpec {
  collectionName: string;
  entityType: SyncEntityType;
  items: Record<string, any>[];
  idKey?: string;
}

function getCanonicalModuleSpecs(): CanonicalCollectionSpec[] {
  // Ordered safely: community_posts BEFORE community_replies on write; reverse on delete
  return [
    { collectionName: 'mentor_profiles', entityType: 'mentor', items: LIFELIKE_MENTOR_PROFILES },
    { collectionName: 'businesses', entityType: 'business', items: LIFELIKE_BUSINESSES },
    { collectionName: 'products', entityType: 'product', items: LIFELIKE_PRODUCTS },
    { collectionName: 'capsule_slots', entityType: 'slot', items: LIFELIKE_CAPSULE_SLOTS },
    { collectionName: 'capsule_bookings', entityType: 'booking', items: LIFELIKE_CAPSULE_BOOKINGS },
    { collectionName: 'grant_applications', entityType: 'grant', items: LIFELIKE_GRANT_APPLICATIONS },
    { collectionName: 'programs', entityType: 'program', items: LIFELIKE_PROGRAMS },
    { collectionName: 'program_registrations', entityType: 'program_registration', items: LIFELIKE_PROGRAM_REGISTRATIONS },
    { collectionName: 'cashflow_records', entityType: 'cashflow', items: LIFELIKE_CASHFLOW_RECORDS },
    { collectionName: 'maintenance_tickets', entityType: 'ticket', items: LIFELIKE_MAINTENANCE_TICKETS },
    { collectionName: 'mentor_sessions', entityType: 'session', items: LIFELIKE_MENTORSHIP_REGISTRATIONS },
    { collectionName: 'mentor_endorsements', entityType: 'endorsement', items: LIFELIKE_GRANT_ENDORSEMENTS },
    { collectionName: 'mentor_logs', entityType: 'log', items: LIFELIKE_MENTORING_LOGS },
    { collectionName: 'mentor_grant_checks', entityType: 'grant_check', items: LIFELIKE_MENTEE_GRANT_CHECKS },
    { collectionName: 'b2b_listings', entityType: 'b2b', items: LIFELIKE_B2B_LISTINGS },
    { collectionName: 'portal_news', entityType: 'news', items: LIFELIKE_PORTAL_NEWS },
    { collectionName: 'community_posts', entityType: 'community_post', items: LIFELIKE_COMMUNITY_POSTS },
    { collectionName: 'community_replies', entityType: 'community_reply', items: LIFELIKE_COMMUNITY_REPLIES },
    { collectionName: 'youth_events', entityType: 'event', items: LIFELIKE_YOUTH_EVENTS },
    { collectionName: 'event_bookings', entityType: 'event_booking', items: LIFELIKE_EVENT_BOOKINGS },
    { collectionName: 'notifications', entityType: 'notification', items: LIFELIKE_NOTIFICATIONS }
  ];
}

function isProtectedAdminUserDoc(
  docId: string,
  data: Record<string, any> | undefined,
  currentUid?: string | null,
  hasOwnUidAdminDoc = false
): boolean {
  const email = String(data?.email || '').trim().toLowerCase();
  if (currentUid && docId === currentUid) return true;
  if (email === PROTECTED_ADMIN_EMAIL) return true;
  if (docId === 'admin-nabil-01' && !hasOwnUidAdminDoc) return true;
  return false;
}

function isCanonicalUserId(id: string): boolean {
  return CANONICAL_BELIA_IDS.has(id) || CANONICAL_MENTOR_USER_IDS.has(id);
}

function isPreservedDemoSyncId(syncId: string): boolean {
  return (
    syncId.startsWith('media__') ||
    syncId.startsWith('settings__media_pack_') ||
    syncId === 'settings__media_revision' ||
    syncId === CLEAN_RESET_SENTINEL_ID ||
    syncId === 'settings__global'
  );
}

async function commitBatchedDeletes(
  refs: Array<{ collectionName: string; docId: string }>,
  onChunkCommitted?: (deletedCount: number) => void
): Promise<number> {
  let deleted = 0;
  for (let i = 0; i < refs.length; i += MAX_BATCH_OPS) {
    const chunk = refs.slice(i, i + MAX_BATCH_OPS);
    const batch = writeBatch(db);
    for (const r of chunk) {
      batch.delete(doc(db, r.collectionName, r.docId));
    }
    await batch.commit();
    deleted += chunk.length;
    onChunkCommitted?.(deleted);
  }
  return deleted;
}

function computeStatsFromCollections(params: {
  source: 'firebase' | 'local';
  users: Record<string, any>[];
  mentorProfiles: Record<string, any>[];
  businesses: Record<string, any>[];
  products: Record<string, any>[];
  manualOtherModules?: number;
}): DatabaseAuditStats {
  const { source, users, mentorProfiles, businesses, products, manualOtherModules = 0 } = params;
  const userIds = new Set(users.map((u) => String(u.userId || u.id || '')));
  const mentorProfileIds = new Set(mentorProfiles.map((m) => String(m.id || '')));
  const bizIds = new Set(businesses.map((b) => String(b.id || '')));
  const prodIds = new Set(products.map((p) => String(p.id || '')));

  const beliaUsers = users.filter((u) => (u.role || 'user') === 'user');
  const mentorUsers = users.filter((u) => u.role === 'mentor');
  const adminUsers = users.filter((u) => u.role === 'admin');

  const duplicateUsers = countDuplicatesInField(users, 'avatarUrl');
  const duplicateMentors = countDuplicatesInField(mentorProfiles, 'avatarUrl');
  const duplicateBusinesses =
    countDuplicatesInField(businesses, 'bannerUrl') + countDuplicatesInField(businesses, 'logoUrl');
  const duplicateProducts = countDuplicatesInField(products, 'imageUrl');

  const missingBelia = LIFELIKE_BELIA_USERS.filter((u) => !userIds.has(u.userId)).length;
  const missingMentors = LIFELIKE_MENTOR_PROFILES.filter((m) => !mentorProfileIds.has(m.id)).length;
  const missingBusinesses = LIFELIKE_BUSINESSES.filter((b) => !bizIds.has(b.id)).length;
  const missingProducts = LIFELIKE_PRODUCTS.filter((p) => !prodIds.has(p.id)).length;

  const currentUid = auth.currentUser?.uid;
  const hasOwnUidAdminDoc = users.some((u) => String(u.id || u.userId || '') === currentUid && u.role === 'admin');
  const manualUsers = users.filter((u) => {
    const id = String(u.userId || u.id || '');
    if (!id) return false;
    if (isProtectedAdminUserDoc(id, u, currentUid, hasOwnUidAdminDoc)) return false;
    return !isCanonicalUserId(id);
  }).length;
  const manualMentorProfiles = mentorProfiles.filter((m) => !CANONICAL_MENTOR_PROFILE_IDS.has(String(m.id || ''))).length;
  const manualBusinesses = businesses.filter((b) => !CANONICAL_BUSINESS_IDS.has(String(b.id || ''))).length;
  const manualProducts = products.filter((p) => !CANONICAL_PRODUCT_IDS.has(String(p.id || ''))).length;
  const totalOtherManual = manualOtherModules + manualMentorProfiles;

  return {
    source,
    beliaCount: beliaUsers.length,
    mentorUserCount: mentorUsers.length,
    mentorProfileCount: mentorProfiles.length,
    adminCount: adminUsers.length,
    businessCount: businesses.length,
    productCount: products.length,
    duplicateUsers,
    duplicateMentors,
    duplicateBusinesses,
    duplicateProducts,
    totalDuplicateImages: duplicateUsers + duplicateMentors + duplicateBusinesses + duplicateProducts,
    missingBelia,
    missingMentors,
    missingBusinesses,
    missingProducts,
    manualRecordCount: manualUsers + manualBusinesses + manualProducts + totalOtherManual,
    manualUsers,
    manualBusinesses,
    manualProducts,
    manualOtherModules: totalOtherManual,
    checkedAt: new Date().toISOString()
  };
}

function getFallbackLocalAuditStats(): DatabaseAuditStats {
  const localUsers = readLocalArray('kbelia_portal_users_v1');
  const localMentors = readLocalArray('kbelia_mentor_profiles');
  const localBusinesses = readLocalArray('kbelia_businesses_cache');
  const localProducts = readLocalArray('kbelia_products_cache');

  return computeStatsFromCollections({
    source: 'local',
    users: localUsers,
    mentorProfiles: localMentors,
    businesses: localBusinesses,
    products: localProducts,
    manualOtherModules: 0
  });
}

async function mapWithConcurrency<T, R>(
  items: T[],
  concurrency: number,
  worker: (item: T, index: number) => Promise<R>
): Promise<R[]> {
  const results = new Array<R>(items.length);
  let nextIndex = 0;
  const runWorker = async () => {
    while (nextIndex < items.length) {
      const idx = nextIndex;
      nextIndex += 1;
      results[idx] = await worker(items[idx], idx);
    }
  };
  const count = Math.min(Math.max(1, concurrency), items.length);
  await Promise.all(Array.from({ length: count }, () => runWorker()));
  return results;
}

export async function fetchDatabaseAuditStats(): Promise<DatabaseAuditStats> {
  if (!auth.currentUser) {
    return getFallbackLocalAuditStats();
  }

  try {
    if (isProductionAuthenticated()) {
      const moduleSpecs = getCanonicalModuleSpecs().filter(
        (s) => s.collectionName !== 'mentor_profiles' && s.collectionName !== 'businesses' && s.collectionName !== 'products'
      );
      const coreTargets = [
        { key: 'users', q: query(collection(db, 'users'), limit(500)) },
        { key: 'mentor_profiles', q: query(collection(db, 'mentor_profiles'), limit(100)) },
        { key: 'businesses', q: query(collection(db, 'businesses'), limit(500)) },
        { key: 'products', q: query(collection(db, 'products'), limit(500)) }
      ];
      const [usersSnap, mentorsSnap, bizSnap, prodSnap] = await mapWithConcurrency(
        coreTargets,
        3,
        (t) => getDocs(t.q)
      );
      const otherSnaps = await mapWithConcurrency(
        moduleSpecs,
        3,
        (s) => getDocs(query(collection(db, s.collectionName), limit(300))).catch(() => null)
      );

      reportFirestoreOnline();
      const users = usersSnap.docs.map((d) => ({ id: d.id, userId: d.data()?.userId || d.id, ...d.data() }));
      const mentorProfiles = mentorsSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
      const businesses = bizSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
      const products = prodSnap.docs.map((d) => ({ id: d.id, ...d.data() }));

      let manualOtherModules = 0;
      moduleSpecs.forEach((spec, idx) => {
        const snap = otherSnaps[idx];
        if (!snap) return;
        const canonicalIds = new Set(spec.items.map((item) => String(item.id || '')));
        snap.docs.forEach((d) => {
          if (!canonicalIds.has(d.id)) manualOtherModules += 1;
        });
      });

      return computeStatsFromCollections({
        source: 'firebase',
        users,
        mentorProfiles,
        businesses,
        products,
        manualOtherModules
      });
    }

    const demoTargets = [
      query(collection(db, 'demo_sync'), where('entityType', '==', 'user_account'), limit(300)),
      query(collection(db, 'demo_sync'), where('entityType', '==', 'mentor'), limit(100)),
      query(collection(db, 'demo_sync'), where('entityType', '==', 'business'), limit(300)),
      query(collection(db, 'demo_sync'), where('entityType', '==', 'product'), limit(350))
    ];
    const [usersSnap, mentorsSnap, bizSnap, prodSnap] = await mapWithConcurrency(
      demoTargets,
      2,
      (qRef) => getDocs(qRef)
    );
    reportFirestoreOnline();

    const extractDemo = (snap: any, prefix: string) =>
      snap.docs
        .map((d: any) => d.data() as DemoSyncDoc<Record<string, any>>)
        .filter((docData: any) => docData && !docData.deleted && docData.payload)
        .map((docData: any) => ({
          ...docData.payload,
          id: docData.payload.id || String(docData.id || '').replace(`${prefix}__`, '')
        }));

    return computeStatsFromCollections({
      source: 'firebase',
      users: extractDemo(usersSnap, 'user_account'),
      mentorProfiles: extractDemo(mentorsSnap, 'mentor'),
      businesses: extractDemo(bizSnap, 'business'),
      products: extractDemo(prodSnap, 'product'),
      manualOtherModules: 0
    });
  } catch (err) {
    if (isFirestoreNetworkError(err)) reportFirestoreOffline();
    logFirestoreSyncError(err, OperationType.LIST, 'users|mentor_profiles|businesses|products');
    return getFallbackLocalAuditStats();
  }
}

export async function hasCleanResetSentinel(): Promise<boolean> {
  if (typeof window !== 'undefined') {
    try {
      if (localStorage.getItem(CLEAN_RESET_DONE_FLAG) === 'true') {
        return true;
      }
    } catch {
      // ignore
    }
  }
  if (!auth.currentUser) return false;
  try {
    const snap = await getDoc(doc(db, 'demo_sync', CLEAN_RESET_SENTINEL_ID));
    if (snap.exists() && snap.data()?.payload?.version === 'v1') {
      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem(CLEAN_RESET_DONE_FLAG, 'true');
        } catch {
          // ignore
        }
      }
      return true;
    }
    return false;
  } catch (err) {
    logFirestoreSyncError(err, OperationType.GET, `demo_sync/${CLEAN_RESET_SENTINEL_ID}`);
    return false;
  }
}

function syncCleanLocalCachesPreservingAdmin(preservedAdminUsers: UserProfile[]) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem('kbelia_deleted_ids');
    const cleanUsers = [
      ...(preservedAdminUsers.length > 0 ? preservedAdminUsers : [LIFELIKE_ADMIN_USERS[0]]),
      ...LIFELIKE_MENTOR_USERS,
      ...LIFELIKE_BELIA_USERS
    ];
    localStorage.setItem('kbelia_portal_users_v1', JSON.stringify(cleanUsers));
    localStorage.setItem('kbelia_businesses_cache', JSON.stringify(LIFELIKE_BUSINESSES));
    localStorage.setItem('kbelia_slots_cache', JSON.stringify(LIFELIKE_CAPSULE_SLOTS));
    localStorage.setItem('kbelia_products_cache', JSON.stringify(LIFELIKE_PRODUCTS));
    localStorage.setItem('kbelia_programs_cache', JSON.stringify(LIFELIKE_PROGRAMS));
    localStorage.setItem('kbelia_mentor_profiles', JSON.stringify(LIFELIKE_MENTOR_PROFILES));
    localStorage.setItem('kbelia_mentorship_registrations', JSON.stringify(LIFELIKE_MENTORSHIP_REGISTRATIONS));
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

/**
 * Full clean reset across ALL 22 Firestore collections + demo_sync:
 * 1. Guards via Firestore sentinel (demo_sync/settings__clean_reset_v1) + localStorage flag unless forceRun=true.
 * 2. Preserves the signed-in admin account (currentUser.uid, nabilwahab03020302@gmail.com) and `admins` collection.
 * 3. Preserves portal_media and media pack docs.
 * 4. Deletes ALL manual/extra records (deleting community_replies BEFORE community_posts).
 * 5. Clears stale kbelia_deleted_ids blacklist and writes clean canonical dataset with 100% unique images.
 * 6. Writes sentinel ONLY after all deletes & writes succeed.
 */
export async function cleanResetAndReseedDatabase(options: {
  onProgress?: (progress: SeedProgressInfo) => void;
  forceRun?: boolean;
} = {}): Promise<CleanResetResult> {
  const { onProgress, forceRun = false } = options;

  try {
    if (!auth.currentUser) {
      await ensureAnonSessionIfEnabled();
    }
    const currentUser = auth.currentUser;
    if (!currentUser) {
      syncCleanLocalCachesPreservingAdmin([]);
      broadcastSyncUpdate('all');
      return {
        ok: true,
        deletedDocs: 0,
        deletedUsers: 0,
        deletedBusinesses: 0,
        deletedProducts: 0,
        deletedOtherModules: 0,
        rewrittenDocs: 0,
        keptAdmins: 1,
        mode: 'local'
      };
    }

    if (!forceRun) {
      const alreadyDone = await hasCleanResetSentinel();
      if (alreadyDone) {
        return {
          ok: true,
          deletedDocs: 0,
          deletedUsers: 0,
          deletedBusinesses: 0,
          deletedProducts: 0,
          deletedOtherModules: 0,
          rewrittenDocs: 0,
          keptAdmins: 1,
          mode: isProductionAuthenticated() ? 'production' : 'demo',
          skippedAlreadyDone: true
        };
      }
    }

    const now = new Date().toISOString();
    const prodAuth = isProductionAuthenticated();
    const moduleSpecs = getCanonicalModuleSpecs();

    // Build canonical demo_sync doc IDs so manual demo_sync docs get purged cleanly
    const canonicalDemoSyncIds = new Set<string>();
    for (const u of [...LIFELIKE_MENTOR_USERS, ...LIFELIKE_BELIA_USERS]) {
      canonicalDemoSyncIds.add(sanitizeSyncId(`user_account__${u.userId}`));
    }
    for (const spec of moduleSpecs) {
      for (const item of spec.items) {
        const recId = String(item.id || '');
        if (recId) canonicalDemoSyncIds.add(sanitizeSyncId(`${spec.entityType}__${recId}`));
      }
    }

    onProgress?.({ stage: 'Mengimbas rekod manual di semua modul...', completed: 0, total: 4 });

    const deleteRefs: Array<{ collectionName: string; docId: string }> = [];
    let deletedUsers = 0;
    let deletedBusinesses = 0;
    let deletedProducts = 0;
    let deletedOtherModules = 0;
    const preservedAdminUsers: UserProfile[] = [];
    let hasProtectedAdminInProdUsers = false;

    if (prodAuth) {
      try {
        const usersSnap = await getDocs(query(collection(db, 'users'), limit(600)));
        const hasOwnUidDoc = usersSnap.docs.some(
          (d) => d.id === currentUser.uid && d.data()?.role === 'admin'
        );

        for (const d of usersSnap.docs) {
          const data = d.data() as Record<string, any>;
          if (isProtectedAdminUserDoc(d.id, data, currentUser.uid, hasOwnUidDoc)) {
            hasProtectedAdminInProdUsers = true;
            preservedAdminUsers.push({ ...(data as UserProfile), userId: data.userId || d.id });
            continue;
          }
          if (!isCanonicalUserId(d.id)) {
            deleteRefs.push({ collectionName: 'users', docId: d.id });
            deletedUsers += 1;
          }
        }

        // Delete community_replies BEFORE community_posts for safe referential order
        const deleteOrderSpecs = [
          ...moduleSpecs.filter((s) => s.collectionName === 'community_replies'),
          ...moduleSpecs.filter((s) => s.collectionName !== 'community_replies')
        ];
        const otherSnaps = await mapWithConcurrency(
          deleteOrderSpecs,
          3,
          (s) => getDocs(query(collection(db, s.collectionName), limit(600)))
        );

        deleteOrderSpecs.forEach((spec, idx) => {
          const snap = otherSnaps[idx];
          const canonicalIds = new Set(spec.items.map((item) => String(item.id || '')));
          for (const d of snap.docs) {
            if (!canonicalIds.has(d.id)) {
              deleteRefs.push({ collectionName: spec.collectionName, docId: d.id });
              if (spec.collectionName === 'businesses') deletedBusinesses += 1;
              else if (spec.collectionName === 'products') deletedProducts += 1;
              else deletedOtherModules += 1;
            }
          }
        });

        // Clean extra portal_settings docs other than 'global'
        const settingsSnap = await getDocs(query(collection(db, 'portal_settings'), limit(50))).catch(() => null);
        if (settingsSnap) {
          for (const d of settingsSnap.docs) {
            if (d.id !== 'global') {
              deleteRefs.push({ collectionName: 'portal_settings', docId: d.id });
              deletedOtherModules += 1;
            }
          }
        }
      } catch (err) {
        logFirestoreSyncError(err, OperationType.LIST, 'primary_collections_clean_reset');
        throw err;
      }
    }

    // Scan demo_sync and delete non-canonical / manual docs (keeping media packs & protected admin account)
    try {
      const demoSnap = await getDocs(query(collection(db, 'demo_sync'), limit(1200)));
      for (const d of demoSnap.docs) {
        if (isPreservedDemoSyncId(d.id)) continue;
        if (d.id === `user_account__${currentUser.uid}`) {
          canonicalDemoSyncIds.add(d.id);
          continue;
        }
        if (d.id === 'user_account__admin-nabil-01' && !hasProtectedAdminInProdUsers) {
          continue;
        }
        if (!canonicalDemoSyncIds.has(d.id)) {
          deleteRefs.push({ collectionName: 'demo_sync', docId: d.id });
          if (!prodAuth) {
            if (d.id.startsWith('user_account__')) deletedUsers += 1;
            else if (d.id.startsWith('business__')) deletedBusinesses += 1;
            else if (d.id.startsWith('product__')) deletedProducts += 1;
            else deletedOtherModules += 1;
          }
        }
      }
    } catch (err) {
      logFirestoreSyncError(err, OperationType.LIST, 'demo_sync_clean_reset');
      throw err;
    }

    // Step 1: Execute batched deletes (community_replies first, then rest)
    const replyDeletes = deleteRefs.filter((r) => r.collectionName === 'community_replies');
    const otherDeletes = deleteRefs.filter((r) => r.collectionName !== 'community_replies');
    const orderedDeletes = [...replyDeletes, ...otherDeletes];

    if (orderedDeletes.length > 0) {
      onProgress?.({
        stage: `Memadam ${orderedDeletes.length} rekod manual...`,
        completed: 0,
        total: orderedDeletes.length
      });
      try {
        await commitBatchedDeletes(orderedDeletes, (done) => {
          onProgress?.({
            stage: 'Memadam rekod manual dari Firebase...',
            completed: done,
            total: orderedDeletes.length
          });
        });
      } catch (err) {
        logFirestoreSyncError(err, OperationType.DELETE, 'clean_reset_deletes');
        throw err;
      }
    }

    // Step 2: Clear local blacklist & sync clean localStorage caches
    syncCleanLocalCachesPreservingAdmin(preservedAdminUsers);

    // Step 3: Write clean canonical records across all modules (community_posts BEFORE community_replies!)
    const cleanUsersForWrite: UserProfile[] = [
      ...(hasProtectedAdminInProdUsers ? [] : [LIFELIKE_ADMIN_USERS[0]]),
      ...LIFELIKE_MENTOR_USERS,
      ...LIFELIKE_BELIA_USERS
    ];

    const writeOps: BatchWriteOp[] = [];
    const pushDemoDoc = (entityType: SyncEntityType, recordId: string, rawPayload: Record<string, any>) => {
      const syncId = sanitizeSyncId(`${entityType}__${recordId}`);
      const cleaned = stripSensitiveDemoFields(rawPayload);
      const docData: DemoSyncDoc<Record<string, any>> = {
        id: syncId,
        entityType,
        actorId: currentUser.uid,
        scope: 'demo',
        payload: {
          ...cleaned,
          id: (cleaned as any).id || recordId,
          updatedAt: now
        },
        deleted: false,
        updatedAt: now
      };
      writeOps.push({ collectionName: 'demo_sync', docId: syncId, data: docData, merge: true });
    };

    for (const u of cleanUsersForWrite) {
      pushDemoDoc('user_account', u.userId, { ...u, id: u.userId });
      if (prodAuth) {
        writeOps.push({
          collectionName: 'users',
          docId: u.userId,
          data: sanitizeFirestoreUser(u),
          merge: false
        });
      }
    }

    for (const spec of moduleSpecs) {
      for (const item of spec.items) {
        const recId = String(item.id || '');
        if (!recId) continue;
        pushDemoDoc(spec.entityType, recId, item);
        if (prodAuth) {
          writeOps.push({
            collectionName: spec.collectionName,
            docId: recId,
            data: stripUndefined(item),
            merge: false
          });
        }
      }
    }

    pushDemoDoc('settings', 'global', DEFAULT_PORTAL_SETTINGS);
    if (prodAuth) {
      writeOps.push({
        collectionName: 'portal_settings',
        docId: 'global',
        data: stripUndefined(DEFAULT_PORTAL_SETTINGS),
        merge: false
      });
    }

    // Ensure portal media packs exist without needlessly re-uploading if already present
    const mediaPackCheck = await getDoc(doc(db, 'demo_sync', 'settings__media_pack_0')).catch(() => null);
    if (!mediaPackCheck?.exists()) {
      const mediaItems = await buildCompressedPortalMediaItems();
      writeOps.push(...buildMediaPackSyncOps(currentUser.uid, mediaItems));
      if (prodAuth) {
        for (const media of mediaItems) {
          if (media.dataUrl.startsWith('data:image/')) {
            writeOps.push({ collectionName: 'portal_media', docId: media.id, data: media, merge: true });
          }
        }
      }
    }

    onProgress?.({
      stage: `Menulis ${writeOps.length} rekod bersih sistem...`,
      completed: 0,
      total: writeOps.length
    });
    try {
      await commitBatchedWrites(writeOps, (written) => {
        onProgress?.({
          stage: 'Mengisi semula set data bersih K-Belia...',
          completed: written,
          total: writeOps.length
        });
      });
    } catch (err) {
      logFirestoreSyncError(err, OperationType.WRITE, 'clean_reset_writes');
      throw err;
    }

    // Step 4: Write one-time sentinel ONLY after ALL deletes and writes succeed
    const sentinelDoc: DemoSyncDoc<Record<string, any>> = {
      id: CLEAN_RESET_SENTINEL_ID,
      entityType: 'settings',
      actorId: currentUser.uid,
      scope: 'demo',
      payload: {
        id: CLEAN_RESET_SENTINEL_ID,
        kind: 'clean_reset_marker',
        version: 'v1',
        completedAt: now,
        updatedAt: now
      },
      deleted: false,
      updatedAt: now
    };
    await commitBatchedWrites([
      { collectionName: 'demo_sync', docId: CLEAN_RESET_SENTINEL_ID, data: sentinelDoc, merge: true }
    ]);

    try {
      localStorage.setItem(CLEAN_RESET_DONE_FLAG, 'true');
      localStorage.setItem(DEMO_FIREBASE_SEED_FLAG, 'true');
      if (prodAuth) localStorage.setItem(PROD_FIREBASE_SEED_FLAG, 'true');
      sessionStorage.setItem('kbelia_smart_sync_done_v1', 'true');
    } catch {
      // ignore
    }

    broadcastSyncUpdate('all');

    return {
      ok: true,
      deletedDocs: orderedDeletes.length,
      deletedUsers,
      deletedBusinesses,
      deletedProducts,
      deletedOtherModules,
      rewrittenDocs: writeOps.length,
      keptAdmins: Math.max(1, preservedAdminUsers.length),
      mode: prodAuth ? 'production' : 'demo'
    };
  } catch (error: any) {
    logFirestoreSyncError(error, OperationType.WRITE, 'cleanResetAndReseedDatabase');
    const code = String(error?.code || '');
    const friendlyError =
      code === 'permission-denied'
        ? 'Akses ditolak oleh peraturan Firebase. Pastikan anda log masuk sebagai Admin.'
        : code === 'resource-exhausted'
          ? 'Kuota harian Firebase telah mencapai had. Sila cuba semula esok atau tingkatkan pelan.'
          : error?.message || 'Ralat semasa membersihkan data manual dan mengisi semula set data bersih.';
    return {
      ok: false,
      deletedDocs: 0,
      deletedUsers: 0,
      deletedBusinesses: 0,
      deletedProducts: 0,
      deletedOtherModules: 0,
      rewrittenDocs: 0,
      keptAdmins: 0,
      mode: 'local',
      error: friendlyError
    };
  }
}

interface ImagePlanPatch {
  docId: string;
  fields: Record<string, string>;
}

function buildUserImagePlan(
  existingUsers: Record<string, any>[],
  seedUserMap: Map<string, UserProfile>
): { patches: ImagePlanPatch[]; usedAvatars: Set<string>; usedLogos: Set<string> } {
  const usedAvatars = new Set<string>();
  const usedLogos = new Set<string>();
  const patches: ImagePlanPatch[] = [];

  // Pre-seed unique avatars already owned by admin accounts so admins are never unnecessarily overwritten
  const ordered = [...existingUsers].sort((a, b) => {
    const aRole = a.role === 'admin' ? 0 : a.role === 'mentor' ? 1 : 2;
    const bRole = b.role === 'admin' ? 0 : b.role === 'mentor' ? 1 : 2;
    return aRole - bRole;
  });

  for (const u of ordered) {
    const uid = String(u.userId || u.id || '');
    if (!uid) continue;
    const seed = seedUserMap.get(uid);
    const currentAvatar = normalizeImageKey(u.avatarUrl);
    const isAdminAccount = u.role === 'admin';
    const avatarConflict = !currentAvatar || isLegacyUnmarkedSvg(currentAvatar) || usedAvatars.has(currentAvatar);
    const fieldPatch: Record<string, string> = {};

    if (avatarConflict) {
      let nextAvatar = seed?.avatarUrl || '';
      if (!nextAvatar || usedAvatars.has(nextAvatar) || isLegacyUnmarkedSvg(nextAvatar)) {
        nextAvatar = isAdminAccount
          ? createUniqueAvatarSvgDataUrl({
              id: uid,
              fullName: u.fullName || 'Admin K-Belia',
              role: 'admin',
              gender: inferGenderFromName(u.fullName)
            })
          : getUniqueDemoAvatarUrl({
              id: uid,
              fullName: u.fullName || seed?.fullName || uid,
              gender: inferGenderFromName(u.fullName || seed?.fullName),
              role: u.role === 'mentor' ? 'mentor' : 'user'
            });
      }
      if (usedAvatars.has(nextAvatar)) {
        nextAvatar = createUniqueAvatarSvgDataUrl({
          id: `${uid}-dedupe`,
          fullName: u.fullName || seed?.fullName || uid,
          role: u.role === 'admin' ? 'admin' : u.role === 'mentor' ? 'mentor' : 'user',
          gender: inferGenderFromName(u.fullName || seed?.fullName)
        });
      }
      fieldPatch.avatarUrl = nextAvatar;
      usedAvatars.add(nextAvatar);
    } else {
      usedAvatars.add(currentAvatar);
    }

    // Also deduplicate logoUrl on non-admin entrepreneur accounts if already present or duplicate
    if (u.role === 'user' || (!u.role && u.logoUrl !== undefined)) {
      const currentLogo = normalizeImageKey(u.logoUrl);
      const logoConflict = currentLogo ? (isLegacyUnmarkedSvg(currentLogo) || usedLogos.has(currentLogo)) : false;
      if (logoConflict) {
        let nextLogo = seed?.logoUrl || fieldPatch.avatarUrl || currentAvatar;
        if (!nextLogo || usedLogos.has(nextLogo) || isLegacyUnmarkedSvg(nextLogo)) {
          nextLogo = createUniqueAvatarSvgDataUrl({
            id: `${uid}-logo`,
            fullName: u.businessName || u.fullName || uid,
            role: 'user',
            gender: inferGenderFromName(u.fullName)
          });
        }
        fieldPatch.logoUrl = nextLogo;
        usedLogos.add(nextLogo);
      } else if (currentLogo) {
        usedLogos.add(currentLogo);
      }
    }

    if (Object.keys(fieldPatch).length > 0) {
      patches.push({ docId: uid, fields: fieldPatch });
    }
  }

  return { patches, usedAvatars, usedLogos };
}

function buildMentorProfileImagePlan(
  existingMentors: Record<string, any>[],
  seedMentorMap: Map<string, (typeof LIFELIKE_MENTOR_PROFILES)[number]>
): { patches: ImagePlanPatch[]; usedAvatars: Set<string> } {
  const usedAvatars = new Set<string>();
  const patches: ImagePlanPatch[] = [];

  for (const m of existingMentors) {
    const id = String(m.id || '');
    if (!id) continue;
    const seed = seedMentorMap.get(id);
    const currentAvatar = normalizeImageKey(m.avatarUrl);
    if (!currentAvatar || isLegacyUnmarkedSvg(currentAvatar) || usedAvatars.has(currentAvatar)) {
      let nextAvatar = seed?.avatarUrl || '';
      if (!nextAvatar || usedAvatars.has(nextAvatar) || isLegacyUnmarkedSvg(nextAvatar)) {
        nextAvatar = createUniqueAvatarSvgDataUrl({
          id,
          fullName: m.fullName || m.name || seed?.name || id,
          role: 'mentor',
          gender: inferGenderFromName(m.fullName || m.name || seed?.name)
        });
      }
      patches.push({ docId: id, fields: { avatarUrl: nextAvatar } });
      usedAvatars.add(nextAvatar);
    } else {
      usedAvatars.add(currentAvatar);
    }
  }

  return { patches, usedAvatars };
}

function buildBusinessImagePlan(
  existingBusinesses: Record<string, any>[],
  seedBizMap: Map<string, (typeof LIFELIKE_BUSINESSES)[number]>
): { patches: ImagePlanPatch[]; usedBanners: Set<string>; usedLogos: Set<string> } {
  const usedBanners = new Set<string>();
  const usedLogos = new Set<string>();
  const patches: ImagePlanPatch[] = [];

  for (const b of existingBusinesses) {
    const id = String(b.id || '');
    if (!id) continue;
    const seed = seedBizMap.get(id);
    const fieldPatch: Record<string, string> = {};

    const currentBanner = normalizeImageKey(b.bannerUrl);
    if (!currentBanner || isLegacyUnmarkedSvg(currentBanner) || usedBanners.has(currentBanner)) {
      let nextBanner = seed?.bannerUrl || '';
      if (!nextBanner || usedBanners.has(nextBanner) || isLegacyUnmarkedSvg(nextBanner)) {
        nextBanner = createUniqueBusinessBannerSvgDataUrl({
          id,
          businessName: b.businessName || seed?.businessName || 'Usahawan K-Belia',
          category: b.category || seed?.category || 'Runcit & Gaya Hidup',
          district: b.district || seed?.district || 'Kota Bharu',
          tagline: b.tagline || seed?.tagline || ''
        });
      }
      fieldPatch.bannerUrl = nextBanner;
      usedBanners.add(nextBanner);
    } else {
      usedBanners.add(currentBanner);
    }

    const currentLogo = normalizeImageKey(b.logoUrl);
    if (!currentLogo || isLegacyUnmarkedSvg(currentLogo) || usedLogos.has(currentLogo)) {
      let nextLogo = seed?.logoUrl || '';
      if (!nextLogo || usedLogos.has(nextLogo) || isLegacyUnmarkedSvg(nextLogo)) {
        nextLogo = createUniqueAvatarSvgDataUrl({
          id: `${id}-logo`,
          fullName: b.ownerName || b.businessName || seed?.businessName || id,
          role: 'user',
          gender: inferGenderFromName(b.ownerName)
        });
      }
      fieldPatch.logoUrl = nextLogo;
      usedLogos.add(nextLogo);
    } else {
      usedLogos.add(currentLogo);
    }

    if (Object.keys(fieldPatch).length > 0) {
      patches.push({ docId: id, fields: fieldPatch });
    }
  }

  return { patches, usedBanners, usedLogos };
}

function buildProductImagePlan(
  existingProducts: Record<string, any>[],
  seedProdMap: Map<string, (typeof LIFELIKE_PRODUCTS)[number]>,
  businessById: Map<string, Record<string, any>>
): { patches: ImagePlanPatch[]; usedImages: Set<string> } {
  const usedImages = new Set<string>();
  const patches: ImagePlanPatch[] = [];

  for (const p of existingProducts) {
    const id = String(p.id || '');
    if (!id) continue;
    const seed = seedProdMap.get(id);
    const currentImg = normalizeImageKey(p.imageUrl);
    if (!currentImg || isLegacyUnmarkedSvg(currentImg) || usedImages.has(currentImg)) {
      let nextImg = seed?.imageUrl || '';
      if (!nextImg || usedImages.has(nextImg) || isLegacyUnmarkedSvg(nextImg)) {
        const parentBiz = businessById.get(String(p.businessId || ''));
        nextImg = createUniqueProductCardSvgDataUrl({
          id,
          productName: p.name || seed?.name || 'Produk Belia',
          businessCategory: parentBiz?.category || 'Runcit & Gaya Hidup',
          productCategory: p.category || seed?.category || 'Produk Tempatan',
          district: parentBiz?.district || 'Kelantan',
          price: Number(p.price ?? seed?.price ?? 0),
          businessName: parentBiz?.businessName || 'Usahawan K-Belia'
        });
      }
      patches.push({ docId: id, fields: { imageUrl: nextImg } });
      usedImages.add(nextImg);
    } else {
      usedImages.add(currentImg);
    }
  }

  return { patches, usedImages };
}

function syncLocalSmartAppendAndDedupe(deletedSet: Set<string>) {
  if (typeof window === 'undefined') return;
  try {
    const seedUserMap = new Map(LIFELIKE_ALL_USERS.map((u) => [u.userId, u]));
    const seedMentorMap = new Map(LIFELIKE_MENTOR_PROFILES.map((m) => [m.id, m]));
    const seedBizMap = new Map(LIFELIKE_BUSINESSES.map((b) => [b.id, b]));
    const seedProdMap = new Map(LIFELIKE_PRODUCTS.map((p) => [p.id, p]));

    // Users: keep existing admins, append missing belia + mentors, patch duplicate/empty images only
    const existingUsers = readLocalArray('kbelia_portal_users_v1');
    const existingAdminCount = existingUsers.filter((u) => u.role === 'admin').length;
    const existingUserIds = new Set(existingUsers.map((u) => String(u.userId || u.id || '')));
    const usersToAdd: Record<string, any>[] = [
      ...(existingAdminCount === 0 ? [LIFELIKE_ADMIN_USERS[0]] : []),
      ...LIFELIKE_MENTOR_USERS,
      ...LIFELIKE_BELIA_USERS
    ].filter((u) => !existingUserIds.has(u.userId) && !deletedSet.has(u.userId));
    const userPatchMap = new Map(
      buildUserImagePlan(existingUsers, seedUserMap).patches.map((pt) => [pt.docId, pt.fields])
    );
    const mergedUsers = [
      ...existingUsers.map((u) => {
        const uid = String(u.userId || u.id || '');
        const patch = userPatchMap.get(uid);
        return patch ? { ...u, ...patch } : u;
      }),
      ...usersToAdd
    ];
    localStorage.setItem('kbelia_portal_users_v1', JSON.stringify(mergedUsers));

    // Mentor profiles
    const existingMentors = readLocalArray('kbelia_mentor_profiles');
    const existingMentorIds = new Set(existingMentors.map((m) => String(m.id || '')));
    const mentorsToAdd = LIFELIKE_MENTOR_PROFILES.filter(
      (m) => !existingMentorIds.has(m.id) && !deletedSet.has(m.id)
    );
    const mentorPatchMap = new Map(
      buildMentorProfileImagePlan(existingMentors, seedMentorMap).patches.map((pt) => [pt.docId, pt.fields])
    );
    const mergedMentors = [
      ...existingMentors.map((m) => {
        const patch = mentorPatchMap.get(String(m.id || ''));
        return patch ? { ...m, ...patch } : m;
      }),
      ...mentorsToAdd
    ];
    localStorage.setItem('kbelia_mentor_profiles', JSON.stringify(mergedMentors));

    // Businesses
    const existingBiz = readLocalArray('kbelia_businesses_cache');
    const existingBizIds = new Set(existingBiz.map((b) => String(b.id || '')));
    const bizToAdd = LIFELIKE_BUSINESSES.filter(
      (b) => !existingBizIds.has(b.id) && !deletedSet.has(b.id)
    );
    const bizPatchMap = new Map(
      buildBusinessImagePlan(existingBiz, seedBizMap).patches.map((pt) => [pt.docId, pt.fields])
    );
    const mergedBiz = [
      ...existingBiz.map((b) => {
        const patch = bizPatchMap.get(String(b.id || ''));
        return patch ? { ...b, ...patch } : b;
      }),
      ...bizToAdd
    ];
    localStorage.setItem('kbelia_businesses_cache', JSON.stringify(mergedBiz));

    // Products
    const existingProd = readLocalArray('kbelia_products_cache');
    const existingProdIds = new Set(existingProd.map((p) => String(p.id || '')));
    const prodToAdd = LIFELIKE_PRODUCTS.filter(
      (p) => !existingProdIds.has(p.id) && !deletedSet.has(p.id)
    );
    const bizById = new Map(mergedBiz.map((b) => [String(b.id || ''), b]));
    const prodPatchMap = new Map(
      buildProductImagePlan(existingProd, seedProdMap, bizById).patches.map((pt) => [pt.docId, pt.fields])
    );
    const mergedProd = [
      ...existingProd.map((p) => {
        const patch = prodPatchMap.get(String(p.id || ''));
        return patch ? { ...p, ...patch } : p;
      }),
      ...prodToAdd
    ];
    localStorage.setItem('kbelia_products_cache', JSON.stringify(mergedProd));
  } catch {
    // ignore localStorage quota errors
  }
}

/**
 * Smart non-destructive sync:
 * 1. Reads existing Firestore records once (users, mentor_profiles, businesses, products).
 * 2. Keeps ALL existing admin accounts & existing non-image fields untouched.
 * 3. Appends ONLY missing belia (100), mentors (10), businesses (100), and products (126).
 * 4. Replaces duplicate or empty image URLs on existing records with unique images ONLY (no other fields touched).
 */
export async function syncMissingAndDedupeImagesToFirebase(options: {
  onProgress?: (progress: SeedProgressInfo) => void;
} = {}): Promise<SmartSyncResult> {
  const { onProgress } = options;
  const deletedSet = new Set(getDeletedIds());

  try {
    syncLocalSmartAppendAndDedupe(deletedSet);

    if (!auth.currentUser) {
      await ensureAnonSessionIfEnabled();
    }
    const currentUser = auth.currentUser;
    if (!currentUser) {
      broadcastSyncUpdate('all');
      return {
        ok: true,
        addedUsers: 0,
        addedMentors: 0,
        addedBusinesses: 0,
        addedProducts: 0,
        updatedDuplicateImages: 0,
        keptAdmins: readLocalArray('kbelia_portal_users_v1').filter((u) => u.role === 'admin').length,
        keptExisting: readLocalArray('kbelia_portal_users_v1').length,
        mode: 'local'
      };
    }

    const now = new Date().toISOString();
    const prodAuth = isProductionAuthenticated();
    const seedUserMap = new Map(LIFELIKE_ALL_USERS.map((u) => [u.userId, u]));
    const seedMentorMap = new Map(LIFELIKE_MENTOR_PROFILES.map((m) => [m.id, m]));
    const seedBizMap = new Map(LIFELIKE_BUSINESSES.map((b) => [b.id, b]));
    const seedProdMap = new Map(LIFELIKE_PRODUCTS.map((p) => [p.id, p]));

    onProgress?.({ stage: 'Membaca rekod sedia ada dari Firebase...', completed: 0, total: 4 });

    let existingUsers: Record<string, any>[] = [];
    let existingMentors: Record<string, any>[] = [];
    let existingBusinesses: Record<string, any>[] = [];
    let existingProducts: Record<string, any>[] = [];

    const existingDemoDocs = new Map<string, DemoSyncDoc<Record<string, any>>>();

    const extractDemoDocs = (snap: any, prefix: string): Record<string, any>[] => {
      const rows: Record<string, any>[] = [];
      if (!snap) return rows;
      snap.forEach((d: any) => {
        const data = d.data() as DemoSyncDoc<Record<string, any>>;
        existingDemoDocs.set(d.id, data);
        if (data && !data.deleted && data.payload) {
          rows.push({
            ...data.payload,
            id: data.payload.id || String(d.id).replace(`${prefix}__`, '')
          });
        }
      });
      return rows;
    };

    if (prodAuth) {
      try {
        const primaryTargets = [
          query(collection(db, 'users'), limit(500)),
          query(collection(db, 'mentor_profiles'), limit(100)),
          query(collection(db, 'businesses'), limit(500)),
          query(collection(db, 'products'), limit(500))
        ];
        const [usersSnap, mentorsSnap, bizSnap, prodSnap] = await mapWithConcurrency(
          primaryTargets,
          3,
          (qRef) => getDocs(qRef)
        );
        const demoMirrorTargets = [
          query(collection(db, 'demo_sync'), where('entityType', '==', 'user_account'), limit(300)),
          query(collection(db, 'demo_sync'), where('entityType', '==', 'mentor'), limit(100)),
          query(collection(db, 'demo_sync'), where('entityType', '==', 'business'), limit(300)),
          query(collection(db, 'demo_sync'), where('entityType', '==', 'product'), limit(350))
        ];
        const [dUsers, dMentors, dBiz, dProd] = await mapWithConcurrency(
          demoMirrorTargets,
          2,
          (qRef) => getDocs(qRef).catch(() => null)
        );
        reportFirestoreOnline();
        existingUsers = usersSnap.docs.map((d) => ({ id: d.id, userId: d.data()?.userId || d.id, ...d.data() }));
        existingMentors = mentorsSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
        existingBusinesses = bizSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
        existingProducts = prodSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
        extractDemoDocs(dUsers, 'user_account');
        extractDemoDocs(dMentors, 'mentor');
        extractDemoDocs(dBiz, 'business');
        extractDemoDocs(dProd, 'product');
      } catch (err) {
        if (isFirestoreNetworkError(err)) reportFirestoreOffline();
        logFirestoreSyncError(err, OperationType.LIST, 'users|mentor_profiles|businesses|products');
        throw err;
      }
    } else {
      try {
        const demoTargets = [
          query(collection(db, 'demo_sync'), where('entityType', '==', 'user_account'), limit(300)),
          query(collection(db, 'demo_sync'), where('entityType', '==', 'mentor'), limit(100)),
          query(collection(db, 'demo_sync'), where('entityType', '==', 'business'), limit(300)),
          query(collection(db, 'demo_sync'), where('entityType', '==', 'product'), limit(350))
        ];
        const [dUsers, dMentors, dBiz, dProd] = await mapWithConcurrency(
          demoTargets,
          2,
          (qRef) => getDocs(qRef)
        );
        reportFirestoreOnline();
        existingUsers = extractDemoDocs(dUsers, 'user_account');
        existingMentors = extractDemoDocs(dMentors, 'mentor');
        existingBusinesses = extractDemoDocs(dBiz, 'business');
        existingProducts = extractDemoDocs(dProd, 'product');
      } catch (err) {
        if (isFirestoreNetworkError(err)) reportFirestoreOffline();
        logFirestoreSyncError(err, OperationType.LIST, 'demo_sync');
        throw err;
      }
    }

    onProgress?.({ stage: 'Mengenal pasti rekod baharu & gambar pendua...', completed: 2, total: 4 });

    const existingUserIds = new Set(existingUsers.map((u) => String(u.userId || u.id || '')));
    const existingAdminCount = existingUsers.filter((u) => u.role === 'admin').length;
    const existingMentorProfileIds = new Set(existingMentors.map((m) => String(m.id || '')));
    const existingBizIds = new Set(existingBusinesses.map((b) => String(b.id || '')));
    const existingProdIds = new Set(existingProducts.map((p) => String(p.id || '')));

    // 1. Plan image-only deduplication updates for EXISTING records
    const userImgPlan = buildUserImagePlan(existingUsers, seedUserMap);
    const mentorImgPlan = buildMentorProfileImagePlan(existingMentors, seedMentorMap);
    const bizImgPlan = buildBusinessImagePlan(existingBusinesses, seedBizMap);
    const bizMapAll = new Map<string, Record<string, any>>();
    for (const b of existingBusinesses) bizMapAll.set(String(b.id || ''), b);
    for (const b of LIFELIKE_BUSINESSES) {
      if (!bizMapAll.has(b.id)) bizMapAll.set(b.id, b);
    }
    const prodImgPlan = buildProductImagePlan(existingProducts, seedProdMap, bizMapAll);

    // 2. Plan MISSING records (keep existing admins untouched; only add admin-nabil-01 if zero admins exist)
    const missingUsers: UserProfile[] = [
      ...(existingAdminCount === 0 ? [LIFELIKE_ADMIN_USERS[0]] : []),
      ...LIFELIKE_MENTOR_USERS,
      ...LIFELIKE_BELIA_USERS
    ].filter((u) => !existingUserIds.has(u.userId) && !deletedSet.has(u.userId));

    const missingMentors = LIFELIKE_MENTOR_PROFILES.filter(
      (m) => !existingMentorProfileIds.has(m.id) && !deletedSet.has(m.id)
    );
    const missingBusinesses = LIFELIKE_BUSINESSES.filter(
      (b) => !existingBizIds.has(b.id) && !deletedSet.has(b.id)
    );
    const missingProducts = LIFELIKE_PRODUCTS.filter(
      (p) => !existingProdIds.has(p.id) && !deletedSet.has(p.id)
    );

    // Ensure newly appended records don't collide with any existing custom images already kept
    const prepareUniqueNewUser = (u: UserProfile): UserProfile => {
      let avatarUrl = u.avatarUrl || '';
      if (!avatarUrl || userImgPlan.usedAvatars.has(avatarUrl)) {
        avatarUrl = createUniqueAvatarSvgDataUrl({
          id: `${u.userId}-new`,
          fullName: u.fullName,
          role: u.role === 'admin' ? 'admin' : u.role === 'mentor' ? 'mentor' : 'user',
          gender: inferGenderFromName(u.fullName)
        });
      }
      userImgPlan.usedAvatars.add(avatarUrl);
      let logoUrl = u.logoUrl;
      if (logoUrl && userImgPlan.usedLogos.has(logoUrl)) {
        logoUrl = avatarUrl;
      }
      if (logoUrl) userImgPlan.usedLogos.add(logoUrl);
      return { ...u, avatarUrl, ...(logoUrl ? { logoUrl } : {}) };
    };

    const prepareUniqueNewMentor = (m: (typeof LIFELIKE_MENTOR_PROFILES)[number]) => {
      let avatarUrl = m.avatarUrl || '';
      if (!avatarUrl || mentorImgPlan.usedAvatars.has(avatarUrl)) {
        avatarUrl = createUniqueAvatarSvgDataUrl({
          id: `${m.id}-new`,
          fullName: m.name,
          role: 'mentor',
          gender: inferGenderFromName(m.name)
        });
      }
      mentorImgPlan.usedAvatars.add(avatarUrl);
      return { ...m, avatarUrl };
    };

    const prepareUniqueNewBiz = (b: (typeof LIFELIKE_BUSINESSES)[number]) => {
      let bannerUrl = b.bannerUrl || '';
      if (!bannerUrl || bizImgPlan.usedBanners.has(bannerUrl)) {
        bannerUrl = createUniqueBusinessBannerSvgDataUrl({
          id: `${b.id}-new`,
          businessName: b.businessName,
          category: b.category,
          district: b.district,
          tagline: b.tagline
        });
      }
      bizImgPlan.usedBanners.add(bannerUrl);
      let logoUrl = b.logoUrl || '';
      if (!logoUrl || bizImgPlan.usedLogos.has(logoUrl)) {
        logoUrl = createUniqueAvatarSvgDataUrl({
          id: `${b.id}-logo-new`,
          fullName: b.ownerName || b.businessName,
          role: 'user',
          gender: inferGenderFromName(b.ownerName)
        });
      }
      bizImgPlan.usedLogos.add(logoUrl);
      return { ...b, bannerUrl, logoUrl };
    };

    const prepareUniqueNewProd = (p: (typeof LIFELIKE_PRODUCTS)[number]) => {
      let imageUrl = p.imageUrl || '';
      if (!imageUrl || prodImgPlan.usedImages.has(imageUrl)) {
        const parentBiz = bizMapAll.get(p.businessId);
        imageUrl = createUniqueProductCardSvgDataUrl({
          id: `${p.id}-new`,
          productName: p.name,
          businessCategory: parentBiz?.category || 'Runcit & Gaya Hidup',
          productCategory: p.category,
          district: parentBiz?.district || 'Kelantan',
          price: p.price,
          businessName: parentBiz?.businessName || 'Usahawan K-Belia'
        });
      }
      prodImgPlan.usedImages.add(imageUrl);
      return { ...p, imageUrl };
    };

    const ops: BatchWriteOp[] = [];
    const pushDemoSyncDoc = (entityType: SyncEntityType, recordId: string, rawPayload: Record<string, any>) => {
      const syncId = sanitizeSyncId(`${entityType}__${recordId}`);
      const cleaned = stripSensitiveDemoFields(rawPayload);
      const docData: DemoSyncDoc<Record<string, any>> = {
        id: syncId,
        entityType,
        actorId: currentUser.uid,
        scope: 'demo',
        payload: {
          ...cleaned,
          id: (cleaned as any).id || recordId,
          updatedAt: now
        },
        deleted: false,
        updatedAt: now
      };
      ops.push({ collectionName: 'demo_sync', docId: syncId, data: docData, merge: true });
    };

    const pushDemoImagePatch = (
      entityType: SyncEntityType,
      recordId: string,
      existingPrimary: Record<string, any> | undefined,
      fields: Record<string, string>
    ) => {
      const syncId = sanitizeSyncId(`${entityType}__${recordId}`);
      const existingDemo = existingDemoDocs.get(syncId);
      const basePayload = existingDemo?.payload || existingPrimary || {};
      const cleaned = stripSensitiveDemoFields({ ...basePayload, ...fields, id: recordId, updatedAt: now });
      ops.push({
        collectionName: 'demo_sync',
        docId: syncId,
        data: {
          id: syncId,
          entityType,
          actorId: currentUser.uid,
          scope: 'demo',
          payload: cleaned,
          deleted: false,
          updatedAt: now
        },
        merge: true
      });
    };

    const userById = new Map(existingUsers.map((u) => [String(u.userId || u.id || ''), u]));
    const mentorById = new Map(existingMentors.map((m) => [String(m.id || ''), m]));
    const prodById = new Map(existingProducts.map((p) => [String(p.id || ''), p]));

    // Append missing records
    for (const rawU of missingUsers) {
      const u = prepareUniqueNewUser(rawU);
      pushDemoSyncDoc('user_account', u.userId, { ...u, id: u.userId });
      if (prodAuth) {
        ops.push({ collectionName: 'users', docId: u.userId, data: sanitizeFirestoreUser(u), merge: true });
      }
    }
    for (const rawM of missingMentors) {
      const m = prepareUniqueNewMentor(rawM);
      pushDemoSyncDoc('mentor', m.id, m);
      if (prodAuth) {
        ops.push({ collectionName: 'mentor_profiles', docId: m.id, data: stripUndefined(m), merge: true });
      }
    }
    for (const rawB of missingBusinesses) {
      const b = prepareUniqueNewBiz(rawB);
      pushDemoSyncDoc('business', b.id, b);
      if (prodAuth) {
        ops.push({ collectionName: 'businesses', docId: b.id, data: stripUndefined(b), merge: true });
      }
    }
    for (const rawP of missingProducts) {
      const p = prepareUniqueNewProd(rawP);
      pushDemoSyncDoc('product', p.id, p);
      if (prodAuth) {
        ops.push({ collectionName: 'products', docId: p.id, data: stripUndefined(p), merge: true });
      }
    }

    // Apply image-ONLY patches to existing duplicate/empty docs
    for (const pt of userImgPlan.patches) {
      pushDemoImagePatch('user_account', pt.docId, userById.get(pt.docId), pt.fields);
      if (prodAuth) {
        ops.push({
          collectionName: 'users',
          docId: pt.docId,
          data: { ...pt.fields, updatedAt: now },
          merge: true
        });
      }
    }
    for (const pt of mentorImgPlan.patches) {
      pushDemoImagePatch('mentor', pt.docId, mentorById.get(pt.docId), pt.fields);
      if (prodAuth) {
        ops.push({
          collectionName: 'mentor_profiles',
          docId: pt.docId,
          data: { ...pt.fields, updatedAt: now },
          merge: true
        });
      }
    }
    for (const pt of bizImgPlan.patches) {
      pushDemoImagePatch('business', pt.docId, bizMapAll.get(pt.docId), pt.fields);
      if (prodAuth) {
        ops.push({
          collectionName: 'businesses',
          docId: pt.docId,
          data: { ...pt.fields, updatedAt: now },
          merge: true
        });
      }
    }
    for (const pt of prodImgPlan.patches) {
      pushDemoImagePatch('product', pt.docId, prodById.get(pt.docId), pt.fields);
      if (prodAuth) {
        ops.push({
          collectionName: 'products',
          docId: pt.docId,
          data: { ...pt.fields, updatedAt: now },
          merge: true
        });
      }
    }

    const totalPatches =
      userImgPlan.patches.length +
      mentorImgPlan.patches.length +
      bizImgPlan.patches.length +
      prodImgPlan.patches.length;

    if (ops.length > 0) {
      onProgress?.({
        stage: `Menyegerak ${ops.length} perubahan ke Firebase...`,
        completed: 0,
        total: ops.length
      });
      await commitBatchedWrites(ops, (written) => {
        onProgress?.({
          stage: 'Menyimpan rekod baharu & gambar unik...',
          completed: written,
          total: ops.length
        });
      });
    }

    try {
      if (prodAuth) localStorage.setItem(PROD_FIREBASE_SEED_FLAG, 'true');
      localStorage.setItem(DEMO_FIREBASE_SEED_FLAG, 'true');
    } catch {
      // ignore
    }

    broadcastSyncUpdate('all');

    return {
      ok: true,
      addedUsers: missingUsers.length,
      addedMentors: missingMentors.length,
      addedBusinesses: missingBusinesses.length,
      addedProducts: missingProducts.length,
      updatedDuplicateImages: totalPatches,
      keptAdmins: existingAdminCount,
      keptExisting: existingUsers.length,
      mode: prodAuth ? 'production' : 'demo'
    };
  } catch (error: any) {
    logFirestoreSyncError(error, OperationType.WRITE, 'users|mentor_profiles|businesses|products|demo_sync');
    const code = String(error?.code || '');
    const friendlyError =
      code === 'permission-denied'
        ? 'Akses ditolak oleh peraturan Firebase. Pastikan anda log masuk sebagai Admin.'
        : code === 'resource-exhausted'
          ? 'Kuota Firebase telah mencapai had sementara. Sila cuba semula sebentar lagi.'
          : error?.message || 'Ralat menyegerak data & gambar unik ke Firebase.';
    return {
      ok: false,
      addedUsers: 0,
      addedMentors: 0,
      addedBusinesses: 0,
      addedProducts: 0,
      updatedDuplicateImages: 0,
      keptAdmins: 0,
      keptExisting: 0,
      mode: 'local',
      error: friendlyError
    };
  }
}

let activeDemoSeedPromise: Promise<boolean> | null = null;

export async function ensureDemoFirebaseSeeded(): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  if (activeDemoSeedPromise) return activeDemoSeedPromise;

  activeDemoSeedPromise = (async () => {
    try {
      syncLocalSmartAppendAndDedupe(new Set(getDeletedIds()));

      if (!auth.currentUser) {
        const ok = await ensureAnonSessionIfEnabled();
        if (!ok) return false;
      }

      const [user100Marker, mentor10Marker, mediaPackMarker, mediaRevisionMarker] = await Promise.all([
        getDoc(doc(db, 'demo_sync', 'user_account__belia-100')).catch(() => null),
        getDoc(doc(db, 'demo_sync', 'mentor__mentor-10')).catch(() => null),
        getDoc(doc(db, 'demo_sync', 'settings__media_pack_0')).catch(() => null),
        getDoc(doc(db, 'demo_sync', 'settings__media_revision')).catch(() => null)
      ]);

      const packRevision = mediaPackMarker?.exists() ? mediaPackMarker.data()?.payload?.revision : undefined;
      const revMarkerVal = mediaRevisionMarker?.exists() ? mediaRevisionMarker.data()?.payload?.revision : undefined;
      const belia100Avatar = String(user100Marker?.data()?.payload?.avatarUrl || '');
      const hasUniqueVisuals = isUniqueGeneratedSvgUrl(belia100Avatar);

      if (
        user100Marker?.exists() &&
        mentor10Marker?.exists() &&
        hasUniqueVisuals &&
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

      if (!mediaPackMarker?.exists() || revMarkerVal !== MEDIA_SYNC_REVISION || packRevision !== MEDIA_SYNC_REVISION) {
        const result = await seedAllFirebaseDemoData({ forceRefresh: false });
        return result.ok;
      }

      const syncResult = await syncMissingAndDedupeImagesToFirebase();
      return syncResult.ok;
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
