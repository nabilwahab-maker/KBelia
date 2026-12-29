import React, { useState, useEffect } from 'react';
import { Inbox } from 'lucide-react';
import {
  BusinessListing,
  CapsuleBooking,
  GrantApplication,
  MaintenanceTicket,
  MentoringLogEntry,
  MentorshipRegistration,
  PortalSettings,
  YouthNotification,
  MerchantSubTab,
  AdminSubTab,
  MentorSubTab
} from '../types';
import {
  getStoredNotifications,
  markNotificationReadStatus,
  subscribeNotifications
} from '../services/notificationStore';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { Tooltip } from './MotionPrimitives';
import { useModalDismiss } from '../hooks/useModalDismiss';
import { localizeNotificationDisplay, localizeSlotDisplay } from '../utils/i18nHelpers';
import type { KioskPageView } from './KioskBookingPage';

export interface HeaderNotificationContext {
  myBookings?: CapsuleBooking[];
  myGrants?: GrantApplication[];
  myMentorships?: MentorshipRegistration[];
  bookings?: CapsuleBooking[];
  grantApplications?: GrantApplication[];
  maintenanceTickets?: MaintenanceTicket[];
  businesses?: BusinessListing[];
  mentorshipRegistrations?: MentorshipRegistration[];
  portalSettings?: PortalSettings;
  mentorId?: string;
}

interface NotificationDropdownProps {
  onNavigateTab?: (tab: string) => void;
  onSelectMerchantSubTab?: (sub: MerchantSubTab) => void;
  onSelectAdminSubTab?: (sub: AdminSubTab) => void;
  onSelectMentorSubTab?: (sub: MentorSubTab) => void;
  onSelectKioskView?: (view: KioskPageView) => void;
  smartContext?: HeaderNotificationContext;
}

const SMART_READ_STORAGE_KEY = 'kbelia_smart_alerts_read_v1';

const computeRemainingDays = (startDate?: string, durationMonths = 6): number | null => {
  if (!startDate) return null;
  const start = new Date(startDate);
  if (Number.isNaN(start.getTime())) return null;
  const end = new Date(start);
  end.setMonth(end.getMonth() + (durationMonths || 6));
  const diffMs = end.getTime() - Date.now();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
};

const ageInDays = (iso?: string): number => {
  if (!iso) return 0;
  const ms = new Date(iso).getTime();
  if (Number.isNaN(ms)) return 0;
  return Math.max(0, Math.floor((Date.now() - ms) / (1000 * 60 * 60 * 24)));
};

const formatRelativeHoursMinutes = (diffMs: number, isEn: boolean): string => {
  const safeMs = Math.max(0, diffMs);
  const mins = Math.floor(safeMs / 60000);
  if (mins < 1) return isEn ? 'Just now' : 'Baru sahaja';
  if (mins < 60) return isEn ? `${mins} min ago` : `${mins} minit yang lalu`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return isEn ? `${hours} ${hours === 1 ? 'hour' : 'hours'} ago` : `${hours} jam yang lalu`;
  const days = Math.floor(hours / 24);
  if (days < 30) return isEn ? `${days} ${days === 1 ? 'day' : 'days'} ago` : `${days} hari yang lalu`;
  const months = Math.floor(days / 30);
  return isEn ? `${months} ${months === 1 ? 'month' : 'months'} ago` : `${months} bulan yang lalu`;
};

const formatNotificationTitle = (rawTitle: string): string => {
  return (rawTitle || '')
    .replace(/\s*\([^)]*\)/g, '')
    .replace(/\bCAP-[A-Z0-9-]+\b/gi, '')
    .replace(/\bSesi\s+\d{4}\b/gi, '')
    .replace(/\bRM\s?[\d,]+\b/gi, '')
    .replace(/\b20\d{2}\b/g, '')
    .replace(/\s*[:\-–]\s*$/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
};

const formatNotificationTimestamp = (
  item: YouthNotification,
  isEn: boolean,
  index: number
): string => {
  const raw = (item.timestamp || '').trim();
  const nonTimeStatuses = new Set([
    'Tamat',
    'Expired',
    'Action Required',
    'Tindakan Diperlukan',
    'Pending',
    'Menunggu',
    'Perlu Log',
    'Queue',
    'Barisan',
    'Verify',
    'Sah',
    'SLA >3h',
    '<=14h',
    'System Alert',
    'Makluman Sistem'
  ]);

  // Smart alerts use staggered relative hours when no recent live ISO timestamp exists
  if (item.id.startsWith('smart-') || nonTimeStatuses.has(raw) || /^\d+d$/i.test(raw)) {
    const parsedUpdated = item.updatedAt ? new Date(item.updatedAt).getTime() : NaN;
    if (!Number.isNaN(parsedUpdated)) {
      const diff = Date.now() - parsedUpdated;
      if (diff >= 60 * 60 * 1000 && diff <= 48 * 60 * 60 * 1000) {
        return formatRelativeHoursMinutes(diff, isEn);
      }
    }
    const hoursAgo = Math.max(1, index + 1);
    return isEn
      ? `${hoursAgo} ${hoursAgo === 1 ? 'hour' : 'hours'} ago`
      : `${hoursAgo} jam yang lalu`;
  }

  // Convert static Malay relative strings like "1 jam yang lalu", "1 hari lepas", "2 jam lepas"
  const legacyMatch = raw.match(/^(\d+)\s+(minit|jam|hari)\s+(?:lepas|yang lalu)$/i);
  if (legacyMatch) {
    const count = Number(legacyMatch[1]);
    const unit = legacyMatch[2].toLowerCase();
    if (isEn) {
      const enUnit =
        unit === 'minit'
          ? 'min'
          : unit === 'jam'
          ? count === 1
            ? 'hour'
            : 'hours'
          : count === 1
          ? 'day'
          : 'days';
      return `${count} ${enUnit} ago`;
    }
    return `${count} ${unit} yang lalu`;
  }

  if (/^baru sahaja$/i.test(raw)) {
    return isEn ? 'Just now' : 'Baru sahaja';
  }

  // ISO timestamp string
  const isoSource = /^\d{4}-\d{2}-\d{2}T/.test(raw) ? raw : item.updatedAt;
  if (isoSource) {
    const ms = new Date(isoSource).getTime();
    if (!Number.isNaN(ms)) {
      const diff = Date.now() - ms;
      // Seeded historical dates (>7 days old) map cleanly to 1-2 hours ago for fresh demo UX
      if (item.id.startsWith('notif-') && diff > 7 * 24 * 60 * 60 * 1000) {
        const hoursAgo = Math.max(1, index + 1);
        return isEn
          ? `${hoursAgo} ${hoursAgo === 1 ? 'hour' : 'hours'} ago`
          : `${hoursAgo} jam yang lalu`;
      }
      return formatRelativeHoursMinutes(diff, isEn);
    }
  }

  const hoursAgo = Math.max(1, index + 1);
  return isEn
    ? `${hoursAgo} ${hoursAgo === 1 ? 'hour' : 'hours'} ago`
    : `${hoursAgo} jam yang lalu`;
};

const inferNotificationTarget = (
  n: YouthNotification,
  isAdmin: boolean,
  isMentor: boolean
): string => {
  if (n.actionTab && n.actionTab !== 'home') {
    return n.actionTab;
  }
  const text = `${n.title} ${n.message}`.toLowerCase();
  if (isAdmin) {
    if (text.includes('sewa') || text.includes('kiosk') || text.includes('kontrak')) return 'admin:bookings';
    if (text.includes('berita') || text.includes('news')) return 'news';
    if (text.includes('komuniti') || text.includes('community')) return 'community';
    return 'admin:queue';
  }
  if (isMentor) {
    if (text.includes('logbook') || text.includes('minit')) return 'mentor:logbook';
    if (text.includes('geran') || text.includes('grant')) return 'mentor:readiness';
    if (text.includes('sesi') || text.includes('jadual') || text.includes('klinik')) return 'mentor:sessions';
    return 'mentor:overview';
  }
  if (text.includes('perjanjian') || text.includes('bil sewa') || text.includes('tempoh sewa')) {
    return 'academic:manage';
  }
  if (text.includes('kiosk') || text.includes('kapsul')) return 'academic';
  if (text.includes('geran') || text.includes('grant') || text.includes('modal')) return 'ceed';
  if (text.includes('mentor') || text.includes('bimbingan') || text.includes('klinik')) return 'mentorship';
  if (text.includes('karnival') || text.includes('acara') || text.includes('event')) return 'events';
  if (text.includes('berita') || text.includes('news')) return 'news';
  if (text.includes('komuniti') || text.includes('forum')) return 'community';
  return 'merchant';
};

export const NotificationDropdown: React.FC<NotificationDropdownProps> = ({
  onNavigateTab,
  onSelectMerchantSubTab,
  onSelectAdminSubTab,
  onSelectMentorSubTab,
  onSelectKioskView,
  smartContext
}) => {
  const { user, userProfile, isAdmin, isDemoSession } = useAuth();
  const { language } = useLanguage();
  const isEn = language === 'en';
  const isMentor = userProfile?.role === 'mentor';

  const [isOpen, setIsOpen] = useState(false);
  useModalDismiss(isOpen, () => setIsOpen(false));
  const [notifications, setNotifications] = useState<YouthNotification[]>(getStoredNotifications);
  const [readSmartIds, setReadSmartIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(SMART_READ_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return [];
  });

  useEffect(() => {
    const unsub = subscribeNotifications(
      {
        uid: user?.uid,
        isAdmin,
        isMentor,
        isDemoSession
      },
      (updatedList) => {
        setNotifications(updatedList);
      }
    );
    return () => unsub();
  }, [user?.uid, isAdmin, isMentor, isDemoSession]);

  const smartAlerts = React.useMemo<YouthNotification[]>(() => {
    if (!smartContext) return [];
    const alerts: YouthNotification[] = [];
    const readSet = new Set(readSmartIds);
    const makeStaggeredIso = (hoursBack: number) =>
      new Date(Date.now() - hoursBack * 60 * 60 * 1000).toISOString();

    if (!isAdmin && smartContext.portalSettings?.systemStatus === 'maintenance') {
      const id = 'smart-system-maintenance';
      alerts.push({
        id,
        title: isEn ? 'System Maintenance Active' : 'Penyelenggaraan Sistem Aktif',
        message:
          smartContext.portalSettings.portalAnnouncement?.trim() ||
          (isEn
            ? 'New applications are temporarily paused during maintenance.'
            : 'Permohonan baharu ditutup sementara sepanjang penyelenggaraan.'),
        category: 'announcement',
        senderRole: 'system',
        targetRole: 'all',
        targetUserId: '',
        timestamp: '',
        isRead: readSet.has(id),
        actionTab: isMentor ? 'mentor' : 'merchant',
        updatedAt: makeStaggeredIso(1)
      });
    }

    if (!isAdmin && !isMentor) {
      const approvedBookings = (smartContext.myBookings || []).filter((b) => b.status === 'approved');
      approvedBookings.forEach((b) => {
        const localizedHub = b.hubLocation
          ? localizeSlotDisplay(
              {
                id: b.slotId || '',
                code: b.slotCode || '',
                name: b.hubLocation,
                hubLocation: b.hubLocation,
                district: 'Kota Bharu',
                size: '20 kaki x 10 kaki',
                dailyRate: 0,
                monthlyRate: b.monthlyRate || 150,
                status: 'occupied',
                amenities: []
              },
              language
            ).hubLocation
          : b.hubLocation;

        if (b.paymentStatus !== 'paid') {
          const id = `smart-rent-unpaid-${b.id}`;
          alerts.push({
            id,
            title: isEn ? 'Kiosk Rent Payment Due' : 'Bil Sewa Kiosk Perlu Dibayar',
            message: isEn
              ? `Monthly rent RM ${Number(b.monthlyRate || 150).toLocaleString()} for ${localizedHub} is awaiting payment.`
              : `Sewa bulanan RM ${Number(b.monthlyRate || 150).toLocaleString()} di ${b.hubLocation} menunggu bayaran.`,
            category: 'reminder',
            senderRole: 'system',
            targetRole: 'youth',
            targetUserId: user?.uid || '',
            timestamp: '',
            isRead: readSet.has(id),
            actionTab: 'academic:manage',
            updatedAt: makeStaggeredIso(1)
          });
        } else if (!b.tenancySigned) {
          const id = `smart-tenancy-sign-${b.id}`;
          alerts.push({
            id,
            title: isEn ? 'Sign Tenancy Agreement' : 'Sahkan Perjanjian Kiosk',
            message: isEn
              ? `Digital tenancy agreement for ${localizedHub} is ready for signature.`
              : `Perjanjian digital kiosk di ${b.hubLocation} sedia untuk disahkan.`,
            category: 'status',
            senderRole: 'system',
            targetRole: 'youth',
            targetUserId: user?.uid || '',
            timestamp: '',
            isRead: readSet.has(id),
            actionTab: 'academic:manage',
            updatedAt: makeStaggeredIso(2)
          });
        }
        const remaining = computeRemainingDays(b.startDate, b.durationMonths);
        if (remaining !== null && remaining <= 14) {
          const id = `smart-rent-expiring-${b.id}`;
          alerts.push({
            id,
            title: isEn ? 'Kiosk Lease Ending Soon' : 'Tempoh Sewa Kiosk Hampir Tamat',
            message:
              remaining <= 0
                ? isEn
                  ? `Lease term for ${localizedHub} has reached its end date.`
                  : `Tempoh sewa kiosk di ${b.hubLocation} telah tamat.`
                : isEn
                  ? `${remaining} days remaining on your ${localizedHub} lease.`
                  : `Baki ${remaining} hari lagi bagi sewa di ${b.hubLocation}.`,
            category: 'reminder',
            senderRole: 'system',
            targetRole: 'youth',
            targetUserId: user?.uid || '',
            timestamp: '',
            isRead: readSet.has(id),
            actionTab: 'academic:manage',
            updatedAt: makeStaggeredIso(1)
          });
        }
      });
    }

    if (isMentor) {
      const regs = smartContext.mentorshipRegistrations || [];
      let mentorLogs: MentoringLogEntry[] = [];
      try {
        const rawLogs = localStorage.getItem('kbelia_mentor_logs_v1');
        if (rawLogs) {
          const parsed = JSON.parse(rawLogs);
          if (Array.isArray(parsed)) mentorLogs = parsed;
        }
      } catch {
        // ignore
      }
      const unloggedCompleted = regs.filter(
        (r) =>
          r.status === 'completed' &&
          !mentorLogs.some(
            (l) =>
              (!smartContext.mentorId || l.mentorId === smartContext.mentorId) &&
              l.businessName?.trim().toLowerCase() === r.businessName?.trim().toLowerCase()
          )
      );
      if (unloggedCompleted.length > 0) {
        const id = `smart-mentor-unlogged-${unloggedCompleted.length}`;
        alerts.push({
          id,
          title: isEn ? 'Completed Sessions Need Logbook' : 'Sesi Selesai Perlukan Logbook',
          message: isEn
            ? `Record coaching minutes for ${unloggedCompleted[0].entrepreneurName}.`
            : `Rekodkan minit bimbingan bagi ${unloggedCompleted[0].entrepreneurName}.`,
          category: 'reminder',
          senderRole: 'system',
          targetRole: 'mentor',
          targetUserId: user?.uid || '',
          timestamp: '',
          isRead: readSet.has(id),
          actionTab: 'mentor:logbook',
          updatedAt: makeStaggeredIso(1)
        });
      }

      const grantsNeedingEndorsement = (smartContext.grantApplications || []).filter(
        (g) => g.status === 'pending' && !g.mentorEndorsed
      );
      if (grantsNeedingEndorsement.length > 0) {
        const id = `smart-mentor-grants-${grantsNeedingEndorsement.length}`;
        alerts.push({
          id,
          title: isEn ? 'Grants Awaiting Mentor Support' : 'Geran Menunggu Sokongan Mentor',
          message: isEn
            ? `Review grant readiness for ${grantsNeedingEndorsement[0].businessName}.`
            : `Semak kesediaan geran ${grantsNeedingEndorsement[0].businessName}.`,
          category: 'status',
          senderRole: 'system',
          targetRole: 'mentor',
          targetUserId: user?.uid || '',
          timestamp: '',
          isRead: readSet.has(id),
          actionTab: 'mentor:readiness',
          updatedAt: makeStaggeredIso(2)
        });
      }
    }

    if (isAdmin) {
      const overdueBookings = (smartContext.bookings || []).filter(
        (b) => b.status === 'pending' && ageInDays(b.createdAt) > 3
      );
      const overdueGrants = (smartContext.grantApplications || []).filter(
        (g) => g.status === 'pending' && ageInDays(g.createdAt) > 3
      );
      const overdueTickets = (smartContext.maintenanceTickets || []).filter(
        (t) => t.status !== 'resolved' && ageInDays(t.createdAt) > 3
      );
      const unapprovedBiz = (smartContext.businesses || []).filter((b) => !b.isApproved);
      const slaTotal = overdueBookings.length + overdueGrants.length + overdueTickets.length;

      if (slaTotal > 0) {
        const id = `smart-admin-sla-${slaTotal}`;
        alerts.push({
          id,
          title: isEn ? 'Pending Items Over 3 Days' : 'Rekod Melebihi 3 Hari',
          message: isEn
            ? `${overdueBookings.length} kiosk, ${overdueGrants.length} grant, and ${overdueTickets.length} facility items awaiting review.`
            : `${overdueBookings.length} kiosk, ${overdueGrants.length} geran, dan ${overdueTickets.length} aduan menunggu semakan.`,
          category: 'reminder',
          senderRole: 'system',
          targetRole: 'admin',
          targetUserId: '',
          timestamp: '',
          isRead: readSet.has(id),
          actionTab: 'admin:queue',
          updatedAt: makeStaggeredIso(1)
        });
      }

      if (unapprovedBiz.length > 0) {
        const id = `smart-admin-unapproved-biz-${unapprovedBiz.length}`;
        alerts.push({
          id,
          title: isEn ? 'Businesses Pending Verification' : 'Perniagaan Menunggu Pengesahan',
          message: isEn
            ? `${unapprovedBiz[0].businessName} awaits directory verification.`
            : `${unapprovedBiz[0].businessName} menunggu pengesahan direktori.`,
          category: 'status',
          senderRole: 'system',
          targetRole: 'admin',
          targetUserId: '',
          timestamp: '',
          isRead: readSet.has(id),
          actionTab: 'admin:queue',
          updatedAt: makeStaggeredIso(2)
        });
      }

      const expiringContracts = (smartContext.bookings || []).filter((b) => {
        if (b.status !== 'approved') return false;
        const rem = computeRemainingDays(b.startDate, b.durationMonths);
        return rem !== null && rem <= 14;
      });
      if (expiringContracts.length > 0) {
        const id = `smart-admin-expiring-${expiringContracts.length}`;
        alerts.push({
          id,
          title: isEn ? 'Kiosk Leases Ending Soon' : 'Kontrak Kiosk Hampir Tamat',
          message: isEn
            ? `${expiringContracts[0].businessName} requires renewal or handover check.`
            : `${expiringContracts[0].businessName} hampir tamat tempoh sewaan.`,
          category: 'reminder',
          senderRole: 'system',
          targetRole: 'admin',
          targetUserId: '',
          timestamp: '',
          isRead: readSet.has(id),
          actionTab: 'admin:bookings',
          updatedAt: makeStaggeredIso(3)
        });
      }
    }

    return alerts;
  }, [smartContext, readSmartIds, isAdmin, isMentor, isEn, user?.uid]);

  const filteredStored = notifications.filter((n) => {
    if (n.targetUserId && user?.uid && n.targetUserId !== user.uid) {
      return false;
    }
    if (isAdmin) {
      return n.targetRole === 'admin' || n.targetRole === 'all';
    }
    if (isMentor) {
      return n.targetRole === 'mentor' || n.targetRole === 'all';
    }
    if (n.targetUserId && !user?.uid) return false;
    return n.targetRole === 'youth' || n.targetRole === 'all' || (!n.targetRole && n.senderRole !== 'admin');
  });

  const filteredNotifications = [...smartAlerts, ...filteredStored];

  const allowedTabsForRole = isAdmin
    ? new Set(['home', 'admin', 'academic', 'ceed', 'hepa', 'news', 'community', 'settings'])
    : isMentor
    ? new Set(['home', 'mentor', 'news', 'community', 'settings'])
    : new Set(['home', 'merchant', 'academic', 'ceed', 'hepa', 'events', 'b2b', 'mentorship', 'news', 'community', 'settings']);

  const unreadCount = filteredNotifications.filter((n) => !n.isRead).length;

  const persistSmartReadIds = (ids: string[]) => {
    const unique = Array.from(new Set(ids));
    setReadSmartIds(unique);
    try {
      localStorage.setItem(SMART_READ_STORAGE_KEY, JSON.stringify(unique));
    } catch {
      // ignore
    }
  };

  const handleNotificationClick = (item: YouthNotification) => {
    if (item.id.startsWith('smart-')) {
      persistSmartReadIds([...readSmartIds, item.id]);
    } else {
      void markNotificationReadStatus(item.id, notifications).then((updated) => {
        setNotifications(updated);
      });
    }

    const target = inferNotificationTarget(item, isAdmin, isMentor);
    setIsOpen(false);

    if (target.includes(':')) {
      const [mainTab, subTab] = target.split(':');
      if (mainTab === 'academic') {
        if (onSelectKioskView) {
          onSelectKioskView(subTab as KioskPageView);
        } else if (onNavigateTab) {
          onNavigateTab('academic');
        }
        return;
      }
      if (mainTab === 'mentor' && onSelectMentorSubTab) {
        onSelectMentorSubTab(subTab as MentorSubTab);
        return;
      }
      if (mainTab === 'admin' && onSelectAdminSubTab) {
        onSelectAdminSubTab(subTab as AdminSubTab);
        return;
      }
      if (mainTab === 'merchant' && onSelectMerchantSubTab) {
        onSelectMerchantSubTab(subTab as MerchantSubTab);
        return;
      }
      if (onNavigateTab) {
        const safeFallback = allowedTabsForRole.has(mainTab)
          ? mainTab
          : isAdmin
          ? 'admin'
          : isMentor
          ? 'mentor'
          : 'merchant';
        onNavigateTab(safeFallback);
        return;
      }
    }

    if (onNavigateTab) {
      const safeTab = allowedTabsForRole.has(target)
        ? target
        : isAdmin
        ? 'admin'
        : isMentor
        ? 'mentor'
        : 'merchant';
      onNavigateTab(safeTab);
    }
  };

  const badgeCutoutRingClass = isOpen
    ? 'ring-amber-50 dark:ring-slate-700'
    : 'ring-slate-50 group-hover:ring-slate-100 dark:ring-slate-800 dark:group-hover:ring-slate-700';

  return (
    <div className="relative">
      {/* Bell Button (matching sibling Search & Theme square border shape + overlapping red badge) */}
      <Tooltip side="bottom" content={isEn ? 'Notifications' : 'Pemberitahuan'} disabled={isOpen}>
        <button
          type="button"
          id="kbelia-notifications-bell-btn"
          onClick={() => setIsOpen(!isOpen)}
          className={`kbelia-hit-target relative w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center border transition-all duration-200 cursor-pointer shadow-2xs group focus:outline-none interactive-press hover:scale-105 ${
            isOpen
              ? 'bg-amber-50 text-black border-amber-300 dark:bg-slate-700 dark:text-white dark:border-amber-500/50'
              : 'bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-black/70 hover:text-black dark:text-white/75 dark:hover:text-white border-slate-300 dark:border-slate-600'
          }`}
          aria-label={isEn ? 'Notification Center' : 'Pusat Notifikasi'}
        >
          <span
            className={`relative inline-flex items-center justify-center w-[18px] h-[18px] sm:w-5 sm:h-5 ${
              unreadCount > 0 ? '-translate-x-0.5 translate-y-0.5' : ''
            }`}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className={`w-[18px] h-[18px] sm:w-5 sm:h-5 transition-transform duration-200 group-hover:scale-105 hover-bell-icon${
                unreadCount > 0 ? ' kbelia-motion-bell-idle' : ''
              }`}
            >
              <path d="M18 8.5a6 6 0 0 0-12 0c0 5-2 7-2.6 7.8a.6.6 0 0 0 .5 1.2h16.2a.6.6 0 0 0 .5-1.2C20 15.5 18 13.5 18 8.5Z" />
              <path d="M9.6 17.5a2.4 2.4 0 0 0 4.8 0" />
            </svg>
            {unreadCount > 0 && (
              <span
                className={`kbelia-motion-badge-ring absolute -top-1.5 ${
                  unreadCount > 9
                    ? '-right-2 min-w-[20px] px-1'
                    : '-right-1.5 min-w-[16px] px-0.5'
                } h-4 rounded-full bg-[#E1002D] text-white text-[10px] font-bold leading-none tracking-tight flex items-center justify-center tabular-nums ring-2 ${badgeCutoutRingClass}`}
              >
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </span>
        </button>
      </Tooltip>

      {/* Dropdown Menu */}
      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute right-0 mt-2 w-88 sm:w-[24rem] max-w-[calc(100vw-1.5rem)] rounded-2xl bg-white dark:bg-slate-800 shadow-2xl border border-slate-300 dark:border-slate-600 p-4 z-50 animate-popover-enter">
            {/* Simple Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-700">
              <span className="text-[0.9375rem] font-bold text-black dark:text-white">
                {isEn ? 'Notifications' : 'Pemberitahuan'}
              </span>
            </div>

            {/* Notification List */}
            <div className="flex flex-col gap-2.5 mt-3 max-h-72 overflow-y-auto pr-0.5">
              {filteredNotifications.length === 0 ? (
                <div className="py-8 flex flex-col items-center justify-center text-center text-black/75 dark:text-white/80">
                  <Inbox className="w-8 h-8 stroke-1 text-black/35 dark:text-white/35 mb-2" />
                  <p className="text-[0.9375rem] font-medium">
                    {isEn ? 'No new notifications.' : 'Tiada pemberitahuan baharu.'}
                  </p>
                </div>
              ) : (
                filteredNotifications.map((n, index) => {
                  const localizedNotif = localizeNotificationDisplay(n, language);
                  const displayTitle = formatNotificationTitle(localizedNotif.title) || localizedNotif.title;
                  const displayTime = formatNotificationTimestamp(localizedNotif, isEn, index);
                  return (
                    <div
                      key={n.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => handleNotificationClick(n)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleNotificationClick(n);
                        }
                      }}
                      className={`p-3.5 rounded-2xl border cursor-pointer transition-all text-left ${
                        !n.isRead
                          ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-200 dark:border-amber-800/70 shadow-xs hover:bg-amber-100/60 dark:hover:bg-amber-950/80'
                          : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-800/90'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3 mb-1">
                        <div className="flex items-center gap-2 min-w-0">
                          {!n.isRead && (
                            <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0" />
                          )}
                          <span className="text-sm font-bold text-black dark:text-white leading-snug truncate">
                            {displayTitle}
                          </span>
                        </div>
                        <span className="text-xs text-black/60 dark:text-white/65 tabular-nums shrink-0 whitespace-nowrap pt-0.5">
                          {displayTime}
                        </span>
                      </div>

                      <p className="text-[0.8125rem] text-black/75 dark:text-white/75 leading-snug line-clamp-1">
                        {localizedNotif.message}
                      </p>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
