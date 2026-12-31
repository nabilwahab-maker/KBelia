import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Building2,
  CheckCircle2,
  AlertCircle,
  LogIn,
  ArrowRight,
  ArrowLeft,
  Store,
  Check,
  MapPin,
  XCircle,
  FileText,
  PenTool,
  Clock,
  ShieldCheck,
  ClipboardList,
  Zap,
  Wifi,
  Maximize2,
  Printer,
  Download,
  Wrench,
  QrCode,
  X,
  Receipt,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Search,
  SlidersHorizontal,
  ArrowUpDown,
  CreditCard,
  Pencil,
  Trash2,
  Lock,
  Copy
} from 'lucide-react';
import confetti from 'canvas-confetti';
import {
  CapsuleSlot,
  CapsuleBooking,
  BusinessCategory,
  PortalSettings,
  MaintenanceTicket,
  formatBusinessCategory
} from '../types';
import { KBeliaLogo } from './KBeliaLogo';
import { CardHeaderSvgEmblem, SectionMotifSvgArtwork } from './PortalSvgArtwork';
import { LivingNumber } from './LivingNumber';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import {
  localizeBusinessCategory,
  localizeSlotDisplay,
  localizeAmenity,
  localizeCapsuleSize
} from '../utils/i18nHelpers';
import {
  createCapsuleBooking,
  updateBookingStatus,
  recordBookingPayment,
  createMaintenanceTicket,
  saveOrUpdateMaintenanceTicket,
  updateMaintenanceTicketStatus,
  deleteMaintenanceTicket,
  loadLocalPortalSettings
} from '../services/dataService';
import {
  KioskOnlinePaymentPanel,
  OnlinePaymentResult,
  isBookingPaid,
  formatPaymentMethodLabel
} from './KioskOnlinePaymentPanel';
import { emitAdminOrMentorNotification } from '../services/notificationStore';
import { showToast } from './ToastNotification';
import { PortalImage } from './PortalImage';
import {
  resolveSlotImage,
  resolveBookingKioskImage,
  DEFAULT_KIOSK_IMAGE
} from '../utils/visualAssets';
import { CapsuleGrid } from './CapsuleGrid';
import { ModernDatePicker } from './ModernDateTimePicker';
import { PaginationBar, usePagination } from './PaginationBar';
import { ActionButtonGroup, RowActionItem } from './ReferenceTableKit';
import {
  formatDisplayDate,
  calculateOperationEndDate,
  openAndPrintDocument,
  generateOfficialReceiptHtml,
  generateKioskRecordsSummaryHtml,
  copyToClipboard
} from '../utils/printUtils';
import { exportKioskRecordsToExcel } from '../utils/excelExport';
import { downloadHtmlAsPdf } from '../utils/pdfGenerator';
import {
  validateMyKad,
  validateMalaysianPhone,
  saveFormDraft,
  loadFormDraft,
  clearFormDraft
} from '../utils/securityUtils';
import { getDashboardRole, getRoleTheme } from '../utils/roleTheme';
import { AcronymText, FileNameDisplay } from './TypographyPrimitives';
import { DirectionalStepPanel, Tooltip } from './MotionPrimitives';
import { useModalDismiss } from '../hooks/useModalDismiss';
import { PortalLinearProgress, PortalMilestoneStepper } from './PortalProgressBar';

export type KioskPageView = 'browse' | 'book' | 'manage' | 'maintenance';

interface KioskBookingPageProps {
  slots: CapsuleSlot[];
  bookings: CapsuleBooking[];
  maintenanceTickets?: MaintenanceTicket[];
  portalSettings?: PortalSettings;
  view: KioskPageView;
  onChangeView: (view: KioskPageView) => void;
  preselectedSlot?: CapsuleSlot | null;
  onSelectSlotForBooking: (slot: CapsuleSlot) => void;
  onViewTenantDetail?: (slot: CapsuleSlot) => void;
  selectedHub?: string;
  onSelectHub?: (hub: string) => void;
  maxBudget?: number;
  onBudgetChange?: (val: number) => void;
  onRefresh: () => void;
  onViewOfferLetter?: (booking: CapsuleBooking) => void;
  onOpenTenancyAgreement?: (booking: CapsuleBooking) => void;
  onOpenVerification?: (refCode?: string) => void;
  onOpenMaintenanceModal?: () => void;
}

const CATEGORIES: BusinessCategory[] = [
  'Makanan & Minuman (F&B)',
  'Fesyen, Batik & Kraf Kelantan',
  'Teknologi & Servis Digital',
  'Kecantikan & Kesihatan',
  'Pertanian & Agrotek',
  'Runcit & Gaya Hidup'
];

export const KioskBookingPage: React.FC<KioskBookingPageProps> = ({
  slots,
  bookings,
  maintenanceTickets = [],
  portalSettings,
  view,
  onChangeView,
  preselectedSlot,
  onSelectSlotForBooking,
  onViewTenantDetail,
  selectedHub,
  onSelectHub,
  maxBudget,
  onBudgetChange,
  onRefresh,
  onViewOfferLetter,
  onOpenTenancyAgreement,
  onOpenVerification,
  onOpenMaintenanceModal
}) => {
  const { user, userProfile, openLoginModal, isAdmin, isMentor } = useAuth();
  const { language } = useLanguage();
  const isEn = language === 'en';
  const dashboardRole = getDashboardRole(isAdmin, isMentor);
  const roleTheme = getRoleTheme(dashboardRole);
  const roleCheckboxAccentClass =
    dashboardRole === 'admin'
      ? 'accent-[#9A5628] dark:accent-[#D98A4E]'
      : dashboardRole === 'mentor'
      ? 'accent-[#1D4ED8] dark:accent-[#3B82F6]'
      : 'accent-[#0B6E52] dark:accent-[#10B981]';
  const roleHoverBorderClass =
    dashboardRole === 'admin'
      ? 'hover:border-[#9A5628]/60 dark:hover:border-[#D98A4E]/60'
      : dashboardRole === 'mentor'
      ? 'hover:border-[#1D4ED8]/60 dark:hover:border-[#60A5FA]/60'
      : 'hover:border-[#0B6E52]/60 dark:hover:border-[#34D399]/60';

  const safeAllSlots = useMemo(() => slots || [], [slots]);
  const availableSlots = useMemo(
    () =>
      safeAllSlots.filter((s) =>
        Boolean(s && s.status === 'available' && !s.currentTenantBusinessName)
      ),
    [safeAllSlots]
  );
  const subsidyRate = portalSettings?.portalSubsidyRate ?? 50;
  const maxLeaseDuration = portalSettings?.maxLeaseDurationMonths ?? 12;
  const isMaintenanceMode = portalSettings?.systemStatus === 'maintenance';
  const todayISO = new Date().toISOString().split('T')[0];

  const [paidBookingOverrides, setPaidBookingOverrides] = useState<Record<string, CapsuleBooking>>({});

  // Derive user's kiosk bookings (strict 1 active booking limit)
  const myBookings = useMemo(() => {
    if (!user) return [];
    return [...(bookings || [])]
      .filter(
        (b) =>
          b.applicantId === user.uid ||
          (user.email && b.applicantEmail?.toLowerCase() === user.email.toLowerCase())
      )
      .map((b) => {
        const override = paidBookingOverrides[b.id];
        return override && !isBookingPaid(b) ? { ...b, ...override } : b;
      })
      .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
  }, [bookings, user, paidBookingOverrides]);

  const [recentBookedBooking, setRecentBookedBooking] = useState<CapsuleBooking | null>(null);

  const serverActiveBooking = useMemo(
    () => myBookings.find((b) => b.status === 'pending' || b.status === 'approved') || null,
    [myBookings]
  );

  useEffect(() => {
    if (serverActiveBooking && recentBookedBooking) {
      setRecentBookedBooking(null);
    }
  }, [serverActiveBooking, recentBookedBooking]);

  const activeBookingRaw = serverActiveBooking || recentBookedBooking;
  const activeBooking =
    activeBookingRaw && paidBookingOverrides[activeBookingRaw.id] && !isBookingPaid(activeBookingRaw)
      ? { ...activeBookingRaw, ...paidBookingOverrides[activeBookingRaw.id] }
      : activeBookingRaw;

  const hasActiveBooking = Boolean(activeBooking);

  const bookingHistory = useMemo(
    () => myBookings.filter((b) => b.status === 'cancelled' || b.status === 'rejected'),
    [myBookings]
  );

  const [isGoodToKnowExpanded, setIsGoodToKnowExpanded] = useState(false);

  const rateStats = useMemo(() => {
    const source = availableSlots.length > 0 ? availableSlots : safeAllSlots;
    const rates = source
      .map((s) => Number(s.monthlyRate) || 150)
      .filter((n) => Number.isFinite(n) && n > 0);
    if (rates.length === 0) {
      return { min: 150, max: 150, label: isEn ? 'RM 150 per month' : 'RM 150 sebulan' };
    }
    const min = Math.min(...rates);
    const max = Math.max(...rates);
    const label =
      min === max
        ? `RM ${min.toLocaleString('ms-MY')} ${isEn ? 'per month' : 'sebulan'}`
        : `RM ${min.toLocaleString('ms-MY')} - RM ${max.toLocaleString('ms-MY')} ${isEn ? 'per month' : 'sebulan'}`;
    return { min, max, label };
  }, [availableSlots, safeAllSlots, isEn]);

  // Form states for inline dedicated booking page
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [selectedSlotId, setSelectedSlotId] = useState<string>(() => {
    const isFree = (s?: CapsuleSlot | null) =>
      Boolean(s && s.status === 'available' && !s.currentTenantBusinessName);
    if (preselectedSlot && isFree(preselectedSlot)) return preselectedSlot.id;
    const firstAvailable = (slots || []).find((s) => isFree(s));
    return firstAvailable?.id || '';
  });
  const [businessName, setBusinessName] = useState(userProfile?.businessName || '');
  const [businessCategory, setBusinessCategory] = useState<BusinessCategory>(
    userProfile?.category || 'Makanan & Minuman (F&B)'
  );
  const [durationMonths, setDurationMonths] = useState<number>(3);
  const [startDate, setStartDate] = useState<string>(todayISO);
  const [pitchNotes, setPitchNotes] = useState('');
  const [phone, setPhone] = useState(userProfile?.phone || '');
  const [icNumber, setIcNumber] = useState(userProfile?.icNumber || '');
  const [pdpaConsent, setPdpaConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [hasDraftRestored, setHasDraftRestored] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  // Inline 2-step cancel state (no pop-up modal)
  const [isConfirmingCancel, setIsConfirmingCancel] = useState(false);
  const [cancellingBooking, setCancellingBooking] = useState(false);

  // Official Receipt, Pending Payment Settlement & Facility Maintenance Complaint states
  const [selectedReceiptBooking, setSelectedReceiptBooking] = useState<CapsuleBooking | null>(null);
  const [paymentModalBooking, setPaymentModalBooking] = useState<CapsuleBooking | null>(null);
  const [payingBooking, setPayingBooking] = useState(false);
  const [maintenanceComplaintBooking, setMaintenanceComplaintBooking] = useState<CapsuleBooking | null>(null);
  const [complaintType, setComplaintType] = useState('Bekalan Elektrik 13A & Lampu');
  const [complaintNotes, setComplaintNotes] = useState('');
  const [submittingComplaint, setSubmittingComplaint] = useState(false);
  const [complaintSuccess, setComplaintSuccess] = useState<string | null>(null);
  const [showInlineTicketForm, setShowInlineTicketForm] = useState(false);

  // Manage View ('Kiosk Saya') UI states
  const [openAccordion, setOpenAccordion] = useState<'about' | 'faq' | null>(null);

  const { handleBackdropClick: handleReceiptBackdropClick } = useModalDismiss(
    Boolean(selectedReceiptBooking),
    () => setSelectedReceiptBooking(null)
  );
  const { handleBackdropClick: handleMaintenanceBackdropClick } = useModalDismiss(
    Boolean(maintenanceComplaintBooking && user),
    () => setMaintenanceComplaintBooking(null),
    submittingComplaint
  );
  const { handleBackdropClick: handlePaymentBackdropClick } = useModalDismiss(
    Boolean(paymentModalBooking),
    () => setPaymentModalBooking(null),
    payingBooking
  );
  const [recordSearch, setRecordSearch] = useState('');
  const [recordTypeFilter, setRecordTypeFilter] = useState<'all' | 'aduan' | 'permohonan'>('all');
  const [recordStatusFilter, setRecordStatusFilter] = useState<'all' | 'active' | 'processing' | 'closed'>('all');
  const [recordSortBy, setRecordSortBy] = useState<'date_desc' | 'date_asc' | 'status'>('date_desc');
  const [isFilterPopoverOpen, setIsFilterPopoverOpen] = useState(false);
  const [expandedRecordIds, setExpandedRecordIds] = useState<string[]>([]);

  const filterPopoverRef = useRef<HTMLDivElement>(null);
  const recordsTableRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isFilterPopoverOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (isFilterPopoverOpen && filterPopoverRef.current && !filterPopoverRef.current.contains(target)) {
        setIsFilterPopoverOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsFilterPopoverOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isFilterPopoverOpen]);

  const [ticketStatusFilter, setTicketStatusFilter] = useState<'all' | 'received' | 'in_progress' | 'resolved'>('all');
  const [ticketSearch, setTicketSearch] = useState('');
  const [editingTicketId, setEditingTicketId] = useState<string | null>(null);
  const [editTicketCategory, setEditTicketCategory] = useState<MaintenanceTicket['issueCategory']>('Lain-lain');
  const [editTicketDescription, setEditTicketDescription] = useState('');
  const [editTicketAdminNotes, setEditTicketAdminNotes] = useState('');
  const [savingTicketId, setSavingTicketId] = useState<string | null>(null);
  const [confirmDeleteTicketId, setConfirmDeleteTicketId] = useState<string | null>(null);
  const [deletingTicketId, setDeletingTicketId] = useState<string | null>(null);

  const isBookingActivatedForReporting = (b?: CapsuleBooking | null): boolean =>
    Boolean(b && b.status === 'approved' && Boolean(b.tenancySigned) && isBookingPaid(b));

  const eligibleReportBooking = useMemo(
    () =>
      myBookings.find((b) => isBookingActivatedForReporting(b)) ||
      (isBookingActivatedForReporting(activeBooking) ? activeBooking : null) ||
      null,
    [myBookings, activeBooking]
  );

  const canSubmitFacilityReport = isAdmin
    ? Boolean(activeBooking || safeAllSlots.length > 0)
    : Boolean(eligibleReportBooking);

  const reportLockedReason = isEn
    ? 'Facility reports open after your kiosk is approved, tenancy agreement is signed, and rent is paid.'
    : 'Aduan fasiliti hanya dibuka selepas permohonan diluluskan, perjanjian sewa ditandatangani, dan sewa disahkan dibayar.';

  // Strict UID-only ownership matching (never match by slotCode or reporterName)
  const userTickets = useMemo(() => {
    if (!user) return [];
    return [...(maintenanceTickets || [])]
      .filter((t) => Boolean(t.ownerId && t.ownerId === user.uid))
      .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
  }, [maintenanceTickets, user]);

  const currentUserTicket = useMemo(() => {
    if (!userTickets.length) return null;
    const latestOpen = userTickets.find((t) => t.status === 'received' || t.status === 'in_progress');
    if (latestOpen) return latestOpen;
    return [...userTickets].sort(
      (a, b) =>
        new Date(b.updatedAt || b.createdAt || 0).getTime() -
        new Date(a.updatedAt || a.createdAt || 0).getTime()
    )[0];
  }, [userTickets]);

  const reportCenterTickets = useMemo(() => {
    if (isAdmin) {
      return [...(maintenanceTickets || [])].sort(
        (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
      );
    }
    // Youth only ever sees their single current/latest own report status
    return currentUserTicket ? [currentUserTicket] : [];
  }, [isAdmin, maintenanceTickets, currentUserTicket]);

  const activeBookingSlot = useMemo(() => {
    if (!activeBooking) return null;
    return (
      safeAllSlots.find((s) => s.id === activeBooking.slotId || s.code === activeBooking.slotCode) ||
      null
    );
  }, [activeBooking, safeAllSlots]);

  const kioskPhotoSrc = useMemo(() => {
    if (activeBooking) {
      return resolveBookingKioskImage(activeBooking, safeAllSlots);
    }
    if (safeAllSlots[0]) {
      return resolveSlotImage(safeAllSlots[0]);
    }
    return DEFAULT_KIOSK_IMAGE;
  }, [activeBooking, safeAllSlots]);

  const openTicketsCount = useMemo(
    () => userTickets.filter((t) => t.status === 'received' || t.status === 'in_progress').length,
    [userTickets]
  );
  const receivedCenterTicketsCount = useMemo(
    () => reportCenterTickets.filter((t) => t.status === 'received').length,
    [reportCenterTickets]
  );
  const inProgressTicketsCount = useMemo(
    () => reportCenterTickets.filter((t) => t.status === 'in_progress').length,
    [reportCenterTickets]
  );
  const resolvedTicketsCount = useMemo(
    () => reportCenterTickets.filter((t) => t.status === 'resolved').length,
    [reportCenterTickets]
  );
  const latestOpenUserTicket = useMemo(
    () => userTickets.find((t) => t.status === 'received' || t.status === 'in_progress') || null,
    [userTickets]
  );
  const latestUserTicket = userTickets[0] || null;

  const translateIssueCategory = (cat?: string) => {
    if (!isEn || !cat) return cat || (isEn ? 'Facility Report' : 'Aduan Fasiliti');
    switch (cat) {
      case 'Elektrik & Suis':
        return 'Electrical & Switches';
      case 'Pintu & Kunci':
        return 'Doors & Locks';
      case 'Paip & Air':
        return 'Plumbing & Water';
      case 'Struktur & Bumbung':
        return 'Structure & Roof';
      case 'Lain-lain':
        return 'Others';
      default:
        return cat;
    }
  };

  const formatShortTicketDate = (iso?: string, includeTime = false) => {
    if (!iso) return '-';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso.split('T')[0] || iso;
    if (includeTime) {
      return d.toLocaleDateString(isEn ? 'en-MY' : 'ms-MY', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    }
    return d.toLocaleDateString(isEn ? 'en-MY' : 'ms-MY', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  const filteredCenterTickets = useMemo(() => {
    const q = ticketSearch.trim().toLowerCase();
    return reportCenterTickets.filter((t) => {
      if (ticketStatusFilter !== 'all' && t.status !== ticketStatusFilter) return false;
      if (!q) return true;
      const matchedSlot = safeAllSlots.find((s) => s.code === t.slotCode);
      const hubLoc = matchedSlot ? localizeSlotDisplay(matchedSlot, language).hubLocation : '';
      return (
        t.id.toLowerCase().includes(q) ||
        t.slotCode.toLowerCase().includes(q) ||
        t.kioskName.toLowerCase().includes(q) ||
        t.issueCategory.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        hubLoc.toLowerCase().includes(q) ||
        (isAdmin && (t.reporterName || '').toLowerCase().includes(q)) ||
        (isAdmin && (t.adminNotes || '').toLowerCase().includes(q))
      );
    });
  }, [reportCenterTickets, ticketStatusFilter, ticketSearch, safeAllSlots, language, isAdmin]);

  interface KioskManageRecord {
    id: string;
    refCode: string;
    title: string;
    subtext: string;
    location: string;
    type: 'Aduan' | 'Permohonan';
    typeLabel: string;
    dateISO: string;
    dateLabel: string;
    statusLabel: string;
    statusTone: 'emerald' | 'blue' | 'amber' | 'slate' | 'rose';
    statusBucket: 'active' | 'processing' | 'closed';
    rawTicket?: MaintenanceTicket;
    rawBooking?: CapsuleBooking;
  }

  const combinedRecords = useMemo<KioskManageRecord[]>(() => {
    const formatShortDate = (iso?: string) => {
      if (!iso) return '-';
      const d = new Date(iso);
      if (Number.isNaN(d.getTime())) return iso.split('T')[0] || iso;
      return d.toLocaleDateString(isEn ? 'en-MY' : 'ms-MY', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      });
    };

    const ticketRows: KioskManageRecord[] = userTickets.map((t) => {
      const rawTicketStatusLabel =
        t.status === 'resolved'
          ? 'Selesai'
          : t.status === 'in_progress'
          ? 'Diproses'
          : 'Diterima';
      const statusLabel = isEn
        ? t.status === 'resolved'
          ? 'Resolved'
          : t.status === 'in_progress'
          ? 'In Progress'
          : 'Received'
        : rawTicketStatusLabel;
      const statusTone =
        t.status === 'resolved'
          ? 'emerald'
          : t.status === 'in_progress'
          ? 'blue'
          : 'amber';
      const statusBucket = t.status === 'resolved' ? 'closed' : 'processing';
      const matchedSlot = safeAllSlots.find((s) => s.code === t.slotCode);
      const localizedSlotName = matchedSlot ? localizeSlotDisplay(matchedSlot, language).name : t.kioskName;

      return {
        id: `ticket-${t.id}`,
        refCode: t.id.length > 10 ? `TIK-${t.id.slice(-4).toUpperCase()}` : t.id,
        title: translateIssueCategory(t.issueCategory),
        subtext: t.description,
        location: `${t.slotCode} · ${localizedSlotName}`,
        type: 'Aduan' as const,
        typeLabel: isEn ? 'Report' : 'Aduan',
        dateISO: t.createdAt || '',
        dateLabel: formatShortDate(t.createdAt),
        statusLabel,
        statusTone,
        statusBucket,
        rawTicket: t
      };
    });

    const bookingRows: KioskManageRecord[] = myBookings.map((b) => {
      const isActivated = b.status === 'approved' && Boolean(b.tenancySigned) && isBookingPaid(b);
      const statusLabel = isEn
        ? isActivated
          ? 'Active'
          : b.status === 'approved'
          ? 'Reserved'
          : b.status === 'pending'
          ? 'In Review'
          : 'Cancelled'
        : isActivated
        ? 'Aktif'
        : b.status === 'approved'
        ? 'Ditempah'
        : b.status === 'pending'
        ? 'Diproses'
        : 'Batal';
      const statusTone =
        isActivated
          ? 'emerald'
          : b.status === 'approved'
          ? 'blue'
          : b.status === 'pending'
          ? 'amber'
          : 'rose';
      const statusBucket =
        isActivated
          ? 'active'
          : b.status === 'pending' || b.status === 'approved'
          ? 'processing'
          : 'closed';
      const matchedSlot = safeAllSlots.find((s) => s.id === b.slotId || s.code === b.slotCode);
      const localizedHub = matchedSlot ? localizeSlotDisplay(matchedSlot, language).hubLocation : b.hubLocation;

      return {
        id: `booking-${b.id}`,
        refCode: b.slotCode,
        title: isEn ? `${b.durationMonths}-Month Lease` : `Sewaan ${b.durationMonths} Bulan`,
        subtext: isEn
          ? `${b.businessName} · Starts ${formatShortDate(b.startDate)}`
          : `${b.businessName} · Mula ${formatShortDate(b.startDate)}`,
        location: localizedHub,
        type: 'Permohonan' as const,
        typeLabel: isEn ? 'Application' : 'Permohonan',
        dateISO: b.createdAt || b.startDate || '',
        dateLabel: formatShortDate(b.createdAt || b.startDate),
        statusLabel,
        statusTone,
        statusBucket,
        rawBooking: b
      };
    });

    return [...ticketRows, ...bookingRows];
  }, [userTickets, myBookings, isEn, safeAllSlots, language]);

  const filteredRecords = useMemo(() => {
    const q = recordSearch.trim().toLowerCase();
    const list = combinedRecords.filter((item) => {
      if (recordTypeFilter === 'aduan' && item.type !== 'Aduan') return false;
      if (recordTypeFilter === 'permohonan' && item.type !== 'Permohonan') return false;
      if (recordStatusFilter !== 'all' && item.statusBucket !== recordStatusFilter) return false;
      if (!q) return true;
      return (
        item.refCode.toLowerCase().includes(q) ||
        item.title.toLowerCase().includes(q) ||
        item.subtext.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q) ||
        item.type.toLowerCase().includes(q) ||
        item.typeLabel.toLowerCase().includes(q) ||
        item.statusLabel.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (recordSortBy === 'status') {
        return a.statusLabel.localeCompare(b.statusLabel);
      }
      const timeA = new Date(a.dateISO || 0).getTime();
      const timeB = new Date(b.dateISO || 0).getTime();
      return recordSortBy === 'date_asc' ? timeA - timeB : timeB - timeA;
    });
  }, [combinedRecords, recordSearch, recordTypeFilter, recordStatusFilter, recordSortBy]);

  const {
    currentPage: recordsPage,
    setCurrentPage: setRecordsPage,
    totalItems: totalRecordsCount,
    paginatedItems: paginatedRecords
  } = usePagination(filteredRecords, 6, [
    recordSearch,
    recordTypeFilter,
    recordStatusFilter,
    recordSortBy,
    userTickets.length,
    myBookings.length
  ]);

  const activeFilterCount =
    (recordTypeFilter !== 'all' ? 1 : 0) +
    (recordStatusFilter !== 'all' ? 1 : 0) +
    (recordSortBy !== 'date_desc' ? 1 : 0);

  const getRecordNextStepHint = (item: KioskManageRecord): string => {
    if (item.rawBooking) {
      const b = item.rawBooking;
      const paid = isBookingPaid(b);
      if (b.status === 'rejected' || b.status === 'cancelled') {
        return isEn ? 'Application closed' : 'Permohonan ditutup';
      }
      if (!paid && (b.status === 'pending' || b.status === 'approved')) {
        return isEn ? 'Complete payment' : 'Lengkapkan bayaran';
      }
      if (b.status === 'pending') {
        return isEn ? 'Awaiting approval' : 'Menunggu semakan';
      }
      if (b.status === 'approved' && !b.tenancySigned) {
        return isEn ? 'Sign agreement' : 'Meterai perjanjian';
      }
      return isEn ? 'Ready for operation' : 'Sedia mula operasi';
    }
    if (item.rawTicket) {
      if (item.rawTicket.status === 'resolved') {
        return isEn ? 'Issue resolved' : 'Tindakan selesai';
      }
      if (item.rawTicket.status === 'in_progress') {
        return isEn ? 'Maintenance ongoing' : 'Sedang dibaiki';
      }
      return isEn ? 'Queued for review' : 'Menunggu tindakan';
    }
    return '';
  };

  const activeFilterSummaryLabel = useMemo(() => {
    const parts: string[] = [];
    if (recordTypeFilter !== 'all') {
      parts.push(
        recordTypeFilter === 'aduan'
          ? isEn ? 'Facility Reports' : 'Aduan Fasiliti'
          : isEn ? 'Applications' : 'Permohonan'
      );
    }
    if (recordStatusFilter !== 'all') {
      parts.push(
        recordStatusFilter === 'active'
          ? isEn ? 'Active' : 'Aktif'
          : recordStatusFilter === 'processing'
          ? isEn ? 'In Review / Received' : 'Diproses / Diterima'
          : isEn ? 'Closed' : 'Selesai / Batal'
      );
    }
    if (recordSearch.trim()) {
      parts.push(`"${recordSearch.trim()}"`);
    }
    return parts.length > 0 ? parts.join(' · ') : isEn ? 'All active records' : 'Semua rekod aktif';
  }, [recordTypeFilter, recordStatusFilter, recordSearch, isEn]);

  const handleCopyReference = async (refText: string) => {
    const ok = await copyToClipboard(refText);
    if (ok) {
      showToast(
        isEn ? `Reference ${refText} copied.` : `Rujukan ${refText} berjaya disalin.`,
        'success'
      );
    } else {
      showToast(
        isEn ? 'Unable to copy reference.' : 'Gagal menyalin rujukan.',
        'error'
      );
    }
  };

  const handleExportKioskExcel = () => {
    if (filteredRecords.length === 0) return;
    exportKioskRecordsToExcel(
      filteredRecords.map((item) => {
        const b = item.rawBooking;
        const paid = b ? isBookingPaid(b) : false;
        return {
          refCode: item.refCode,
          title: item.title,
          subtext: item.subtext,
          location: item.location,
          typeLabel: item.typeLabel,
          dateLabel: item.dateLabel,
          statusLabel: item.statusLabel,
          paymentStatusLabel: b
            ? paid
              ? isEn ? 'Paid' : 'Lunas'
              : isEn ? 'Unpaid' : 'Belum Bayar'
            : undefined,
          paymentReference: b?.paymentReference || undefined,
          amountRM: b ? Number(b.monthlyRate || 0) : undefined,
          durationMonths: b?.durationMonths,
          nextStepHint: getRecordNextStepHint(item)
        };
      }),
      {
        language: isEn ? 'en' : 'ms',
        filterSummary: activeFilterSummaryLabel,
        userName: userProfile?.fullName || user?.displayName || user?.email || undefined
      }
    );
    showToast(
      isEn
        ? `Exported ${filteredRecords.length} record(s) to Excel.`
        : `${filteredRecords.length} rekod berjaya dieksport ke Excel.`,
      'success'
    );
  };

  const handlePrintKioskSummary = () => {
    if (filteredRecords.length === 0) return;
    const html = generateKioskRecordsSummaryHtml({
      items: filteredRecords.map((item) => {
        const b = item.rawBooking;
        const paid = b ? isBookingPaid(b) : false;
        return {
          refCode: item.refCode,
          title: item.title,
          location: item.location,
          typeLabel: item.typeLabel,
          dateLabel: item.dateLabel,
          statusLabel: item.statusLabel,
          paymentLabel: b
            ? paid
              ? isEn ? 'Paid' : 'Lunas'
              : isEn ? 'Unpaid' : 'Belum Bayar'
            : undefined,
          amountRM: b ? Number(b.monthlyRate || 0) : undefined,
          nextStepHint: getRecordNextStepHint(item)
        };
      }),
      language: isEn ? 'en' : 'ms',
      userName: userProfile?.fullName || user?.displayName || user?.email || undefined,
      filterSummary: activeFilterSummaryLabel
    });
    void openAndPrintDocument(
      html,
      isEn ? 'KBelia_Kiosk_Summary' : 'Ringkasan_Rekod_Kiosk_KBelia'
    );
  };

  const toggleExpandedRecord = (id: string) => {
    setExpandedRecordIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const openComplaintDialog = (booking?: CapsuleBooking | null) => {
    if (!isAdmin) {
      const candidate =
        booking && isBookingActivatedForReporting(booking) ? booking : eligibleReportBooking;
      if (!candidate) {
        showToast({
          type: 'info',
          title: isEn ? 'Facility Reports Locked' : 'Aduan Fasiliti Belum Dibuka',
          message: reportLockedReason
        });
        return;
      }
      setMaintenanceComplaintBooking(candidate);
      setComplaintSuccess(null);
      setComplaintNotes('');
      return;
    }
    const targetBooking = booking || activeBooking;
    if (targetBooking) {
      setMaintenanceComplaintBooking(targetBooking);
      setComplaintSuccess(null);
      setComplaintNotes('');
    } else if (onOpenMaintenanceModal) {
      onOpenMaintenanceModal();
    }
  };

  // Restore draft when entering 'book' view
  useEffect(() => {
    if (view === 'book') {
      setSubmitted(false);
      setStep(1);
      setIsGoodToKnowExpanded(false);
      setError(null);
      setFieldErrors({});

      const draft = loadFormDraft<any>('kiosk_booking');
      if (draft && draft.data && !hasDraftRestored) {
        if (draft.data.businessName) setBusinessName(draft.data.businessName);
        if (draft.data.businessCategory) setBusinessCategory(draft.data.businessCategory);
        if (draft.data.phone) setPhone(draft.data.phone);
        if (draft.data.icNumber) setIcNumber(draft.data.icNumber);
        if (draft.data.pitchNotes) setPitchNotes(draft.data.pitchNotes);
        setHasDraftRestored(true);
      }
    }
  }, [view, hasDraftRestored]);

  // Sync user profile defaults if fields empty
  useEffect(() => {
    if (userProfile?.businessName && !businessName) setBusinessName(userProfile.businessName);
    if (userProfile?.phone && !phone) setPhone(userProfile.phone);
    if (userProfile?.icNumber && !icNumber) setIcNumber(userProfile.icNumber);
  }, [userProfile?.businessName, userProfile?.phone, userProfile?.icNumber]);

  // Auto-save draft
  useEffect(() => {
    if (view === 'book' && businessName) {
      saveFormDraft('kiosk_booking', {
        businessName,
        businessCategory,
        phone,
        icNumber,
        pitchNotes,
        selectedSlotId
      });
    }
  }, [view, businessName, businessCategory, phone, icNumber, pitchNotes, selectedSlotId]);

  // Sync preselectedSlot when explicitly selected from Peta Hab
  useEffect(() => {
    if (
      preselectedSlot &&
      preselectedSlot.status === 'available' &&
      !preselectedSlot.currentTenantBusinessName
    ) {
      setSelectedSlotId(preselectedSlot.id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preselectedSlot]);

  // Keep selectedSlotId synchronized with currently available slots
  useEffect(() => {
    if (
      preselectedSlot &&
      preselectedSlot.status === 'available' &&
      !preselectedSlot.currentTenantBusinessName
    ) {
      return;
    }
    setSelectedSlotId((prev) => {
      if (prev && availableSlots.some((s) => s.id === prev)) {
        return prev;
      }
      return availableSlots[0]?.id || '';
    });
  }, [availableSlots, preselectedSlot]);

  const currentSlot =
    (preselectedSlot &&
    preselectedSlot.status === 'available' &&
    !preselectedSlot.currentTenantBusinessName
      ? availableSlots.find((s) => s.id === preselectedSlot.id) || preselectedSlot
      : availableSlots.find((s) => s.id === selectedSlotId) || availableSlots[0]) || null;
  const isCurrentSlotAvailable = Boolean(
    currentSlot && currentSlot.status === 'available' && !currentSlot.currentTenantBusinessName
  );
  const monthlyRate = Number(currentSlot?.monthlyRate) || 150;
  const marketRate =
    subsidyRate > 0 && subsidyRate < 100
      ? Math.round(monthlyRate / (1 - subsidyRate / 100))
      : monthlyRate * 2;

  const handleNextStep = () => {
    setError(null);
    setFieldErrors({});

    if (hasActiveBooking) {
      setError(
        isEn
          ? 'You already have 1 active kiosk booking. Please cancel your existing booking first.'
          : 'Anda sudah mempunyai 1 tempahan kiosk aktif. Sila batalkan tempahan sedia ada terlebih dahulu.'
      );
      return;
    }

    if (step === 1) {
      if (!currentSlot) {
        setError(isEn ? 'Please select a valid kiosk location.' : 'Sila pilih lokasi kiosk yang sah.');
        return;
      }
      if (!isCurrentSlotAvailable) {
        setError(
          isEn
            ? `Kiosk ${currentSlot.code} (${localizeSlotDisplay(currentSlot, language).name}) is currently occupied. Please choose an available kiosk.`
            : `Kiosk ${currentSlot.code} (${currentSlot.name}) telah disewa atau sedang beroperasi. Sila pilih kiosk yang masih kosong.`
        );
        return;
      }
      setStep(2);
    } else if (step === 2) {
      const errors: Record<string, string> = {};

      if (!businessName.trim()) {
        errors.businessName = isEn
          ? 'Please enter your business or brand name.'
          : 'Sila masukkan nama perniagaan atau jenama anda.';
      }

      if (!phone.trim()) {
        errors.phone = isEn
          ? 'Please enter a contact phone number.'
          : 'Sila masukkan nombor telefon untuk dihubungi.';
      } else if (!validateMalaysianPhone(phone)) {
        errors.phone = isEn
          ? 'Please enter a valid phone number.'
          : 'Sila masukkan nombor telefon yang sah.';
      }

      if (!icNumber.trim()) {
        errors.icNumber = isEn
          ? 'Please enter a valid 12-digit MyKad number.'
          : 'Sila masukkan nombor MyKad 12 digit yang sah.';
      } else {
        const icValidation = validateMyKad(icNumber);
        if (!icValidation.isValid) {
          errors.icNumber =
            icValidation.errorMessage ||
            (isEn
              ? 'Please enter a valid 12-digit MyKad number.'
              : 'Sila masukkan nombor MyKad 12 digit yang sah.');
        }
      }

      if (Object.keys(errors).length > 0) {
        setFieldErrors(errors);
        setError(
          isEn
            ? 'Please review and correct the fields highlighted in red below.'
            : 'Sila periksa dan betulkan maklumat yang bertanda merah di bawah.'
        );
        return;
      }

      setStep(3);
    } else if (step === 3) {
      if (!pdpaConsent) {
        setError(
          isEn
            ? 'Please tick the declaration box before proceeding to payment.'
            : 'Sila tandakan kotak persetujuan sebelum meneruskan ke pembayaran.'
        );
        return;
      }
      setStep(4);
    }
  };

  const handleCompleteBookingWithPayment = async (paymentResult: OnlinePaymentResult) => {
    if (!user) {
      setError(isEn ? 'Please sign in first to apply.' : 'Sila log masuk terlebih dahulu untuk memohon.');
      return;
    }

    if (hasActiveBooking) {
      setError(
        isEn
          ? 'You already have 1 active kiosk booking. Duplicate bookings are not allowed.'
          : 'Anda sudah mempunyai 1 tempahan kiosk aktif. Anda tidak boleh membuat tempahan dua kali.'
      );
      return;
    }

    if (isMaintenanceMode) {
      setError(
        isEn
          ? 'New applications are temporarily closed for maintenance. Please try again later.'
          : 'Sistem permohonan baharu sedang diselenggara buat sementara waktu. Sila cuba sebentar lagi.'
      );
      return;
    }

    if (!currentSlot) {
      setError(
        isEn
          ? 'No kiosk unit selected. Please choose a unit from the Kiosk Map.'
          : 'Tiada unit kiosk dipilih. Sila pilih unit dari Peta Kiosk.'
      );
      return;
    }

    if (!pdpaConsent) {
      setError(
        isEn
          ? 'Please tick the declaration box before continuing.'
          : 'Sila tandakan kotak persetujuan sebelum meneruskan.'
      );
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const createdBooking = await createCapsuleBooking({
        slotId: currentSlot.id,
        slotCode: currentSlot.code,
        slotName: currentSlot.name,
        hubLocation: currentSlot.hubLocation,
        applicantId: user.uid,
        applicantName: userProfile?.fullName || user.displayName || (isEn ? 'Youth Entrepreneur' : 'Usahawan Belia'),
        applicantEmail: user.email || '',
        applicantPhone: phone || userProfile?.phone || '+60',
        applicantMyKad: icNumber.trim(),
        businessName,
        businessCategory,
        durationMonths,
        startDate: startDate || todayISO,
        monthlyRate,
        pitchNotes,
        paymentStatus: 'paid',
        paymentMethod: paymentResult.paymentMethod,
        paymentChannel: paymentResult.paymentChannel,
        paymentReference: paymentResult.paymentReference,
        paidAmount: paymentResult.paidAmount,
        paidAt: paymentResult.paidAt
      });

      confetti({ particleCount: 70, spread: 60 });
      clearFormDraft('kiosk_booking');
      setRecentBookedBooking(createdBooking);
      setSubmitted(false);
      emitAdminOrMentorNotification({
        title: isEn
          ? `Kiosk Application & Payment: ${currentSlot.code}`
          : `Permohonan & Bayaran Kiosk: ${currentSlot.code}`,
        message: isEn
          ? `${businessName} (${userProfile?.fullName || user.displayName || 'Youth Entrepreneur'}) applied for unit ${localizeSlotDisplay(currentSlot, language).name} with Paid status (${paymentResult.paymentReference}).`
          : `${businessName} (${userProfile?.fullName || user.displayName || 'Usahawan Belia'}) telah memohon unit ${currentSlot.name} dengan bayaran Lunas (${paymentResult.paymentReference}).`,
        senderRole: 'user',
        targetRole: 'admin',
        targetUserId: '',
        sender: userProfile?.fullName || user.displayName || (isEn ? 'Youth Entrepreneur' : 'Usahawan Belia'),
        type: 'kiosk',
        actionTab: 'admin'
      });
      showToast({
        type: 'success',
        title: isEn ? 'Payment Settled & Application Recorded' : 'Bayaran Lunas & Permohonan Direkodkan',
        message: isEn
          ? `Unit ${currentSlot.code} marked Paid (Ref: ${paymentResult.paymentReference}).`
          : `Unit ${currentSlot.code} berstatus Lunas (Rujukan: ${paymentResult.paymentReference}).`
      });
      onRefresh();
      onChangeView('browse');
    } catch (err: any) {
      console.error(err);
      setError(
        err.message ||
          (isEn ? 'Failed to submit application. Please try again.' : 'Gagal menghantar permohonan. Sila cuba lagi.')
      );
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const handleSettlePendingPayment = async (paymentResult: OnlinePaymentResult) => {
    if (!paymentModalBooking) return;
    try {
      setPayingBooking(true);
      const updated = await recordBookingPayment(
        paymentModalBooking.id,
        paymentResult,
        paymentModalBooking
      );
      const mergedBooking: CapsuleBooking = updated || {
        ...paymentModalBooking,
        paymentStatus: 'paid',
        paymentMethod: paymentResult.paymentMethod,
        paymentChannel: paymentResult.paymentChannel,
        paymentReference: paymentResult.paymentReference,
        paidAmount: paymentResult.paidAmount,
        paidAt: paymentResult.paidAt
      };
      setPaidBookingOverrides((prev) => ({
        ...prev,
        [mergedBooking.id]: mergedBooking
      }));
      if (recentBookedBooking?.id === mergedBooking.id) {
        setRecentBookedBooking(mergedBooking);
      }
      if (selectedReceiptBooking?.id === mergedBooking.id) {
        setSelectedReceiptBooking(mergedBooking);
      }
      setPaymentModalBooking(null);
      confetti({ particleCount: 60, spread: 55 });
      showToast({
        type: 'success',
        title: isEn ? 'Payment Confirmed (Paid)' : 'Pembayaran Berjaya Disahkan (Lunas)',
        message: isEn
          ? `Transaction Ref: ${paymentResult.paymentReference}`
          : `Rujukan Transaksi: ${paymentResult.paymentReference}`
      });
      onRefresh();
    } catch (err: any) {
      showToast({
        type: 'error',
        title: isEn ? 'Payment Error' : 'Ralat Pembayaran',
        message:
          err?.message ||
          (isEn
            ? 'Failed to record online payment. Please try again.'
            : 'Gagal merekodkan pembayaran atas talian. Sila cuba lagi.')
      });
      throw err;
    } finally {
      setPayingBooking(false);
    }
  };

  const handleConfirmCancel = async () => {
    if (!activeBooking) return;
    try {
      setCancellingBooking(true);
      await updateBookingStatus(
        activeBooking.id,
        'cancelled',
        isEn ? 'Booking cancelled by entrepreneur.' : 'Tempahan dibatalkan oleh usahawan.',
        activeBooking.slotId,
        activeBooking.businessName,
        activeBooking.applicantId,
        activeBooking
      );
      setRecentBookedBooking(null);
      setIsConfirmingCancel(false);
      showToast({
        type: 'info',
        title: isEn ? 'Kiosk Booking Cancelled' : 'Tempahan Kiosk Dibatalkan',
        message: isEn
          ? `Booking for slot ${activeBooking.slotCode} has been cancelled. You may now apply for another unit.`
          : `Tempahan slot ${activeBooking.slotCode} telah dibatalkan. Anda kini boleh memohon unit lain.`
      });
      onRefresh();
    } catch {
      showToast({
        type: 'error',
        title: isEn ? 'Cancellation Error' : 'Ralat Pembatalan',
        message: isEn
          ? 'Failed to cancel kiosk booking. Please try again.'
          : 'Gagal membatalkan tempahan kiosk. Sila cuba lagi.'
      });
    } finally {
      setCancellingBooking(false);
    }
  };

  return (
    <div className="w-full space-y-4">

      {/* ================================================================= */}
      {/* VIEW 1: KIOSK SAYA & DIREKTORI KIOSK (BROWSE)                     */}
      {/* ================================================================= */}
      {view === 'browse' && (
        <div className="space-y-5 animate-dashboard-tab">
          {/* Bar Tajuk Rasmi Kiosk Saya */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3.5 min-w-0">
              <SectionMotifSvgArtwork variant="gerbangKiosk" className="w-18 h-13 shrink-0 hidden sm:block" />
              <div>
                <h1 className="font-display text-fluid-portal font-extrabold text-black dark:text-white tracking-tight kbelia-trim">
                  {isEn ? 'Youth Kiosks' : 'Kiosk Belia'}
                </h1>
                <p className="text-sm text-black/65 dark:text-white/70 mt-0.5">
                  {activeBooking
                    ? isEn
                      ? 'Review your active kiosk booking status and explore Kelantan district hubs.'
                      : 'Semak status permohonan aktif anda dan teroka hab kiosk Kelantan.'
                    : isEn
                    ? 'Review available kiosk hubs and select a unit to submit your application.'
                    : 'Semak lokasi hab dan pilih unit kiosk bagi mengemukakan permohonan.'}
                </p>
              </div>
            </div>
          </div>

          {/* Kad Ringkasan Kiosk Ditempah (Dipaparkan Secara Langsung) */}
          {activeBooking && (() => {
            const activePaid = isBookingPaid(activeBooking);
            const activeRate = Number(activeBooking.paidAmount || activeBooking.monthlyRate || activeBookingSlot?.monthlyRate || 150);
            const localizedActiveSlot = activeBookingSlot
              ? localizeSlotDisplay(activeBookingSlot, language)
              : null;
            return (
              <section
                aria-label={isEn ? 'Booked Kiosk' : 'Kiosk Ditempah'}
                style={{ '--stagger': 0 } as React.CSSProperties}
                className="animate-dashboard-card kbelia-motion-active-edge rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 p-5 sm:p-6 shadow-2xs transition-all hover:shadow-md"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 border-b border-slate-200 dark:border-zinc-700">
                  <div className="flex items-center gap-2 text-xs font-bold text-black/60 dark:text-white/65">
                    <CardHeaderSvgEmblem kind="kioskStatus" role="belia" className="w-7 h-7" />
                    <span className="kbelia-small-caps">{isEn ? 'Booked Kiosk' : 'Kiosk Ditempah'}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono text-black dark:text-white tabular-nums">
                      KBN-{activeBooking.slotCode}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-xs font-bold">
                    {(() => {
                      const activeActivated =
                        activeBooking.status === 'approved' && Boolean(activeBooking.tenancySigned) && activePaid;
                      return (
                        <span
                          className={`inline-flex items-center gap-1.5 whitespace-nowrap ${
                            activeActivated
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : activeBooking.status === 'approved'
                              ? 'text-blue-700 dark:text-blue-400'
                              : 'text-amber-700 dark:text-amber-400'
                          }`}
                        >
                          <span
                            className={`w-2 h-2 rounded-full shrink-0 ${
                              activeActivated
                                ? 'bg-emerald-600'
                                : activeBooking.status === 'approved'
                                ? 'bg-blue-600'
                                : 'bg-amber-500'
                            }`}
                          />
                          <span>
                            {activeActivated
                              ? isEn
                                ? 'Active'
                                : 'Aktif'
                              : activeBooking.status === 'approved'
                              ? isEn
                                ? 'Reserved'
                                : 'Ditempah'
                              : isEn
                              ? 'Under Review'
                              : 'Dalam Semakan'}
                          </span>
                        </span>
                      );
                    })()}

                    <span
                      className={`inline-flex items-center gap-1.5 whitespace-nowrap ${
                        activePaid
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-amber-700 dark:text-amber-400'
                      }`}
                    >
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 ${
                          activePaid ? 'bg-emerald-600' : 'bg-amber-500'
                        }`}
                      />
                      <span>
                        {activePaid ? (isEn ? 'Paid' : 'Lunas') : isEn ? 'Unpaid' : 'Belum Bayar'}
                      </span>
                    </span>
                  </div>
                </div>

                {/* 5-Step Kiosk Activation Timeline & Clear Next Step */}
                {(() => {
                  const isApproved = activeBooking.status === 'approved';
                  const isSigned = Boolean(activeBooking.tenancySigned);
                  const isActivated = isApproved && isSigned && activePaid;
                  const steps = [
                    { key: 'apply', label: isEn ? 'Submitted' : 'Mohon', done: true },
                    { key: 'review', label: isEn ? 'Approval' : 'Semakan', done: isApproved },
                    { key: 'sign', label: isEn ? 'Agreement' : 'Tandatangan', done: isApproved && isSigned },
                    { key: 'pay', label: isEn ? 'Payment' : 'Bayaran', done: isApproved && isSigned && activePaid },
                    { key: 'active', label: isEn ? 'Active' : 'Aktif', done: isActivated }
                  ];
                  const nextIdx = steps.findIndex((s) => !s.done);
                  const hintText = isActivated
                    ? isEn
                      ? 'Your kiosk is active and ready for daily sales recording.'
                      : 'Kiosk anda sudah aktif dan sedia untuk rekod jualan harian.'
                    : !isApproved
                    ? isEn
                      ? 'Next step: Wait for secretariat approval of your application.'
                      : 'Langkah seterusnya: Tunggu kelulusan urusetia bagi permohonan anda.'
                    : !isSigned
                    ? isEn
                      ? 'Next step: Sign the digital tenancy agreement to unlock payment.'
                      : 'Langkah seterusnya: Tandatangan perjanjian sewa digital untuk teruskan ke bayaran.'
                    : isEn
                    ? 'Next step: Complete your rental payment to activate this kiosk.'
                    : 'Langkah seterusnya: Jelaskan bayaran sewa untuk mengaktifkan kiosk ini.';

                  return (
                    <div className="mt-3.5 rounded-xl bg-slate-50/90 dark:bg-zinc-800/60 border border-slate-200/80 dark:border-zinc-700/80 p-3 space-y-2">
                      <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
                        {steps.map((st, idx) => {
                          const isCurrent = idx === nextIdx;
                          return (
                            <React.Fragment key={st.key}>
                              <div className="flex items-center gap-1.5 shrink-0">
                                <span
                                  className={`w-5 h-5 rounded-full text-[11px] font-extrabold inline-flex items-center justify-center border transition-colors ${
                                    st.done
                                      ? 'bg-emerald-600 text-white border-emerald-600'
                                      : isCurrent
                                      ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-500 ring-2 ring-amber-400/35'
                                      : 'bg-white dark:bg-zinc-900 text-black/45 dark:text-white/45 border-slate-300 dark:border-zinc-600'
                                  }`}
                                >
                                  {st.done ? <Check className="w-3 h-3 stroke-[3]" /> : idx + 1}
                                </span>
                                <span
                                  className={`text-xs font-bold whitespace-nowrap ${
                                    st.done
                                      ? 'text-emerald-800 dark:text-emerald-300'
                                      : isCurrent
                                      ? 'text-amber-900 dark:text-amber-200'
                                      : 'text-black/50 dark:text-white/50'
                                  }`}
                                >
                                  {st.label}
                                </span>
                              </div>
                              {idx < steps.length - 1 && (
                                <div
                                  className={`h-0.5 flex-1 min-w-[14px] rounded-full ${
                                    st.done ? 'bg-emerald-500' : 'bg-slate-200 dark:bg-zinc-700'
                                  }`}
                                />
                              )}
                            </React.Fragment>
                          );
                        })}
                      </div>
                      <p className="text-xs font-semibold text-black/75 dark:text-white/80 leading-snug">
                        {hintText}
                      </p>
                    </div>
                  );
                })()}

                <div className="mt-4 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4 min-w-0 flex-1">
                    <div className="w-full sm:w-44 aspect-[16/10] rounded-xl overflow-hidden bg-slate-100 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 shrink-0">
                      <PortalImage
                        src={resolveBookingKioskImage(activeBooking, safeAllSlots)}
                        alt={localizedActiveSlot?.name || activeBooking.slotName}
                        fallbackType="kiosk"
                        fallbackLabel={activeBooking.slotCode}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="min-w-0 flex-1 space-y-2.5">
                      <div>
                        <h2
                          title={`${activeBooking.slotCode} · ${localizedActiveSlot?.name || activeBooking.slotName}`}
                          className="text-base sm:text-lg font-extrabold text-black dark:text-white tracking-tight kbelia-clamp-2 kbelia-trim"
                        >
                          {activeBooking.slotCode} · {localizedActiveSlot?.name || activeBooking.slotName}
                        </h2>
                        <p className="text-sm text-black/65 dark:text-white/70 truncate mt-0.5">
                          {localizedActiveSlot?.hubLocation || activeBooking.hubLocation} · {activeBooking.businessName}
                        </p>
                      </div>

                      <div className="pt-2.5 border-t border-slate-200/80 dark:border-zinc-700/80 flex flex-wrap items-center gap-x-6 gap-y-1.5 text-xs sm:text-sm tabular-nums">
                        <div>
                          <span className="text-black/55 dark:text-white/60">
                            {isEn ? 'Rent: ' : 'Sewa: '}
                          </span>
                          <span className="font-bold text-black dark:text-white">
                            <LivingNumber value={`RM ${activeRate.toLocaleString('ms-MY')}`} role="belia" />{' '}
                            {isEn ? 'per month' : 'sebulan'}
                          </span>
                        </div>
                        <div>
                          <span className="text-black/55 dark:text-white/60">
                            {isEn ? 'Duration: ' : 'Tempoh: '}
                          </span>
                          <span className="font-bold text-black dark:text-white">
                            <LivingNumber value={activeBooking.durationMonths} role="belia" highlight="secondary" />{' '}
                            {isEn ? 'Months' : 'Bulan'}
                          </span>
                        </div>
                        <div>
                          <span className="text-black/55 dark:text-white/60">
                            {isEn ? 'Payment: ' : 'Bayaran: '}
                          </span>
                          <span
                            className={`font-bold ${
                              activePaid
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : 'text-amber-700 dark:text-amber-400'
                            }`}
                          >
                            {activePaid
                              ? `${isEn ? 'Paid' : 'Lunas'} (${formatPaymentMethodLabel(
                                  activeBooking.paymentMethod,
                                  activeBooking.paymentChannel,
                                  language
                                )})`
                              : `RM ${activeRate.toLocaleString('ms-MY')} (${isEn ? 'Due' : 'Tertunggak'})`}
                          </span>
                        </div>
                        {activePaid && activeBooking.paymentReference ? (
                          <div>
                            <span className="text-black/55 dark:text-white/60">
                              {isEn ? 'Ref: ' : 'Rujukan: '}
                            </span>
                            <span className="font-mono font-bold text-black dark:text-white">
                              {activeBooking.paymentReference}
                            </span>
                          </div>
                        ) : (
                          <div>
                            <span className="text-black/55 dark:text-white/60">
                              {isEn ? 'Start: ' : 'Mula: '}
                            </span>
                            <span className="font-bold text-black dark:text-white">
                              {formatDisplayDate(activeBooking.startDate)}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-end shrink-0">
                    <ActionButtonGroup
                      compact
                      primaryActions={[
                        ...(activeBooking.status === 'approved' && !activeBooking.tenancySigned && onOpenTenancyAgreement
                          ? [
                              {
                                label: isEn ? 'Sign Agreement' : 'Tandatangan Perjanjian',
                                icon: <PenTool className="w-3.5 h-3.5" />,
                                tone: 'primary' as const,
                                onClick: () => onOpenTenancyAgreement(activeBooking)
                              }
                            ]
                          : []),
                        ...(!activePaid
                          ? [
                              {
                                label: isEn ? 'Pay Now' : 'Bayar Sekarang',
                                icon: <CreditCard className="w-3.5 h-3.5" />,
                                tone: 'primary' as const,
                                onClick: () => setPaymentModalBooking(activeBooking)
                              }
                            ]
                          : []),
                        {
                          label: isEn ? 'Manage Kiosk' : 'Urus Kiosk',
                          icon: <ArrowRight className="w-3.5 h-3.5" />,
                          tone: 'secondary' as const,
                          onClick: () => {
                            setIsConfirmingCancel(false);
                            onChangeView('manage');
                          }
                        }
                      ]}
                      overflowAriaLabel={isEn ? 'More kiosk actions' : 'Tindakan kiosk lain'}
                      overflowItems={[
                        {
                          label: isEn ? 'Kiosk Reports' : 'Aduan Kiosk',
                          icon: <Wrench className="w-4 h-4" />,
                          onClick: () => onChangeView('maintenance')
                        },
                        {
                          label: isEn ? 'Payment Receipt' : 'Resit Bayaran',
                          icon: <Receipt className="w-4 h-4" />,
                          onClick: () => setSelectedReceiptBooking(activeBooking)
                        }
                      ]}
                    />
                  </div>
                </div>
              </section>
            );
          })()}

          <CapsuleGrid
            slots={slots}
            bookings={bookings}
            portalSettings={portalSettings}
            hideHeader={true}
            onSelectSlot={(slot) => {
              if (hasActiveBooking) {
                onChangeView('manage');
                return;
              }
              onSelectSlotForBooking(slot);
              onChangeView('book');
            }}
            onViewTenantDetail={onViewTenantDetail}
            onOpenNewBooking={() => {
              if (hasActiveBooking) {
                onChangeView('manage');
                return;
              }
              onChangeView('book');
            }}
            selectedHub={selectedHub}
            onSelectHub={onSelectHub}
            maxBudget={maxBudget}
            onBudgetChange={onBudgetChange}
            isReadOnly={false}
            hasActiveBooking={hasActiveBooking}
            onGoToManageBooking={() => {
              setIsConfirmingCancel(false);
              onChangeView('manage');
            }}
          />
        </div>
      )}

      {/* ================================================================= */}
      {/* VIEW 2: PERMOHONAN SEWA KIOSK (SUSUN ATUR DUA LAJUR MODEN)        */}
      {/* ================================================================= */}
      {view === 'book' && (
        <div className="space-y-4 animate-dashboard-tab">
          {/* Bar Atas Ringkas */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <CardHeaderSvgEmblem kind="kioskStatus" role="belia" className="w-10 h-10" />
              <h1 className="font-display text-fluid-portal font-extrabold text-black dark:text-white tracking-tight kbelia-trim">
                {isEn ? 'Kiosk Application' : 'Permohonan Kiosk'}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
              {hasActiveBooking && (
                <button
                  type="button"
                  onClick={() => {
                    setIsConfirmingCancel(false);
                    onChangeView('manage');
                  }}
                  className={`px-3.5 py-2 text-sm inline-flex items-center gap-2 ${roleTheme.secondaryButtonClass}`}
                >
                  <ClipboardList className="w-4 h-4" />
                  <span>{isEn ? 'Manage Kiosk' : 'Urus Kiosk'}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => onChangeView('browse')}
                className={`px-4 py-2 text-sm inline-flex items-center gap-2 ${roleTheme.secondaryButtonClass}`}
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{isEn ? 'Back' : 'Kembali'}</span>
              </button>
            </div>
          </div>

          {hasActiveBooking ? (
            <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-700 p-6 sm:p-10 text-center space-y-4 shadow-2xs">
              <div className="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 text-slate-600 dark:text-zinc-300 flex items-center justify-center mx-auto">
                <Store className="w-7 h-7" />
              </div>
              <div className="max-w-lg mx-auto space-y-1.5">
                <h2 className="text-lg font-black text-black dark:text-white">
                  {isEn ? 'Active Kiosk Booking Exists' : 'Tempahan Kiosk Aktif Sedia Ada'}
                </h2>
                <p className="text-[0.9375rem] text-black/75 dark:text-white/75 leading-relaxed">
                  {isEn
                    ? `You already have an active booking (${activeBooking?.slotCode}). Please cancel your existing booking before applying for a new unit.`
                    : `Anda sudah mempunyai tempahan aktif (${activeBooking?.slotCode}). Batalkan tempahan sedia ada terlebih dahulu untuk memohon unit baharu.`}
                </p>
              </div>
              <div className="pt-2 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setIsConfirmingCancel(false);
                    onChangeView('manage');
                  }}
                  className={`px-5 py-2.5 text-sm ${roleTheme.primaryButtonClass}`}
                >
                  {isEn ? 'Manage Booking' : 'Urus Tempahan'}
                </button>
                <button
                  type="button"
                  onClick={() => onChangeView('browse')}
                  className={`px-5 py-2.5 text-sm ${roleTheme.secondaryButtonClass}`}
                >
                  {isEn ? 'Kiosk Map' : 'Peta Kiosk'}
                </button>
              </div>
            </div>
          ) : !user ? (
            <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-700 p-8 sm:p-12 text-center space-y-4 shadow-2xs">
              <LogIn className="w-10 h-10 text-black dark:text-white/75 mx-auto" />
              <h2 className="text-base font-bold text-black dark:text-white">
                {isEn ? 'Sign In Required' : 'Log Masuk Diperlukan'}
              </h2>
              <button
                type="button"
                onClick={() => openLoginModal()}
                className={`py-2.5 px-6 text-sm ${roleTheme.primaryButtonClass}`}
              >
                {isEn ? 'Sign In' : 'Log Masuk'}
              </button>
            </div>
          ) : isMaintenanceMode ? (
            <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-700 p-8 sm:p-12 text-center space-y-4 shadow-2xs">
              <AlertCircle className="w-10 h-10 text-black/70 dark:text-white/75 mx-auto" />
              <h2 className="text-base font-bold text-black dark:text-white">
                {isEn ? 'Kiosk Applications Temporarily Closed' : 'Permohonan Kiosk Ditutup Sementara'}
              </h2>
              {portalSettings?.portalAnnouncement && (
                <p className="text-[0.9375rem] text-black/75 dark:text-white/75 max-w-md mx-auto">
                  {portalSettings.portalAnnouncement}
                </p>
              )}
            </div>
          ) : submitted ? (
            <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-700 p-8 sm:p-12 text-center space-y-4 shadow-2xs">
              <CheckCircle2 className="w-12 h-12 text-emerald-600 dark:text-emerald-400 mx-auto" />
              <h2 className="text-lg font-black text-black dark:text-white">
                {isEn ? 'Kiosk Application Submitted' : 'Permohonan Kiosk Berjaya Dihantar'}
              </h2>
              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-700 text-sm text-black dark:text-white max-w-sm mx-auto tabular-nums">
                {isEn ? 'Reference No.: ' : 'Nombor Rujukan: '}
                <strong>KBN-{currentSlot?.code}-{new Date().getFullYear()}</strong>
              </div>
              <div className="pt-2 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setIsConfirmingCancel(false);
                    onChangeView('manage');
                  }}
                  className={`py-2.5 px-6 text-sm ${roleTheme.primaryButtonClass}`}
                >
                  {isEn ? 'Manage Booking' : 'Urus Tempahan'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    onChangeView('browse');
                  }}
                  className={`py-2.5 px-5 text-sm ${roleTheme.secondaryButtonClass}`}
                >
                  {isEn ? 'Kiosk Map' : 'Peta Kiosk'}
                </button>
              </div>
            </div>
          ) : !currentSlot ? (
            <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-700 p-8 sm:p-12 text-center space-y-4 shadow-2xs">
              <Building2 className="w-10 h-10 text-black/45 dark:text-white/50 mx-auto" />
              <h2 className="text-base font-bold text-black dark:text-white">
                {isEn ? 'No Kiosk Units Available Currently' : 'Tiada Unit Kiosk Tersedia Buat Masa Ini'}
              </h2>
              <button
                type="button"
                onClick={() => onChangeView('browse')}
                className={`py-2.5 px-6 text-sm ${roleTheme.primaryButtonClass}`}
              >
                {isEn ? 'Kiosk Map' : 'Peta Kiosk'}
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Penunjuk 4 Langkah Mendatar */}
              <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-700 px-4 sm:px-8 py-4 shadow-2xs">
                <div className="max-w-3xl mx-auto">
                  <PortalMilestoneStepper
                    role={dashboardRole}
                    selectedIndex={step - 1}
                    onStepClick={(idx) => {
                      const targetStep = (idx + 1) as 1 | 2 | 3 | 4;
                      if (step > targetStep) {
                        setError(null);
                        setStep(targetStep);
                      }
                    }}
                    steps={[
                      {
                        id: 1,
                        label: isEn ? 'Unit & Term' : 'Unit & Tempoh',
                        status: step > 1 ? 'completed' : step === 1 ? 'current' : 'upcoming'
                      },
                      {
                        id: 2,
                        label: isEn ? 'Business Details' : 'Butiran Perniagaan',
                        status: step > 2 ? 'completed' : step === 2 ? 'current' : 'upcoming'
                      },
                      {
                        id: 3,
                        label: isEn ? 'Confirmation' : 'Pengesahan',
                        status: step > 3 ? 'completed' : step === 3 ? 'current' : 'upcoming'
                      },
                      {
                        id: 4,
                        label: isEn ? 'Payment' : 'Pembayaran',
                        status: step > 4 ? 'completed' : step === 4 ? 'current' : 'upcoming'
                      }
                    ]}
                  />
                </div>
              </div>

              {/* Susun Atur 2 Lajur (Kiri: Borang & Info Unit, Kanan: Ringkasan Melekit) */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                {/* LAJUR KIRI (8/12) */}
                <div className="lg:col-span-8 space-y-4">
                  {error && (
                    <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-800 text-sm text-black dark:text-white flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400" />
                      <span>{error}</span>
                    </div>
                  )}

                  <DirectionalStepPanel stepKey={step} orderIndex={step} className="space-y-5">
                  {step === 1 && (
                    <>
                      {/* Kad Unit Dipilih dari Peta Hab (Dikunci Tanpa Pilihan Lokasi Lain) */}
                      {(() => {
                        const localizedCurrentSlot = localizeSlotDisplay(currentSlot, language);
                        return (
                      <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-700 p-5 shadow-2xs space-y-5">
                        <div className="flex flex-col sm:flex-row gap-4 sm:gap-5 items-start">
                          <div className="w-full sm:w-52 shrink-0 aspect-[4/3] sm:h-36 rounded-xl overflow-hidden border border-slate-200 dark:border-zinc-700 bg-slate-100 dark:bg-zinc-800">
                            <PortalImage
                              src={resolveSlotImage(currentSlot)}
                              alt={localizedCurrentSlot.name}
                              fallbackType="kiosk"
                              fallbackLabel={currentSlot.code}
                              className="w-full h-full object-cover"
                            />
                          </div>

                          <div className="flex-1 min-w-0 w-full space-y-3">
                            <div>
                              <div className="flex items-center gap-2 text-xs font-semibold text-black/60 dark:text-white/65">
                                <span className={`font-mono font-bold ${roleTheme.accentTextClass}`}>
                                  {currentSlot.code}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span className="truncate">{localizedCurrentSlot.hubLocation}</span>
                              </div>
                              <h2 className="text-lg sm:text-xl font-extrabold text-black dark:text-white tracking-tight mt-0.5">
                                {localizedCurrentSlot.name}
                              </h2>
                              <p className="text-sm text-black/70 dark:text-white/75 flex items-center gap-1.5 mt-1">
                                <MapPin className="w-4 h-4 shrink-0" />
                                <span>{currentSlot.district}</span>
                              </p>
                            </div>

                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-slate-200 dark:border-zinc-700 text-xs sm:text-[13px]">
                              <div className="space-y-1.5">
                                <span className="text-black/55 dark:text-white/60 block leading-snug">
                                  {isEn ? 'Size' : 'Saiz'}
                                </span>
                                <span className="font-bold text-black dark:text-white flex items-center gap-2 tabular-nums leading-snug">
                                  <Maximize2 className="w-3.5 h-3.5 text-black/60 dark:text-white/65 shrink-0" />
                                  <span className="truncate">
                                    {localizeCapsuleSize(currentSlot.size, language)}
                                  </span>
                                </span>
                              </div>
                              <div className="space-y-1.5">
                                <span className="text-black/55 dark:text-white/60 block leading-snug">
                                  {isEn ? 'Power' : 'Kuasa'}
                                </span>
                                <span className="font-bold text-black dark:text-white flex items-center gap-2 leading-snug">
                                  <Zap className="w-3.5 h-3.5 text-black/60 dark:text-white/65 shrink-0" />
                                  <span>13A</span>
                                </span>
                              </div>
                              <div className="space-y-1.5">
                                <span className="text-black/55 dark:text-white/60 block leading-snug">
                                  {isEn ? 'Internet' : 'Internet'}
                                </span>
                                <span className="font-bold text-black dark:text-white flex items-center gap-2 leading-snug">
                                  <Wifi className="w-3.5 h-3.5 text-black/60 dark:text-white/65 shrink-0" />
                                  <span>WiFi</span>
                                </span>
                              </div>
                              <div className="space-y-1.5">
                                <span className="text-black/55 dark:text-white/60 block leading-snug">
                                  {isEn ? 'Subsidy' : 'Subsidi'}
                                </span>
                                <span className="font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-2 tabular-nums leading-snug">
                                  <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                                  <span>{isEn ? `Save RM ${Math.max(0, marketRate - monthlyRate)}` : `Jimat RM ${Math.max(0, marketRate - monthlyRate)}`}</span>
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Maklumat Penting Boleh Lipat */}
                        <div className="pt-4 border-t border-slate-200 dark:border-zinc-700 space-y-2.5">
                          <h3 className="text-sm font-extrabold text-black dark:text-white">
                            {isEn ? 'Good to Know' : 'Maklumat Penting'}
                          </h3>
                          <div className="space-y-1.5 text-[0.8125rem] sm:text-sm text-black/75 dark:text-white/75 leading-relaxed">
                            <ul className="space-y-1.5">
                              <li>
                                {isEn
                                  ? 'Limited to one (1) active application or lease per account.'
                                  : 'Terhad kepada satu (1) permohonan atau sewaan aktif bagi setiap akaun.'}
                              </li>
                              <li>
                                {isEn
                                  ? 'Booking cancellations can be made directly on the Manage Kiosk page.'
                                  : 'Pembatalan tempahan dibenarkan secara terus pada halaman Urus Tempahan.'}
                              </li>
                            </ul>
                            <div
                              className="kbelia-accordion-panel"
                              data-open={isGoodToKnowExpanded ? 'true' : 'false'}
                              aria-hidden={!isGoodToKnowExpanded}
                            >
                              <ul className="space-y-1.5 pt-1">
                                <li>
                                  {isEn
                                    ? 'Rental includes 13A electrical power, basic lighting, and hub security monitoring.'
                                    : 'Sewaan termasuk bekalan elektrik 13A, lampu asas, dan kawalan keselamatan hab.'}
                                </li>
                                <li>
                                  {isEn
                                    ? 'A QR-verified Digital Offer Letter is issued immediately upon secretariat approval.'
                                    : 'Surat Tawaran Digital berkod QR tersedia sebaik sahaja diluluskan urusetia.'}
                                </li>
                              </ul>
                            </div>
                          </div>
                          <div className="pt-1">
                            <button
                              type="button"
                              aria-expanded={isGoodToKnowExpanded}
                              onClick={() => setIsGoodToKnowExpanded((prev) => !prev)}
                              className={roleTheme.compactSecondaryButtonClass}
                            >
                              <span>
                                {isGoodToKnowExpanded
                                  ? isEn
                                    ? 'Close'
                                    : 'Tutup'
                                  : isEn
                                  ? 'Read more'
                                  : 'Baca lagi'}
                              </span>
                              {isGoodToKnowExpanded ? (
                                <ChevronUp className="w-3.5 h-3.5" />
                              ) : (
                                <ChevronDown className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                        </div>
                      </div>
                        );
                      })()}

                      {/* Pilihan Tempoh Sewaan & Tarikh Mula */}
                      <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-700 p-5 space-y-4 shadow-2xs">
                        <h3 className="text-base font-extrabold text-black dark:text-white">
                          {isEn ? 'Lease Duration *' : 'Tempoh Sewaan *'}
                        </h3>

                        <div className="space-y-2.5">
                          {[
                            {
                              months: 3,
                              title: isEn ? '3 Months' : '3 Bulan',
                              subtitle: isEn ? 'Starter Package' : 'Pakej Permulaan'
                            },
                            {
                              months: 6,
                              title: isEn ? '6 Months' : '6 Bulan',
                              subtitle: isEn ? 'Most Popular' : 'Paling Popular'
                            },
                            {
                              months: 12,
                              title: isEn ? '12 Months' : '12 Bulan',
                              subtitle: isEn ? 'Annual Package' : 'Pakej Tahunan'
                            }
                          ]
                            .filter((pkg) => pkg.months <= maxLeaseDuration)
                            .map((pkg) => {
                              const isSelected = durationMonths === pkg.months;
                              const pkgTotal = monthlyRate * pkg.months;
                              return (
                                <button
                                  key={pkg.months}
                                  type="button"
                                  onClick={() => setDurationMonths(pkg.months)}
                                  className={`w-full p-3.5 sm:px-4 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between gap-3 ${
                                    isSelected
                                      ? `${roleTheme.activeMiniBtnClass} ring-1 ring-current/20`
                                      : 'border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 hover:border-slate-400'
                                  }`}
                                >
                                  <div className="flex items-center gap-3 min-w-0">
                                    <div
                                      className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                                        isSelected
                                          ? roleTheme.badgeClass + ' border-transparent'
                                          : 'border-slate-300 dark:border-zinc-600 bg-white dark:bg-zinc-900'
                                      }`}
                                    >
                                      {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                                    </div>
                                    <div className="min-w-0">
                                      <div className="text-sm font-extrabold text-black dark:text-white">
                                        {pkg.title}
                                      </div>
                                      <div className="text-xs text-black/65 dark:text-white/70">
                                        {pkg.subtitle}
                                      </div>
                                    </div>
                                  </div>

                                  <div className="text-right shrink-0 tabular-nums">
                                    <div className={`text-sm font-black ${roleTheme.accentTextClass}`}>
                                      RM {pkgTotal.toLocaleString('ms-MY')}
                                    </div>
                                    <div className="text-xs text-black/60 dark:text-white/65">
                                      RM {monthlyRate.toLocaleString('ms-MY')} {isEn ? 'per month' : 'sebulan'}
                                    </div>
                                  </div>
                                </button>
                              );
                            })}
                        </div>

                        <div className="pt-3 border-t border-slate-200 dark:border-zinc-700">
                          <label className="text-sm font-bold text-black dark:text-white block mb-2">
                            {isEn ? 'Operation Start Date *' : 'Tarikh Mula Operasi *'}
                          </label>
                          <ModernDatePicker
                            value={startDate}
                            onChange={setStartDate}
                            valueFormat="iso"
                            minDate={todayISO}
                            placeholder={isEn ? 'Select operation start date' : 'Pilih tarikh mula operasi'}
                          />
                        </div>
                      </div>
                    </>
                  )}

                  {step === 2 && (
                    <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-700 p-5 sm:p-6 space-y-5 shadow-2xs">
                      <h2 className="text-base sm:text-lg font-extrabold text-black dark:text-white">
                        {isEn ? 'Business Details' : 'Butiran Perniagaan'}
                      </h2>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="text-xs kbelia-small-caps text-black/65 dark:text-white/70 block mb-1.5">
                            {isEn ? 'Business Name *' : 'Nama Perniagaan *'}
                          </label>
                          <div className="relative">
                            <input
                              type="text"
                              required
                              placeholder={isEn ? 'Business or brand name' : 'Nama perniagaan'}
                              value={businessName}
                              onChange={(e) => {
                                setBusinessName(e.target.value);
                                if (fieldErrors.businessName)
                                  setFieldErrors((prev) => ({ ...prev, businessName: '' }));
                              }}
                              className={`w-full pl-4 pr-10 py-2.5 rounded-xl text-sm font-medium focus:outline-none transition-all ${
                                fieldErrors.businessName
                                  ? 'bg-slate-50 dark:bg-zinc-950 border border-rose-500 text-black dark:text-white placeholder:text-black/45 dark:placeholder:text-white/45 focus:ring-2 focus:ring-rose-500/30'
                                  : roleTheme.inputClass
                              }`}
                            />
                            {businessName.trim() && !fieldErrors.businessName && (
                              <CheckCircle2 className="w-4.5 h-4.5 text-emerald-600 dark:text-emerald-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                            )}
                          </div>
                          {fieldErrors.businessName && (
                            <p className="mt-1.5 text-xs text-rose-600 dark:text-rose-400 flex items-center gap-1 font-medium">
                              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                              {fieldErrors.businessName}
                            </p>
                          )}
                        </div>

                        <div>
                          <label className="text-xs kbelia-small-caps text-black/65 dark:text-white/70 block mb-1.5">
                            {isEn ? 'Category *' : 'Kategori *'}
                          </label>
                          <select
                            value={businessCategory}
                            onChange={(e) => setBusinessCategory(e.target.value as BusinessCategory)}
                            className={`w-full px-4 py-2.5 rounded-xl text-sm font-medium focus:outline-none transition-all cursor-pointer ${roleTheme.inputClass}`}
                          >
                            {CATEGORIES.map((c) => (
                              <option key={c} value={c}>
                                {localizeBusinessCategory(c, language)}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="text-xs kbelia-small-caps text-black/65 dark:text-white/70 block mb-1.5">
                            {isEn ? 'Phone Number *' : 'Nombor Telefon *'}
                          </label>
                          <div className="relative">
                            <input
                              type="tel"
                              required
                              placeholder="01X-XXXXXXX"
                              value={phone}
                              onChange={(e) => {
                                setPhone(e.target.value);
                                if (fieldErrors.phone) setFieldErrors((prev) => ({ ...prev, phone: '' }));
                              }}
                              className={`w-full pl-4 pr-10 py-2.5 rounded-xl text-sm font-mono focus:outline-none transition-all ${
                                fieldErrors.phone
                                  ? 'bg-slate-50 dark:bg-zinc-950 border border-rose-500 text-black dark:text-white placeholder:text-black/45 dark:placeholder:text-white/45 focus:ring-2 focus:ring-rose-500/30'
                                  : roleTheme.inputClass
                              }`}
                            />
                            {phone.trim() && validateMalaysianPhone(phone) && !fieldErrors.phone && (
                              <CheckCircle2 className="w-4.5 h-4.5 text-emerald-600 dark:text-emerald-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                            )}
                          </div>
                          {fieldErrors.phone && (
                            <p className="mt-1.5 text-xs text-rose-600 dark:text-rose-400 flex items-center gap-1 font-medium">
                              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                              {fieldErrors.phone}
                            </p>
                          )}
                        </div>

                        <div>
                          <label className="text-xs kbelia-small-caps text-black/65 dark:text-white/70 block mb-1.5">
                            {isEn ? 'MyKad Number *' : 'No. Kad Pengenalan *'}
                          </label>
                          <div className="relative">
                            <input
                              type="text"
                              required
                              maxLength={14}
                              placeholder="XXXXXX-XX-XXXX"
                              value={icNumber}
                              onChange={(e) => {
                                setIcNumber(e.target.value);
                                if (fieldErrors.icNumber)
                                  setFieldErrors((prev) => ({ ...prev, icNumber: '' }));
                              }}
                              className={`w-full pl-4 pr-10 py-2.5 rounded-xl text-sm font-mono focus:outline-none transition-all ${
                                fieldErrors.icNumber
                                  ? 'bg-slate-50 dark:bg-zinc-950 border border-rose-500 text-black dark:text-white placeholder:text-black/45 dark:placeholder:text-white/45 focus:ring-2 focus:ring-rose-500/30'
                                  : roleTheme.inputClass
                              }`}
                            />
                            {icNumber.trim() && validateMyKad(icNumber).isValid && !fieldErrors.icNumber && (
                              <CheckCircle2 className="w-4.5 h-4.5 text-emerald-600 dark:text-emerald-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                            )}
                          </div>
                          {fieldErrors.icNumber && (
                            <p className="mt-1.5 text-xs text-rose-600 dark:text-rose-400 flex items-center gap-1 font-medium">
                              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                              {fieldErrors.icNumber}
                            </p>
                          )}
                        </div>
                      </div>

                      <div>
                        <label className="text-xs kbelia-small-caps text-black/65 dark:text-white/70 block mb-1.5">
                          {isEn ? 'Products & Operations Description' : 'Penerangan Produk & Operasi'}
                        </label>
                        <textarea
                          rows={3}
                          placeholder={
                            isEn ? 'Brief summary of your daily products or services' : 'Ringkasan produk atau servis harian'
                          }
                          value={pitchNotes}
                          onChange={(e) => setPitchNotes(e.target.value)}
                          className={`w-full px-4 py-2.5 rounded-xl text-sm focus:outline-none transition-all ${roleTheme.inputClass}`}
                        />
                      </div>
                    </div>
                  )}

                  {step === 3 && (
                    <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-700 p-5 sm:p-6 space-y-5 shadow-2xs">
                      <h2 className="text-base sm:text-lg font-extrabold text-black dark:text-white">
                        {isEn ? 'Application Confirmation' : 'Pengesahan Permohonan'}
                      </h2>

                      <div className="p-4 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-700 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="text-xs text-black/60 dark:text-white/65 block">
                            {isEn ? 'Business Name' : 'Nama Perniagaan'}
                          </span>
                          <span className="font-bold text-black dark:text-white">{businessName}</span>
                        </div>
                        <div>
                          <span className="text-xs text-black/60 dark:text-white/65 block">
                            {isEn ? 'Category' : 'Kategori'}
                          </span>
                          <span className="font-semibold text-black dark:text-white">
                            {localizeBusinessCategory(businessCategory, language)}
                          </span>
                        </div>
                        <div>
                          <span className="text-xs text-black/60 dark:text-white/65 block">
                            {isEn ? 'Phone Number' : 'Nombor Telefon'}
                          </span>
                          <span className="font-mono font-semibold text-black dark:text-white">{phone}</span>
                        </div>
                        {icNumber.trim() && (
                          <div>
                            <span className="text-xs text-black/60 dark:text-white/65 block">
                              {isEn ? 'MyKad Number' : 'No. Kad Pengenalan'}
                            </span>
                            <span className="font-mono font-semibold text-black dark:text-white">{icNumber}</span>
                          </div>
                        )}
                        {pitchNotes.trim() && (
                          <div className="sm:col-span-2 pt-2 border-t border-slate-200 dark:border-zinc-700">
                            <span className="text-xs text-black/60 dark:text-white/65 block">
                              {isEn ? 'Product Summary' : 'Penerangan Produk'}
                            </span>
                            <span className="text-black/85 dark:text-white/85">{pitchNotes}</span>
                          </div>
                        )}
                      </div>

                      <label className={`flex items-start gap-3 p-4 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 cursor-pointer ${roleHoverBorderClass} transition-colors select-none`}>
                        <input
                          type="checkbox"
                          checked={pdpaConsent}
                          onChange={(e) => setPdpaConsent(e.target.checked)}
                          className={`mt-0.5 h-4.5 w-4.5 rounded border-slate-300 cursor-pointer shrink-0 ${roleCheckboxAccentClass}`}
                        />
                        <span className="text-sm text-black dark:text-white leading-relaxed">
                          {isEn
                            ? 'I confirm that all information provided above is accurate and consent to it being processed for this kiosk application.'
                            : 'Saya mengesahkan semua maklumat di atas adalah benar dan bersetuju ia diproses bagi permohonan kiosk ini.'}
                        </span>
                      </label>
                    </div>
                  )}

                  {step === 4 && (
                    <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-700 p-5 sm:p-6 space-y-5 shadow-2xs">
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 border-b border-slate-200 dark:border-zinc-700">
                        <div>
                          <h2 className="text-base sm:text-lg font-extrabold text-black dark:text-white">
                            {isEn ? 'Online Payment Method' : 'Kaedah Pembayaran Atas Talian'}
                          </h2>
                          <p className="text-xs sm:text-sm text-black/65 dark:text-white/70 mt-0.5">
                            {isEn
                              ? 'Complete your first-month commitment payment to submit your application.'
                              : 'Lengkapkan bayaran komitmen bulan pertama untuk menghantar permohonan anda.'}
                          </p>
                        </div>
                        <span className={`text-sm font-extrabold tabular-nums ${roleTheme.accentTextClass}`}>
                          RM {monthlyRate.toLocaleString('ms-MY', { minimumFractionDigits: 2 })}
                        </span>
                      </div>

                      <KioskOnlinePaymentPanel
                        amount={monthlyRate}
                        slotCode={currentSlot.code}
                        slotName={localizeSlotDisplay(currentSlot, language).name}
                        businessName={businessName || (isEn ? 'Youth Business' : 'Perniagaan Belia')}
                        primaryButtonClass={roleTheme.primaryButtonClass}
                        secondaryButtonClass={roleTheme.secondaryButtonClass}
                        submitLabel={
                          isEn
                            ? `Pay RM ${monthlyRate.toLocaleString('ms-MY', {
                                minimumFractionDigits: 2
                              })} & Submit`
                            : `Bayar RM ${monthlyRate.toLocaleString('ms-MY', {
                                minimumFractionDigits: 2
                              })} & Hantar`
                        }
                        submitting={loading}
                        onBack={() => {
                          setError(null);
                          setStep(3);
                        }}
                        onConfirmPayment={handleCompleteBookingWithPayment}
                      />
                    </div>
                  )}
                  </DirectionalStepPanel>
                </div>

                {/* LAJUR KANAN MELEKIT (4/12): RINGKASAN PERMOHONAN & SEWAAN */}
                <aside className="lg:col-span-4 lg:sticky lg:top-24">
                  <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-700 p-5 space-y-5 shadow-2xs">
                    <h2 className="text-base font-extrabold text-black dark:text-white tracking-tight">
                      {step === 4
                        ? isEn
                          ? 'Initial Payment Summary'
                          : 'Ringkasan Bayaran Awal'
                        : isEn
                        ? 'Application Summary'
                        : 'Ringkasan Permohonan'}
                    </h2>

                    <div className="rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-700 p-4 space-y-3.5">
                      <div className="grid grid-cols-2 gap-3 pb-3 border-b border-slate-200 dark:border-zinc-700">
                        <div>
                          <span className="text-[11px] kbelia-small-caps text-black/55 dark:text-white/60 block">
                            {isEn ? 'Start Date' : 'Tarikh Mula'}
                          </span>
                          <span className="text-sm font-extrabold text-black dark:text-white tabular-nums mt-0.5 block">
                            {formatDisplayDate(startDate)}
                          </span>
                        </div>
                        <div className="border-l border-slate-200 dark:border-zinc-700 pl-3">
                          <span className="text-[11px] kbelia-small-caps text-black/55 dark:text-white/60 block">
                            {isEn ? 'End Date' : 'Tarikh Tamat'}
                          </span>
                          <span className="text-sm font-extrabold text-black dark:text-white tabular-nums mt-0.5 block">
                            {calculateOperationEndDate(startDate, durationMonths)}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-sm pb-3 border-b border-slate-200 dark:border-zinc-700 tabular-nums">
                        <span className="text-black/65 dark:text-white/70 font-medium">
                          {isEn ? 'Lease Duration' : 'Tempoh Sewaan'}
                        </span>
                        <span className="font-extrabold text-black dark:text-white">
                          {durationMonths} {isEn ? 'Months' : 'Bulan'}
                        </span>
                      </div>

                      <div className="space-y-1">
                        <span className="text-[11px] kbelia-small-caps text-black/55 dark:text-white/60 block">
                          {isEn ? 'Selected Unit' : 'Unit Dipilih'}
                        </span>
                        <div className="text-sm font-extrabold text-black dark:text-white leading-snug">
                          {currentSlot.code} · {localizeSlotDisplay(currentSlot, language).name}
                        </div>
                        <div className="text-xs text-black/65 dark:text-white/70">
                          {localizeSlotDisplay(currentSlot, language).hubLocation}
                        </div>
                        {step < 4 && (
                          <button
                            type="button"
                            onClick={() => onChangeView('browse')}
                            className={`text-xs font-bold hover:underline pt-1 inline-block cursor-pointer ${roleTheme.accentTextClass}`}
                          >
                            {isEn ? 'Change on Kiosk Map' : 'Tukar di Peta Kiosk'}
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2.5 text-sm tabular-nums">
                      <h3 className="text-sm font-extrabold text-black dark:text-white">
                        {step === 4
                          ? isEn
                            ? 'Upfront Commitment Breakdown'
                            : 'Pecahan Komitmen Awal'
                          : isEn
                          ? 'Rental Summary'
                          : 'Ringkasan Sewaan'}
                      </h3>
                      <div className="flex items-center justify-between text-black/75 dark:text-white/75">
                        <span>{isEn ? 'First Month Rent' : 'Sewa Bulan Pertama'}</span>
                        <span className="font-semibold">
                          RM {monthlyRate.toLocaleString('ms-MY', { minimumFractionDigits: 2 })}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-black/75 dark:text-white/75">
                        <span>{isEn ? '13A Utility Deposit' : 'Deposit Utiliti 13A'}</span>
                        <span className="font-semibold">RM 50.00</span>
                      </div>
                      <div className="flex items-center justify-between text-black/75 dark:text-white/75">
                        <span>
                          {isEn
                            ? 'Youth Subsidy & Rebate'
                            : 'Subsidi Belia & Rebat'}
                        </span>
                        <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                          - RM 50.00
                        </span>
                      </div>

                      <div className="pt-2.5 border-t border-slate-200 dark:border-zinc-700 flex items-center justify-between">
                        <span className={`font-extrabold ${roleTheme.accentTextClass}`}>
                          {step === 4
                            ? isEn
                              ? 'Total Payable Now'
                              : 'Jumlah Dibayar Sekarang'
                            : isEn
                            ? 'First Month Commitment'
                            : 'Komitmen Bulan Pertama'}
                        </span>
                        <span className={`text-lg font-black ${roleTheme.accentTextClass}`}>
                          RM {monthlyRate.toLocaleString('ms-MY', { minimumFractionDigits: 2 })}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs font-semibold text-black/65 dark:text-white/70">
                        <span>
                          {isEn
                            ? `Contract Value (${durationMonths} Months · Subsidized)`
                            : `Nilai Kontrak (${durationMonths} Bulan · Subsidi)`}
                        </span>
                        <span className="font-bold text-black dark:text-white">
                          RM {(monthlyRate * durationMonths).toLocaleString('ms-MY')}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-black/55 dark:text-white/60">
                        <span>{isEn ? 'Unsubsidized Market Rate' : 'Kadar Pasaran Tanpa Subsidi'}</span>
                        <span className="line-through">
                          RM {marketRate.toLocaleString('ms-MY')} {isEn ? 'per month' : 'sebulan'}
                        </span>
                      </div>
                    </div>

                    {step < 4 && (
                      <div className="space-y-2 pt-1">
                        <button
                          type="button"
                          disabled={
                            (step === 1 && !isCurrentSlotAvailable) ||
                            (step === 3 && !pdpaConsent)
                          }
                          onClick={handleNextStep}
                          className={`w-full py-3 px-4 text-sm flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed ${roleTheme.primaryButtonClass}`}
                        >
                          <span>
                            {step === 3
                              ? isEn
                                ? 'Proceed to Payment'
                                : 'Teruskan ke Pembayaran'
                              : isEn
                              ? 'Next'
                              : 'Seterusnya'}
                          </span>
                          <ArrowRight className="w-4 h-4" />
                        </button>

                        {step > 1 && (
                          <button
                            type="button"
                            onClick={() => {
                              setError(null);
                              setStep(step === 3 ? 2 : 1);
                            }}
                            className={`w-full py-2.5 px-4 text-sm flex items-center justify-center gap-1.5 ${roleTheme.secondaryButtonClass}`}
                          >
                            <ArrowLeft className="w-4 h-4" />
                            <span>{isEn ? 'Back' : 'Kembali'}</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </aside>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ================================================================= */}
      {/* VIEW 3: KIOSK SAYA (REKA BENTUK MODEN GAYA RUJUKAN)                */}
      {/* ================================================================= */}
      {view === 'manage' && (() => {
        const heroMonthlyRate = activeBooking
          ? Number(activeBooking.monthlyRate || activeBookingSlot?.monthlyRate || 150)
          : rateStats.min;
        const heroMarketRate =
          subsidyRate > 0 && subsidyRate < 100
            ? Math.round(heroMonthlyRate / (1 - subsidyRate / 100))
            : heroMonthlyRate * 2;

        let progressPercent = 0;
        let progressLeftLabel = isEn ? '0 months' : '0 bulan';
        let progressRightLabel = isEn ? 'Not started' : 'Belum mula';

        const isActiveBookingPaid = activeBooking ? isBookingPaid(activeBooking) : false;
        const isActiveBookingSigned = Boolean(activeBooking?.tenancySigned);
        const isActiveBookingOperational = Boolean(
          activeBooking && activeBooking.status === 'approved' && isActiveBookingSigned && isActiveBookingPaid
        );

        if (activeBooking) {
          if (activeBooking.status === 'pending') {
            progressPercent = 25;
            progressLeftLabel = isEn ? 'Under review' : 'Dalam semakan';
            progressRightLabel = isEn ? 'Step 1 of 5' : 'Langkah 1 / 5';
          } else if (!isActiveBookingOperational) {
            progressPercent = isActiveBookingSigned || isActiveBookingPaid ? 75 : 50;
            progressLeftLabel = !isActiveBookingSigned
              ? (isEn ? 'Agreement pending' : 'Tunggu perjanjian')
              : (isEn ? 'Payment pending' : 'Tunggu bayaran');
            progressRightLabel = isEn ? 'Reserved' : 'Ditempah';
          } else {
            const totalMonths = Math.max(1, Number(activeBooking.durationMonths || 6));
            const startMs = new Date(activeBooking.startDate || activeBooking.createdAt || Date.now()).getTime();
            const totalDurationMs = totalMonths * 30.4375 * 24 * 60 * 60 * 1000;
            const rawElapsedMs = Math.max(0, Date.now() - startMs);
            const ratio = Math.min(1, Math.max(0, totalDurationMs > 0 ? rawElapsedMs / totalDurationMs : 0));
            const elapsedMonths =
              rawElapsedMs <= 0 ? 0 : Math.min(totalMonths, Math.max(1, Math.round(ratio * totalMonths)));
            const remainingMonths = Math.max(0, totalMonths - elapsedMonths);
            progressPercent = Math.round(ratio * 100);
            progressLeftLabel = isEn
              ? `${elapsedMonths} months elapsed`
              : `${elapsedMonths} bulan berjalan`;
            progressRightLabel =
              remainingMonths === 0
                ? (isEn ? 'Term completed' : 'Tempoh tamat')
                : (isEn ? `${remainingMonths} months left` : `${remainingMonths} bulan baki`);
          }
        }

        const unitAmenities =
          activeBookingSlot?.amenities && activeBookingSlot.amenities.length > 0
            ? activeBookingSlot.amenities
            : ['Palam Elektrik 13A', 'WiFi 500Mbps', 'CCTV 24 Jam'];

        const localizedActiveSlot = activeBookingSlot ? localizeSlotDisplay(activeBookingSlot, language) : null;

        const headerOverflowItems: RowActionItem[] = [
          ...(activeBooking?.status === 'approved' && onViewOfferLetter
            ? [
                {
                  label: isEn ? 'Offer Letter' : 'Surat Tawaran',
                  icon: <FileText className="w-4 h-4" />,
                  onClick: () => onViewOfferLetter(activeBooking)
                }
              ]
            : []),
          ...(activeBooking?.status === 'approved' && isActiveBookingSigned && onOpenTenancyAgreement
            ? [
                {
                  label: isEn ? 'Tenancy Agreement' : 'Perjanjian Sewa',
                  icon: <PenTool className="w-4 h-4" />,
                  onClick: () => onOpenTenancyAgreement(activeBooking)
                }
              ]
            : []),
          ...(activeBooking
            ? [
                {
                  label: isEn ? 'Payment Receipt' : 'Resit Bayaran',
                  icon: <Receipt className="w-4 h-4" />,
                  onClick: () => setSelectedReceiptBooking(activeBooking)
                }
              ]
            : []),
          ...(activeBooking?.status === 'approved' && onOpenVerification
            ? [
                {
                  label: isEn ? 'Verify QR' : 'Sahkan QR',
                  icon: <QrCode className="w-4 h-4" />,
                  onClick: () => onOpenVerification(`KBN-${activeBooking.slotCode}`)
                }
              ]
            : []),
          {
            label: isEn ? 'Kiosk Map' : 'Peta Kiosk',
            icon: <MapPin className="w-4 h-4" />,
            onClick: () => onChangeView('browse')
          },
          ...(activeBooking
            ? [
                {
                  label: isEn ? 'Cancel Booking' : 'Batalkan Tempahan',
                  icon: <XCircle className="w-4 h-4" />,
                  tone: 'danger' as const,
                  dividerBefore: true,
                  onClick: () => setIsConfirmingCancel(true)
                }
              ]
            : [])
        ];

        const activationSteps = activeBooking
          ? [
              { key: 'apply', label: isEn ? 'Applied' : 'Mohon', done: true },
              {
                key: 'reserved',
                label: isEn ? 'Reserved' : 'Ditempah',
                done: activeBooking.status === 'approved'
              },
              {
                key: 'sign',
                label: isEn ? 'Agreement' : 'Perjanjian',
                done: activeBooking.status === 'approved' && isActiveBookingSigned
              },
              {
                key: 'pay',
                label: isEn ? 'Payment' : 'Bayar',
                done: isActiveBookingPaid
              },
              {
                key: 'active',
                label: isEn ? 'Active' : 'Aktif',
                done: isActiveBookingOperational
              }
            ]
          : [];

        return (
          <div className="space-y-4 animate-dashboard-tab">
            {/* BARIS 1: BAR ATAS */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => onChangeView('browse')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:bg-slate-50 dark:hover:bg-zinc-800 text-sm font-semibold text-black dark:text-white transition-colors cursor-pointer shrink-0 shadow-2xs"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>{isEn ? 'Back' : 'Kembali'}</span>
                </button>
                <CardHeaderSvgEmblem kind="kioskStatus" role="belia" className="w-9 h-9 hidden sm:block" />
                <div className="min-w-0">
                  <h1 className="font-display text-fluid-portal font-extrabold text-black dark:text-white tracking-tight truncate kbelia-trim">
                    {isEn ? 'Kiosk Management' : 'Pengurusan Kiosk'}
                  </h1>
                  <p className="text-sm text-black/65 dark:text-white/70 truncate">
                    {isEn
                      ? 'Track status, documents, and your kiosk rental records.'
                      : 'Pantau status, dokumen, dan rekod sewaan kiosk anda.'}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto shrink-0">
                <button
                  type="button"
                  onClick={() => onChangeView('maintenance')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-colors cursor-pointer ${
                    openTicketsCount > 0
                      ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300'
                      : 'bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-700 text-black dark:text-white hover:bg-slate-50 dark:hover:bg-zinc-800'
                  }`}
                >
                  <Wrench className="w-4 h-4" />
                  <span>{isEn ? `Reports (${openTicketsCount})` : `Aduan (${openTicketsCount})`}</span>
                </button>
                <ActionButtonGroup
                  primaryActions={[
                    ...(!activeBooking
                      ? [
                          {
                            label: isEn ? 'Apply for Kiosk' : 'Mohon Kiosk',
                            icon: <Store className="w-3.5 h-3.5" />,
                            tone: 'primary' as const,
                            disabled: availableSlots.length === 0 || isMaintenanceMode,
                            onClick: () => onChangeView('book')
                          }
                        ]
                      : [])
                  ]}
                  overflowAriaLabel={isEn ? 'More kiosk actions' : 'Menu tindakan kiosk'}
                  overflowItems={headerOverflowItems}
                />
              </div>
            </div>

            {/* BARIS 1B: PENJEJAK AKTIVASI 5 LANGKAH RINGKAS */}
            {activeBooking && (
              <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-700 p-4 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex-1 min-w-0">
                  {(() => {
                    const firstPendingIdx = activationSteps.findIndex((st) => !st.done);
                    return (
                      <PortalMilestoneStepper
                        role={dashboardRole}
                        size="sm"
                        steps={activationSteps.map((st, idx) => ({
                          id: st.key,
                          label: st.label,
                          status: st.done
                            ? 'completed'
                            : idx === firstPendingIdx
                              ? 'current'
                              : 'upcoming'
                        }))}
                      />
                    );
                  })()}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {activeBooking.status === 'pending' && (
                    <span className="px-3 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs font-bold text-amber-800 dark:text-amber-300">
                      {isEn ? 'Pending Review' : 'Dalam Semakan'}
                    </span>
                  )}
                  {activeBooking.status === 'approved' && !isActiveBookingSigned && onOpenTenancyAgreement && (
                    <button
                      type="button"
                      onClick={() => onOpenTenancyAgreement(activeBooking)}
                      className={`px-4 py-2 text-xs sm:text-sm inline-flex items-center gap-1.5 ${roleTheme.primaryButtonClass}`}
                    >
                      <PenTool className="w-4 h-4" />
                      <span>{isEn ? 'Sign Agreement' : 'Tandatangan Perjanjian'}</span>
                    </button>
                  )}
                  {activeBooking.status === 'approved' && isActiveBookingSigned && !isActiveBookingPaid && (
                    <button
                      type="button"
                      onClick={() => setPaymentModalBooking(activeBooking)}
                      className={`px-4 py-2 text-xs sm:text-sm inline-flex items-center gap-1.5 ${roleTheme.primaryButtonClass}`}
                    >
                      <CreditCard className="w-4 h-4" />
                      <span>{isEn ? 'Pay Now' : 'Bayar Sekarang'}</span>
                    </button>
                  )}
                  {isActiveBookingOperational && onViewOfferLetter && (
                    <button
                      type="button"
                      onClick={() => onViewOfferLetter(activeBooking)}
                      className={`px-4 py-2 text-xs sm:text-sm inline-flex items-center gap-1.5 ${roleTheme.primaryButtonClass}`}
                    >
                      <FileText className="w-4 h-4" />
                      <span>{isEn ? 'Offer Letter' : 'Surat Tawaran'}</span>
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* PENGESAHAN BATAL TEMPAHAN (SEBARIS, TANPA POP-UP) */}
            {isConfirmingCancel && activeBooking && (
              <div className="p-3.5 sm:px-5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <span className="text-sm font-semibold text-black dark:text-white">
                  {isEn
                    ? `Confirm cancellation for kiosk slot ${activeBooking.slotCode}?`
                    : `Sahkan pembatalan tempahan slot ${activeBooking.slotCode}?`}
                </span>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={cancellingBooking}
                    onClick={handleConfirmCancel}
                    className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white text-sm font-bold cursor-pointer transition-colors"
                  >
                    {cancellingBooking
                      ? isEn
                        ? 'Processing...'
                        : 'Memproses...'
                      : isEn
                      ? 'Yes, Cancel'
                      : 'Ya, Batalkan'}
                  </button>
                  <button
                    type="button"
                    disabled={cancellingBooking}
                    onClick={() => setIsConfirmingCancel(false)}
                    className="px-4 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 text-black dark:text-white text-sm font-semibold cursor-pointer transition-colors"
                  >
                    {isEn ? 'Keep' : 'Kekalkan'}
                  </button>
                </div>
              </div>
            )}

            {/* BARIS 2: HERO DUA LAJUR */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
              {/* Lajur Kiri: Gambar Tunggal Kiosk + Akordion */}
              <div className="lg:col-span-6 flex flex-col gap-3">
                <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-700 p-2 shadow-2xs">
                  <div className="relative aspect-[16/10] w-full rounded-xl overflow-hidden bg-slate-100 dark:bg-zinc-800">
                    <PortalImage
                      src={kioskPhotoSrc}
                      alt={
                        activeBooking
                          ? `${localizedActiveSlot?.name || activeBooking.slotName}`
                          : isEn
                          ? 'Kelantan Youth Kiosk'
                          : 'Kiosk Belia Kelantan'
                      }
                      fallbackType="kiosk"
                      fallbackLabel={activeBooking?.slotCode || 'KBN'}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>

                {/* Akordion 1: Tentang Kiosk */}
                <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-700 overflow-hidden shadow-2xs">
                  <button
                    type="button"
                    aria-expanded={openAccordion === 'about'}
                    onClick={() => setOpenAccordion((prev) => (prev === 'about' ? null : 'about'))}
                    className="w-full px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50/70 dark:hover:bg-zinc-800/50 transition-colors cursor-pointer"
                  >
                    <span className="text-sm font-bold text-black dark:text-white">
                      {isEn ? 'About Kiosk' : 'Tentang Kiosk'}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-black/60 dark:text-white/65 transition-transform duration-200 ${
                        openAccordion === 'about' ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  <div
                    className="kbelia-accordion-panel"
                    data-open={openAccordion === 'about' ? 'true' : 'false'}
                    aria-hidden={openAccordion !== 'about'}
                  >
                    <div className="px-5 pb-4 pt-2 border-t border-slate-200 dark:border-zinc-700 text-sm text-black/80 dark:text-white/80 space-y-2.5">
                      <p className="leading-relaxed">
                        {activeBooking
                          ? isEn
                            ? `Unit ${activeBooking.slotCode} (${localizeCapsuleSize(activeBookingSlot?.size, language)}) at ${localizedActiveSlot?.hubLocation || activeBooking.hubLocation} comes equipped with essential business facilities.`
                            : `Unit ${activeBooking.slotCode} (${localizeCapsuleSize(activeBookingSlot?.size, language)}) di ${activeBooking.hubLocation} tersedia dengan kemudahan asas.`
                          : isEn
                          ? 'Modern modular kiosk unit with complete utilities and subsidized youth rental rates.'
                          : 'Unit kiosk moden dengan kemudahan asas dan kadar sewa berpatutan.'}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {unitAmenities.map((item) => (
                          <span
                            key={item}
                            className="px-2.5 py-1 rounded-lg bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-700 text-xs font-semibold text-black dark:text-white"
                          >
                            {localizeAmenity(item, language)}
                          </span>
                        ))}
                      </div>
                      {activeBooking?.adminNotes && (
                        <div className="p-3 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-700 text-xs">
                          <span className="font-bold text-black dark:text-white">
                            {isEn ? 'Notes: ' : 'Catatan: '}
                          </span>
                          <span>{activeBooking.adminNotes}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Akordion 2: Soalan Lazim */}
                <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-700 overflow-hidden shadow-2xs">
                  <button
                    type="button"
                    aria-expanded={openAccordion === 'faq'}
                    onClick={() => setOpenAccordion((prev) => (prev === 'faq' ? null : 'faq'))}
                    className="w-full px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50/70 dark:hover:bg-zinc-800/50 transition-colors cursor-pointer"
                  >
                    <span className="text-sm font-bold text-black dark:text-white">
                      {isEn ? 'Frequently Asked Questions' : 'Soalan Lazim'}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-black/60 dark:text-white/65 transition-transform duration-200 ${
                        openAccordion === 'faq' ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  <div
                    className="kbelia-accordion-panel"
                    data-open={openAccordion === 'faq' ? 'true' : 'false'}
                    aria-hidden={openAccordion !== 'faq'}
                  >
                    <div className="px-5 pb-4 pt-2 border-t border-slate-200 dark:border-zinc-700 space-y-2.5 text-sm">
                      <div>
                        <p className="font-bold text-black dark:text-white">
                          {isEn ? 'How do I report facility damage?' : 'Bagaimana buat aduan kerosakan?'}
                        </p>
                        <p className="text-black/75 dark:text-white/75 text-xs mt-0.5">
                          {isEn
                            ? 'Click the Facility Reports card below or select the Reports button at the top right.'
                            : 'Klik kad Aduan Fasiliti di bawah atau tekan butang Aduan di bahagian kanan atas.'}
                        </p>
                      </div>
                      <div>
                        <p className="font-bold text-black dark:text-white">
                          {isEn ? 'Where can I download my payment receipt?' : 'Di mana muat turun resit bayaran?'}
                        </p>
                        <p className="text-black/75 dark:text-white/75 text-xs mt-0.5">
                          {isEn
                            ? 'Click the Rent & Receipts card below or select Payment Receipt on your application row.'
                            : 'Klik kad Bayaran & Resit di bawah atau pilih Resit Bayaran pada baris permohonan anda.'}
                        </p>
                      </div>
                      <div>
                        <p className="font-bold text-black dark:text-white">
                          {isEn ? 'Can I switch to a different kiosk location?' : 'Bolehkah tukar lokasi kiosk?'}
                        </p>
                        <p className="text-black/75 dark:text-white/75 text-xs mt-0.5">
                          {isEn
                            ? 'Cancel your active booking from the top-right Menu first, then pick another unit on the Kiosk Map.'
                            : 'Batalkan tempahan semasa melalui Menu di kanan atas dahulu, kemudian pilih unit baharu di Peta Kiosk.'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Lajur Kanan: Kad Spesifikasi & Bar Kemajuan */}
              <div className="lg:col-span-6 bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-700 p-5 sm:p-6 flex flex-col justify-between gap-4 shadow-2xs">
                <div>
                  <h2 className="text-lg sm:text-xl font-extrabold text-black dark:text-white tracking-tight">
                    {activeBooking
                      ? `${activeBooking.slotCode} · ${localizedActiveSlot?.name || activeBooking.slotName}`
                      : isEn
                      ? 'No Active Kiosk'
                      : 'Tiada Kiosk Aktif'}
                  </h2>
                  <p className="text-sm text-black/65 dark:text-white/70 flex items-center gap-1.5 mt-1">
                    <MapPin className="w-4 h-4 shrink-0" />
                    <span>
                      {activeBooking
                        ? localizedActiveSlot?.hubLocation || activeBooking.hubLocation
                        : isEn
                        ? 'Select a unit from the Kiosk Map to begin your application'
                        : 'Pilih unit daripada Peta Kiosk untuk mula memohon'}
                    </span>
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50/90 dark:bg-zinc-950/70 border border-slate-200/80 dark:border-zinc-700/80 p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
                  {activeBooking ? (
                    <div className="space-y-2.5 text-sm">
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-black/65 dark:text-white/70">
                          {isEn ? 'Monthly Rent' : 'Sewa Bulanan'}
                        </span>
                        <span className="font-bold text-black dark:text-white tabular-nums">
                          <LivingNumber value={`RM ${heroMonthlyRate.toLocaleString('ms-MY')}`} role="belia" />
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-black/65 dark:text-white/70">
                          {isEn ? 'Standard Rate' : 'Kadar Asal'}
                        </span>
                        <span className="font-semibold text-black/65 dark:text-white/70 line-through tabular-nums">
                          <LivingNumber value={`RM ${heroMarketRate.toLocaleString('ms-MY')}`} tone="inherit" />
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-black/65 dark:text-white/70">Status</span>
                        <span className="font-bold text-black dark:text-white">
                          {isActiveBookingOperational
                            ? isEn
                              ? 'Active'
                              : 'Aktif'
                            : activeBooking.status === 'approved'
                            ? isEn
                              ? 'Reserved'
                              : 'Ditempah'
                            : isEn
                            ? 'In Review'
                            : 'Diproses'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-black/65 dark:text-white/70">
                          {isEn ? 'Upfront Payment' : 'Bayaran Awal'}
                        </span>
                        {isBookingPaid(activeBooking) ? (
                          <span className="font-bold text-emerald-700 dark:text-emerald-400 text-right">
                            {isEn ? 'Paid' : 'Lunas'} ·{' '}
                            {formatPaymentMethodLabel(
                              activeBooking.paymentMethod,
                              activeBooking.paymentChannel,
                              language
                            )}
                          </span>
                        ) : (
                          <span className="font-bold text-amber-700 dark:text-amber-300 text-right">
                            {isEn ? 'Unpaid (Pending)' : 'Belum Bayar'}
                          </span>
                        )}
                      </div>
                      {isBookingPaid(activeBooking) && activeBooking.paymentReference && (
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-black/65 dark:text-white/70">
                            {isEn ? 'Transaction Ref' : 'Rujukan Transaksi'}
                          </span>
                          <span className="font-mono text-xs font-bold text-black dark:text-white tabular-nums">
                            {activeBooking.paymentReference}
                          </span>
                        </div>
                      )}
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-black/65 dark:text-white/70">
                          {isEn ? 'Business' : 'Perniagaan'}
                        </span>
                        <span className="font-bold text-black dark:text-white text-right truncate max-w-[60%]">
                          {activeBooking.businessName}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-black/65 dark:text-white/70">
                          {isEn ? 'Category' : 'Kategori'}
                        </span>
                        <span className="font-semibold text-black dark:text-white text-right truncate max-w-[60%]">
                          {localizeBusinessCategory(activeBooking.businessCategory, language)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-black/65 dark:text-white/70">
                          {isEn ? 'Duration' : 'Tempoh'}
                        </span>
                        <span className="font-bold text-black dark:text-white tabular-nums">
                          {activeBooking.durationMonths} {isEn ? 'Months' : 'Bulan'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-black/65 dark:text-white/70">
                          {isEn ? 'Total Lease' : 'Jumlah Sewaan'}
                        </span>
                        <span className="font-bold text-black dark:text-white tabular-nums">
                          RM {(heroMonthlyRate * activeBooking.durationMonths).toLocaleString('ms-MY')}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2.5 text-sm">
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-black/65 dark:text-white/70">
                          {isEn ? 'Available Units' : 'Unit Tersedia'}
                        </span>
                        <span className="font-bold text-black dark:text-white tabular-nums">
                          {availableSlots.length > 0
                            ? `${availableSlots.length} ${isEn ? 'Units' : 'Unit'}`
                            : isEn
                            ? 'Full'
                            : 'Penuh'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-black/65 dark:text-white/70">
                          {isEn ? 'Subsidized Rate' : 'Kadar Subsidi'}
                        </span>
                        <span className="font-bold text-black dark:text-white tabular-nums">
                          RM {rateStats.min.toLocaleString('ms-MY')} {isEn ? 'per month' : 'sebulan'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-black/65 dark:text-white/70">
                          {isEn ? 'Rent Savings' : 'Jimat Sewa'}
                        </span>
                        <span className="font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                          RM {Math.max(0, heroMarketRate - heroMonthlyRate).toLocaleString('ms-MY')} {isEn ? 'per month' : 'sebulan'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-black/65 dark:text-white/70">
                          {isEn ? 'Maximum Lease' : 'Tempoh Maksimum'}
                        </span>
                        <span className="font-bold text-black dark:text-white tabular-nums">
                          {maxLeaseDuration} {isEn ? 'Months' : 'Bulan'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-black/65 dark:text-white/70">
                          {isEn ? 'Account Quota' : 'Kuota Akaun'}
                        </span>
                        <span className="font-bold text-black dark:text-white tabular-nums">
                          {isEn ? 'Not Booked Yet' : 'Belum Ditempah'}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Bar Kemajuan Tempoh Sewaan Moden */}
                  <div className="pt-3 border-t border-slate-200/80 dark:border-zinc-700/80">
                    <PortalLinearProgress
                      value={activeBooking ? Math.max(progressPercent, 8) : 0}
                      role={dashboardRole}
                      variant="detailed"
                      showMilestones
                      showClockIcon
                      label={
                        activeBooking
                          ? isActiveBookingOperational
                            ? isEn
                              ? 'Kiosk Lease Progress'
                              : 'Kemajuan Tempoh Sewaan'
                            : isEn
                              ? 'Kiosk Activation Progress'
                              : 'Kemajuan Pengaktifan Kiosk'
                          : isEn
                            ? 'Kiosk Lease Status'
                            : 'Status Tempoh Sewaan'
                      }
                      valueText={
                        activeBooking
                          ? isActiveBookingOperational
                            ? `${activeBooking.durationMonths} ${isEn ? 'Months' : 'Bulan'}`
                            : progressRightLabel
                          : isEn
                            ? '0% Active'
                            : '0% Aktif'
                      }
                      leftMeta={progressLeftLabel}
                      rightMeta={progressRightLabel}
                      ariaLabel={isEn ? 'Kiosk lease progress' : 'Kemajuan tempoh sewaan kiosk'}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* BARIS 3: TIGA KAD TINDAKAN PANTAS INTERAKTIF */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Kad 1: Bayaran & Resit Sewa */}
              {(() => {
                const displayAmount = activeBooking
                  ? Number(activeBooking.paidAmount || heroMonthlyRate)
                  : rateStats.min;
                const handlePaymentCardClick = () => {
                  if (activeBooking) {
                    if (!isActiveBookingPaid) {
                      setPaymentModalBooking(activeBooking);
                    } else {
                      setSelectedReceiptBooking(activeBooking);
                    }
                    return;
                  }
                  onChangeView(availableSlots.length > 0 && !isMaintenanceMode ? 'book' : 'browse');
                };

                return (
                  <button
                    type="button"
                    onClick={handlePaymentCardClick}
                    className="group w-full text-left bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-700 hover:border-blue-400 dark:hover:border-blue-500 p-5 flex flex-col justify-between gap-3 shadow-2xs transition-all duration-150 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-3 w-full">
                      <span className="text-sm font-bold text-black/80 dark:text-white/85">
                        {isEn ? 'Rent & Receipts' : 'Bayaran & Resit'}
                      </span>
                      <div
                        className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${
                          activeBooking && !isActiveBookingPaid
                            ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300'
                            : 'bg-blue-50 dark:bg-blue-950/60 border-blue-200/80 dark:border-blue-800 text-blue-600 dark:text-blue-400'
                        }`}
                      >
                        {activeBooking && isActiveBookingPaid ? (
                          <Receipt className="w-4 h-4" />
                        ) : (
                          <CreditCard className="w-4 h-4" />
                        )}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="text-xl sm:text-2xl font-extrabold text-black dark:text-white tabular-nums tracking-tight">
                        {activeBooking
                          ? `RM ${displayAmount.toLocaleString('ms-MY')} · ${
                              isActiveBookingPaid
                                ? isEn
                                  ? 'Paid'
                                  : 'Lunas'
                                : isEn
                                ? 'Unpaid'
                                : 'Belum Bayar'
                            }`
                          : `RM ${displayAmount.toLocaleString('ms-MY')} / ${isEn ? 'mo' : 'bln'}`}
                      </div>
                      <p className="text-xs text-black/65 dark:text-white/70 truncate tabular-nums">
                        {activeBooking
                          ? isActiveBookingPaid
                            ? activeBooking.paymentReference ||
                              formatPaymentMethodLabel(
                                activeBooking.paymentMethod,
                                activeBooking.paymentChannel,
                                language
                              )
                            : isEn
                            ? 'First-month commitment fee pending'
                            : 'Yuran komitmen bulan pertama tertunggak'
                          : availableSlots.length > 0
                          ? isEn
                            ? `${availableSlots.length} subsidized units open`
                            : `${availableSlots.length} unit subsidi tersedia`
                          : isEn
                          ? 'All units currently occupied'
                          : 'Semua unit sedang disewa'}
                      </p>
                    </div>

                    <div className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 dark:text-blue-400">
                      <span>
                        {activeBooking
                          ? !isActiveBookingPaid
                            ? isEn
                              ? 'Pay Now'
                              : 'Bayar Sekarang'
                            : isEn
                            ? 'Open Official Receipt'
                            : 'Buka Resit Rasmi'
                          : availableSlots.length > 0 && !isMaintenanceMode
                          ? isEn
                            ? 'Apply for Kiosk'
                            : 'Mohon Kiosk'
                          : isEn
                          ? 'Open Kiosk Map'
                          : 'Buka Peta Kiosk'}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
                    </div>
                  </button>
                );
              })()}

              {/* Kad 2: Dokumen & Perjanjian Rasmi */}
              {(() => {
                const needsAgreementSign = Boolean(
                  activeBooking &&
                    activeBooking.status === 'approved' &&
                    !isActiveBookingSigned &&
                    onOpenTenancyAgreement
                );
                const canOpenApprovedDocs = Boolean(
                  activeBooking &&
                    activeBooking.status === 'approved' &&
                    (onViewOfferLetter || onOpenTenancyAgreement)
                );

                const handleDocumentsCardClick = () => {
                  if (!activeBooking) {
                    onChangeView('browse');
                    return;
                  }
                  if (needsAgreementSign && onOpenTenancyAgreement) {
                    onOpenTenancyAgreement(activeBooking);
                    return;
                  }
                  if (canOpenApprovedDocs) {
                    if (onViewOfferLetter) {
                      onViewOfferLetter(activeBooking);
                    } else if (onOpenTenancyAgreement) {
                      onOpenTenancyAgreement(activeBooking);
                    }
                    return;
                  }
                  setRecordTypeFilter('permohonan');
                  setRecordStatusFilter('all');
                  setExpandedRecordIds([`booking-${activeBooking.id}`]);
                  recordsTableRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                };

                return (
                  <button
                    type="button"
                    onClick={handleDocumentsCardClick}
                    className="group w-full text-left bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-700 hover:border-blue-400 dark:hover:border-blue-500 p-5 flex flex-col justify-between gap-3 shadow-2xs transition-all duration-150 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-3 w-full">
                      <span className="text-sm font-bold text-black/80 dark:text-white/85">
                        {isEn ? 'Official Documents' : 'Dokumen Rasmi'}
                      </span>
                      <div
                        className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${
                          needsAgreementSign
                            ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300'
                            : 'bg-blue-50 dark:bg-blue-950/60 border-blue-200/80 dark:border-blue-800 text-blue-600 dark:text-blue-400'
                        }`}
                      >
                        {needsAgreementSign ? (
                          <PenTool className="w-4 h-4" />
                        ) : (
                          <FileText className="w-4 h-4" />
                        )}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="text-xl sm:text-2xl font-extrabold text-black dark:text-white tracking-tight truncate">
                        {!activeBooking
                          ? isEn
                            ? 'Eligibility & Units'
                            : 'Syarat & Unit Kiosk'
                          : needsAgreementSign
                          ? isEn
                            ? 'Action Required'
                            : 'Perlu Tandatangan'
                          : canOpenApprovedDocs
                          ? isEn
                            ? 'Documents Ready'
                            : 'Dokumen Sedia'
                          : isEn
                          ? 'Pending Approval'
                          : 'Menunggu Kelulusan'}
                      </div>
                      <p className="text-xs text-black/65 dark:text-white/70 truncate">
                        {!activeBooking
                          ? isEn
                            ? 'Documents activate once you book a unit'
                            : 'Dokumen rasmi aktif selepas unit ditempah'
                          : needsAgreementSign
                          ? isEn
                            ? 'Tenancy agreement ready for digital sign-off'
                            : 'Perjanjian sewa sedia untuk ditandatangani'
                          : canOpenApprovedDocs
                          ? isEn
                            ? `Unit ${activeBooking.slotCode} offer letter & agreement`
                            : `Surat tawaran & perjanjian unit ${activeBooking.slotCode}`
                          : isEn
                          ? 'Offer letter unlocks after admin approval'
                          : 'Surat tawaran dijana selepas kelulusan pentadbir'}
                      </p>
                    </div>

                    <div className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 dark:text-blue-400">
                      <span>
                        {!activeBooking
                          ? isEn
                            ? 'Browse Kiosk Map'
                            : 'Lihat Peta Kiosk'
                          : needsAgreementSign
                          ? isEn
                            ? 'Sign Agreement'
                            : 'Tandatangan Perjanjian'
                          : canOpenApprovedDocs
                          ? onViewOfferLetter
                            ? isEn
                              ? 'Open Offer Letter'
                              : 'Buka Surat Tawaran'
                            : isEn
                            ? 'Open Agreement'
                            : 'Buka Perjanjian'
                          : isEn
                          ? 'View Application Record'
                          : 'Semak Rekod Permohonan'}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
                    </div>
                  </button>
                );
              })()}

              {/* Kad 3: Aduan & Bantuan Fasiliti */}
              {!isAdmin && !canSubmitFacilityReport && !currentUserTicket ? (
                <div
                  className="w-full text-left bg-white/80 dark:bg-zinc-900/80 rounded-2xl border border-slate-200 dark:border-zinc-800 p-5 flex flex-col justify-between gap-3"
                  aria-disabled="true"
                >
                  <div className="flex items-center justify-between gap-3 w-full">
                    <span className="text-sm font-bold text-black/60 dark:text-white/60">
                      {isEn ? 'Facility Reports' : 'Aduan Fasiliti'}
                    </span>
                    <div className="w-8 h-8 rounded-lg border bg-slate-50 dark:bg-zinc-800/70 border-slate-200 dark:border-zinc-700 text-black/45 dark:text-white/45 flex items-center justify-center shrink-0">
                      <Lock className="w-4 h-4" />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="text-xl sm:text-2xl font-extrabold text-black/65 dark:text-white/65 tracking-tight truncate">
                      {isEn ? 'Not Yet Open' : 'Belum Dibuka'}
                    </div>
                    <p className="text-xs text-black/55 dark:text-white/55 line-clamp-2">
                      {isEn
                        ? 'Opens after approval, tenancy signing & rent payment'
                        : 'Dibuka selepas lulus, tanda perjanjian & bayar sewa'}
                    </p>
                  </div>

                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-black/45 dark:text-white/45">
                    <Lock className="w-3.5 h-3.5 shrink-0" />
                    <span>{isEn ? 'Reports Locked' : 'Aduan Terkunci'}</span>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    if (currentUserTicket) {
                      onChangeView('maintenance');
                    } else {
                      openComplaintDialog(eligibleReportBooking);
                    }
                  }}
                  className="group w-full text-left bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-700 hover:border-blue-400 dark:hover:border-blue-500 p-5 flex flex-col justify-between gap-3 shadow-2xs transition-all duration-150 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-3 w-full">
                    <span className="text-sm font-bold text-black/80 dark:text-white/85">
                      {isEn ? 'Facility Reports' : 'Aduan Fasiliti'}
                    </span>
                    <div
                      className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${
                        currentUserTicket && (currentUserTicket.status === 'received' || currentUserTicket.status === 'in_progress')
                          ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300'
                          : 'bg-blue-50 dark:bg-blue-950/60 border-blue-200/80 dark:border-blue-800 text-blue-600 dark:text-blue-400'
                      }`}
                    >
                      <Wrench className="w-4 h-4" />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="text-xl sm:text-2xl font-extrabold text-black dark:text-white tabular-nums tracking-tight truncate">
                      {currentUserTicket
                        ? currentUserTicket.status === 'resolved'
                          ? isEn
                            ? 'Latest Report Resolved'
                            : 'Aduan Terkini Selesai'
                          : translateIssueCategory(currentUserTicket.issueCategory)
                        : isEn
                        ? 'No Open Reports'
                        : 'Tiada Aduan Terbuka'}
                    </div>
                    <p className="text-xs text-black/65 dark:text-white/70 truncate tabular-nums">
                      {currentUserTicket
                        ? `${
                            currentUserTicket.status === 'resolved'
                              ? isEn
                                ? 'Resolved'
                                : 'Selesai'
                              : currentUserTicket.status === 'in_progress'
                              ? isEn
                                ? 'Under repair'
                                : 'Sedang dibaiki'
                              : isEn
                              ? 'Awaiting review'
                              : 'Menunggu semakan'
                          } · ${currentUserTicket.slotCode} · ${formatShortTicketDate(
                            currentUserTicket.updatedAt || currentUserTicket.createdAt
                          )}`
                        : eligibleReportBooking
                        ? isEn
                          ? `Report electrical, pipe or lock issues for ${eligibleReportBooking.slotCode}`
                          : `Lapor kerosakan elektrik, paip atau kunci unit ${eligibleReportBooking.slotCode}`
                        : isEn
                        ? 'Submit a facility report for your active kiosk'
                        : 'Hantar aduan fasiliti untuk kiosk aktif anda'}
                    </p>
                  </div>

                  <div className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 dark:text-blue-400">
                    <span>
                      {currentUserTicket
                        ? isEn
                          ? 'Check Status'
                          : 'Semak Status'
                        : isEn
                        ? 'Report Facility Issue'
                        : 'Lapor Kerosakan'}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
                  </div>
                </button>
              )}
            </div>

            {/* BARIS 4: STATUS SEMASA ANDA (BELIA) / JADUAL PENUH ADUAN & PERMOHONAN (ADMIN SAHAJA) */}
            {!isAdmin ? (
              <div
                ref={recordsTableRef}
                className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-700 overflow-hidden shadow-2xs scroll-mt-4"
              >
                <div className="px-5 py-4 border-b border-slate-200 dark:border-zinc-700 space-y-0.5">
                  <h2 className="text-base font-extrabold text-black dark:text-white tracking-tight">
                    {isEn ? 'Your Current Status' : 'Status Semasa Anda'}
                  </h2>
                  <p className="text-xs text-black/60 dark:text-white/60">
                    {isEn
                      ? 'Private view limited strictly to your current kiosk and latest facility report status.'
                      : 'Paparan peribadi terhad kepada kiosk dan aduan semasa anda sahaja.'}
                  </p>
                </div>

                <div className="divide-y divide-slate-200 dark:divide-zinc-700/80">
                  {/* Baris 1: Status Kiosk / Permohonan Semasa */}
                  <div className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="min-w-0 space-y-1">
                      <div className="text-sm font-bold text-black dark:text-white">
                        {activeBooking
                          ? isBookingActivatedForReporting(activeBooking)
                            ? isEn
                              ? 'Active Kiosk Status'
                              : 'Status Kiosk Aktif'
                            : isEn
                            ? 'Current Kiosk Application'
                            : 'Permohonan Kiosk Semasa'
                          : isEn
                          ? 'No Active Kiosk Yet'
                          : 'Belum Ada Permohonan Kiosk'}
                      </div>
                      <p className="text-xs sm:text-sm text-black/65 dark:text-white/65 leading-relaxed">
                        {activeBooking
                          ? (() => {
                              const parts: string[] = [];
                              if (activeBooking.slotCode) parts.push(`${isEn ? 'Lot' : 'Lot'} ${activeBooking.slotCode}`);
                              if (activeBooking.hubLocation) parts.push(activeBooking.hubLocation);
                              if (isBookingActivatedForReporting(activeBooking)) {
                                parts.push(isEn ? 'Agreement signed & rent paid' : 'Perjanjian ditandatangani & sewa dibayar');
                              } else if (activeBooking.status === 'approved') {
                                if (!activeBooking.tenancySigned && !isBookingPaid(activeBooking)) {
                                  parts.push(isEn ? 'Approved · sign agreement & pay rent to activate' : 'Diluluskan · tandatangan perjanjian & bayar sewa untuk aktifkan');
                                } else if (!activeBooking.tenancySigned) {
                                  parts.push(isEn ? 'Approved · tenancy agreement awaiting signature' : 'Diluluskan · perjanjian sewa belum ditandatangani');
                                } else {
                                  parts.push(isEn ? 'Approved · rent payment pending' : 'Diluluskan · bayaran sewa belum disahkan');
                                }
                              } else if (activeBooking.status === 'pending') {
                                parts.push(isEn ? 'Awaiting admin review' : 'Menunggu kelulusan admin');
                              } else if (activeBooking.status === 'rejected') {
                                parts.push(isEn ? 'Application not approved' : 'Permohonan tidak diluluskan');
                              } else if (activeBooking.status === 'cancelled') {
                                parts.push(isEn ? 'Application cancelled' : 'Permohonan dibatalkan');
                              }
                              return parts.join(' · ');
                            })()
                          : isEn
                          ? 'Apply for a modular youth kiosk to start operating.'
                          : 'Mohon kiosk modular belia untuk memulakan operasi perniagaan anda.'}
                      </p>
                    </div>

                    <div className="flex flex-col sm:items-end gap-2 shrink-0">
                      <span
                        className={`text-sm font-bold ${
                          activeBooking && isBookingActivatedForReporting(activeBooking)
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : activeBooking?.status === 'pending' || activeBooking?.status === 'approved'
                            ? 'text-amber-700 dark:text-amber-400'
                            : 'text-black/60 dark:text-white/60'
                        }`}
                      >
                        {activeBooking
                          ? isBookingActivatedForReporting(activeBooking)
                            ? isEn
                              ? 'Active'
                              : 'Aktif'
                            : activeBooking.status === 'approved'
                            ? isEn
                              ? 'Action Needed'
                              : 'Perlu Tindakan'
                            : activeBooking.status === 'pending'
                            ? isEn
                              ? 'In Review'
                              : 'Dalam Semakan'
                            : activeBooking.status === 'rejected'
                            ? isEn
                              ? 'Rejected'
                              : 'Ditolak'
                            : isEn
                            ? 'Cancelled'
                            : 'Dibatalkan'
                          : isEn
                          ? 'Not Applied'
                          : 'Belum Mohon'}
                      </span>

                      {!activeBooking ? (
                        <button
                          type="button"
                          onClick={() => onChangeView('book')}
                          className={roleTheme.compactPrimaryButtonClass}
                        >
                          {isEn ? 'Apply Now' : 'Mohon Kiosk'}
                        </button>
                      ) : (activeBooking.status === 'approved' || activeBooking.status === 'pending') &&
                        !isBookingPaid(activeBooking) ? (
                        <button
                          type="button"
                          onClick={() => setPaymentModalBooking(activeBooking)}
                          className={roleTheme.compactPrimaryButtonClass}
                        >
                          {isEn ? 'Pay Rent' : 'Bayar Sewa'}
                        </button>
                      ) : activeBooking.status === 'approved' && !activeBooking.tenancySigned && onOpenTenancyAgreement ? (
                        <button
                          type="button"
                          onClick={() => onOpenTenancyAgreement(activeBooking)}
                          className={roleTheme.compactSecondaryButtonClass}
                        >
                          {isEn ? 'Sign Agreement' : 'Tandatangan Perjanjian'}
                        </button>
                      ) : null}
                    </div>
                  </div>

                  {/* Baris 2: Aduan Fasiliti Terkini (Milik Sendiri Sahaja) */}
                  <div className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    {!canSubmitFacilityReport && !currentUserTicket ? (
                      <div className="flex items-start gap-2.5 text-xs sm:text-sm text-black/60 dark:text-white/60 leading-relaxed">
                        <Lock className="w-4 h-4 shrink-0 mt-0.5 text-black/45 dark:text-white/45" />
                        <span>{reportLockedReason}</span>
                      </div>
                    ) : currentUserTicket ? (
                      <>
                        <div className="min-w-0 space-y-1">
                          <div className="text-sm font-bold text-black dark:text-white">
                            {isEn ? 'Latest Facility Report' : 'Aduan Fasiliti Terkini'}
                          </div>
                          <p className="text-xs sm:text-sm text-black/65 dark:text-white/65 leading-relaxed tabular-nums">
                            {translateIssueCategory(currentUserTicket.issueCategory)} ·{' '}
                            {currentUserTicket.description} ·{' '}
                            {isEn ? 'Submitted ' : 'Dihantar '}
                            {formatShortTicketDate(currentUserTicket.createdAt)}
                          </p>
                        </div>

                        <div className="flex flex-col sm:items-end gap-2 shrink-0">
                          <span
                            className={`text-sm font-bold ${
                              currentUserTicket.status === 'resolved'
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : currentUserTicket.status === 'in_progress'
                                ? 'text-amber-700 dark:text-amber-400'
                                : 'text-blue-700 dark:text-blue-400'
                            }`}
                          >
                            {currentUserTicket.status === 'resolved'
                              ? isEn
                                ? 'Resolved'
                                : 'Selesai'
                              : currentUserTicket.status === 'in_progress'
                              ? isEn
                                ? 'Under Repair'
                                : 'Sedang Dibaiki'
                              : isEn
                              ? 'Waiting Review'
                              : 'Menunggu Semakan'}
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => onChangeView('maintenance')}
                              className={roleTheme.compactSecondaryButtonClass}
                            >
                              {isEn ? 'View Status' : 'Lihat Status'}
                            </button>
                            {canSubmitFacilityReport && (
                              <button
                                type="button"
                                onClick={() => openComplaintDialog(eligibleReportBooking)}
                                className={roleTheme.compactSecondaryButtonClass}
                              >
                                {isEn ? 'New Report' : 'Hantar Aduan Baharu'}
                              </button>
                            )}
                          </div>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="min-w-0 space-y-1">
                          <div className="text-sm font-bold text-black dark:text-white">
                            {isEn ? 'Facility Reports' : 'Aduan Fasiliti'}
                          </div>
                          <p className="text-xs sm:text-sm text-black/65 dark:text-white/65 leading-relaxed">
                            {isEn
                              ? `No active reports for kiosk ${eligibleReportBooking?.slotCode || ''}.`
                              : `Tiada aduan fasiliti semasa untuk unit ${eligibleReportBooking?.slotCode || ''}.`}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => openComplaintDialog(eligibleReportBooking)}
                          className={`${roleTheme.compactSecondaryButtonClass} shrink-0`}
                        >
                          {isEn ? 'Submit Report' : 'Hantar Aduan Baharu'}
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ) : (
            <div
              ref={recordsTableRef}
              className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-700 overflow-visible shadow-2xs scroll-mt-4"
            >
              <div className="px-5 py-4 border-b border-slate-200 dark:border-zinc-700 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-extrabold text-black dark:text-white tracking-tight">
                    {isEn ? 'Reports & Applications' : 'Aduan & Permohonan'}
                  </h2>
                  <p className="text-xs text-black/60 dark:text-white/65 mt-0.5 tabular-nums">
                    {isEn
                      ? `${filteredRecords.length} record(s) shown`
                      : `${filteredRecords.length} rekod dipaparkan`}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={filteredRecords.length === 0}
                    onClick={handlePrintKioskSummary}
                    className={`min-h-[40px] ${roleTheme.compactSecondaryButtonClass}`}
                  >
                    <Printer className="w-4 h-4 shrink-0" />
                    <span>{isEn ? 'Print Summary' : 'Cetak Ringkasan'}</span>
                  </button>
                  <button
                    type="button"
                    disabled={filteredRecords.length === 0}
                    onClick={handleExportKioskExcel}
                    className={`min-h-[40px] ${roleTheme.compactPrimaryButtonClass}`}
                  >
                    <Download className="w-4 h-4 shrink-0" />
                    <span>{isEn ? 'Export Excel' : 'Eksport Excel'}</span>
                  </button>
                </div>
              </div>

              <div className="px-5 py-3 border-b border-slate-200 dark:border-zinc-700 flex items-center justify-between gap-2.5 flex-wrap">
                {/* Cari di kiri */}
                <div className="relative flex-1 min-w-[200px] sm:max-w-xs">
                  <Search className="w-4 h-4 text-black/45 dark:text-white/50 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={recordSearch}
                    onChange={(e) => setRecordSearch(e.target.value)}
                    placeholder={isEn ? 'Search reference, name or unit...' : 'Cari rujukan, nama atau unit...'}
                    className={`w-full pl-9 pr-8 py-2 rounded-xl text-sm focus:outline-none transition-all ${roleTheme.inputClass}`}
                  />
                  {recordSearch && (
                    <button
                      type="button"
                      aria-label={isEn ? 'Clear search' : 'Kosongkan carian'}
                      onClick={() => setRecordSearch('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-black/50 dark:text-white/50 hover:text-black dark:hover:text-white cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Satu butang penapis berlabel di kanan */}
                <div className="relative ml-auto shrink-0" ref={filterPopoverRef}>
                  <Tooltip
                    side="bottom"
                    disabled={isFilterPopoverOpen}
                    content={
                      activeFilterCount > 0
                        ? isEn
                          ? `Filter (${activeFilterCount} active)`
                          : `Tapis (${activeFilterCount} aktif)`
                        : isEn
                        ? 'Filter'
                        : 'Tapis'
                    }
                  >
                    <button
                      type="button"
                      aria-expanded={isFilterPopoverOpen}
                      aria-label={
                        activeFilterCount > 0
                          ? isEn
                            ? `Filter (${activeFilterCount} active)`
                            : `Tapis (${activeFilterCount} aktif)`
                          : isEn
                          ? 'Filter'
                          : 'Tapis'
                      }
                      onClick={() => setIsFilterPopoverOpen((prev) => !prev)}
                      className={`min-h-[40px] px-3 rounded-xl border inline-flex items-center justify-center gap-1.5 text-[0.8125rem] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        activeFilterCount > 0
                          ? roleTheme.activeMiniBtnClass
                          : 'bg-white dark:bg-zinc-950 border-slate-200 dark:border-zinc-700 text-black dark:text-white hover:bg-slate-50 dark:hover:bg-zinc-800'
                      }`}
                    >
                      <SlidersHorizontal className="w-4 h-4 shrink-0" />
                      <span className="hidden sm:inline">{isEn ? 'Filter' : 'Tapis'}</span>
                      {activeFilterCount > 0 && (
                        <span
                          className={`min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-bold inline-flex items-center justify-center tabular-nums ${roleTheme.badgeClass}`}
                        >
                          {activeFilterCount}
                        </span>
                      )}
                    </button>
                  </Tooltip>

                  {isFilterPopoverOpen && (
                    <div className="animate-popover-enter absolute right-0 mt-2 w-72 max-w-[calc(100vw-2rem)] rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 shadow-2xl p-4 z-40 space-y-3.5 text-left">
                      <div>
                        <span className="block text-xs font-bold text-black/65 dark:text-white/70 mb-1.5">
                          {isEn ? 'Record Type' : 'Jenis Rekod'}
                        </span>
                        <div className="grid grid-cols-3 gap-1.5">
                          {[
                            { key: 'all', label: isEn ? 'All' : 'Semua' },
                            { key: 'aduan', label: isEn ? 'Reports' : 'Aduan' },
                            { key: 'permohonan', label: isEn ? 'Applied' : 'Mohon' }
                          ].map((opt) => (
                            <button
                              key={opt.key}
                              type="button"
                              onClick={() => setRecordTypeFilter(opt.key as 'all' | 'aduan' | 'permohonan')}
                              className={`px-2 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                                recordTypeFilter === opt.key
                                  ? roleTheme.segmentedActiveClass + ' border-transparent'
                                  : 'bg-slate-50 dark:bg-zinc-950 border-slate-200 dark:border-zinc-700 text-black dark:text-white'
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <span className="block text-xs font-bold text-black/65 dark:text-white/70 mb-1.5">
                          Status
                        </span>
                        <select
                          value={recordStatusFilter}
                          onChange={(e) =>
                            setRecordStatusFilter(
                              e.target.value as 'all' | 'active' | 'processing' | 'closed'
                            )
                          }
                          className={`w-full px-3 py-2 rounded-xl text-sm font-medium cursor-pointer focus:outline-none ${roleTheme.inputClass}`}
                        >
                          <option value="all">{isEn ? 'All Statuses' : 'Semua Status'}</option>
                          <option value="active">{isEn ? 'Active' : 'Aktif'}</option>
                          <option value="processing">
                            {isEn ? 'In Review or Received' : 'Diproses atau Diterima'}
                          </option>
                          <option value="closed">
                            {isEn ? 'Resolved or Cancelled' : 'Selesai atau Batal'}
                          </option>
                        </select>
                      </div>

                      <div className="pt-3 border-t pb-3 border-b border-slate-200 dark:border-zinc-700">
                        <label className="block text-xs font-bold text-black/65 dark:text-white/70 mb-1.5 flex items-center gap-1.5">
                          <ArrowUpDown className={`w-3.5 h-3.5 shrink-0 ${roleTheme.accentTextClass}`} />
                          <span>{isEn ? 'Sort By' : 'Susun Mengikut'}</span>
                        </label>
                        <select
                          value={recordSortBy}
                          onChange={(e) => setRecordSortBy(e.target.value as 'date_desc' | 'date_asc' | 'status')}
                          className={`w-full px-3 py-2 rounded-xl text-sm font-medium cursor-pointer focus:outline-none ${roleTheme.inputClass}`}
                        >
                          <option value="date_desc">{isEn ? 'Newest First' : 'Tarikh Terbaru'}</option>
                          <option value="date_asc">{isEn ? 'Oldest First' : 'Tarikh Terlama'}</option>
                          <option value="status">{isEn ? 'By Status' : 'Mengikut Status'}</option>
                        </select>
                      </div>

                      <div className="flex items-center justify-between pt-0.5">
                        <button
                          type="button"
                          onClick={() => {
                            setRecordTypeFilter('all');
                            setRecordStatusFilter('all');
                            setRecordSortBy('date_desc');
                          }}
                          className="text-xs font-semibold text-black/70 dark:text-white/75 hover:underline cursor-pointer"
                        >
                          {isEn ? 'Reset' : 'Reset'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setIsFilterPopoverOpen(false)}
                          className={roleTheme.compactPrimaryButtonClass}
                        >
                          {isEn ? 'Close' : 'Tutup'}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {(activeFilterCount > 0 || recordSearch.trim() !== '') && (
                <div className="px-5 py-2.5 bg-slate-50/75 dark:bg-zinc-950/50 border-b border-slate-200/80 dark:border-zinc-700/80 flex flex-wrap items-center gap-2">
                  {recordSearch.trim() !== '' && (
                    <button
                      type="button"
                      onClick={() => setRecordSearch('')}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 text-black dark:text-white hover:bg-slate-100 dark:hover:bg-zinc-800 cursor-pointer"
                    >
                      <span className="truncate max-w-[160px]">"{recordSearch.trim()}"</span>
                      <X className="w-3 h-3 opacity-70" />
                    </button>
                  )}
                  {recordTypeFilter !== 'all' && (
                    <button
                      type="button"
                      onClick={() => setRecordTypeFilter('all')}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 text-black dark:text-white hover:bg-slate-100 dark:hover:bg-zinc-800 cursor-pointer"
                    >
                      <span>
                        {recordTypeFilter === 'aduan'
                          ? isEn ? 'Reports' : 'Aduan'
                          : isEn ? 'Applications' : 'Permohonan'}
                      </span>
                      <X className="w-3 h-3 opacity-70" />
                    </button>
                  )}
                  {recordStatusFilter !== 'all' && (
                    <button
                      type="button"
                      onClick={() => setRecordStatusFilter('all')}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 text-black dark:text-white hover:bg-slate-100 dark:hover:bg-zinc-800 cursor-pointer"
                    >
                      <span>
                        {recordStatusFilter === 'active'
                          ? isEn ? 'Active' : 'Aktif'
                          : recordStatusFilter === 'processing'
                          ? isEn ? 'In Review / Received' : 'Diproses / Diterima'
                          : isEn ? 'Resolved / Cancelled' : 'Selesai / Batal'}
                      </span>
                      <X className="w-3 h-3 opacity-70" />
                    </button>
                  )}
                  {recordSortBy !== 'date_desc' && (
                    <button
                      type="button"
                      onClick={() => setRecordSortBy('date_desc')}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 text-black dark:text-white hover:bg-slate-100 dark:hover:bg-zinc-800 cursor-pointer"
                    >
                      <span>
                        {recordSortBy === 'date_asc'
                          ? isEn ? 'Oldest First' : 'Tarikh Terlama'
                          : isEn ? 'By Status' : 'Mengikut Status'}
                      </span>
                      <X className="w-3 h-3 opacity-70" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setRecordSearch('');
                      setRecordTypeFilter('all');
                      setRecordStatusFilter('all');
                      setRecordSortBy('date_desc');
                    }}
                    className={`ml-auto text-xs font-bold hover:underline cursor-pointer ${roleTheme.accentTextClass}`}
                  >
                    {isEn ? 'Reset All' : 'Set Semula'}
                  </button>
                </div>
              )}

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/80 dark:bg-zinc-950/60 border-b border-slate-200 dark:border-zinc-700 text-xs font-bold text-black/65 dark:text-white/70">
                      <th className="py-3 px-4 whitespace-nowrap">{isEn ? 'Reference' : 'Rujukan'}</th>
                      <th className="py-3 px-4 whitespace-nowrap">{isEn ? 'Subject' : 'Perkara'}</th>
                      <th className="py-3 px-4 whitespace-nowrap">{isEn ? 'Location' : 'Lokasi'}</th>
                      <th className="py-3 px-4 whitespace-nowrap">{isEn ? 'Type' : 'Jenis'}</th>
                      <th className="py-3 px-4 whitespace-nowrap">{isEn ? 'Date' : 'Tarikh'}</th>
                      <th className="py-3 px-4 whitespace-nowrap">Status</th>
                      <th className="py-3 px-4 text-right whitespace-nowrap w-14"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/80 dark:divide-zinc-700/80 text-sm">
                    {paginatedRecords.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-10 px-4 text-center">
                          <div className="max-w-sm mx-auto space-y-2.5">
                            <p className="text-sm font-semibold text-black/75 dark:text-white/75">
                              {isEn
                                ? 'No reports or applications found.'
                                : 'Tiada rekod aduan atau permohonan ditemui.'}
                            </p>
                            <div className="flex flex-wrap items-center justify-center gap-2">
                              {(recordSearch || activeFilterCount > 0) && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setRecordSearch('');
                                    setRecordTypeFilter('all');
                                    setRecordStatusFilter('all');
                                  }}
                                  className={roleTheme.compactSecondaryButtonClass}
                                >
                                  {isEn ? 'Reset' : 'Reset'}
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() =>
                                  activeBooking ? openComplaintDialog(activeBooking) : onChangeView('book')
                                }
                                className={roleTheme.compactPrimaryButtonClass}
                              >
                                {activeBooking
                                  ? isEn
                                    ? 'Submit Report'
                                    : 'Buat Aduan'
                                  : isEn
                                  ? 'Apply'
                                  : 'Mohon'}
                              </button>
                            </div>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      paginatedRecords.map((item) => {
                        const isExpanded = expandedRecordIds.includes(item.id);
                        const statusPillClass =
                          item.statusTone === 'emerald'
                            ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300'
                            : item.statusTone === 'blue'
                            ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-200 dark:border-blue-700 text-blue-700 dark:text-blue-300'
                            : item.statusTone === 'amber'
                            ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-200 dark:border-amber-700 text-amber-800 dark:text-amber-300'
                            : item.statusTone === 'rose'
                            ? 'bg-rose-50 dark:bg-rose-950/60 border-rose-200 dark:border-rose-700 text-rose-700 dark:text-rose-300'
                            : 'bg-slate-100 dark:bg-zinc-800 border-slate-200 dark:border-zinc-700 text-black/75 dark:text-white/75';

                        const canPayRow =
                          Boolean(item.rawBooking) &&
                          (item.rawBooking!.status === 'pending' || item.rawBooking!.status === 'approved') &&
                          !isBookingPaid(item.rawBooking!);

                        const rowExtraActions: RowActionItem[] = [
                          {
                            label: isEn ? 'Copy Reference' : 'Salin Rujukan',
                            icon: <Copy className="w-3.5 h-3.5" />,
                            onClick: () =>
                              void handleCopyReference(
                                item.rawBooking?.paymentReference || item.refCode
                              )
                          }
                        ];
                        if (item.rawBooking) {
                          const bookingItem = item.rawBooking;
                          rowExtraActions.push({
                            label: isEn ? 'Payment Receipt' : 'Resit Bayaran',
                            onClick: () => setSelectedReceiptBooking(bookingItem)
                          });
                          if (bookingItem.status === 'approved' && onViewOfferLetter) {
                            rowExtraActions.push({
                              label: isEn ? 'Offer Letter' : 'Surat Tawaran',
                              onClick: () => onViewOfferLetter(bookingItem)
                            });
                          }
                          if (bookingItem.status === 'approved' && onOpenTenancyAgreement) {
                            rowExtraActions.push({
                              label: isEn ? 'Tenancy Agreement' : 'Perjanjian Sewa',
                              onClick: () => onOpenTenancyAgreement(bookingItem)
                            });
                          }
                          if (bookingItem.status === 'pending' || bookingItem.status === 'approved') {
                            rowExtraActions.push({
                              label: isEn ? 'Submit Report' : 'Buat Aduan',
                              tone: 'accent',
                              dividerBefore: true,
                              onClick: () => openComplaintDialog(bookingItem)
                            });
                          }
                        }

                        const nextStepHint = getRecordNextStepHint(item);

                        return (
                          <React.Fragment key={item.id}>
                            <tr
                              onClick={() => toggleExpandedRecord(item.id)}
                              className="hover:bg-slate-50/75 dark:hover:bg-zinc-800/40 transition-colors cursor-pointer"
                            >
                              <td className="py-3.5 px-4 font-mono text-xs sm:text-[0.8125rem] font-bold text-black/80 dark:text-white/85 whitespace-nowrap tabular-nums">
                                {item.refCode}
                              </td>
                              <td className="py-3.5 px-4 min-w-[200px]">
                                <div className="font-bold text-black dark:text-white leading-snug">
                                  {item.title}
                                </div>
                                <div className="text-xs text-black/60 dark:text-white/65 line-clamp-1">
                                  {item.subtext}
                                </div>
                              </td>
                              <td className="py-3.5 px-4 text-black/80 dark:text-white/85 whitespace-nowrap">
                                {item.location}
                              </td>
                              <td className="py-3.5 px-4 whitespace-nowrap">
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-xs font-semibold text-black/80 dark:text-white/85">
                                  {item.typeLabel}
                                </span>
                              </td>
                              <td className="py-3.5 px-4 text-black/75 dark:text-white/80 whitespace-nowrap tabular-nums">
                                {item.dateLabel}
                              </td>
                              <td className="py-3.5 px-4 whitespace-nowrap">
                                <div className="flex flex-col items-start gap-1">
                                  <span
                                    className={`inline-flex items-center px-2.5 py-0.5 rounded-lg border text-xs font-bold ${statusPillClass}`}
                                  >
                                    {item.statusLabel}
                                  </span>
                                  {nextStepHint && (
                                    <span className="text-[11px] font-medium text-black/55 dark:text-white/60">
                                      {nextStepHint}
                                    </span>
                                  )}
                                </div>
                              </td>
                              <td
                                className="py-3.5 px-4 text-right whitespace-nowrap"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <ActionButtonGroup
                                  compact
                                  primaryActions={[
                                    ...(canPayRow && item.rawBooking
                                      ? [
                                          {
                                            label: isEn ? 'Pay Now' : 'Bayar',
                                            tone: 'primary' as const,
                                            title: isEn ? 'Pay Now' : 'Bayar Sekarang',
                                            onClick: () => setPaymentModalBooking(item.rawBooking!)
                                          }
                                        ]
                                      : []),
                                    {
                                      label: isExpanded
                                        ? isEn
                                          ? 'Close'
                                          : 'Tutup'
                                        : isEn
                                        ? 'Details'
                                        : 'Butiran',
                                      tone: isExpanded ? 'primary' : 'secondary',
                                      onClick: () => toggleExpandedRecord(item.id)
                                    }
                                  ]}
                                  overflowAriaLabel={
                                    isEn ? `Actions for ${item.refCode}` : `Tindakan untuk ${item.refCode}`
                                  }
                                  overflowItems={rowExtraActions}
                                />
                              </td>
                            </tr>

                            {isExpanded && (
                              <tr className="bg-slate-50/60 dark:bg-zinc-950/60">
                                <td colSpan={7} className="px-4 py-3 text-xs sm:text-sm text-black/80 dark:text-white/85">
                                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                    <div className="space-y-1">
                                      <p>
                                        <span className="font-bold text-black dark:text-white">
                                          {isEn ? 'Details: ' : 'Butiran: '}
                                        </span>
                                        {item.subtext}
                                      </p>
                                      {item.rawBooking && (
                                        <p className="text-black/75 dark:text-white/80 tabular-nums">
                                          <span className="font-bold text-black dark:text-white">
                                            {isEn ? 'Upfront Payment: ' : 'Bayaran Awal: '}
                                          </span>
                                          {isBookingPaid(item.rawBooking)
                                            ? isEn
                                              ? `Paid (${formatPaymentMethodLabel(
                                                  item.rawBooking.paymentMethod,
                                                  item.rawBooking.paymentChannel,
                                                  language
                                                )}) · Ref: ${item.rawBooking.paymentReference}`
                                              : `Lunas (${formatPaymentMethodLabel(
                                                  item.rawBooking.paymentMethod,
                                                  item.rawBooking.paymentChannel,
                                                  language
                                                )}) · Rujukan: ${item.rawBooking.paymentReference}`
                                            : isEn
                                            ? 'Unpaid (Outstanding)'
                                            : 'Belum Bayar (Tertunggak)'}
                                        </p>
                                      )}
                                      {isAdmin && item.rawTicket?.adminNotes && (
                                        <p className="text-black/70 dark:text-white/75">
                                          <span className="font-bold text-black dark:text-white">
                                            {isEn ? 'Staff Action Notes: ' : 'Nota Tindakan Staf: '}
                                          </span>
                                          {item.rawTicket.adminNotes}
                                        </p>
                                      )}
                                      {item.rawBooking?.adminNotes && (
                                        <p className="text-black/70 dark:text-white/75">
                                          <span className="font-bold text-black dark:text-white">
                                            {isEn ? 'Notes: ' : 'Catatan: '}
                                          </span>
                                          {item.rawBooking.adminNotes}
                                        </p>
                                      )}
                                    </div>
                                    {item.rawBooking && (
                                      <div className="flex items-center gap-2 shrink-0">
                                        {(item.rawBooking.status === 'pending' || item.rawBooking.status === 'approved') &&
                                          !isBookingPaid(item.rawBooking) && (
                                            <button
                                              type="button"
                                              onClick={() => setPaymentModalBooking(item.rawBooking!)}
                                              className={`${roleTheme.primaryButtonClass} px-3 py-1.5 text-xs`}
                                            >
                                              {isEn ? 'Pay Now' : 'Bayar Sekarang'}
                                            </button>
                                          )}
                                        <button
                                          type="button"
                                          onClick={() => setSelectedReceiptBooking(item.rawBooking!)}
                                          className={roleTheme.compactSecondaryButtonClass}
                                        >
                                          {isEn ? 'Open Receipt' : 'Buka Resit'}
                                        </button>
                                      </div>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            )}
                          </React.Fragment>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              <PaginationBar
                currentPage={recordsPage}
                totalItems={totalRecordsCount}
                itemsPerPage={6}
                onPageChange={setRecordsPage}
                variant="compact"
              />
            </div>
            )}
          </div>
        );
      })()}

      {/* ================================================================= */}
      {/* VIEW 4: ADUAN & TIKET PENYELENGGARAAN KIOSK (DEDICATED PAGE)      */}
      {/* ================================================================= */}
      {view === 'maintenance' && (
        <div className="space-y-4 animate-dashboard-tab">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => onChangeView(activeBooking ? 'manage' : 'browse')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:bg-slate-50 dark:hover:bg-zinc-800 text-sm font-semibold text-black dark:text-white transition-colors cursor-pointer shrink-0 shadow-2xs"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{isEn ? 'Back' : 'Kembali'}</span>
              </button>
              <div className="min-w-0">
                <h1 className="font-display text-fluid-portal font-extrabold text-black dark:text-white tracking-tight truncate kbelia-trim">
                  {isEn ? 'Kiosk Reports' : 'Aduan Kiosk'}
                </h1>
                <p className="text-xs sm:text-sm text-black/65 dark:text-white/70 truncate">
                  {isAdmin
                    ? isEn
                      ? 'Review all tenant maintenance reports, staff notes, and repair status.'
                      : 'Urus semua laporan kerosakan penyewa, nota tindakan staf dan status pembaikan.'
                    : isEn
                    ? 'Track your submitted facility reports, location details, and repair progress.'
                    : 'Pantau status terkini aduan penyelenggaraan kiosk anda.'}
                </p>
              </div>
            </div>

            {user && canSubmitFacilityReport && (
              <button
                type="button"
                onClick={() => {
                  setComplaintSuccess(null);
                  setShowInlineTicketForm((prev) => !prev);
                }}
                className={`px-4 py-2 text-sm inline-flex items-center gap-1.5 shrink-0 whitespace-nowrap ${roleTheme.primaryButtonClass}`}
              >
                <Wrench className="w-4 h-4" />
                <span>{showInlineTicketForm ? (isEn ? 'Close' : 'Tutup') : isEn ? 'New Report' : 'Aduan Baharu'}</span>
              </button>
            )}
          </div>

          {/* Ringkasan 3 Status & Bar Carian/Penapis — KHUSUS ADMIN SAHAJA */}
          {isAdmin && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {(
                  [
                    {
                      key: 'received' as const,
                      label: isEn ? 'Waiting Review' : 'Menunggu',
                      sub: isEn ? 'Pending technician assignment' : 'Belum mula dibaiki',
                      count: receivedCenterTicketsCount
                    },
                    {
                      key: 'in_progress' as const,
                      label: isEn ? 'Under Repair' : 'Sedang Dibaiki',
                      sub: isEn ? 'Technician handling issue' : 'Dalam kerja pembaikan',
                      count: inProgressTicketsCount
                    },
                    {
                      key: 'resolved' as const,
                      label: isEn ? 'Resolved' : 'Selesai',
                      sub: isEn ? 'Completed and closed' : 'Telah diselesaikan',
                      count: resolvedTicketsCount
                    }
                  ]
                ).map((card) => {
                  const isSelected = ticketStatusFilter === card.key;
                  return (
                    <button
                      key={card.key}
                      type="button"
                      onClick={() => setTicketStatusFilter((prev) => (prev === card.key ? 'all' : card.key))}
                      className={`text-left rounded-xl border p-4 transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-white dark:bg-zinc-900 border-blue-600 dark:border-blue-400 ring-1 ring-blue-600/20 dark:ring-blue-400/25 shadow-2xs'
                          : 'bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-700 hover:border-slate-300 dark:hover:border-zinc-600'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-black/75 dark:text-white/80">
                          {card.label}
                        </span>
                        <span className="text-[11px] font-semibold text-black/50 dark:text-white/55">
                          {isSelected ? (isEn ? 'Filtered' : 'Ditapis') : card.sub}
                        </span>
                      </div>
                      <span className="mt-1 block text-2xl font-extrabold text-black dark:text-white tabular-nums">
                        {card.count}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-700 p-3 sm:p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-2xs">
                <div className="relative flex-1 min-w-[200px] md:max-w-sm">
                  <Search className="w-4 h-4 text-black/45 dark:text-white/50 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={ticketSearch}
                    onChange={(e) => setTicketSearch(e.target.value)}
                    placeholder={
                      isEn
                        ? 'Search ID, unit, reporter, or notes...'
                        : 'Cari rujukan, unit, pelapor atau nota...'
                    }
                    className="w-full pl-9 pr-8 py-2 rounded-xl text-sm bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-700 text-black dark:text-white placeholder:text-black/45 dark:placeholder:text-white/45 focus:bg-white dark:focus:bg-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-600 transition-all"
                  />
                  {ticketSearch && (
                    <button
                      type="button"
                      aria-label={isEn ? 'Clear search' : 'Kosongkan carian'}
                      onClick={() => setTicketSearch('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-black/50 dark:text-white/50 hover:text-black dark:hover:text-white cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 md:pb-0">
                  {(
                    [
                      { key: 'all' as const, label: isEn ? `All (${reportCenterTickets.length})` : `Semua (${reportCenterTickets.length})` },
                      { key: 'received' as const, label: isEn ? `Waiting (${receivedCenterTicketsCount})` : `Menunggu (${receivedCenterTicketsCount})` },
                      { key: 'in_progress' as const, label: isEn ? `In Repair (${inProgressTicketsCount})` : `Dibaiki (${inProgressTicketsCount})` },
                      { key: 'resolved' as const, label: isEn ? `Resolved (${resolvedTicketsCount})` : `Selesai (${resolvedTicketsCount})` }
                    ]
                  ).map((tab) => {
                    const isActive = ticketStatusFilter === tab.key;
                    return (
                      <button
                        key={tab.key}
                        type="button"
                        onClick={() => setTicketStatusFilter(tab.key)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                          isActive
                            ? roleTheme.segmentedActiveClass + ' border-transparent'
                            : 'bg-slate-50 dark:bg-zinc-950 border-slate-200 dark:border-zinc-700 text-black/75 dark:text-white/80 hover:bg-slate-100 dark:hover:bg-zinc-800'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {/* Borang Aduan Sebaris Ringkas — Hanya bila layak (diluluskan, ditandatangani & sewa dibayar) */}
          {showInlineTicketForm && user && canSubmitFacilityReport && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!complaintNotes.trim()) return;
                const targetBooking = isAdmin ? eligibleReportBooking || activeBooking : eligibleReportBooking;
                if (!isAdmin && !targetBooking) {
                  showToast({
                    type: 'info',
                    title: isEn ? 'Facility Reports Locked' : 'Aduan Fasiliti Belum Dibuka',
                    message: reportLockedReason
                  });
                  return;
                }
                const targetSlotCode = targetBooking?.slotCode || safeAllSlots[0]?.code || 'KB-01';
                const targetSlotName = targetBooking?.slotName || safeAllSlots[0]?.name || 'Kiosk Belia';
                const categoryMap: Record<string, MaintenanceTicket['issueCategory']> = {
                  'Bekalan Elektrik 13A & Lampu': 'Elektrik & Suis',
                  'Kunci & Roller Shutter Kiosk': 'Pintu & Kunci',
                  'Sistem Paip & Saliran Air': 'Paip & Air',
                  'Wi-Fi Hab & Rangkaian Internet': 'Lain-lain',
                  'Kebersihan & Pelupusan Sisa': 'Lain-lain',
                  'Lain-lain Isu Fizikal': 'Lain-lain'
                };
                try {
                  setSubmittingComplaint(true);
                  const created = await createMaintenanceTicket({
                    ownerId: user.uid,
                    slotCode: targetSlotCode,
                    kioskName: targetSlotName,
                    reporterName: userProfile?.fullName || user.displayName || targetBooking?.applicantName || 'Usahawan Belia',
                    reporterPhone: userProfile?.phone || targetBooking?.applicantPhone || '-',
                    issueCategory: categoryMap[complaintType] || 'Lain-lain',
                    description: complaintNotes.trim()
                  });
                  setComplaintNotes('');
                  setShowInlineTicketForm(false);
                  showToast({
                    type: 'success',
                    title: isEn ? 'Report Received' : 'Aduan Diterima',
                    message: `${created.id}`
                  });
                  onRefresh();
                } catch {
                  showToast({
                    type: 'error',
                    title: isEn ? 'Error' : 'Ralat',
                    message: isEn ? 'Failed to submit report.' : 'Gagal menghantar aduan.'
                  });
                } finally {
                  setSubmittingComplaint(false);
                }
              }}
              className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-700 p-5 space-y-3 shadow-2xs"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-black/65 dark:text-white/70 block mb-1">
                    {isEn ? 'Category' : 'Kategori'}
                  </label>
                  <select
                    value={complaintType}
                    onChange={(e) => setComplaintType(e.target.value)}
                    className={`w-full px-3 py-2 rounded-xl text-sm ${roleTheme.inputClass}`}
                  >
                    <option value="Bekalan Elektrik 13A & Lampu">
                      {isEn ? 'Electrical & Lights' : 'Elektrik & Lampu'}
                    </option>
                    <option value="Kunci & Roller Shutter Kiosk">
                      {isEn ? 'Door & Lock' : 'Pintu & Kunci'}
                    </option>
                    <option value="Sistem Paip & Saliran Air">
                      {isEn ? 'Plumbing & Water' : 'Paip & Air'}
                    </option>
                    <option value="Wi-Fi Hab & Rangkaian Internet">Wi-Fi & Internet</option>
                    <option value="Lain-lain Isu Fizikal">{isEn ? 'Others' : 'Lain-lain'}</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-black/65 dark:text-white/70 block mb-1">
                    {isEn ? 'Kiosk Unit' : 'Unit Kiosk'}
                  </label>
                  <div className="px-3 py-2 rounded-xl text-sm font-mono font-bold bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-700 text-black dark:text-white">
                    {(isAdmin ? eligibleReportBooking || activeBooking : eligibleReportBooking)?.slotCode || safeAllSlots[0]?.code || 'KB-01'}
                  </div>
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-black/65 dark:text-white/70 block mb-1">
                  {isEn ? 'Details *' : 'Butiran *'}
                </label>
                <textarea
                  rows={2}
                  required
                  value={complaintNotes}
                  onChange={(e) => setComplaintNotes(e.target.value)}
                  placeholder={isEn ? 'State the issue briefly' : 'Nyatakan masalah secara ringkas'}
                  className={`w-full px-3 py-2 rounded-xl text-sm ${roleTheme.inputClass}`}
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowInlineTicketForm(false)}
                  className={roleTheme.compactSecondaryButtonClass}
                >
                  {isEn ? 'Cancel' : 'Batal'}
                </button>
                <button
                  type="submit"
                  disabled={submittingComplaint}
                  className={roleTheme.compactPrimaryButtonClass}
                >
                  {submittingComplaint ? (isEn ? 'Saving...' : 'Menyimpan...') : isEn ? 'Submit' : 'Hantar'}
                </button>
              </div>
            </form>
          )}

          {/* Senarai Tiket Aduan Mengikut Peranan */}
          <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-700 divide-y divide-slate-200 dark:divide-zinc-700 overflow-hidden shadow-2xs">
            {(isAdmin ? filteredCenterTickets : reportCenterTickets).length === 0 ? (
              <div className="p-8 text-center space-y-2.5">
                {!isAdmin && !canSubmitFacilityReport ? (
                  <div className="max-w-md mx-auto flex flex-col items-center gap-2 text-black/65 dark:text-white/70">
                    <Lock className="w-5 h-5 text-black/45 dark:text-white/45" />
                    <p className="text-sm font-bold text-black/80 dark:text-white/85">
                      {isEn ? 'Facility Reports Not Yet Open' : 'Aduan Fasiliti Belum Dibuka'}
                    </p>
                    <p className="text-xs sm:text-sm leading-relaxed">{reportLockedReason}</p>
                  </div>
                ) : (
                  <p className="text-sm font-semibold text-black/70 dark:text-white/75">
                    {reportCenterTickets.length === 0
                      ? isEn
                        ? 'No maintenance reports submitted yet.'
                        : 'Tiada rekod aduan setakat ini.'
                      : isEn
                      ? 'No reports match the selected status or search.'
                      : 'Tiada rekod aduan sepadan dengan penapis atau carian.'}
                  </p>
                )}
                {isAdmin && (ticketSearch || ticketStatusFilter !== 'all') && (
                  <button
                    type="button"
                    onClick={() => {
                      setTicketSearch('');
                      setTicketStatusFilter('all');
                    }}
                    className={roleTheme.compactSecondaryButtonClass}
                  >
                    {isEn ? 'Reset Filters' : 'Reset Filter'}
                  </button>
                )}
              </div>
            ) : (
              (isAdmin ? filteredCenterTickets : reportCenterTickets).map((ticket) => {
                const matchedSlot = safeAllSlots.find((s) => s.code === ticket.slotCode);
                const localizedSlot = matchedSlot ? localizeSlotDisplay(matchedSlot, language) : null;
                const unitLocationLabel = localizedSlot
                  ? `${ticket.slotCode} · ${localizedSlot.name} (${localizedSlot.hubLocation})`
                  : `${ticket.slotCode} · ${ticket.kioskName}`;
                const statusBadge =
                  ticket.status === 'resolved'
                    ? {
                        label: isEn ? 'Resolved' : 'Selesai',
                        cls: 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300'
                      }
                    : ticket.status === 'in_progress'
                    ? {
                        label: isEn ? 'In Repair' : 'Sedang Dibaiki',
                        cls: 'bg-blue-50 dark:bg-blue-950/60 border-blue-200 dark:border-blue-700 text-blue-700 dark:text-blue-300'
                      }
                    : {
                        label: isEn ? 'Waiting Review' : 'Menunggu Semakan',
                        cls: 'bg-amber-50 dark:bg-amber-950/60 border-amber-200 dark:border-amber-700 text-amber-800 dark:text-amber-300'
                      };
                const isEditing = isAdmin && editingTicketId === ticket.id;
                const isConfirmingDelete = isAdmin && confirmDeleteTicketId === ticket.id;
                const isBusy = savingTicketId === ticket.id || deletingTicketId === ticket.id;

                return (
                  <div key={ticket.id} className="p-4 sm:p-5 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div className="min-w-0 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-black/65 dark:text-white/70 tabular-nums">
                          <span className="font-mono font-bold text-black/80 dark:text-white/85">
                            {ticket.id}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold text-black/80 dark:text-white/85">
                            {unitLocationLabel}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{formatShortTicketDate(ticket.createdAt, true)}</span>
                        </div>

                        <h3 className="text-base font-extrabold text-black dark:text-white tracking-tight">
                          {translateIssueCategory(ticket.issueCategory)}
                        </h3>
                        <p className="text-sm text-black/80 dark:text-white/85 leading-relaxed">
                          {ticket.description}
                        </p>
                      </div>

                      <span
                        className={`px-2.5 py-1 rounded-lg border text-xs font-bold shrink-0 self-start ${statusBadge.cls}`}
                      >
                        {statusBadge.label}
                      </span>
                    </div>

                    {/* Maklumat & Kawalan Khusus Admin Sahaja */}
                    {isAdmin && (
                      <div className="pt-3 border-t border-slate-200/80 dark:border-zinc-800 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-black/65 dark:text-white/70">
                          <div>
                            <span className="font-bold text-black/85 dark:text-white/90">
                              {isEn ? 'Reporter: ' : 'Pelapor: '}
                            </span>
                            <span>
                              {ticket.reporterName}
                              {ticket.reporterPhone && ticket.reporterPhone !== '-' ? ` (${ticket.reporterPhone})` : ''}
                            </span>
                          </div>
                          {ticket.updatedAt && ticket.updatedAt !== ticket.createdAt && (
                            <span className="tabular-nums">
                              {isEn ? 'Updated: ' : 'Dikemas kini: '}
                              {formatShortTicketDate(ticket.updatedAt, true)}
                            </span>
                          )}
                        </div>

                        {isEditing ? (
                          <form
                            onSubmit={async (e) => {
                              e.preventDefault();
                              if (!editTicketDescription.trim()) return;
                              try {
                                setSavingTicketId(ticket.id);
                                await saveOrUpdateMaintenanceTicket({
                                  ...ticket,
                                  issueCategory: editTicketCategory,
                                  description: editTicketDescription.trim(),
                                  adminNotes: editTicketAdminNotes.trim()
                                });
                                setEditingTicketId(null);
                                showToast({
                                  type: 'success',
                                  title: isEn ? 'Report Updated' : 'Aduan Dikemas Kini',
                                  message: ticket.id
                                });
                                onRefresh();
                              } catch {
                                showToast({
                                  type: 'error',
                                  title: isEn ? 'Update Failed' : 'Gagal Mengemas Kini',
                                  message: isEn ? 'Could not save report changes.' : 'Tidak dapat menyimpan perubahan aduan.'
                                });
                              } finally {
                                setSavingTicketId(null);
                              }
                            }}
                            className="p-3.5 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-700 space-y-3"
                          >
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <div>
                                <label className="block text-xs font-bold text-black/70 dark:text-white/75 mb-1">
                                  {isEn ? 'Issue Category' : 'Kategori Isu'}
                                </label>
                                <select
                                  value={editTicketCategory}
                                  onChange={(e) =>
                                    setEditTicketCategory(e.target.value as MaintenanceTicket['issueCategory'])
                                  }
                                  className={`w-full px-3 py-2 rounded-xl text-sm ${roleTheme.inputClass}`}
                                >
                                  <option value="Elektrik & Suis">
                                    {isEn ? 'Electrical & Switches' : 'Elektrik & Suis'}
                                  </option>
                                  <option value="Paip & Air">
                                    {isEn ? 'Plumbing & Water' : 'Paip & Air'}
                                  </option>
                                  <option value="Pintu & Kunci">
                                    {isEn ? 'Doors & Locks' : 'Pintu & Kunci'}
                                  </option>
                                  <option value="Struktur & Bumbung">
                                    {isEn ? 'Structure & Roof' : 'Struktur & Bumbung'}
                                  </option>
                                  <option value="Lain-lain">{isEn ? 'Others' : 'Lain-lain'}</option>
                                </select>
                              </div>
                              <div>
                                <label className="block text-xs font-bold text-black/70 dark:text-white/75 mb-1">
                                  {isEn ? 'Staff Action Notes' : 'Nota Tindakan Staf'}
                                </label>
                                <input
                                  type="text"
                                  value={editTicketAdminNotes}
                                  onChange={(e) => setEditTicketAdminNotes(e.target.value)}
                                  placeholder={isEn ? 'Enter repair note...' : 'Masukkan nota tindakan staf...'}
                                  className={`w-full px-3 py-2 rounded-xl text-sm ${roleTheme.inputClass}`}
                                />
                              </div>
                            </div>
                            <div>
                              <label className="block text-xs font-bold text-black/70 dark:text-white/75 mb-1">
                                {isEn ? 'Issue Details *' : 'Butiran Aduan *'}
                              </label>
                              <textarea
                                rows={2}
                                required
                                value={editTicketDescription}
                                onChange={(e) => setEditTicketDescription(e.target.value)}
                                className={`w-full px-3 py-2 rounded-xl text-sm ${roleTheme.inputClass}`}
                              />
                            </div>
                            <div className="flex justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => setEditingTicketId(null)}
                                className={roleTheme.compactSecondaryButtonClass}
                              >
                                {isEn ? 'Cancel' : 'Batal'}
                              </button>
                              <button
                                type="submit"
                                disabled={isBusy}
                                className={roleTheme.compactPrimaryButtonClass}
                              >
                                {isBusy ? (isEn ? 'Saving...' : 'Menyimpan...') : isEn ? 'Save Changes' : 'Simpan Perubahan'}
                              </button>
                            </div>
                          </form>
                        ) : (
                          <div className="rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 px-3.5 py-2.5 text-xs">
                            <span className="font-bold text-black dark:text-white">
                              {isEn ? 'Staff Action Notes: ' : 'Nota Tindakan Staf: '}
                            </span>
                            <span className="text-black/75 dark:text-white/80">
                              {ticket.adminNotes?.trim()
                                ? ticket.adminNotes
                                : isEn
                                ? 'No staff notes recorded yet.'
                                : 'Belum ada nota tindakan staf direkodkan.'}
                            </span>
                          </div>
                        )}

                        {!isEditing && (
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="flex flex-wrap items-center gap-2">
                              {ticket.status === 'received' && (
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={async () => {
                                    try {
                                      setSavingTicketId(ticket.id);
                                      await updateMaintenanceTicketStatus(ticket.id, 'in_progress', ticket.adminNotes, ticket);
                                      showToast({
                                        type: 'success',
                                        title: isEn ? 'Marked In Repair' : 'Status Dibaiki',
                                        message: ticket.id
                                      });
                                      onRefresh();
                                    } catch {
                                      showToast({
                                        type: 'error',
                                        title: isEn ? 'Error' : 'Ralat',
                                        message: isEn ? 'Failed to update status.' : 'Gagal mengemas kini status.'
                                      });
                                    } finally {
                                      setSavingTicketId(null);
                                    }
                                  }}
                                  className={roleTheme.compactSecondaryButtonClass}
                                >
                                  {isEn ? 'Start Repair' : 'Mula Baiki'}
                                </button>
                              )}
                              {ticket.status !== 'resolved' && (
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={async () => {
                                    try {
                                      setSavingTicketId(ticket.id);
                                      await updateMaintenanceTicketStatus(ticket.id, 'resolved', ticket.adminNotes, ticket);
                                      showToast({
                                        type: 'success',
                                        title: isEn ? 'Report Resolved' : 'Aduan Selesai',
                                        message: ticket.id
                                      });
                                      onRefresh();
                                    } catch {
                                      showToast({
                                        type: 'error',
                                        title: isEn ? 'Error' : 'Ralat',
                                        message: isEn ? 'Failed to resolve report.' : 'Gagal menandakan selesai.'
                                      });
                                    } finally {
                                      setSavingTicketId(null);
                                    }
                                  }}
                                  className={roleTheme.compactPrimaryButtonClass}
                                >
                                  {isEn ? 'Mark Resolved' : 'Sahkan Selesai'}
                                </button>
                              )}
                            </div>

                            <div className="flex items-center gap-2.5 ml-auto">
                              {isConfirmingDelete ? (
                                <div className="flex items-center gap-2">
                                  <span className="text-xs font-semibold text-rose-700 dark:text-rose-300">
                                    {isEn ? 'Cancel & delete report?' : 'Batal & padam aduan ini?'}
                                  </span>
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={async () => {
                                      try {
                                        setDeletingTicketId(ticket.id);
                                        await deleteMaintenanceTicket(ticket.id);
                                        setConfirmDeleteTicketId(null);
                                        showToast({
                                          type: 'success',
                                          title: isEn ? 'Report Cancelled' : 'Aduan Dibatalkan',
                                          message: ticket.id
                                        });
                                        onRefresh();
                                      } catch {
                                        showToast({
                                          type: 'error',
                                          title: isEn ? 'Error' : 'Ralat',
                                          message: isEn ? 'Failed to delete report.' : 'Gagal memadam aduan.'
                                        });
                                      } finally {
                                        setDeletingTicketId(null);
                                      }
                                    }}
                                    className="px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition-colors cursor-pointer"
                                  >
                                    {isEn ? 'Confirm' : 'Ya, Batal'}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteTicketId(null)}
                                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs font-semibold text-black/75 dark:text-white/80 cursor-pointer"
                                  >
                                    {isEn ? 'Keep' : 'Tutup'}
                                  </button>
                                </div>
                              ) : (
                                <>
                                  <Tooltip content={isEn ? 'Edit Report' : 'Sunting Aduan'}>
                                    <button
                                      type="button"
                                      aria-label={isEn ? 'Edit Report' : 'Sunting Aduan'}
                                      onClick={() => {
                                        setConfirmDeleteTicketId(null);
                                        setEditingTicketId(ticket.id);
                                        setEditTicketCategory(ticket.issueCategory);
                                        setEditTicketDescription(ticket.description);
                                        setEditTicketAdminNotes(ticket.adminNotes || '');
                                      }}
                                      className="p-2 rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:bg-slate-50 dark:hover:bg-zinc-800 text-black/75 dark:text-white/80 transition-colors cursor-pointer"
                                    >
                                      <Pencil className="w-3.5 h-3.5" />
                                    </button>
                                  </Tooltip>
                                  <Tooltip content={isEn ? 'Cancel / Delete Report' : 'Batal / Padam Aduan'}>
                                    <button
                                      type="button"
                                      aria-label={isEn ? 'Cancel / Delete Report' : 'Batal / Padam Aduan'}
                                      onClick={() => {
                                        setEditingTicketId(null);
                                        setConfirmDeleteTicketId(ticket.id);
                                      }}
                                      className="p-2 rounded-lg border border-rose-200 dark:border-rose-800 bg-rose-50/70 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/60 text-rose-700 dark:text-rose-300 transition-colors cursor-pointer"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </Tooltip>
                                </>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* MODAL 1: OFFICIAL RECEIPT (RESIT RASMI BAYARAN KBELIA)            */}
      {/* ================================================================= */}
      {selectedReceiptBooking && (
        <div
          onClick={handleReceiptBackdropClick}
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-white dark:bg-zinc-900 rounded-3xl shadow-2xl border border-slate-300 dark:border-zinc-600 overflow-hidden text-black dark:text-white"
          >
            {/* Receipt Header */}
            <div className="p-5 bg-[#FAF8F3] dark:bg-[#101815] border-b border-[#E2DCCB] dark:border-[#24342D] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/60 flex items-center justify-center">
                  <KBeliaLogo size="sm" showWordmark={false} />
                </div>
                <div>
                  <h4 className="font-black text-sm kbelia-small-caps text-black dark:text-white">
                    {isEn ? 'Official Kiosk Subsidy Payment Receipt' : 'Resit Rasmi Bayaran Subsidi Kiosk'}
                  </h4>
                  <p className="text-[0.875rem] text-black/75 dark:text-white/75 font-semibold">
                    {isEn
                      ? 'Kelantan Youth Entrepreneur Development Management'
                      : 'Pengurusan Pembangunan Usahawan Belia Kelantan'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label={isEn ? 'Close' : 'Tutup'}
                onClick={() => setSelectedReceiptBooking(null)}
                className={roleTheme.iconButtonClass}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Receipt Content */}
            <div className="p-6 space-y-4 text-sm">
              <div className="flex justify-between items-start pb-3 border-b border-slate-300 dark:border-zinc-600">
                <div>
                  <span className="text-black/70 dark:text-white/75 text-[0.8125rem] kbelia-small-caps font-bold block">
                    {isEn ? 'Receipt Reference No.' : 'Nombor Rujukan Resit'}
                  </span>
                  <span className="font-mono font-extrabold text-sm text-black dark:text-white tabular-nums">
                    REC-{selectedReceiptBooking.slotCode}-{selectedReceiptBooking.id.substring(0, 8).toUpperCase()}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-black/70 dark:text-white/75 text-[0.8125rem] kbelia-small-caps font-bold block">
                    {isEn ? 'Application Date' : 'Tarikh Permohonan'}
                  </span>
                  <span className="font-semibold text-black dark:text-white tabular-nums">
                    {formatDisplayDate(selectedReceiptBooking.createdAt?.split('T')[0])}
                  </span>
                </div>
              </div>

              <div className="bg-slate-50 dark:bg-zinc-800 p-4 rounded-2xl border border-slate-300 dark:border-zinc-600 space-y-2">
                <div className="flex justify-between gap-2">
                  <span className="text-black/70 dark:text-white/75">
                    {isEn ? 'Entrepreneur Name:' : 'Nama Usahawan:'}
                  </span>
                  <span className="font-bold text-black dark:text-white text-right">
                    {selectedReceiptBooking.applicantName}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-black/70 dark:text-white/75">
                    {isEn ? 'Business Brand:' : 'Jenama Perniagaan:'}
                  </span>
                  <span className="font-bold text-black dark:text-white text-right">
                    {selectedReceiptBooking.businessName}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-black/70 dark:text-white/75">
                    {isEn ? 'Assigned Kiosk:' : 'Kiosk Diberikan:'}
                  </span>
                  <span className="font-bold text-black dark:text-white text-right">
                    {(() => {
                      const matched = safeAllSlots.find((s) => s.id === selectedReceiptBooking.slotId || s.code === selectedReceiptBooking.slotCode);
                      const loc = matched ? localizeSlotDisplay(matched, language) : null;
                      return `${selectedReceiptBooking.slotCode} (${loc?.name || selectedReceiptBooking.slotName})`;
                    })()}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-black/70 dark:text-white/75">
                    {isEn ? 'Hub Location:' : 'Lokasi Hab:'}
                  </span>
                  <span className="font-semibold text-black dark:text-white text-right">
                    {(() => {
                      const matched = safeAllSlots.find((s) => s.id === selectedReceiptBooking.slotId || s.code === selectedReceiptBooking.slotCode);
                      const loc = matched ? localizeSlotDisplay(matched, language) : null;
                      return loc?.hubLocation || selectedReceiptBooking.hubLocation;
                    })()}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-black/70 dark:text-white/75">
                    {isEn ? 'Tenancy Duration:' : 'Tempoh Perjanjian:'}
                  </span>
                  <span className="font-semibold text-black dark:text-white text-right tabular-nums">
                    {selectedReceiptBooking.durationMonths} {isEn ? 'Months' : 'Bulan'} ({formatDisplayDate(selectedReceiptBooking.startDate)} {isEn ? 'to' : 'hingga'} {calculateOperationEndDate(selectedReceiptBooking.startDate, selectedReceiptBooking.durationMonths)})
                  </span>
                </div>
                <div className="flex justify-between gap-2 pt-1.5 border-t border-slate-200 dark:border-zinc-700">
                  <span className="text-black/70 dark:text-white/75">
                    {isEn ? 'Payment Channel:' : 'Saluran Bayaran:'}
                  </span>
                  <span className="font-bold text-black dark:text-white text-right">
                    {isBookingPaid(selectedReceiptBooking)
                      ? formatPaymentMethodLabel(
                          selectedReceiptBooking.paymentMethod,
                          selectedReceiptBooking.paymentChannel,
                          language
                        )
                      : isEn
                      ? 'Unpaid'
                      : 'Belum Dijelaskan'}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-black/70 dark:text-white/75">
                    {isEn ? 'Transaction Ref:' : 'Rujukan Transaksi:'}
                  </span>
                  <span className="font-mono font-bold text-black dark:text-white text-right tabular-nums">
                    {selectedReceiptBooking.paymentReference || (isEn ? 'Awaiting Payment' : 'Menunggu Bayaran')}
                  </span>
                </div>
              </div>

              {/* Fee Breakdown */}
              {(() => {
                const rate = Number(selectedReceiptBooking.paidAmount || selectedReceiptBooking.monthlyRate || 150);
                const paidReceipt = isBookingPaid(selectedReceiptBooking);
                return (
                  <div className="border border-slate-300 dark:border-zinc-600 rounded-2xl overflow-hidden">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-slate-50 dark:bg-zinc-800 text-black dark:text-white font-bold border-b border-slate-300 dark:border-zinc-600">
                        <tr>
                          <th className="p-3">{isEn ? 'Transaction Description' : 'Keterangan Urusniaga'}</th>
                          <th className="p-3 text-right">{isEn ? 'Amount (RM)' : 'Jumlah (RM)'}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-300 dark:divide-zinc-600">
                        <tr>
                          <td className="p-3 font-medium">
                            {isEn
                              ? 'First-Month Rental Commitment Fee (Youth Subsidy)'
                              : 'Yuran Komitmen Sewaan Bulan Pertama (Subsidi Belia)'}
                          </td>
                          <td className="p-3 text-right font-mono font-bold tabular-nums">{rate.toFixed(2)}</td>
                        </tr>
                        <tr>
                          <td className="p-3 font-medium">
                            {isEn
                              ? '13A Electrical Utility Safety & Cleanliness Deposit'
                              : 'Deposit Kebersihan & Keselamatan Utiliti Elektrik 13A'}
                          </td>
                          <td className="p-3 text-right font-mono font-bold tabular-nums">50.00</td>
                        </tr>
                        <tr className="bg-emerald-50 dark:bg-emerald-950/40 text-black dark:text-white font-bold">
                          <td className="p-3">
                            {isEn
                              ? 'Kelantan State Government Subsidy (Special Rate)'
                              : 'Subsidi Kerajaan Negeri Kelantan (Kadar Khas)'}
                          </td>
                          <td className="p-3 text-right font-mono tabular-nums">-50.00</td>
                        </tr>
                        <tr className={`font-extrabold text-sm ${roleTheme.badgeClass}`}>
                          <td className="p-3">
                            {paidReceipt
                              ? isEn
                                ? 'TOTAL PAID (SETTLED)'
                                : 'JUMLAH DIBAYAR (LUNAS)'
                              : isEn
                              ? 'TOTAL AMOUNT DUE'
                              : 'JUMLAH PERLU DIBAYAR'}
                          </td>
                          <td className="p-3 text-right font-mono tabular-nums">RM {rate.toFixed(2)}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                );
              })()}

              {isBookingPaid(selectedReceiptBooking) ? (
                <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl flex flex-wrap items-center justify-between gap-2 text-black dark:text-white text-[0.8125rem] font-semibold">
                  <div className="flex items-center gap-2 min-w-0">
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    <span className="truncate">
                      {isEn
                        ? `Paid & Verified (${selectedReceiptBooking.paymentReference})`
                        : `Lunas & Sah (${selectedReceiptBooking.paymentReference})`}
                    </span>
                  </div>
                  {selectedReceiptBooking.paymentReference && (
                    <button
                      type="button"
                      onClick={() => void handleCopyReference(selectedReceiptBooking.paymentReference!)}
                      className="px-2.5 py-1 rounded-lg text-xs font-bold inline-flex items-center gap-1 bg-white dark:bg-zinc-900 border border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100/60 dark:hover:bg-emerald-900/40 cursor-pointer shrink-0"
                    >
                      <Copy className="w-3 h-3" />
                      <span>{isEn ? 'Copy Ref' : 'Salin Rujukan'}</span>
                    </button>
                  )}
                </div>
              ) : (
                <div className="p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-xl flex items-center justify-between gap-2 text-black dark:text-white text-[0.8125rem] font-semibold">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />
                    <span>
                      {isEn
                        ? 'Transaction Status: Unpaid (First-Month Commitment Outstanding).'
                        : 'Status Transaksi: Belum Bayar (Komitmen Bulan Pertama Tertunggak).'}
                    </span>
                  </div>
                  {(selectedReceiptBooking.status === 'pending' || selectedReceiptBooking.status === 'approved') && (
                    <button
                      type="button"
                      onClick={() => {
                        const target = selectedReceiptBooking;
                        setSelectedReceiptBooking(null);
                        setPaymentModalBooking(target);
                      }}
                      className={`text-xs font-extrabold hover:underline whitespace-nowrap cursor-pointer ${roleTheme.accentTextClass}`}
                    >
                      {isEn ? 'Pay Now' : 'Bayar Sekarang'}
                    </button>
                  )}
                </div>
              )}

              {/* Nama Fail Resit PDF */}
              <div className="px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 flex items-center justify-between gap-3">
                <span className="text-xs font-semibold text-black/65 dark:text-white/70 shrink-0">
                  {isEn ? 'Receipt File:' : 'Fail Resit:'}
                </span>
                <FileNameDisplay
                  fileName={`Resit_Rasmi_${selectedReceiptBooking.slotCode}_REC-${selectedReceiptBooking.id.substring(0, 8).toUpperCase()}.pdf`}
                  className="text-xs font-semibold text-black dark:text-white"
                />
              </div>

              {/* Actions */}
              <div className="pt-2 flex flex-wrap items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    const receiptRef = `REC-${selectedReceiptBooking.slotCode}-${selectedReceiptBooking.id.substring(0, 8).toUpperCase()}`;
                    const rateVal = loadLocalPortalSettings().portalSubsidyRate ?? 50;
                    const html = generateOfficialReceiptHtml(selectedReceiptBooking, receiptRef, rateVal);
                    void openAndPrintDocument(html, `Resit_Rasmi_${selectedReceiptBooking.slotCode}`);
                  }}
                  className={`px-4 py-2.5 text-sm flex items-center gap-2 ${roleTheme.secondaryButtonClass}`}
                >
                  <Printer className="w-4 h-4" />
                  <span>{isEn ? 'Print Receipt' : 'Cetak Resit'}</span>
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    const receiptRef = `REC-${selectedReceiptBooking.slotCode}-${selectedReceiptBooking.id.substring(0, 8).toUpperCase()}`;
                    const rateVal = loadLocalPortalSettings().portalSubsidyRate ?? 50;
                    const html = generateOfficialReceiptHtml(selectedReceiptBooking, receiptRef, rateVal);
                    const ok = await downloadHtmlAsPdf(html, `Resit_Rasmi_${selectedReceiptBooking.slotCode}_${receiptRef}`);
                    if (ok) {
                      showToast(
                        isEn
                          ? 'Official receipt PDF downloaded.'
                          : 'Fail PDF resit rasmi berjaya dimuat turun.',
                        'success'
                      );
                    } else {
                      showToast(
                        isEn
                          ? 'Failed to generate receipt PDF. Please use the Print button.'
                          : 'Gagal menjana fail PDF resit. Sila gunakan butang Cetak.',
                        'error'
                      );
                    }
                  }}
                  className={`px-4 py-2.5 text-sm flex items-center gap-2 ${roleTheme.primaryButtonClass}`}
                >
                  <Download className="w-4 h-4" />
                  <span><AcronymText text={isEn ? 'Download PDF' : 'Muat Turun PDF'} /></span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedReceiptBooking(null)}
                  className={`px-4 py-2.5 text-sm ${roleTheme.secondaryButtonClass}`}
                >
                  {isEn ? 'Close' : 'Tutup'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* MODAL 2: ADUAN & PENYELENGGARAAN FASILITI KIOSK                  */}
      {/* ================================================================= */}
      {maintenanceComplaintBooking && user && (
        <div
          onClick={handleMaintenanceBackdropClick}
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white dark:bg-zinc-900 rounded-3xl shadow-2xl border border-slate-300 dark:border-zinc-600 overflow-hidden text-black dark:text-white"
          >
            <div className="p-5 bg-[#FAF8F3] dark:bg-[#101815] flex items-center justify-between border-b border-[#E2DCCB] dark:border-[#24342D]">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 text-black dark:text-white flex items-center justify-center font-bold">
                  <Wrench className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-extrabold text-sm text-black dark:text-white">
                    {isEn ? 'Kiosk Facility Report Form' : 'Borang Aduan Fasiliti Kiosk'}
                  </h4>
                  <p className="text-[0.875rem] text-black/75 dark:text-white/75">
                    {isEn ? 'Slot' : 'Slot'} {maintenanceComplaintBooking.slotCode} · {maintenanceComplaintBooking.hubLocation}
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label={isEn ? 'Close' : 'Tutup'}
                onClick={() => setMaintenanceComplaintBooking(null)}
                className={roleTheme.iconButtonClass}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-sm">
              {complaintSuccess ? (
                <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-2xl text-black dark:text-white space-y-2">
                  <div className="flex items-center gap-2 font-bold text-sm">
                    <CheckCircle2 className="w-5 h-5" />
                    <span>{isEn ? 'Report Submitted Successfully!' : 'Aduan Berjaya Dihantar!'}</span>
                  </div>
                  <p className="text-[0.9375rem]">
                    {complaintSuccess}{' '}
                    {isEn
                      ? 'Hub facility management will take prompt action within 24 hours.'
                      : 'Pihak pengurusan fasiliti hab akan mengambil tindakan segera dalam tempoh 24 jam.'}
                  </p>
                  <button
                    type="button"
                    onClick={() => setMaintenanceComplaintBooking(null)}
                    className={`w-full mt-2 py-2 ${roleTheme.primaryButtonClass}`}
                  >
                    {isEn ? 'Close' : 'Tutup'}
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!complaintNotes.trim()) return;
                    if (!isAdmin && !isBookingActivatedForReporting(maintenanceComplaintBooking)) {
                      showToast({
                        type: 'info',
                        title: isEn ? 'Facility Reports Locked' : 'Aduan Fasiliti Belum Dibuka',
                        message: reportLockedReason
                      });
                      return;
                    }
                    const categoryMap: Record<string, MaintenanceTicket['issueCategory']> = {
                      'Bekalan Elektrik 13A & Lampu': 'Elektrik & Suis',
                      'Kunci & Roller Shutter Kiosk': 'Pintu & Kunci',
                      'Sistem Paip & Saliran Air': 'Paip & Air',
                      'Wi-Fi Hab & Rangkaian Internet': 'Lain-lain',
                      'Kebersihan & Pelupusan Sisa': 'Lain-lain',
                      'Lain-lain Isu Fizikal': 'Lain-lain'
                    };
                    try {
                      setSubmittingComplaint(true);
                      const created = await createMaintenanceTicket({
                        ownerId: user.uid,
                        slotCode: maintenanceComplaintBooking.slotCode,
                        kioskName: maintenanceComplaintBooking.slotName,
                        reporterName: userProfile?.fullName || user.displayName || maintenanceComplaintBooking.applicantName,
                        reporterPhone: userProfile?.phone || maintenanceComplaintBooking.applicantPhone || '-',
                        issueCategory: categoryMap[complaintType] || 'Lain-lain',
                        description: `[${complaintType}] ${complaintNotes.trim()}`
                      });
                      setComplaintSuccess(
                        isEn
                          ? `Support ticket ${created.id} has been logged.`
                          : `Tiket aduan ${created.id} didaftarkan bagi kategori “${complaintType}”.`
                      );
                      emitAdminOrMentorNotification({
                        title: isEn
                          ? `Facility Report Ticket: ${maintenanceComplaintBooking.slotCode}`
                          : `Tiket Aduan Fasiliti: ${maintenanceComplaintBooking.slotCode}`,
                        message: isEn
                          ? `${userProfile?.fullName || user.displayName || maintenanceComplaintBooking.applicantName} reported an issue (${categoryMap[complaintType] || complaintType}) at ${maintenanceComplaintBooking.slotName}.`
                          : `${userProfile?.fullName || user.displayName || maintenanceComplaintBooking.applicantName} melaporkan isu “${complaintType}” di ${maintenanceComplaintBooking.slotName}.`,
                        senderRole: 'user',
                        targetRole: 'admin',
                        targetUserId: '',
                        sender:
                          userProfile?.fullName ||
                          user.displayName ||
                          (isEn ? 'Youth Entrepreneur' : 'Usahawan Belia'),
                        type: 'kiosk',
                        actionTab: 'admin'
                      });
                      showToast({
                        type: 'success',
                        title: isEn ? 'Facility Report Received' : 'Aduan Fasiliti Diterima',
                        message: isEn
                          ? `Ticket ${created.id} has been sent to the Hub Admin.`
                          : `Tiket ${created.id} telah dihantar ke Pentadbir Hab.`
                      });
                      onRefresh();
                    } catch {
                      showToast(
                        isEn
                          ? 'Failed to submit facility report. Please try again.'
                          : 'Gagal menghantar aduan fasiliti. Sila cuba lagi.',
                        'error'
                      );
                    } finally {
                      setSubmittingComplaint(false);
                    }
                  }}
                  className="space-y-3.5"
                >
                  <div>
                    <label className="block text-sm font-medium text-black dark:text-white mb-1.5">
                      {isEn ? 'Issue Category *' : 'Jenis Kerosakan *'}
                    </label>
                    <select
                      value={complaintType}
                      onChange={(e) => setComplaintType(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-zinc-800 border border-slate-300 dark:border-zinc-600 rounded-xl text-black dark:text-white focus:bg-white dark:focus:bg-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-600"
                    >
                      <option value="Bekalan Elektrik 13A & Lampu">
                        {isEn ? '13A Power Supply & Kiosk Lighting' : 'Bekalan Elektrik 13A & Lampu Kiosk'}
                      </option>
                      <option value="Kunci & Roller Shutter Kiosk">
                        {isEn ? 'Lock & Roller Shutter Door' : 'Kunci & Pintu Pengatup (Roller Shutter)'}
                      </option>
                      <option value="Sistem Paip & Saliran Air">
                        {isEn ? 'Plumbing & Sink Drainage' : 'Sistem Paip & Saliran Sinki'}
                      </option>
                      <option value="Wi-Fi Hab & Rangkaian Internet">
                        {isEn ? 'Hub WiFi & Internet Connection' : 'Wi-Fi Hab & Rangkaian Internet Terputus'}
                      </option>
                      <option value="Kebersihan & Pelupusan Sisa">
                        {isEn ? 'Site Cleanliness & Waste Bins' : 'Kebersihan Tapak & Tong Sampah'}
                      </option>
                      <option value="Lain-lain Isu Fizikal">
                        {isEn ? 'Other Physical Facility Issues' : 'Lain-lain Isu Fizikal'}
                      </option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-black dark:text-white mb-1.5">
                      {isEn ? 'Issue Description *' : 'Penerangan Masalah *'}
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={complaintNotes}
                      onChange={(e) => setComplaintNotes(e.target.value)}
                      placeholder={isEn ? 'Describe the issue' : 'Masukkan penerangan masalah'}
                      className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-zinc-800 border border-slate-300 dark:border-zinc-600 rounded-xl text-black dark:text-white placeholder:text-black/45 dark:placeholder:text-white/45 focus:bg-white dark:focus:bg-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-600"
                    />
                  </div>

                  <div className="pt-2 flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setMaintenanceComplaintBooking(null)}
                      className={`px-4 py-2 ${roleTheme.secondaryButtonClass}`}
                    >
                      {isEn ? 'Cancel' : 'Batal'}
                    </button>
                    <button
                      type="submit"
                      disabled={submittingComplaint}
                      className={`px-5 py-2 ${roleTheme.dangerButtonClass}`}
                    >
                      <Wrench className="w-3.5 h-3.5" />
                      <span>
                        {submittingComplaint
                          ? isEn
                            ? 'Submitting...'
                            : 'Menghantar...'
                          : isEn
                          ? 'Submit Report'
                          : 'Hantar Aduan'}
                      </span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* MODAL 3: PEMBAYARAN ATAS TALIAN TERTUNGGAK (BAYAR SEKARANG)       */}
      {/* ================================================================= */}
      {paymentModalBooking && (
        <div
          onClick={handlePaymentBackdropClick}
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg max-h-[92vh] overflow-y-auto bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-zinc-700 text-black dark:text-white"
          >
            <div className="px-5 py-4 border-b border-slate-200 dark:border-zinc-700 flex items-center justify-between sticky top-0 bg-white dark:bg-zinc-900 z-10">
              <div>
                <h4 className="font-extrabold text-base text-black dark:text-white">
                  {isEn ? 'Kiosk Online Payment' : 'Pembayaran Atas Talian Kiosk'}
                </h4>
                <p className="text-xs text-black/65 dark:text-white/70 mt-0.5">
                  {paymentModalBooking.slotCode} · {paymentModalBooking.slotName}
                </p>
              </div>
              <button
                type="button"
                aria-label={isEn ? 'Close' : 'Tutup'}
                disabled={payingBooking}
                onClick={() => setPaymentModalBooking(null)}
                className={roleTheme.iconButtonClass}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5">
              <KioskOnlinePaymentPanel
                amount={Number(paymentModalBooking.monthlyRate || 150)}
                slotCode={paymentModalBooking.slotCode}
                slotName={paymentModalBooking.slotName}
                businessName={paymentModalBooking.businessName}
                primaryButtonClass={roleTheme.primaryButtonClass}
                secondaryButtonClass={roleTheme.secondaryButtonClass}
                submitLabel={
                  isEn
                    ? `Pay RM ${Number(paymentModalBooking.monthlyRate || 150).toLocaleString('ms-MY', {
                        minimumFractionDigits: 2
                      })} Now`
                    : `Bayar RM ${Number(paymentModalBooking.monthlyRate || 150).toLocaleString('ms-MY', {
                        minimumFractionDigits: 2
                      })} Sekarang`
                }
                submitting={payingBooking}
                showInlineSummary={true}
                onBack={() => setPaymentModalBooking(null)}
                onConfirmPayment={handleSettlePendingPayment}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
