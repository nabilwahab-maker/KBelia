import React, { useState, useEffect } from 'react';
import { 
  Bell, 
  Check, 
  ShieldCheck, 
  GraduationCap, 
  ArrowRight,
  User,
  Inbox
} from 'lucide-react';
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
  markAllNotificationsReadStatus,
  markNotificationReadStatus,
  subscribeNotifications
} from '../services/notificationStore';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { getDashboardRole, getRoleTheme } from '../utils/roleTheme';
import { Tooltip } from './MotionPrimitives';
import { useModalDismiss } from '../hooks/useModalDismiss';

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

export const NotificationDropdown: React.FC<NotificationDropdownProps> = ({
  onNavigateTab,
  onSelectMerchantSubTab,
  onSelectAdminSubTab,
  onSelectMentorSubTab,
  smartContext
}) => {
  const { user, userProfile, isAdmin, isDemoSession } = useAuth();
  const { language } = useLanguage();
  const isEn = language === 'en';
  const isMentor = userProfile?.role === 'mentor';
  const roleTheme = getRoleTheme(getDashboardRole(isAdmin, isMentor));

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

  // Synthesize role-specific smart operational alerts so removing bottom notice cards never drops critical reminders
  const smartAlerts = React.useMemo<YouthNotification[]>(() => {
    if (!smartContext) return [];
    const alerts: YouthNotification[] = [];
    const readSet = new Set(readSmartIds);
    const nowIso = new Date().toISOString();

    // 1. Portal maintenance notice routed to Header Bell for non-admins
    if (!isAdmin && smartContext.portalSettings?.systemStatus === 'maintenance') {
      const id = 'smart-system-maintenance';
      alerts.push({
        id,
        title: isEn ? 'System Maintenance Mode Active' : 'Mod Penyelenggaraan Sistem Aktif',
        message:
          smartContext.portalSettings.portalAnnouncement?.trim() ||
          (isEn
            ? 'Some new applications are temporarily paused during maintenance.'
            : 'Sebahagian permohonan baharu ditutup buat sementara waktu sepanjang penyelenggaraan.'),
        category: 'announcement',
        sender: 'Admin KBelia',
        senderRole: 'system',
        targetRole: 'all',
        targetUserId: '',
        timestamp: isEn ? 'System Alert' : 'Makluman Sistem',
        isRead: readSet.has(id),
        actionTab: isMentor ? 'mentor' : 'merchant',
        updatedAt: nowIso
      });
    }

    // 2. Youth Entrepreneur operational reminders
    if (!isAdmin && !isMentor) {
      const approvedBookings = (smartContext.myBookings || []).filter((b) => b.status === 'approved');
      approvedBookings.forEach((b) => {
        if (b.paymentStatus !== 'paid') {
          const id = `smart-rent-unpaid-${b.id}`;
          alerts.push({
            id,
            title: isEn ? `Kiosk Rent Payment Due (${b.slotCode})` : `Bil Sewa Kiosk Perlu Dibayar (${b.slotCode})`,
            message: isEn
              ? `Monthly rent RM ${Number(b.monthlyRate || 150).toLocaleString()} for ${b.hubLocation} is awaiting settlement.`
              : `Sewa bulanan RM ${Number(b.monthlyRate || 150).toLocaleString()} di ${b.hubLocation} menunggu pengesahan bayaran.`,
            category: 'reminder',
            sender: 'Kewangan KBelia',
            senderRole: 'system',
            targetRole: 'youth',
            targetUserId: user?.uid || '',
            timestamp: isEn ? 'Action Required' : 'Tindakan Diperlukan',
            isRead: readSet.has(id),
            actionTab: 'academic',
            updatedAt: nowIso
          });
        } else if (!b.tenancySigned) {
          const id = `smart-tenancy-sign-${b.id}`;
          alerts.push({
            id,
            title: isEn ? `Sign Tenancy Agreement (${b.slotCode})` : `Sahkan Perjanjian Kiosk (${b.slotCode})`,
            message: isEn
              ? `Your digital tenancy agreement for ${b.hubLocation} is ready for confirmation.`
              : `Surat perjanjian digital kiosk di ${b.hubLocation} sedia untuk ditandatangani.`,
            category: 'status',
            sender: 'Sistem Kiosk KBelia',
            senderRole: 'system',
            targetRole: 'youth',
            targetUserId: user?.uid || '',
            timestamp: isEn ? 'Pending' : 'Menunggu',
            isRead: readSet.has(id),
            actionTab: 'academic',
            updatedAt: nowIso
          });
        }
        const remaining = computeRemainingDays(b.startDate, b.durationMonths);
        if (remaining !== null && remaining <= 14) {
          const id = `smart-rent-expiring-${b.id}`;
          alerts.push({
            id,
            title: isEn ? `Kiosk Lease Ending Soon (${b.slotCode})` : `Tempoh Sewa Kiosk Hampir Tamat (${b.slotCode})`,
            message:
              remaining <= 0
                ? isEn
                  ? `Lease term for ${b.hubLocation} has reached its end date.`
                  : `Tempoh sewa kiosk di ${b.hubLocation} telah tamat.`
                : isEn
                  ? `${remaining} days remaining on your ${b.hubLocation} lease.`
                  : `Baki ${remaining} hari lagi sebelum tempoh sewa di ${b.hubLocation} tamat.`,
            category: 'reminder',
            sender: 'Pengurusan Kiosk',
            senderRole: 'system',
            targetRole: 'youth',
            targetUserId: user?.uid || '',
            timestamp: remaining <= 0 ? (isEn ? 'Expired' : 'Tamat') : `${remaining}d`,
            isRead: readSet.has(id),
            actionTab: 'academic',
            updatedAt: nowIso
          });
        }
      });
    }

    // 3. Mentor operational reminders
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
          title: isEn
            ? `${unloggedCompleted.length} Completed Sessions Need Logbook`
            : `${unloggedCompleted.length} Sesi Selesai Perlukan Logbook`,
          message: isEn
            ? `Record coaching minutes for ${unloggedCompleted[0].entrepreneurName} and other completed sessions.`
            : `Rekodkan minit bimbingan bagi ${unloggedCompleted[0].entrepreneurName} dan sesi selesai lain.`,
          category: 'reminder',
          sender: 'Sistem Logbook Mentor',
          senderRole: 'system',
          targetRole: 'mentor',
          targetUserId: user?.uid || '',
          timestamp: isEn ? 'Action Required' : 'Perlu Log',
          isRead: readSet.has(id),
          actionTab: 'mentor:logbook',
          updatedAt: nowIso
        });
      }

      const grantsNeedingEndorsement = (smartContext.grantApplications || []).filter(
        (g) => g.status === 'pending' && !g.mentorEndorsed
      );
      if (grantsNeedingEndorsement.length > 0) {
        const id = `smart-mentor-grants-${grantsNeedingEndorsement.length}`;
        alerts.push({
          id,
          title: isEn
            ? `${grantsNeedingEndorsement.length} Grants Awaiting Mentor Support`
            : `${grantsNeedingEndorsement.length} Geran Menunggu Sokongan Mentor`,
          message: isEn
            ? `Review grant readiness for ${grantsNeedingEndorsement[0].businessName} before Admin approval.`
            : `Semak kesediaan geran ${grantsNeedingEndorsement[0].businessName} sebelum kelulusan Pentadbir.`,
          category: 'status',
          sender: 'Unit Geran KBelia',
          senderRole: 'system',
          targetRole: 'mentor',
          targetUserId: user?.uid || '',
          timestamp: isEn ? 'Queue' : 'Barisan',
          isRead: readSet.has(id),
          actionTab: 'mentor:readiness',
          updatedAt: nowIso
        });
      }
    }

    // 4. Admin operational reminders (SLA > 3 days & expiring contracts)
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
          title: isEn ? `SLA Alert: ${slaTotal} Items Over 3 Days` : `Amaran SLA: ${slaTotal} Rekod Melebihi 3 Hari`,
          message: isEn
            ? `${overdueBookings.length} kiosk, ${overdueGrants.length} grant, and ${overdueTickets.length} facility items require urgent review.`
            : `${overdueBookings.length} kiosk, ${overdueGrants.length} geran, dan ${overdueTickets.length} aduan fasiliti menunggu semakan segera.`,
          category: 'reminder',
          sender: 'Pemantau SLA KBelia',
          senderRole: 'system',
          targetRole: 'admin',
          targetUserId: '',
          timestamp: 'SLA >3h',
          isRead: readSet.has(id),
          actionTab: 'admin:queue',
          updatedAt: nowIso
        });
      }

      if (unapprovedBiz.length > 0) {
        const id = `smart-admin-unapproved-biz-${unapprovedBiz.length}`;
        alerts.push({
          id,
          title: isEn
            ? `${unapprovedBiz.length} New Businesses Pending Verification`
            : `${unapprovedBiz.length} Perniagaan Baharu Menunggu Pengesahan`,
          message: isEn
            ? `${unapprovedBiz[0].businessName} and ${Math.max(0, unapprovedBiz.length - 1)} others await directory verification.`
            : `${unapprovedBiz[0].businessName} menunggu pengesahan untuk paparan direktori belia.`,
          category: 'status',
          sender: 'Direktori KBelia',
          senderRole: 'system',
          targetRole: 'admin',
          targetUserId: '',
          timestamp: isEn ? 'Verify' : 'Sah',
          isRead: readSet.has(id),
          actionTab: 'admin:queue',
          updatedAt: nowIso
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
          title: isEn
            ? `${expiringContracts.length} Kiosk Leases Ending <= 14 Days`
            : `${expiringContracts.length} Kontrak Kiosk Tamat <= 14 Hari`,
          message: isEn
            ? `${expiringContracts[0].businessName} (${expiringContracts[0].slotCode}) requires renewal or handover check.`
            : `${expiringContracts[0].businessName} (${expiringContracts[0].slotCode}) hampir tamat tempoh sewaan.`,
          category: 'reminder',
          sender: 'Unit Sewa KBelia',
          senderRole: 'system',
          targetRole: 'admin',
          targetUserId: '',
          timestamp: '<=14h',
          isRead: readSet.has(id),
          actionTab: 'admin:bookings',
          updatedAt: nowIso
        });
      }
    }

    return alerts;
  }, [smartContext, readSmartIds, isAdmin, isMentor, isEn, user?.uid]);

  // Filter strictly according to current active account type & specific user ID
  const filteredStored = notifications.filter(n => {
    if (n.targetUserId && user?.uid && n.targetUserId !== user.uid) {
      return false;
    }
    if (isAdmin) {
      return n.targetRole === 'admin' || n.targetRole === 'all';
    }
    if (isMentor) {
      return n.targetRole === 'mentor' || n.targetRole === 'all';
    }
    // Youth entrepreneur (exclude items addressed to specific other users or admin/mentor only)
    if (n.targetUserId && !user?.uid) return false;
    return n.targetRole === 'youth' || n.targetRole === 'all' || (!n.targetRole && n.senderRole !== 'admin');
  });

  const filteredNotifications = [...smartAlerts, ...filteredStored];

  const allowedTabsForRole = isAdmin
    ? new Set(['home', 'admin', 'academic', 'ceed', 'hepa', 'news', 'community', 'settings'])
    : isMentor
    ? new Set(['home', 'mentor', 'news', 'community', 'settings'])
    : new Set(['home', 'merchant', 'academic', 'ceed', 'hepa', 'events', 'b2b', 'calculator', 'mentorship', 'news', 'community', 'settings']);

  const unreadCount = filteredNotifications.filter(n => !n.isRead).length;

  const persistSmartReadIds = (ids: string[]) => {
    const unique = Array.from(new Set(ids));
    setReadSmartIds(unique);
    try {
      localStorage.setItem(SMART_READ_STORAGE_KEY, JSON.stringify(unique));
    } catch {
      // ignore
    }
  };

  const markAllAsRead = () => {
    const smartIds = smartAlerts.map((a) => a.id);
    if (smartIds.length > 0) {
      persistSmartReadIds([...readSmartIds, ...smartIds]);
    }
    const activeIds = new Set(filteredStored.map(n => n.id));
    void markAllNotificationsReadStatus(activeIds, notifications).then((updated) => {
      setNotifications(updated);
    });
  };

  const markAsRead = (id: string, tab?: string) => {
    if (id.startsWith('smart-')) {
      persistSmartReadIds([...readSmartIds, id]);
    } else {
      void markNotificationReadStatus(id, notifications).then((updated) => {
        setNotifications(updated);
      });
    }
    if (tab && onNavigateTab) {
      if (tab.includes(':')) {
        const [mainTab, subTab] = tab.split(':');
        if (mainTab === 'mentor' && onSelectMentorSubTab) {
          onSelectMentorSubTab(subTab as MentorSubTab);
          setIsOpen(false);
          return;
        }
        if (mainTab === 'admin' && onSelectAdminSubTab) {
          onSelectAdminSubTab(subTab as AdminSubTab);
          setIsOpen(false);
          return;
        }
        if (mainTab === 'merchant' && onSelectMerchantSubTab) {
          onSelectMerchantSubTab(subTab as MerchantSubTab);
          setIsOpen(false);
          return;
        }
      }
      const safeTab = allowedTabsForRole.has(tab)
        ? tab
        : isAdmin
        ? 'admin'
        : isMentor
        ? 'mentor'
        : 'merchant';
      onNavigateTab(safeTab);
      setIsOpen(false);
    }
  };

  const accountRoleLabel = isAdmin 
    ? (isEn ? 'Admin Account' : 'Akaun Pentadbir')
    : isMentor 
      ? (isEn ? 'Mentor Account' : 'Akaun Mentor')
      : (isEn ? 'Entrepreneur Account' : 'Akaun Usahawan');

  return (
    <div className="relative">
      {/* Bell Button */}
      <Tooltip side="bottom" content={isEn ? `Notifications (${accountRoleLabel})` : `Pemberitahuan (${accountRoleLabel})`} disabled={isOpen}>
        <button
          type="button"
          id="kbelia-notifications-bell-btn"
          onClick={() => setIsOpen(!isOpen)}
          className="kbelia-hit-target relative p-2 sm:p-2.5 rounded-xl text-black/70 hover:text-black hover:bg-slate-50 dark:text-white/75 dark:hover:text-white dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-600 transition-all duration-200 cursor-pointer shadow-2xs group interactive-press hover:border-blue-400/70"
          aria-label={isEn ? 'Notification Center' : 'Pusat Notifikasi'}
        >
          <Bell className="w-4 h-4 transition-transform duration-200 group-hover:scale-110 hover-bell-icon" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[1.25rem] h-5 px-1 rounded-full bg-rose-600 text-white text-[0.8125rem] font-extrabold flex items-center justify-center tabular-nums ring-2 ring-white dark:ring-slate-900 dark:bg-rose-600">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </button>
      </Tooltip>

      {/* Dropdown Menu */}
      {isOpen && (
        <>
          <div 
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute right-0 mt-2 w-88 sm:w-[26rem] max-w-[calc(100vw-1.5rem)] rounded-2xl bg-white dark:bg-slate-800 shadow-2xl border border-slate-300 dark:border-slate-600 p-4 z-50 animate-popover-enter">
            {/* Header: Displays notification title & active account badge */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-300 dark:border-slate-600">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[0.9375rem] font-bold text-black dark:text-white">
                  {isEn ? 'Notifications' : 'Pemberitahuan'}
                </span>
                <span className={`text-[0.8125rem] px-2.5 py-0.5 rounded-lg font-bold inline-flex items-center gap-1 border ${roleTheme.activeMiniBtnClass}`}>
                  {isAdmin && <ShieldCheck className="w-3.5 h-3.5" />}
                  {isMentor && <GraduationCap className="w-3.5 h-3.5" />}
                  {!isAdmin && !isMentor && <User className="w-3.5 h-3.5" />}
                  <span>{accountRoleLabel}</span>
                </span>
              </div>

              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={markAllAsRead}
                  className="text-[0.8125rem] text-black dark:text-white/80 hover:underline font-semibold cursor-pointer shrink-0"
                >
                  {isEn ? 'Mark all read' : 'Tanda semua dibaca'}
                </button>
              )}
            </div>

            {/* Notification List filtered strictly by current account type */}
            <div className="flex flex-col gap-2.5 my-3 max-h-72 overflow-y-auto pr-0.5">
              {filteredNotifications.length === 0 ? (
                <div className="py-8 flex flex-col items-center justify-center text-center text-black/75 dark:text-white/80">
                  <Inbox className="w-8 h-8 stroke-1 text-black/35 dark:text-white/35 mb-2" />
                  <p className="text-[0.9375rem] font-medium">
                    {isEn
                      ? `No new notifications for ${accountRoleLabel.toLowerCase()}.`
                      : `Tiada pemberitahuan baharu untuk ${accountRoleLabel.toLowerCase()}.`}
                  </p>
                </div>
              ) : (
                filteredNotifications.map((n) => (
                  <div
                    key={n.id}
                    onClick={() => markAsRead(n.id, n.actionTab)}
                    className={`p-3.5 rounded-2xl border cursor-pointer transition-all ${
                      !n.isRead
                        ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-200 dark:border-amber-800/70 shadow-xs hover:bg-amber-100/50'
                        : 'bg-slate-50 dark:bg-slate-900 border-slate-300 dark:border-slate-600 hover:bg-white dark:hover:bg-slate-900'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <div className="flex items-center gap-1.5">
                        {!n.isRead && (
                          <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0 dark:bg-amber-400" />
                        )}
                        <span className="text-sm font-bold text-black dark:text-white leading-tight">
                          {n.title}
                        </span>
                      </div>
                      <span className="text-[0.8125rem] text-black/70 dark:text-white/75 tabular-nums shrink-0">
                        {n.timestamp}
                      </span>
                    </div>

                    <p className="text-sm text-black dark:text-white leading-snug">
                      {n.message}
                    </p>

                    <div className="flex items-center justify-between mt-2.5 pt-2 border-t border-slate-300 dark:border-slate-600 text-[0.8125rem]">
                      <span className="inline-flex items-center gap-1 font-bold text-black dark:text-white/80">
                        {isAdmin ? (
                          <ShieldCheck className="w-3.5 h-3.5" />
                        ) : isMentor ? (
                          <GraduationCap className="w-3.5 h-3.5" />
                        ) : (
                          <User className="w-3.5 h-3.5" />
                        )}
                        <span>{n.sender || 'Admin KBelia'}</span>
                      </span>

                      {n.actionTab && (
                        <span className="font-bold text-black dark:text-white/80 flex items-center gap-0.5 hover:underline">
                          <span>{isEn ? 'Open' : 'Buka'}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            <div className="pt-2 border-t border-slate-300 dark:border-slate-600 text-center">
              <span className="text-[0.8125rem] text-black/75 dark:text-white/80">
                {isEn
                  ? `Showing official alerts tailored for ${accountRoleLabel.toLowerCase()}`
                  : `Memaparkan makluman rasmi khusus untuk ${accountRoleLabel.toLowerCase()}`}
              </span>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
