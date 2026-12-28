import React, { useState } from 'react';
import { 
  Shield, 
  Building2, 
  Users, 
  Store, 
  Award, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  DollarSign, 
  TrendingUp, 
  Database, 
  AlertCircle,
  MessageCircle,
  Sliders,
  UserCheck,
  RefreshCw,
  Save,
  Phone,
  Mail,
  FileText,
  GraduationCap,
  BarChart3,
  Wrench,
  ChevronRight,
  Activity,
  Newspaper,
  Plus,
  Edit3,
  Trash2,
  MapPin,
  Star,
  Eye,
  EyeOff,
  ChevronDown,
  ChevronUp,
  LayoutGrid,
  List
} from 'lucide-react';
import { 
  BusinessListing, 
  CapsuleBooking, 
  CapsuleSlot, 
  YouthProgram, 
  KelantanDistrict, 
  SlotStatus,
  MentorshipRegistration,
  MentorProfile,
  AdminSubTab,
  MaintenanceTicket,
  PortalSettings,
  GrantApplication,
  GrantEndorsement,
  PortalNews,
  CommunityPost,
  ProductItem,
  ProgramRegistration,
  BookingStatus,
  normalizeMentorshipMode,
  formatBusinessCategory
} from '../types';
import { PortalLinearProgress } from './PortalProgressBar';
import { 
  updateBookingStatus, 
  saveCapsuleSlot, 
  deleteCapsuleSlot, 
  saveProgram, 
  deleteProgram, 
  deleteBusinessListing,
  saveBusinessListing,
  seedInitialData,
  updateGrantApplicationStatus,
  updateMaintenanceTicketStatus,
  savePortalSettingsRecord,
  loadLocalPortalSettings,
  DEFAULT_PORTAL_SETTINGS,
  deleteCapsuleBooking,
  deleteMentorProfileRecord,
  deleteMentorshipRegistrationRecord,
  saveMentorshipRegistrationRecord
} from '../services/dataService';
import {
  CleanResetResult,
  DatabaseAuditStats,
  SeedProgressInfo,
  cleanResetAndReseedDatabase,
  fetchDatabaseAuditStats,
  syncMissingAndDedupeImagesToFirebase
} from '../services/firebaseMediaAndSeedService';
import { CapsuleGrid } from './CapsuleGrid';
import { AdminApprovalQueue } from './AdminApprovalQueue';
import { AdminNewsManager } from './AdminNewsManager';
import { AdminB2BManager } from './AdminB2BManager';
import { AdminUsersManager } from './AdminUsersManager';
import { AdminEventsManager } from './AdminEventsManager';
import { EditBookingModal, EditMentorshipModal, ManageBusinessProductsModal } from './AdminEditModals';
import { MentorProfileEditModal } from './MentorProfileEditModal';
import { EditBusinessModal } from './EditBusinessModal';
import { EditSlotModal } from './EditSlotModal';
import { EditProgramModal } from './EditProgramModal';
import { ImageDropzone } from './ImageDropzone';
import { ModernDatePicker, ModernTimePicker } from './ModernDateTimePicker';
import { emitAdminOrMentorNotification } from '../services/notificationStore';
import { INITIAL_MENTOR_PROFILES } from '../data/mentorData';
import { INITIAL_COMMUNITY_POSTS } from '../data/communityData';
import { UserTypeReportSection } from './UserTypeReportSection';
import { EditorialMetricStrip } from './EditorialMetricStrip';
import { getRoleTheme } from '../utils/roleTheme';
import { getAdminHeaderParts } from '../utils/portalLabels';
import {
  localizeApprovalStatus,
  localizeBusinessCategory,
  localizeBusinessDisplay,
  localizeMentorDisplay,
  localizeMentorshipMode,
  localizeMentorshipStatus,
  localizeProgramCategory,
  localizeProgramDisplay,
  localizeSlotDisplay,
  localizeSlotStatus
} from '../utils/i18nHelpers';
import { RoleDonutCard } from './RoleDonutCard';
import { EmptyStateSvgArtwork, CardHeaderSvgEmblem } from './PortalSvgArtwork';
import { KelantanWeatherOpsWidget } from './DashboardLiveHeaderBar';
import { DashboardHeroBanner } from './DashboardHeroBanner';
import { LivingNumber } from './LivingNumber';
import { AnimatedShimmerBar, AnimatedShimmerBarProps } from './AnimatedShimmerBar';
import {
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  LabelList
} from 'recharts';

const adminTheme = getRoleTheme('admin');
import confetti from 'canvas-confetti';
import { showToast } from './ToastNotification';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useConfirmDelete } from '../context/ConfirmDeleteContext';
import { PortalImage } from './PortalImage';
import {
  DEFAULT_KIOSK_IMAGE,
  getUniqueDemoAvatarUrl,
  isLegacyAvatarUrl,
  resolveBookingKioskImage,
  resolveMediaUrl,
  resolveSlotImage,
  resolveProgramImage
} from '../utils/visualAssets';
import { PaginationBar, usePagination } from './PaginationBar';
import {
  DEFAULT_SORT_VALUE,
  ToolbarSortOption,
  buildStandardSortOptions,
  compareText,
  getTimestampMs,
  parseNumericAmount,
  sortRecords
} from '../utils/sortUtils';
import { usePrefersReducedMotion } from '../hooks/useMotion';
import { MiddleTruncate } from './TypographyPrimitives';
import {
  GoogleWorkspaceSplitPane,
  SidePreviewEmptyState,
  SidePreviewHeader,
  SidePreviewMetricsStrip,
  WorkspaceHeaderCard,
  getWorkspaceActiveRowClass
} from './GoogleWorkspaceSplitPane';
import { ActionButtonGroup } from './ReferenceTableKit';

interface AdminDashboardProps {
  slots: CapsuleSlot[];
  businesses: BusinessListing[];
  products?: ProductItem[];
  bookings: CapsuleBooking[];
  programs: YouthProgram[];
  programRegistrations?: ProgramRegistration[];
  grantApplications?: GrantApplication[];
  grantEndorsements?: GrantEndorsement[];
  mentorshipRegistrations?: MentorshipRegistration[];
  mentors?: MentorProfile[];
  maintenanceTickets?: MaintenanceTicket[];
  portalSettings?: PortalSettings;
  newsItems?: PortalNews[];
  communityPosts?: CommunityPost[];
  onUpdateMentor?: (updatedMentor: MentorProfile) => void;
  onRefresh: () => void;
  activeSubTab?: AdminSubTab;
  onSelectSubTab?: (tab: AdminSubTab) => void;
  onOpenSettingsTab?: () => void;
}

const DISTRICTS: KelantanDistrict[] = [
  'Kota Bharu',
  'Bachok',
  'Pasir Mas',
  'Tumpat',
  'Tanah Merah',
  'Machang',
  'Pasir Puteh',
  'Kuala Krai',
  'Gua Musang',
  'Jeli'
];

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  slots = [],
  businesses = [],
  products = [],
  bookings = [],
  programs = [],
  programRegistrations = [],
  grantApplications = [],
  grantEndorsements = [],
  mentorshipRegistrations = [],
  mentors = INITIAL_MENTOR_PROFILES,
  maintenanceTickets = [],
  portalSettings,
  newsItems = [],
  communityPosts = INITIAL_COMMUNITY_POSTS,
  onUpdateMentor,
  onRefresh,
  activeSubTab,
  onSelectSubTab,
  onOpenSettingsTab
}) => {
  const { user, userProfile, isAdmin } = useAuth();
  const { language } = useLanguage();
  const isMs = language === 'ms';
  const prefersReducedMotion = usePrefersReducedMotion();
  const { confirmDelete } = useConfirmDelete();
  const [internalTab, setInternalTab] = useState<AdminSubTab>('queue');

  // Synchronize internal tab state with external activeSubTab prop
  React.useEffect(() => {
    if (activeSubTab) {
      setInternalTab(activeSubTab);
    }
  }, [activeSubTab]);

  const adminTab = activeSubTab || internalTab;
  const setAdminTab = (tab: AdminSubTab) => {
    setInternalTab(tab);
    if (onSelectSubTab) {
      onSelectSubTab(tab);
    }
  };

  const [selectedMentorForEdit, setSelectedMentorForEdit] = useState<MentorProfile | null>(null);
  const [isCreatingMentor, setIsCreatingMentor] = useState(false);
  const [editingBusiness, setEditingBusiness] = useState<BusinessListing | null>(null);
  const [isCreatingBusiness, setIsCreatingBusiness] = useState(false);
  const [managingProductsBusiness, setManagingProductsBusiness] = useState<BusinessListing | null>(null);
  const [editingSlot, setEditingSlot] = useState<CapsuleSlot | null>(null);
  const [editingProgram, setEditingProgram] = useState<YouthProgram | null>(null);
  const [editingBooking, setEditingBooking] = useState<CapsuleBooking | null>(null);
  const [isCreatingBooking, setIsCreatingBooking] = useState(false);
  const [editingMentorship, setEditingMentorship] = useState<MentorshipRegistration | null>(null);
  const [isCreatingMentorship, setIsCreatingMentorship] = useState(false);

  const resolvedInitialSettings = portalSettings || loadLocalPortalSettings();

  // Admin Settings State
  const [adminOfficerName, setAdminOfficerName] = useState(
    resolvedInitialSettings.adminOfficerName || DEFAULT_PORTAL_SETTINGS.adminOfficerName || 'Urusetia K-Belia'
  );
  const [adminHelpdeskPhone, setAdminHelpdeskPhone] = useState(
    resolvedInitialSettings.adminHelpdeskPhone || DEFAULT_PORTAL_SETTINGS.adminHelpdeskPhone || '+6011-2050 8890'
  );
  const [portalOperatingHours, setPortalOperatingHours] = useState(
    resolvedInitialSettings.portalOperatingHours || DEFAULT_PORTAL_SETTINGS.portalOperatingHours || '08:00 PG - 05:00 PTG'
  );
  const [portalSubsidyRate, setPortalSubsidyRate] = useState(
    String(resolvedInitialSettings.portalSubsidyRate ?? 50)
  );
  const [maxLeaseDurationMonths, setMaxLeaseDurationMonths] = useState(
    String(resolvedInitialSettings.maxLeaseDurationMonths ?? 12)
  );
  const [systemStatus, setSystemStatus] = useState<'operational' | 'maintenance'>(
    resolvedInitialSettings.systemStatus === 'maintenance' ? 'maintenance' : 'operational'
  );
  const [portalAnnouncement, setPortalAnnouncement] = useState(
    resolvedInitialSettings.portalAnnouncement || 'Permohonan Kiosk & Geran Belia Kelantan Kini Dibuka!'
  );
  const [savingAdminSettings, setSavingAdminSettings] = useState(false);
  const [adminSettingsSuccess, setAdminSettingsSuccess] = useState<string | null>(null);

  React.useEffect(() => {
    if (!portalSettings) return;
    if (portalSettings.adminOfficerName) setAdminOfficerName(portalSettings.adminOfficerName);
    if (portalSettings.adminHelpdeskPhone) setAdminHelpdeskPhone(portalSettings.adminHelpdeskPhone);
    if (portalSettings.portalOperatingHours) setPortalOperatingHours(portalSettings.portalOperatingHours);
    setPortalSubsidyRate(String(portalSettings.portalSubsidyRate ?? 50));
    setMaxLeaseDurationMonths(String(portalSettings.maxLeaseDurationMonths ?? 12));
    setSystemStatus(portalSettings.systemStatus === 'maintenance' ? 'maintenance' : 'operational');
    if (portalSettings.portalAnnouncement) setPortalAnnouncement(portalSettings.portalAnnouncement);
  }, [portalSettings]);

  const handleSaveAdminSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingAdminSettings(true);
    setAdminSettingsSuccess(null);
    try {
      await savePortalSettingsRecord({
        id: 'global',
        adminOfficerName: adminOfficerName.trim(),
        adminHelpdeskPhone: adminHelpdeskPhone.trim(),
        portalOperatingHours: portalOperatingHours.trim() || '08:00 PG - 05:00 PTG',
        portalSubsidyRate: Math.min(100, Math.max(0, Number(portalSubsidyRate) || 50)),
        maxLeaseDurationMonths: Math.min(36, Math.max(1, Number(maxLeaseDurationMonths) || 12)),
        systemStatus,
        portalAnnouncement: portalAnnouncement.trim()
      });
      confetti({ particleCount: 50, spread: 60 });
      setAdminSettingsSuccess(
        isMs
          ? 'Tetapan Urusetia dan operasi portal berjaya disimpan!'
          : 'Secretariat and portal operation settings saved successfully!'
      );
      showToast(
        isMs
          ? 'Tetapan sistem & parameter operasi portal disimpan!'
          : 'System settings & portal operation parameters saved!',
        'success'
      );
    } catch (err) {
      console.error(err);
      showToast(isMs ? 'Gagal menyimpan tetapan portal.' : 'Failed to save portal settings.', 'error');
    } finally {
      setSavingAdminSettings(false);
    }
  };

  const handleClearLocalSessionCache = () => {
    try {
      const adminSession = localStorage.getItem('niagabelia_auth_session');
      localStorage.removeItem('niagabelia_last_activity');
      localStorage.removeItem('kbelia_active_tab');
      if (adminSession) {
        localStorage.setItem('niagabelia_auth_session', adminSession);
      }
      setAdminSettingsSuccess(
        isMs ? 'Cache sesi tempatan telah dibersihkan!' : 'Local session cache cleared!'
      );
      showToast(isMs ? 'Cache sesi tempatan telah dibersihkan.' : 'Local session cache cleared.', 'info');
    } catch (err) {
      console.error(err);
    }
  };

  const safeSlots = slots || [];
  const safeBusinesses = businesses || [];
  const safeBookings = bookings || [];
  const safePrograms = programs || [];

  // Filter, sort & split-pane selection states
  const [bookingFilter, setBookingFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [adminBookingSearch, setAdminBookingSearch] = useState('');
  const [adminBookingSortPreset, setAdminBookingSortPreset] = useState<string>(DEFAULT_SORT_VALUE);
  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(null);
  const [mobileBookingOpen, setMobileBookingOpen] = useState(false);

  const [bizSearch, setBizSearch] = useState('');
  const [bizStatusFilter, setBizStatusFilter] = useState<'all' | 'approved' | 'hidden' | 'featured'>('all');
  const [bizDistrictFilter, setBizDistrictFilter] = useState<string>('Semua');
  const [bizSortPreset, setBizSortPreset] = useState<string>(DEFAULT_SORT_VALUE);
  const [selectedBizId, setSelectedBizId] = useState<string | null>(null);
  const [mobileBizOpen, setMobileBizOpen] = useState(false);

  const [adminSlotSearch, setAdminSlotSearch] = useState('');
  const [adminSlotStatusFilter, setAdminSlotStatusFilter] = useState<'all' | SlotStatus>('all');
  const [adminSlotDistrictFilter, setAdminSlotDistrictFilter] = useState<string>('Semua');
  const [adminSlotSortPreset, setAdminSlotSortPreset] = useState<string>(DEFAULT_SORT_VALUE);
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);
  const [mobileSlotOpen, setMobileSlotOpen] = useState(false);

  const [progSearch, setProgSearch] = useState('');
  const [progCategoryFilter, setProgCategoryFilter] = useState<'Semua' | YouthProgram['category']>('Semua');
  const [progSortPreset, setProgSortPreset] = useState<string>(DEFAULT_SORT_VALUE);
  const [selectedProgramId, setSelectedProgramId] = useState<string | null>(null);
  const [mobileProgramOpen, setMobileProgramOpen] = useState(false);

  const [mentorListSearch, setMentorListSearch] = useState('');
  const [mentorListSortPreset, setMentorListSortPreset] = useState<string>(DEFAULT_SORT_VALUE);
  const [selectedMentorId, setSelectedMentorId] = useState<string | null>(null);
  const [mobileMentorOpen, setMobileMentorOpen] = useState(false);

  const [mentorshipSearch, setMentorshipSearch] = useState('');
  const [mentorshipStatusFilter, setMentorshipStatusFilter] = useState<'all' | MentorshipRegistration['status']>('all');
  const [mentorshipSortPreset, setMentorshipSortPreset] = useState<string>(DEFAULT_SORT_VALUE);
  const [selectedMentorshipId, setSelectedMentorshipId] = useState<string | null>(null);
  const [mobileMentorshipOpen, setMobileMentorshipOpen] = useState(false);

  const adminBookingSortOptions: ToolbarSortOption[] = buildStandardSortOptions(
    [
      { value: 'status_pending', label: isMs ? 'Status (Menunggu Dahulu)' : 'Status (Pending First)' },
      { value: 'hub_asc', label: isMs ? 'Hab Lokasi (A - Z)' : 'Hub Location (A - Z)' },
      { value: 'category_asc', label: isMs ? 'Kategori Perniagaan (A - Z)' : 'Business Category (A - Z)' }
    ],
    !isMs
  );

  const bizSortOptions: ToolbarSortOption[] = buildStandardSortOptions(
    [
      { value: 'featured_first', label: isMs ? 'Perniagaan Pilihan Dahulu' : 'Featured Businesses First' },
      { value: 'district_asc', label: isMs ? 'Daerah (A - Z)' : 'District (A - Z)' },
      { value: 'category_asc', label: isMs ? 'Kategori (A - Z)' : 'Category (A - Z)' },
      { value: 'status_approved', label: isMs ? 'Status (Aktif Dahulu)' : 'Status (Active First)' }
    ],
    !isMs
  );

  const adminSlotSortOptions: ToolbarSortOption[] = buildStandardSortOptions(
    [
      { value: 'rate_asc', label: isMs ? 'Kadar Sewa (Terendah)' : 'Monthly Rent (Lowest)' },
      { value: 'rate_desc', label: isMs ? 'Kadar Sewa (Tertinggi)' : 'Monthly Rent (Highest)' },
      { value: 'district_asc', label: isMs ? 'Daerah (A - Z)' : 'District (A - Z)' },
      { value: 'status_available', label: isMs ? 'Status (Tersedia Dahulu)' : 'Status (Available First)' }
    ],
    !isMs
  );

  const progSortOptions: ToolbarSortOption[] = buildStandardSortOptions(
    [
      { value: 'amount_desc', label: isMs ? 'Nilai Bantuan (Tertinggi)' : 'Funding Value (Highest)' },
      { value: 'category_asc', label: isMs ? 'Kategori Program (A - Z)' : 'Program Category (A - Z)' },
      { value: 'date_asc', label: isMs ? 'Tarikh Program (Terawal)' : 'Program Date (Earliest)' }
    ],
    !isMs
  );

  const mentorListSortOptions: ToolbarSortOption[] = buildStandardSortOptions(
    [
      { value: 'mentees_desc', label: isMs ? 'Usahawan Diselia (Tertinggi)' : 'Assigned Mentees (Highest)' },
      { value: 'agency_asc', label: isMs ? 'Agensi (A - Z)' : 'Agency (A - Z)' },
      { value: 'title_asc', label: isMs ? 'Jawatan (A - Z)' : 'Role / Title (A - Z)' }
    ],
    !isMs
  );

  const mentorshipSortOptions: ToolbarSortOption[] = buildStandardSortOptions(
    [
      { value: 'status_pending', label: isMs ? 'Status (Menunggu Dahulu)' : 'Status (Pending First)' },
      { value: 'session_date_asc', label: isMs ? 'Tarikh Sesi (Terawal)' : 'Session Date (Earliest)' },
      { value: 'mentor_asc', label: isMs ? 'Nama Mentor (A - Z)' : 'Mentor Name (A - Z)' },
      { value: 'district_asc', label: isMs ? 'Daerah (A - Z)' : 'District (A - Z)' }
    ],
    !isMs
  );

  const [adminChartMode, setAdminChartMode] = useState<'districts' | 'pipeline'>('districts');
  const [selectedDistrictFilter, setSelectedDistrictFilter] = useState<KelantanDistrict | null>(null);
  const [showEcosystemReport, setShowEcosystemReport] = useState(false);
  const [oneClickBusyId, setOneClickBusyId] = useState<string | null>(null);
  const [reviewNoteInput, setReviewNoteInput] = useState<{ [bookingId: string]: string }>({});

  // Slot modal / form state
  const [adminSlotsViewMode, setAdminSlotsViewMode] = useState<'manage' | 'grid'>('manage');
  const [showSlotForm, setShowSlotForm] = useState(false);
  const [slotCode, setSlotCode] = useState('');
  const [slotName, setSlotName] = useState('');
  const [slotHub, setSlotHub] = useState('Hab Usahawan Bachok');
  const [slotDistrict, setSlotDistrict] = useState<KelantanDistrict>('Bachok');
  const [slotSize, setSlotSize] = useState('10ft x 10ft Kapsul Standard');
  const [slotMonthlyRate, setSlotMonthlyRate] = useState('150');
  const [slotStatus, setSlotStatus] = useState<SlotStatus>('available');
  const [slotAmenities, setSlotAmenities] = useState('Palam Elektrik 13A, WiFi 500Mbps, Rak Paparan Bertingkat');
  const [slotImageUrl, setSlotImageUrl] = useState(DEFAULT_KIOSK_IMAGE);

  // Program form state
  const [showProgramForm, setShowProgramForm] = useState(false);
  const [progTitle, setProgTitle] = useState('');
  const [progCategory, setProgCategory] = useState<YouthProgram['category']>('Geran & Dana');
  const [progDate, setProgDate] = useState('');
  const [progLocation, setProgLocation] = useState('Hub Keusahawanan Belia Kelantan');
  const [progAmount, setProgAmount] = useState('');
  const [progDesc, setProgDesc] = useState('');
  const [progOrganizer, setProgOrganizer] = useState('Unit Belia & Keusahawanan Kelantan');
  const [progImageUrl, setProgImageUrl] = useState('');

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Stats calculation
  const pendingBookingsCount = safeBookings.filter(b => b && b.status === 'pending').length;
  const occupiedSlotsCount = safeSlots.filter(s => s && s.status === 'occupied').length;

  // Handle Booking Approval
  const handleApproveBooking = async (booking: CapsuleBooking) => {
    const notes =
      reviewNoteInput[booking.id] ||
      (isMs
        ? 'Permohonan diluluskan. Sila hadir ke pejabat pentadbiran hab untuk penerimaan kunci dan orientasi premis.'
        : 'Application approved. Please visit the hub administration office for key handover and premises orientation.');
    try {
      setLoading(true);
      await updateBookingStatus(
        booking.id, 
        'approved', 
        notes, 
        booking.slotId, 
        booking.businessName, 
        booking.applicantId,
        booking
      );
      confetti({ particleCount: 50 });
      setMessage({
        type: 'success',
        text: isMs
          ? `Permohonan bagi ${booking.businessName} berjaya diluluskan!`
          : `Application for ${booking.businessName} approved successfully!`
      });
      emitAdminOrMentorNotification({
        title: isMs ? `Kelulusan Kiosk: ${booking.slotCode}` : `Kiosk Approved: ${booking.slotCode}`,
        message: isMs
          ? `Permohonan sewaan kiosk bagi ${booking.businessName} telah diluluskan secara rasmi oleh Admin K-Belia.`
          : `Kiosk rental application for ${booking.businessName} has been officially approved by K-Belia Admin.`,
        type: 'kiosk',
        senderRole: 'admin',
        targetRole: 'youth',
        targetUserId: booking.applicantId,
        sender: isMs ? 'Admin K-Belia' : 'K-Belia Admin',
        actionTab: 'merchant'
      });
      onRefresh();
    } catch (err) {
      console.error(err);
      setMessage({
        type: 'error',
        text: isMs ? 'Gagal mengemaskini status permohonan.' : 'Failed to update application status.'
      });
    } finally {
      setLoading(false);
    }
  };

  // Handle Booking Rejection
  const handleRejectBooking = async (booking: CapsuleBooking) => {
    const reason =
      reviewNoteInput[booking.id] ||
      booking.adminNotes ||
      (isMs
        ? 'Maaf, permohonan tidak dapat diluluskan kerana kekosongan slot tidak mencukupi atau kriteria perniagaan belum lengkap.'
        : 'Sorry, the application could not be approved due to limited slot availability or incomplete business criteria.');
    try {
      setLoading(true);
      await updateBookingStatus(
        booking.id,
        'rejected',
        reason,
        booking.slotId,
        booking.businessName,
        booking.applicantId,
        booking
      );
      setMessage({
        type: 'success',
        text: isMs ? `Permohonan ${booking.businessName} ditolak.` : `Application for ${booking.businessName} rejected.`
      });
      emitAdminOrMentorNotification({
        title: isMs ? `Status Permohonan Kiosk: ${booking.slotCode}` : `Kiosk Application Status: ${booking.slotCode}`,
        message: isMs
          ? `Permohonan sewaan kiosk bagi ${booking.businessName} tidak diluluskan. Catatan: ${reason}`
          : `Kiosk rental application for ${booking.businessName} was not approved. Note: ${reason}`,
        type: 'kiosk',
        senderRole: 'admin',
        targetRole: 'youth',
        targetUserId: booking.applicantId,
        sender: isMs ? 'Admin K-Belia' : 'K-Belia Admin',
        actionTab: 'merchant'
      });
      onRefresh();
    } catch (err) {
      console.error(err);
      setMessage({ type: 'error', text: isMs ? 'Gagal menolak permohonan.' : 'Failed to reject application.' });
    } finally {
      setLoading(false);
    }
  };

  // Handle Save Slot
  const handleSaveSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!slotCode.trim() || !slotName.trim()) {
      setMessage({
        type: 'error',
        text: isMs ? 'Sila lengkapkan kod dan nama kapsul.' : 'Please enter both the kiosk code and name.'
      });
      return;
    }

    try {
      setLoading(true);
      const amenitiesList = slotAmenities.split(',').map(s => s.trim()).filter(Boolean);

      await saveCapsuleSlot({
        code: slotCode,
        name: slotName,
        hubLocation: slotHub,
        district: slotDistrict,
        size: slotSize,
        monthlyRate: parseFloat(slotMonthlyRate),
        dailyRate: Math.round(parseFloat(slotMonthlyRate) / 10),
        status: slotStatus,
        amenities: amenitiesList,
        imageUrl: slotImageUrl
      });

      emitAdminOrMentorNotification({
        title: isMs ? `Slot Kiosk Baharu: ${slotCode}` : `New Kiosk Slot: ${slotCode}`,
        message: isMs
          ? `${slotName} di jajahan ${slotDistrict} kini dibuka untuk permohonan sewaan usahawan (RM${slotMonthlyRate} sebulan).`
          : `${slotName} in ${slotDistrict} is now open for youth entrepreneur applications (RM${slotMonthlyRate}/month).`,
        type: 'kiosk',
        senderRole: 'admin',
        targetRole: 'youth',
        sender: isMs ? 'Admin K-Belia' : 'K-Belia Admin',
        actionTab: 'academic'
      });

      setShowSlotForm(false);
      setSlotCode('');
      setSlotName('');
      setMessage({ type: 'success', text: isMs ? 'Slot kapsul berjaya ditambah!' : 'Kiosk slot added successfully!' });
      onRefresh();
    } catch (err) {
      console.error(err);
      setMessage({ type: 'error', text: isMs ? 'Gagal menyimpan slot kapsul.' : 'Failed to save kiosk slot.' });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteSlot = async (id: string) => {
    try {
      await deleteCapsuleSlot(id);
      setMessage({ type: 'success', text: isMs ? 'Slot kapsul telah berjaya dipadam.' : 'Kiosk slot deleted successfully.' });
      onRefresh();
    } catch (err) {
      console.error(err);
      setMessage({ type: 'error', text: isMs ? 'Ralat ketika memadam slot.' : 'Error deleting kiosk slot.' });
    }
  };

  // Handle Save Program
  const handleSaveProgram = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!progTitle.trim()) {
      setMessage({ type: 'error', text: isMs ? 'Sila lengkapkan tajuk program.' : 'Please enter a program title.' });
      return;
    }

    try {
      setLoading(true);
      await saveProgram({
        title: progTitle,
        category: progCategory,
        date: progDate || (isMs ? 'Sepanjang Bulan' : 'All Month'),
        location: progLocation,
        grantAmount: progAmount,
        description: progDesc,
        organizer: progOrganizer,
        imageUrl: progImageUrl,
        isFeatured: true
      });

      emitAdminOrMentorNotification({
        title: isMs ? `Program Baharu: ${progTitle}` : `New Program: ${progTitle}`,
        message: isMs
          ? `${progTitle} (${progAmount || 'Percuma'}) kini diterbitkan untuk penyertaan usahawan belia Kelantan.`
          : `${progTitle} (${progAmount || 'Free'}) is now open for Kelantan youth entrepreneurs.`,
        type: 'grant',
        senderRole: 'admin',
        targetRole: 'youth',
        sender: isMs ? 'Admin K-Belia' : 'K-Belia Admin',
        actionTab: 'ceed'
      });

      setShowProgramForm(false);
      setProgTitle('');
      setProgDesc('');
      setProgImageUrl('');
      setMessage({
        type: 'success',
        text: isMs ? 'Program geran dan latihan baharu berjaya diterbitkan!' : 'New grant & training program published!'
      });
      onRefresh();
    } catch (err) {
      console.error(err);
      setMessage({ type: 'error', text: isMs ? 'Gagal menyimpan program.' : 'Failed to save program.' });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProg = async (id: string) => {
    try {
      await deleteProgram(id);
      setMessage({ type: 'success', text: isMs ? 'Program telah berjaya dipadam.' : 'Program deleted successfully.' });
      onRefresh();
    } catch (err) {
      console.error(err);
      setMessage({ type: 'error', text: isMs ? 'Gagal memadam program.' : 'Failed to delete program.' });
    }
  };

  // Toggle Featured Business
  const handleToggleFeatured = async (biz: BusinessListing) => {
    try {
      await saveBusinessListing({
        ...biz,
        isFeatured: !biz.isFeatured
      });
      onRefresh();
    } catch (err) {
      console.error(err);
    }
  };

  // Toggle Business Approval / Directory Visibility
  const handleToggleApprovedBusiness = async (biz: BusinessListing) => {
    try {
      await saveBusinessListing({
        ...biz,
        isApproved: !biz.isApproved
      });
      showToast(
        !biz.isApproved
          ? isMs
            ? `${biz.businessName} kini dipaparkan dalam direktori portal Belia.`
            : `${biz.businessName} is now visible in the Youth directory.`
          : isMs
            ? `${biz.businessName} disembunyikan daripada direktori portal Belia.`
            : `${biz.businessName} hidden from the Youth directory.`,
        'info'
      );
      onRefresh();
    } catch {
      showToast(isMs ? 'Gagal menukar status paparan perniagaan.' : 'Failed to update business visibility.', 'error');
    }
  };

  // Delete Business
  const handleDeleteBusiness = async (id: string, name?: string) => {
    try {
      await deleteBusinessListing(id);
      setMessage({
        type: 'success',
        text: isMs
          ? `Penyenaraian perniagaan ${name ? `“${name}”` : ''} telah berjaya dipadam.`
          : `Business listing ${name ? `“${name}”` : ''} deleted successfully.`
      });
      onRefresh();
    } catch (err) {
      console.error(err);
      setMessage({ type: 'error', text: isMs ? 'Gagal memadam penyenaraian perniagaan.' : 'Failed to delete business listing.' });
    }
  };

  const handleDirectAdminBookingStatus = async (booking: CapsuleBooking, nextStatus: BookingStatus) => {
    try {
      setLoading(true);
      await updateBookingStatus(
        booking.id,
        nextStatus,
        booking.adminNotes || '',
        booking.slotId,
        booking.businessName,
        booking.applicantId,
        booking
      );
      showToast(
        isMs ? `Status tempahan ${booking.businessName} ditukar.` : `Booking status for ${booking.businessName} updated.`,
        'success'
      );
      onRefresh();
    } catch {
      showToast(isMs ? 'Gagal menukar status tempahan.' : 'Failed to update booking status.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAdminBooking = async (booking: CapsuleBooking) => {
    try {
      await deleteCapsuleBooking(booking);
      showToast(
        isMs ? `Permohonan sewaan ${booking.businessName} telah dipadam.` : `Rental application for ${booking.businessName} deleted.`,
        'info'
      );
      onRefresh();
    } catch {
      showToast(isMs ? 'Gagal memadam permohonan sewaan.' : 'Failed to delete rental application.', 'error');
    }
  };

  const handleDirectSlotStatusChange = async (slot: CapsuleSlot, nextStatus: SlotStatus) => {
    try {
      await saveCapsuleSlot({ ...slot, status: nextStatus });
      showToast(
        isMs ? `Status slot ${slot.code} dikemas kini.` : `Status for slot ${slot.code} updated.`,
        'success'
      );
      onRefresh();
    } catch {
      showToast(isMs ? 'Gagal menukar status slot kiosk.' : 'Failed to update kiosk slot status.', 'error');
    }
  };

  const handleDeleteMentor = async (mentor: MentorProfile) => {
    try {
      await deleteMentorProfileRecord(mentor.id);
      showToast(
        isMs ? `Profil mentor ${mentor.name} telah dipadam.` : `Mentor profile ${mentor.name} deleted.`,
        'info'
      );
      onRefresh();
    } catch {
      showToast(isMs ? 'Gagal memadam profil mentor.' : 'Failed to delete mentor profile.', 'error');
    }
  };

  const handleDirectMentorshipStatus = async (reg: MentorshipRegistration, nextStatus: MentorshipRegistration['status']) => {
    try {
      await saveMentorshipRegistrationRecord({ ...reg, status: nextStatus });
      showToast(
        isMs
          ? `Status sesi bimbingan ${reg.entrepreneurName} dikemas kini.`
          : `Advisory session status for ${reg.entrepreneurName} updated.`,
        'success'
      );
      onRefresh();
    } catch {
      showToast(isMs ? 'Gagal menukar status sesi bimbingan.' : 'Failed to update advisory session status.', 'error');
    }
  };

  const handleDeleteMentorship = async (reg: MentorshipRegistration) => {
    try {
      await deleteMentorshipRegistrationRecord(reg.id);
      showToast(
        isMs ? `Sesi bimbingan ${reg.entrepreneurName} telah dipadam.` : `Advisory session for ${reg.entrepreneurName} deleted.`,
        'info'
      );
      onRefresh();
    } catch {
      showToast(isMs ? 'Gagal memadam sesi bimbingan.' : 'Failed to delete advisory session.', 'error');
    }
  };

  // Smart Append & Deduplicate Image Sync + Clean Reset + Live Database Audit Counts
  const [seedProgress, setSeedProgress] = useState<SeedProgressInfo | null>(null);
  const [dbStats, setDbStats] = useState<DatabaseAuditStats | null>(null);
  const [loadingDbStats, setLoadingDbStats] = useState(false);
  const [showCleanResetConfirm, setShowCleanResetConfirm] = useState(false);
  const [runningCleanReset, setRunningCleanReset] = useState(false);

  const refreshDbAuditStats = React.useCallback(async () => {
    setLoadingDbStats(true);
    try {
      const stats = await fetchDatabaseAuditStats();
      setDbStats(stats);
    } finally {
      setLoadingDbStats(false);
    }
  }, []);

  React.useEffect(() => {
    if (adminTab === 'settings') {
      void refreshDbAuditStats();
    }
  }, [adminTab, refreshDbAuditStats]);

  React.useEffect(() => {
    const onAutoCleanReset = (ev: Event) => {
      const detail = (ev as CustomEvent<CleanResetResult>).detail;
      if (!detail) return;
      if (detail.ok && !detail.skippedAlreadyDone) {
        setMessage({
          type: 'success',
          text: isMs
            ? `Pembersihan automatik selesai: ${detail.deletedDocs} rekod manual dipadam (${detail.deletedUsers} pengguna, ${detail.deletedBusinesses} perniagaan, ${detail.deletedProducts} produk, ${detail.deletedOtherModules} modul lain) · ${detail.rewrittenDocs} rekod bersih ditulis semula · ${detail.keptAdmins} akaun admin anda dikekalkan.`
            : `Automatic cleanup complete: ${detail.deletedDocs} manual records deleted (${detail.deletedUsers} users, ${detail.deletedBusinesses} businesses, ${detail.deletedProducts} products, ${detail.deletedOtherModules} other modules) · ${detail.rewrittenDocs} clean records written · ${detail.keptAdmins} admin account preserved.`
        });
        void refreshDbAuditStats();
        onRefresh();
      } else if (!detail.ok && detail.error) {
        setMessage({ type: 'error', text: detail.error });
      }
    };
    window.addEventListener('kbelia_clean_reset_completed', onAutoCleanReset);
    return () => window.removeEventListener('kbelia_clean_reset_completed', onAutoCleanReset);
  }, [isMs, onRefresh, refreshDbAuditStats]);

  const handleConfirmCleanReset = async () => {
    setShowCleanResetConfirm(false);
    try {
      setRunningCleanReset(true);
      setLoading(true);
      const result = await cleanResetAndReseedDatabase({
        forceRun: true,
        onProgress: (p) => setSeedProgress(p)
      });
      if (result.ok) {
        confetti({ particleCount: 60 });
        setMessage({
          type: 'success',
          text: isMs
            ? `Berjaya dibersihkan & dibina semula: ${result.deletedDocs} rekod manual dipadam (${result.deletedUsers} pengguna, ${result.deletedBusinesses} perniagaan, ${result.deletedProducts} produk, ${result.deletedOtherModules} modul lain) · ${result.rewrittenDocs} rekod bersih disegerak · ${result.keptAdmins} akaun admin anda dikekalkan.`
            : `Clean reset complete: ${result.deletedDocs} manual records removed (${result.deletedUsers} users, ${result.deletedBusinesses} businesses, ${result.deletedProducts} products, ${result.deletedOtherModules} other modules) · ${result.rewrittenDocs} clean records synced · ${result.keptAdmins} admin account preserved.`
        });
        await refreshDbAuditStats();
        onRefresh();
      } else {
        setMessage({
          type: 'error',
          text: result.error || (isMs ? 'Ralat membersihkan rekod manual.' : 'Error cleaning manual records.')
        });
      }
    } finally {
      setRunningCleanReset(false);
      setLoading(false);
      setSeedProgress(null);
    }
  };

  const handleSeedDatabase = async () => {
    try {
      setLoading(true);
      const result = await syncMissingAndDedupeImagesToFirebase({
        onProgress: (p) => setSeedProgress(p)
      });
      if (result.ok) {
        try {
          sessionStorage.setItem('kbelia_smart_sync_done_v1', 'true');
        } catch {
          // ignore
        }
        const totalAdded =
          result.addedUsers + result.addedMentors + result.addedBusinesses + result.addedProducts;
        if (totalAdded > 0 || result.updatedDuplicateImages > 0) {
          confetti({ particleCount: 55 });
        }
        setMessage({
          type: 'success',
          text: isMs
            ? `Selesai segerak ke Firebase: ${totalAdded} rekod baharu ditambah (${result.addedUsers} pengguna, ${result.addedMentors} profil mentor, ${result.addedBusinesses} perniagaan, ${result.addedProducts} produk) · ${result.updatedDuplicateImages} gambar pendua/kosong ditukar unik · ${result.keptAdmins} akaun admin dikekalkan.`
            : `Firebase sync complete: ${totalAdded} new records added (${result.addedUsers} users, ${result.addedMentors} mentor profiles, ${result.addedBusinesses} businesses, ${result.addedProducts} products) · ${result.updatedDuplicateImages} duplicate/empty images updated to unique · ${result.keptAdmins} admin account(s) preserved.`
        });
        await refreshDbAuditStats();
        onRefresh();
      } else {
        setMessage({
          type: 'error',
          text: result.error || (isMs ? 'Ralat menyegerak data ke Firebase.' : 'Error syncing data to Firebase.')
        });
      }
    } finally {
      setLoading(false);
      setSeedProgress(null);
    }
  };

  const filteredBookings = safeBookings.filter(b => {
    if (!b) return false;
    if (bookingFilter !== 'all' && b.status !== bookingFilter) return false;
    const q = adminBookingSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      (b.businessName || '').toLowerCase().includes(q) ||
      (b.applicantName || '').toLowerCase().includes(q) ||
      (b.slotCode || '').toLowerCase().includes(q) ||
      (b.hubLocation || '').toLowerCase().includes(q)
    );
  });

  const adminBookingOrder: Record<string, number> = { pending: 0, approved: 1, rejected: 2, cancelled: 3 };
  const sortedBookings = sortRecords(filteredBookings, {
    sortBy: adminBookingSortPreset,
    getName: (b) => b.businessName || b.applicantName || b.slotCode || '',
    customCompare: (a, b, mode) => {
      if (mode === 'status_pending') return (adminBookingOrder[a.status] ?? 4) - (adminBookingOrder[b.status] ?? 4);
      if (mode === 'hub_asc') return compareText(a.hubLocation, b.hubLocation);
      if (mode === 'category_asc') return compareText(a.businessCategory, b.businessCategory);
      return null;
    }
  });

  const baseFilteredBusinesses = safeBusinesses.filter((biz) => {
    if (bizStatusFilter === 'approved' && !biz.isApproved) return false;
    if (bizStatusFilter === 'hidden' && biz.isApproved) return false;
    if (bizStatusFilter === 'featured' && !biz.isFeatured) return false;
    if (bizDistrictFilter !== 'Semua' && biz.district !== bizDistrictFilter) return false;
    const q = bizSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      (biz.businessName || '').toLowerCase().includes(q) ||
      (biz.ownerName || '').toLowerCase().includes(q) ||
      (biz.category || '').toLowerCase().includes(q) ||
      (biz.district || '').toLowerCase().includes(q)
    );
  });

  const filteredBusinesses = sortRecords(baseFilteredBusinesses, {
    sortBy: bizSortPreset,
    getName: (biz) => biz.businessName || biz.ownerName || '',
    customCompare: (a, b, mode) => {
      if (mode === 'featured_first') return (a.isFeatured ? 0 : 1) - (b.isFeatured ? 0 : 1);
      if (mode === 'district_asc') return compareText(a.district, b.district);
      if (mode === 'category_asc') return compareText(a.category, b.category);
      if (mode === 'status_approved') return (a.isApproved ? 0 : 1) - (b.isApproved ? 0 : 1);
      return null;
    }
  });

  const baseFilteredAdminSlots = safeSlots.filter((s) => {
    if (adminSlotStatusFilter !== 'all' && s.status !== adminSlotStatusFilter) return false;
    if (adminSlotDistrictFilter !== 'Semua' && s.district !== adminSlotDistrictFilter) return false;
    const q = adminSlotSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      (s.code || '').toLowerCase().includes(q) ||
      (s.name || '').toLowerCase().includes(q) ||
      (s.hubLocation || '').toLowerCase().includes(q) ||
      (s.district || '').toLowerCase().includes(q)
    );
  });

  const slotStatusOrder: Record<string, number> = { available: 0, occupied: 1, reserved: 2, maintenance: 3 };
  const filteredAdminSlots = sortRecords(baseFilteredAdminSlots, {
    sortBy: adminSlotSortPreset,
    getName: (s) => `${s.code || ''} ${s.name || ''}`.trim(),
    customCompare: (a, b, mode) => {
      if (mode === 'rate_asc') return (Number(a.monthlyRate) || 0) - (Number(b.monthlyRate) || 0);
      if (mode === 'rate_desc') return (Number(b.monthlyRate) || 0) - (Number(a.monthlyRate) || 0);
      if (mode === 'district_asc') return compareText(a.district, b.district);
      if (mode === 'status_available') return (slotStatusOrder[a.status] ?? 4) - (slotStatusOrder[b.status] ?? 4);
      return null;
    }
  });

  const baseFilteredAdminPrograms = safePrograms.filter((p) => {
    if (progCategoryFilter !== 'Semua' && p.category !== progCategoryFilter) return false;
    const q = progSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      (p.title || '').toLowerCase().includes(q) ||
      (p.category || '').toLowerCase().includes(q) ||
      (p.description || '').toLowerCase().includes(q)
    );
  });

  const filteredAdminPrograms = sortRecords(baseFilteredAdminPrograms, {
    sortBy: progSortPreset,
    getName: (p) => p.title || '',
    customCompare: (a, b, mode) => {
      if (mode === 'amount_desc') return parseNumericAmount(b.grantAmount) - parseNumericAmount(a.grantAmount);
      if (mode === 'category_asc') return compareText(a.category, b.category);
      if (mode === 'date_asc') return getTimestampMs(a.date) - getTimestampMs(b.date);
      return null;
    }
  });

  const baseFilteredAdminMentors = mentors.filter((m) => {
    const q = mentorListSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      (m.name || '').toLowerCase().includes(q) ||
      (m.agency || '').toLowerCase().includes(q) ||
      (m.title || '').toLowerCase().includes(q) ||
      (m.email || '').toLowerCase().includes(q)
    );
  });

  const filteredAdminMentors = sortRecords(baseFilteredAdminMentors, {
    sortBy: mentorListSortPreset,
    getName: (m) => m.name || '',
    customCompare: (a, b, mode) => {
      if (mode === 'mentees_desc') {
        const countA = mentorshipRegistrations.filter(r => r.mentorId === a.id).length;
        const countB = mentorshipRegistrations.filter(r => r.mentorId === b.id).length;
        return countB - countA;
      }
      if (mode === 'agency_asc') return compareText(a.agency, b.agency);
      if (mode === 'title_asc') return compareText(a.title, b.title);
      return null;
    }
  });

  const mentorStatusOrder: Record<string, number> = { pending: 0, confirmed: 1, completed: 2, cancelled: 3 };
  const baseFilteredMentorships = mentorshipRegistrations.filter((m) => {
    if (mentorshipStatusFilter !== 'all' && m.status !== mentorshipStatusFilter) return false;
    const q = mentorshipSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      (m.entrepreneurName || '').toLowerCase().includes(q) ||
      (m.businessName || '').toLowerCase().includes(q) ||
      (m.mentorName || '').toLowerCase().includes(q) ||
      (m.topic || '').toLowerCase().includes(q) ||
      (m.district || '').toLowerCase().includes(q)
    );
  });

  const sortedMentorships = sortRecords(baseFilteredMentorships, {
    sortBy: mentorshipSortPreset,
    getName: (m) => `${m.entrepreneurName || ''} ${m.businessName || ''}`.trim(),
    customCompare: (a, b, mode) => {
      if (mode === 'status_pending') return (mentorStatusOrder[a.status] ?? 4) - (mentorStatusOrder[b.status] ?? 4);
      if (mode === 'session_date_asc') return getTimestampMs(a.preferredDate) - getTimestampMs(b.preferredDate);
      if (mode === 'mentor_asc') return compareText(a.mentorName, b.mentorName);
      if (mode === 'district_asc') return compareText(a.district, b.district);
      return null;
    }
  });

  const adminBookingsPagination = usePagination(sortedBookings, 7, [
    bookingFilter,
    adminBookingSearch,
    adminBookingSortPreset,
    sortedBookings.length
  ]);
  const businessesPagination = usePagination(filteredBusinesses, 7, [
    bizSearch,
    bizStatusFilter,
    bizDistrictFilter,
    bizSortPreset,
    filteredBusinesses.length
  ]);
  const slotsPagination = usePagination(filteredAdminSlots, 7, [
    adminSlotSearch,
    adminSlotStatusFilter,
    adminSlotDistrictFilter,
    adminSlotSortPreset,
    filteredAdminSlots.length
  ]);
  const programsPagination = usePagination(filteredAdminPrograms, 7, [
    progSearch,
    progCategoryFilter,
    progSortPreset,
    filteredAdminPrograms.length
  ]);
  const adminMentorsPagination = usePagination(filteredAdminMentors, 7, [
    mentorListSearch,
    mentorListSortPreset,
    filteredAdminMentors.length
  ]);
  const adminMentorshipsPagination = usePagination(sortedMentorships, 7, [
    mentorshipSearch,
    mentorshipStatusFilter,
    mentorshipSortPreset,
    sortedMentorships.length
  ]);

  const selectedBooking =
    sortedBookings.find((b) => b.id === selectedBookingId) ||
    adminBookingsPagination.paginatedItems[0] ||
    sortedBookings[0] ||
    null;
  const selectedBusiness =
    filteredBusinesses.find((b) => b.id === selectedBizId) ||
    businessesPagination.paginatedItems[0] ||
    filteredBusinesses[0] ||
    null;
  const selectedSlot =
    filteredAdminSlots.find((s) => s.id === selectedSlotId) ||
    slotsPagination.paginatedItems[0] ||
    filteredAdminSlots[0] ||
    null;
  const selectedProgram =
    filteredAdminPrograms.find((p) => p.id === selectedProgramId) ||
    programsPagination.paginatedItems[0] ||
    filteredAdminPrograms[0] ||
    null;
  const selectedMentorItem =
    filteredAdminMentors.find((m) => m.id === selectedMentorId) ||
    adminMentorsPagination.paginatedItems[0] ||
    filteredAdminMentors[0] ||
    null;
  const selectedMentorship =
    sortedMentorships.find((m) => m.id === selectedMentorshipId) ||
    adminMentorshipsPagination.paginatedItems[0] ||
    sortedMentorships[0] ||
    null;

  if (!isAdmin) {
    return (
      <div className={`rounded-3xl p-8 text-center space-y-4 border ${adminTheme.surfaceClass}`}>
        <div className="w-12 h-12 rounded-2xl bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-800/70 flex items-center justify-center mx-auto">
          <Shield className="w-6 h-6" />
        </div>
        <h3 className="text-base font-bold text-stone-900 dark:text-[#F5F2EC]">
          {isMs ? 'Akses Khusus Pentadbir Sistem Sahaja' : 'System Administrator Access Only'}
        </h3>
        <p className="text-[0.9375rem] text-stone-600 dark:text-stone-300 max-w-md mx-auto">
          {isMs
            ? 'Modul kawalan pentadbiran dan kelulusan permohonan hanya dibenarkan untuk akaun Pentadbir Sistem yang disahkan.'
            : 'Administrative controls and application approval modules are restricted to verified System Administrator accounts.'}
        </p>
      </div>
    );
  }

  return (
    <div className="w-full space-y-3.5">
      
      {/* Admin Hero: Arang & Gangsa (Editorial Operations Header) */}
      {(() => {
        const adminDisplayName = userProfile?.fullName || user?.displayName || (isMs ? 'Pentadbir K-Belia' : 'K-Belia Admin');
        const currentAdminHeader = getAdminHeaderParts(adminTab, isMs);

        return (
          <DashboardHeroBanner
            role="admin"
            bannerUrl={userProfile?.bannerUrl || ''}
            kicker={<span>{isMs ? 'Seluruh Negeri Kelantan' : 'Across Kelantan'}</span>}
            titlePrefix={currentAdminHeader.prefix}
            titleAccent={currentAdminHeader.accent}
            greetingName={adminDisplayName}
          />
        );
      })()}

      {message && (
        <div className={`p-3.5 rounded-xl text-sm font-medium flex items-center justify-between border ${
          message.type === 'success'
            ? 'bg-emerald-50 dark:bg-emerald-950/40 text-stone-900 dark:text-[#F5F2EC] border-emerald-200 dark:border-emerald-800/70'
            : 'bg-rose-50 dark:bg-rose-950/40 text-stone-900 dark:text-[#F5F2EC] border-rose-200 dark:border-rose-800/70'
        }`}>
          <div className="flex items-center gap-2">
            {message.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-700 dark:text-rose-400 shrink-0" />
            )}
            <span>{message.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setMessage(null)}
            className="text-sm font-bold opacity-60 hover:opacity-100 px-2 py-0.5 cursor-pointer"
          >
            &times;
          </button>
        </div>
      )}

      {/* 4 Compact Summary KPI Cards */}
      {(() => {
        const allApprovedBookings = safeBookings.filter(b => b && b.status === 'approved');
        const globalPaidBookings = allApprovedBookings.filter(b => b.paymentStatus === 'paid');
        const globalPaidMonthlyRm = globalPaidBookings.reduce((sum, b) => sum + (Number(b.monthlyRate) || 150), 0);

        const unapprovedBusinessesList = safeBusinesses.filter(b => !b.isApproved);
        const globalPendingGrantsCount = (grantApplications || []).filter(g => g.status === 'pending').length;
        const globalOpenTicketsCount = (maintenanceTickets || []).filter(t => t.status !== 'resolved').length;

        // Scoped data when interactive district chart bar is clicked
        const scopedSlots = selectedDistrictFilter
          ? safeSlots.filter(s => s.district === selectedDistrictFilter)
          : safeSlots;
        const scopedSlotIds = new Set(scopedSlots.map(s => s.id));
        const scopedSlotCodes = new Set(scopedSlots.map(s => s.code));
        const scopedBookings = selectedDistrictFilter
          ? safeBookings.filter(
              b =>
                scopedSlotIds.has(b.slotId) ||
                scopedSlotCodes.has(b.slotCode) ||
                (b.hubLocation || '').toLowerCase().includes(selectedDistrictFilter.toLowerCase())
            )
          : safeBookings;
        const scopedGrants = selectedDistrictFilter
          ? (grantApplications || []).filter(g => g.district === selectedDistrictFilter)
          : (grantApplications || []);
        const scopedTickets = selectedDistrictFilter
          ? (maintenanceTickets || []).filter(
              t =>
                scopedSlotCodes.has(t.slotCode) ||
                (t.kioskName || '').toLowerCase().includes(selectedDistrictFilter.toLowerCase())
            )
          : (maintenanceTickets || []);
        const scopedBusinesses = selectedDistrictFilter
          ? safeBusinesses.filter(b => b.district === selectedDistrictFilter)
          : safeBusinesses;

        const approvedBookingsCount = scopedBookings.filter(b => b && b.status === 'approved').length;
        const scopedPendingBookingsCount = scopedBookings.filter(b => b && b.status === 'pending').length;
        const availableSlotsCount = scopedSlots.filter(s => s && s.status === 'available').length;
        const scopedOccupiedCount = scopedSlots.filter(s => s && s.status === 'occupied').length;
        const scopedOccupancyRate =
          scopedSlots.length > 0 ? Math.round((scopedOccupiedCount / scopedSlots.length) * 100) : 0;

        const pendingGrantsCount = scopedGrants.filter(g => g.status === 'pending').length;
        const approvedGrantsCount = scopedGrants.filter(g => g.status === 'approved').length;
        const openTicketsCount = scopedTickets.filter(t => t.status !== 'resolved').length;

        // Financial & Lease Expiry Metrics
        const scopedApprovedBookings = scopedBookings.filter(b => b && b.status === 'approved');
        const paidScopedBookings = scopedApprovedBookings.filter(b => b.paymentStatus === 'paid');
        const unpaidScopedBookings = scopedApprovedBookings.filter(b => b.paymentStatus !== 'paid');
        const paidRentRm = paidScopedBookings.reduce(
          (sum, b) => sum + (Number(b.paidAmount) || (Number(b.monthlyRate) || 150) * (Number(b.durationMonths) || 1)),
          0
        );
        const unpaidRentRm = unpaidScopedBookings.reduce(
          (sum, b) => sum + (Number(b.monthlyRate) || 150) * (Number(b.durationMonths) || 1),
          0
        );
        const vacantPotentialRm = scopedSlots
          .filter(s => s && s.status === 'available')
          .reduce((sum, s) => sum + (Number(s.monthlyRate) || 150), 0);

        const nowMs = Date.now();
        const expiringWithin14DaysCount = scopedApprovedBookings.filter(b => {
          const startMs = Date.parse(b.startDate || b.createdAt || '');
          if (Number.isNaN(startMs)) return false;
          const endDt = new Date(startMs);
          endDt.setMonth(endDt.getMonth() + (Number(b.durationMonths) || 1));
          const daysLeft = (endDt.getTime() - nowMs) / 86400000;
          return daysLeft >= 0 && daysLeft <= 14;
        }).length;

        // Highest Facility Fault Category
        const ticketPoolForFault = scopedTickets.filter(t => t.status !== 'resolved').length > 0
          ? scopedTickets.filter(t => t.status !== 'resolved')
          : scopedTickets;
        const faultCountMap = new Map<string, number>();
        ticketPoolForFault.forEach(t => {
          const cat = t.issueCategory || (isMs ? 'Lain-lain' : 'Others');
          faultCountMap.set(cat, (faultCountMap.get(cat) || 0) + 1);
        });
        const topFaultEntry = Array.from(faultCountMap.entries()).sort((a, b) => b[1] - a[1])[0] || null;

        // District data for Recharts BarChart (All 10 Kelantan districts)
        const districtShortLabel = (d: KelantanDistrict) =>
          d === 'Kota Bharu' ? 'K. Bharu'
            : d === 'Tanah Merah' ? 'T. Merah'
            : d === 'Pasir Puteh' ? 'P. Puteh'
            : d === 'Pasir Mas' ? 'P. Mas'
            : d === 'Kuala Krai' ? 'K. Krai'
            : d === 'Gua Musang' ? 'G. Musang'
            : d;

        const districtChartData = DISTRICTS.map((d) => {
          const districtSlots = safeSlots.filter(s => s.district === d);
          const realOccupied = districtSlots.filter(s => s.status === 'occupied' || s.status === 'reserved').length;
          const realAvailable = districtSlots.filter(s => s.status === 'available').length;
          return {
            district: districtShortLabel(d),
            fullName: d,
            beroperasi: realOccupied,
            tersedia: realAvailable
          };
        });
        const activeDistrictChartData = districtChartData.filter(d => d.beroperasi > 0 || d.tersedia > 0);
        const displayDistrictChartData = activeDistrictChartData.length > 0 ? activeDistrictChartData : districtChartData;

        const pipelineChartData = [
          { label: isMs ? 'Kapsul Mohon' : 'Kiosk Applied', jumlah: scopedBookings.length },
          { label: isMs ? 'Kapsul Lulus' : 'Kiosk Approved', jumlah: approvedBookingsCount },
          { label: isMs ? 'Geran Mohon' : 'Grant Applied', jumlah: scopedGrants.length },
          { label: isMs ? 'Geran Lulus' : 'Grant Approved', jumlah: approvedGrantsCount },
          { label: isMs ? 'Sesi Mentor' : 'Mentor Sessions', jumlah: mentorshipRegistrations.length },
          { label: isMs ? 'Aduan Aktif' : 'Open Tickets', jumlah: openTicketsCount }
        ];

        const availableDistricts = districtChartData.filter(d => d.tersedia > 0);
        const capsuleOperatingCount = scopedSlots.filter(s => s && s.status === 'occupied').length;
        const capsuleMaintenanceCount = scopedSlots.filter(s => s && s.status === 'maintenance').length;
        const capsuleReservedCount = scopedSlots.filter(s => s && s.status === 'reserved').length;
        const capsuleStatusSegments = [
          { name: isMs ? 'Aktif' : 'Active', value: capsuleOperatingCount, color: adminTheme.chartPrimary },
          { name: isMs ? 'Tersedia' : 'Available', value: availableSlotsCount, color: adminTheme.chartSecondary },
          { name: isMs ? 'Dalam Penjagaan' : 'Maintenance', value: capsuleMaintenanceCount, color: '#E5B85C' },
          { name: isMs ? 'Tempahan' : 'Reserved', value: capsuleReservedCount, color: adminTheme.chartTertiary }
        ];

        // 4-Month Rent Collection & 4-Stage Approval Funnel (derived from scoped records)
        const monthShortNames = isMs
          ? ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ogo', 'Sep', 'Okt', 'Nov', 'Dis']
          : ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const datedPaidBookings = paidScopedBookings
          .map((b) => {
            const ms = Date.parse(b.paidAt || b.startDate || b.createdAt || '');
            return Number.isNaN(ms) ? null : { booking: b, date: new Date(ms) };
          })
          .filter((item): item is { booking: CapsuleBooking; date: Date } => item !== null);
        const latestRentDate = datedPaidBookings.reduce<Date>(
          (latest, item) => (item.date.getTime() > latest.getTime() ? item.date : latest),
          new Date()
        );
        const monthlyRentCollectionBars = Array.from({ length: 4 }, (_, i) => {
          const d = new Date(latestRentDate.getFullYear(), latestRentDate.getMonth() - (3 - i), 1);
          const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
          const matching = datedPaidBookings.filter(
            (item) =>
              `${item.date.getFullYear()}-${String(item.date.getMonth() + 1).padStart(2, '0')}` === ym
          );
          const amount = matching.reduce(
            (sum, item) =>
              sum +
              (Number(item.booking.paidAmount) ||
                (Number(item.booking.monthlyRate) || 150) * (Number(item.booking.durationMonths) || 1)),
            0
          );
          return {
            label: monthShortNames[d.getMonth()],
            amount,
            contracts: matching.length
          };
        });
        const hasMonthlyRentCollection = paidScopedBookings.length > 0;

        const approvalFunnelBars: {
          key: string;
          label: string;
          count: number;
          color: string;
          targetTab: AdminSubTab;
        }[] = [
          {
            key: 'submitted',
            label: isMs ? 'Permohonan Masuk' : 'Submitted',
            count: scopedBookings.length + scopedGrants.length,
            color: adminTheme.chartPrimary,
            targetTab: 'bookings'
          },
          {
            key: 'endorsed',
            label: isMs ? 'Disokong / Semakan' : 'Reviewed / Endorsed',
            count:
              scopedBookings.filter((b) => b.status !== 'rejected').length +
              scopedGrants.filter((g) => g.mentorEndorsed || g.status === 'approved').length,
            color: adminTheme.chartSecondary,
            targetTab: 'programs'
          },
          {
            key: 'approved',
            label: isMs ? 'Diluluskan Admin' : 'Admin Approved',
            count: approvedBookingsCount + approvedGrantsCount,
            color: adminTheme.chartPrimary,
            targetTab: 'bookings'
          },
          {
            key: 'paid',
            label: isMs ? 'Bayaran Lunas' : 'Settled / Paid',
            count: paidScopedBookings.length + approvedGrantsCount,
            color: '#059669',
            targetTab: 'bookings'
          }
        ];
        const hasApprovalFunnelData = approvalFunnelBars.some((stage) => stage.count > 0);

        // Unified 1-Click Approval Queue with SLA (>3 days / 72h)
        type UnifiedQueueItem = {
          uid: string;
          kind: 'booking' | 'grant' | 'ticket' | 'business';
          categoryLabel: string;
          title: string;
          subtitle: string;
          createdAt: string;
          isSlaOverdue: boolean;
          ageDays: number;
          actionLabel: string;
          onOneClick: () => Promise<void>;
        };

        const computeSlaInfo = (iso?: string) => {
          const ts = Date.parse(iso || '');
          if (Number.isNaN(ts)) return { isSlaOverdue: false, ageDays: 0 };
          const days = Math.max(0, Math.floor((nowMs - ts) / 86400000));
          return { isSlaOverdue: (nowMs - ts) / 3600000 > 72, ageDays: days };
        };

        const unifiedApprovalItems: UnifiedQueueItem[] = [
          ...scopedBookings
            .filter(b => b && b.status === 'pending')
            .map((b) => {
              const sla = computeSlaInfo(b.createdAt);
              return {
                uid: `q-booking-${b.id}`,
                kind: 'booking' as const,
                categoryLabel: isMs ? 'Sewa Kiosk' : 'Kiosk Rental',
                title: `${b.businessName} · ${b.slotCode}`,
                subtitle: `${b.applicantName} (${b.durationMonths} ${isMs ? 'bln' : 'mo'})`,
                createdAt: b.createdAt || '',
                ...sla,
                actionLabel: isMs ? 'Luluskan' : 'Approve',
                onOneClick: async () => {
                  setOneClickBusyId(`q-booking-${b.id}`);
                  try {
                    await handleDirectAdminBookingStatus(b, 'approved');
                  } finally {
                    setOneClickBusyId(null);
                  }
                }
              };
            }),
          ...scopedGrants
            .filter(g => g.status === 'pending' && g.mentorEndorsed)
            .map((g) => {
              const sla = computeSlaInfo(g.mentorEndorsedAt || g.createdAt);
              return {
                uid: `q-grant-${g.id}`,
                kind: 'grant' as const,
                categoryLabel: isMs ? 'Geran Disokong Mentor' : 'Endorsed Grant',
                title: `${g.businessName} · ${g.grantAmount}`,
                subtitle: isMs
                  ? `Disokong oleh ${g.endorsedByMentorName || 'Mentor'}`
                  : `Endorsed by ${g.endorsedByMentorName || 'Mentor'}`,
                createdAt: g.mentorEndorsedAt || g.createdAt || '',
                ...sla,
                actionLabel: isMs ? 'Lulus Geran' : 'Approve Grant',
                onOneClick: async () => {
                  setOneClickBusyId(`q-grant-${g.id}`);
                  try {
                    await updateGrantApplicationStatus(
                      g.id,
                      'approved',
                      isMs ? 'Diluluskan Pentadbir melalui Senarai Kelulusan.' : 'Approved by Admin via Approval Queue.',
                      g
                    );
                    showToast(
                      isMs ? `Permohonan geran ${g.businessName} diluluskan!` : `Grant for ${g.businessName} approved!`,
                      'success'
                    );
                    onRefresh();
                  } catch {
                    showToast(isMs ? 'Gagal meluluskan geran.' : 'Failed to approve grant.', 'error');
                  } finally {
                    setOneClickBusyId(null);
                  }
                }
              };
            }),
          ...scopedBusinesses
            .filter(biz => !biz.isApproved)
            .map((biz) => {
              const sla = computeSlaInfo(biz.createdAt);
              return {
                uid: `q-biz-${biz.id}`,
                kind: 'business' as const,
                categoryLabel: isMs ? 'Perniagaan Baharu' : 'New Business',
                title: biz.businessName,
                subtitle: `${biz.ownerName} · ${biz.district}`,
                createdAt: biz.createdAt || '',
                ...sla,
                actionLabel: isMs ? 'Sahkan' : 'Verify',
                onOneClick: async () => {
                  setOneClickBusyId(`q-biz-${biz.id}`);
                  try {
                    await handleToggleApprovedBusiness(biz);
                  } finally {
                    setOneClickBusyId(null);
                  }
                }
              };
            }),
          ...scopedTickets
            .filter(t => t.status !== 'resolved')
            .map((t) => {
              const sla = computeSlaInfo(t.createdAt);
              return {
                uid: `q-ticket-${t.id}`,
                kind: 'ticket' as const,
                categoryLabel: isMs ? 'Aduan Kiosk' : 'Maintenance Ticket',
                title: `${t.slotCode} · ${t.issueCategory}`,
                subtitle: t.description || t.reporterName,
                createdAt: t.createdAt || '',
                ...sla,
                actionLabel: isMs ? 'Selesaikan' : 'Resolve',
                onOneClick: async () => {
                  setOneClickBusyId(`q-ticket-${t.id}`);
                  try {
                    await updateMaintenanceTicketStatus(
                      t.id,
                      'resolved',
                      isMs ? 'Diselesaikan oleh pentadbir.' : 'Resolved by administrator.',
                      t
                    );
                    showToast(
                      isMs ? `Aduan kiosk ${t.slotCode} ditandakan selesai.` : `Ticket for ${t.slotCode} resolved.`,
                      'success'
                    );
                    onRefresh();
                  } catch {
                    showToast(isMs ? 'Gagal mengemaskini aduan.' : 'Failed to resolve ticket.', 'error');
                  } finally {
                    setOneClickBusyId(null);
                  }
                }
              };
            })
        ].sort((a, b) => {
          if (a.isSlaOverdue !== b.isSlaOverdue) return a.isSlaOverdue ? -1 : 1;
          return (a.createdAt || '').localeCompare(b.createdAt || '');
        });

        const unpaidGlobalRentCount = Math.max(0, allApprovedBookings.length - globalPaidBookings.length);
        const availableGlobalSlotCount = Math.max(0, safeSlots.length - occupiedSlotsCount);

        return (
          <>
            {/* Ringkasan Ekosistem & Jalur Ringkas Utama: Hanya dipaparkan pada tab Utama (queue), tiada di sub-halaman */}
            {adminTab === 'queue' && (
              <div key="queue-analytics" className="space-y-4 animate-dashboard-tab">
                <KelantanWeatherOpsWidget
                  role="admin"
                  defaultDistrict={selectedDistrictFilter || userProfile?.district}
                  customOperatingHours={portalOperatingHours || portalSettings?.portalOperatingHours || userProfile?.businessHours}
                  onOpenSettings={onOpenSettingsTab}
                />
                <EditorialMetricStrip
                  role="admin"
                  items={[
                    {
                      id: 'admin-rent',
                      label: isMs ? 'Kutipan Sewa Bulanan' : 'Monthly Rent Collection',
                      value: `RM ${globalPaidMonthlyRm.toLocaleString(isMs ? 'ms-MY' : 'en-MY')}`,
                      summary:
                        allApprovedBookings.length > 0 && unpaidGlobalRentCount > 0
                          ? isMs
                            ? `${unpaidGlobalRentCount} akaun belum dijelaskan`
                            : `${unpaidGlobalRentCount} accounts pending`
                          : undefined,
                      highlightTone: 'primary',
                      visualKind: 'rent',
                      onClick: () => setAdminTab('bookings')
                    },
                    {
                      id: 'admin-review',
                      label: isMs ? 'Perlu Semakan' : 'Pending Review',
                      value: pendingBookingsCount,
                      summary:
                        globalPendingGrantsCount > 0 && globalOpenTicketsCount > 0
                          ? isMs
                            ? `${globalPendingGrantsCount} geran · ${globalOpenTicketsCount} aduan aktif`
                            : `${globalPendingGrantsCount} grants · ${globalOpenTicketsCount} open tickets`
                          : globalPendingGrantsCount > 0
                            ? isMs
                              ? `${globalPendingGrantsCount} permohonan geran`
                              : `${globalPendingGrantsCount} grant applications`
                            : globalOpenTicketsCount > 0
                              ? isMs
                                ? `${globalOpenTicketsCount} aduan fasiliti aktif`
                                : `${globalOpenTicketsCount} open facility tickets`
                              : undefined,
                      highlightTone: 'secondary',
                      visualKind: 'review',
                      onClick: () => setAdminTab('bookings')
                    },
                    {
                      id: 'admin-community',
                      label: isMs ? 'Komuniti Niaga' : 'Business Community',
                      value: businesses.length,
                      summary:
                        unapprovedBusinessesList.length > 0
                          ? isMs
                            ? `${unapprovedBusinessesList.length} menunggu pengesahan direktori`
                            : `${unapprovedBusinessesList.length} awaiting directory approval`
                          : undefined,
                      highlightTone: 'neutral',
                      visualKind: 'community',
                      onClick: () => setAdminTab('businesses')
                    },
                    {
                      id: 'admin-spaces',
                      label: isMs ? 'Kiosk Beroperasi' : 'Active Kiosks',
                      value: `${occupiedSlotsCount} ${isMs ? 'Kiosk' : 'Kiosks'}`,
                      summary:
                        availableGlobalSlotCount > 0
                          ? isMs
                            ? `${availableGlobalSlotCount} unit kosong sedia dimohon`
                            : `${availableGlobalSlotCount} units open for application`
                          : undefined,
                      highlightTone: 'neutral',
                      visualKind: 'kiosk',
                      onClick: () => setAdminTab('slots')
                    }
                  ]}
                />

                {/* 1. Seksyen Analitik 2:1 — Graf Rangkaian Interaktif (2 Bahagian) + Donat Ruang Niaga (1 Bahagian) */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">
                  <div
                    style={{ '--stagger': 4 } as React.CSSProperties}
                    className={`animate-dashboard-card lg:col-span-2 h-full relative rounded-2xl border backdrop-blur-xs overflow-hidden transition-all duration-200 flex flex-col justify-between min-w-0 ${adminTheme.surfaceClass}`}
                  >
                    <div className={`px-5 py-3.5 border-b flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 ${adminTheme.dividerClass}`}>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <CardHeaderSvgEmblem kind="adminStats" role="admin" className="w-8 h-8 shrink-0" />
                        <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-[#F5F2EC] tracking-tight">
                          {isMs ? 'Statistik Kiosk & Permohonan Semasa' : 'Live Kiosk & Application Analytics'}
                        </h3>
                        {selectedDistrictFilter && (
                          <button
                            type="button"
                            onClick={() => setSelectedDistrictFilter(null)}
                            className={`text-xs font-semibold px-2 py-0.5 rounded-lg border inline-flex items-center gap-1 cursor-pointer ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass} ${adminTheme.accentStrongTextClass}`}
                          >
                            <span>{selectedDistrictFilter}</span>
                            <span aria-hidden="true">&times;</span>
                          </button>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-3 self-start sm:self-auto">
                        {adminChartMode === 'districts' && (
                          <div className="flex items-center gap-3 text-xs font-semibold text-slate-700 dark:text-stone-300">
                            <span className="inline-flex items-center gap-1.5">
                              <span className="w-2.5 h-2.5 rounded-xs shrink-0" style={{ backgroundColor: adminTheme.chartPrimary }} />
                              <span>{isMs ? 'Aktif' : 'Active'}</span>
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                              <span className="w-2.5 h-2.5 rounded-xs shrink-0" style={{ backgroundColor: adminTheme.chartSecondary }} />
                              <span>{isMs ? 'Tersedia' : 'Available'}</span>
                            </span>
                          </div>
                        )}
                        <div className={`flex flex-wrap items-center gap-1 p-1 rounded-xl border ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
                          <button
                            type="button"
                            onClick={() => setAdminChartMode('districts')}
                            className={`px-3 py-1.5 rounded-lg text-[0.8125rem] font-semibold transition-all cursor-pointer whitespace-nowrap ${
                              adminChartMode === 'districts'
                                ? adminTheme.segmentedActiveClass
                                : 'text-slate-600 dark:text-stone-300 hover:text-slate-900 dark:hover:text-white'
                            }`}
                          >
                            {isMs ? 'Mengikut Daerah' : 'By District'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setAdminChartMode('pipeline')}
                            className={`px-3 py-1.5 rounded-lg text-[0.8125rem] font-semibold transition-all cursor-pointer whitespace-nowrap ${
                              adminChartMode === 'pipeline'
                                ? adminTheme.segmentedActiveClass
                                : 'text-slate-600 dark:text-stone-300 hover:text-slate-900 dark:hover:text-white'
                            }`}
                          >
                            {isMs ? 'Status Permohonan' : 'Application Pipeline'}
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="p-4 sm:p-5 flex-1 flex flex-col justify-center min-w-0">
                      <div className="relative h-[272px] w-full min-w-0 [&_.recharts-cartesian-axis-tick_text]:fill-slate-600 dark:[&_.recharts-cartesian-axis-tick_text]:fill-stone-300">
                        <div className="absolute inset-0">
                          <ResponsiveContainer width="100%" height={272} minWidth={0} initialDimension={{ width: 600, height: 272 }}>
                            {adminChartMode === 'districts' ? (
                              <BarChart
                                key={`admin-districts-${selectedDistrictFilter || 'all'}`}
                                data={displayDistrictChartData}
                                barCategoryGap="20%"
                                barGap={6}
                                margin={{ top: 20, right: 8, left: 0, bottom: 4 }}
                                onClick={(state) => {
                                  const idx = typeof state?.activeTooltipIndex === 'number' ? state.activeTooltipIndex : -1;
                                  const clickedDistrict =
                                    (idx >= 0 ? displayDistrictChartData[idx]?.fullName : undefined) ||
                                    displayDistrictChartData.find(d => d.district === String(state?.activeLabel || ''))?.fullName;
                                  if (clickedDistrict) {
                                    setSelectedDistrictFilter(prev => (prev === clickedDistrict ? null : clickedDistrict));
                                  }
                                }}
                              >
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(168, 162, 158, 0.22)" />
                                <XAxis dataKey="district" height={26} tickMargin={6} tick={{ fontSize: 12, fontWeight: 600 }} interval={0} padding={{ left: 0, right: 0 }} axisLine={false} tickLine={false} />
                                <YAxis width={28} tickMargin={2} domain={[0, (dataMax: number) => Math.max(dataMax, 1)]} allowDecimals={false} tick={{ fontSize: 12.5, fontWeight: 500 }} axisLine={false} tickLine={false} />
                                <Bar
                                  dataKey="beroperasi"
                                  name={isMs ? 'Aktif' : 'Active'}
                                  fill={adminTheme.chartPrimary}
                                  radius={[6, 6, 0, 0]}
                                  maxBarSize={48}
                                  minPointSize={(val) => (Number(val) > 0 ? 4 : 0)}
                                  className="cursor-pointer"
                                  isAnimationActive={!prefersReducedMotion}
                                  animationDuration={650}
                                  animationEasing="ease-out"
                                  shape={(barProps: unknown) => (
                                    <AnimatedShimmerBar
                                      {...(barProps as AnimatedShimmerBarProps)}
                                      radius={6}
                                      reducedMotion={prefersReducedMotion}
                                    />
                                  )}
                                >
                                  <LabelList
                                    dataKey="beroperasi"
                                    position="top"
                                    formatter={(val: unknown) => (Number(val) > 0 ? String(val) : '')}
                                    className="fill-slate-800 dark:fill-stone-200 font-mono"
                                    style={{ fontSize: 11.5, fontWeight: 700 }}
                                  />
                                </Bar>
                                <Bar
                                  dataKey="tersedia"
                                  name={isMs ? 'Tersedia' : 'Available'}
                                  fill={adminTheme.chartSecondary}
                                  radius={[6, 6, 0, 0]}
                                  maxBarSize={48}
                                  minPointSize={(val) => (Number(val) > 0 ? 4 : 0)}
                                  className="cursor-pointer"
                                  isAnimationActive={!prefersReducedMotion}
                                  animationDuration={650}
                                  animationEasing="ease-out"
                                  shape={(barProps: unknown) => (
                                    <AnimatedShimmerBar
                                      {...(barProps as AnimatedShimmerBarProps)}
                                      radius={6}
                                      reducedMotion={prefersReducedMotion}
                                    />
                                  )}
                                >
                                  <LabelList
                                    dataKey="tersedia"
                                    position="top"
                                    formatter={(val: unknown) => (Number(val) > 0 ? String(val) : '')}
                                    className="fill-slate-800 dark:fill-stone-200 font-mono"
                                    style={{ fontSize: 11.5, fontWeight: 700 }}
                                  />
                                </Bar>
                              </BarChart>
                            ) : (
                              <BarChart
                                key="admin-pipeline-summary"
                                data={pipelineChartData}
                                barCategoryGap="16%"
                                margin={{ top: 20, right: 8, left: 0, bottom: 4 }}
                              >
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(168, 162, 158, 0.22)" />
                                <XAxis dataKey="label" height={26} tickMargin={6} tick={{ fontSize: 12, fontWeight: 600 }} interval={0} padding={{ left: 0, right: 0 }} axisLine={false} tickLine={false} />
                                <YAxis width={28} tickMargin={2} domain={[0, (dataMax: number) => Math.max(dataMax, 1)]} allowDecimals={false} tick={{ fontSize: 12.5, fontWeight: 500 }} axisLine={false} tickLine={false} />
                                <Bar
                                  dataKey="jumlah"
                                  name={isMs ? 'Ringkasan Aktiviti Semasa' : 'Current Activity Summary'}
                                  fill={adminTheme.chartPrimary}
                                  radius={[6, 6, 0, 0]}
                                  maxBarSize={72}
                                  minPointSize={(val) => (Number(val) > 0 ? 4 : 0)}
                                  isAnimationActive={!prefersReducedMotion}
                                  animationDuration={650}
                                  animationEasing="ease-out"
                                  shape={(barProps: unknown) => (
                                    <AnimatedShimmerBar
                                      {...(barProps as AnimatedShimmerBarProps)}
                                      radius={6}
                                      reducedMotion={prefersReducedMotion}
                                    />
                                  )}
                                >
                                  <LabelList
                                    dataKey="jumlah"
                                    position="top"
                                    formatter={(val: unknown) => (Number(val) > 0 ? String(val) : '0')}
                                    className="fill-slate-800 dark:fill-stone-200 font-mono"
                                    style={{ fontSize: 12.5, fontWeight: 700 }}
                                  />
                                </Bar>
                              </BarChart>
                            )}
                          </ResponsiveContainer>
                        </div>
                      </div>
                    </div>
                  </div>

                  <RoleDonutCard
                    className="lg:col-span-1 h-full"
                    role="admin"
                    title={selectedDistrictFilter
                      ? (isMs ? `Unit Kiosk · ${selectedDistrictFilter}` : `Kiosk Units · ${selectedDistrictFilter}`)
                      : (isMs ? 'Status Unit Kiosk' : 'Kiosk Unit Status')}
                    icon={Building2}
                    segments={capsuleStatusSegments}
                    centerValue={scopedSlots.length}
                    centerLabel={isMs ? 'Jumlah Kiosk' : 'Total Kiosks'}
                    valueUnit={isMs ? 'unit' : 'units'}
                    emptyVariant="kiosk"
                    emptyState={{
                      title: isMs ? 'Tiada Unit Kiosk' : 'No Kiosk Units',
                      description: isMs
                        ? 'Tambah unit kiosk baharu untuk memantau status sewaan dan pembaikan.'
                        : 'Add new kiosk units to track rental occupancy and maintenance.',
                      actionLabel: isMs ? 'Urus Kiosk' : 'Manage Kiosks',
                      onAction: () => setAdminTab('slots')
                    }}
                    staggerIndex={5}
                  />
                </div>

                {/* 1B. Baris Baharu Dua Lajur Seimbang: Kutipan Sewa Masuk (4 Bar) + Corong Kelulusan Semasa (4 Bar) */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
                  {/* Graf Baharu 1 Admin: Kutipan Sewa Masuk (4 Bulan Terkini) */}
                  <div
                    style={{ '--stagger': 5 } as React.CSSProperties}
                    className={`animate-dashboard-card min-w-0 rounded-2xl border backdrop-blur-xs overflow-hidden flex flex-col justify-between ${adminTheme.surfaceClass}`}
                  >
                    <div className={`px-5 py-3.5 border-b flex flex-wrap items-center justify-between gap-2 ${adminTheme.dividerClass}`}>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2.5">
                          <CardHeaderSvgEmblem kind="rentIncome" role="admin" className="w-8 h-8 shrink-0" />
                          <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-[#F5F2EC] tracking-tight truncate">
                            {selectedDistrictFilter
                              ? (isMs ? `Kutipan Sewa Masuk · ${selectedDistrictFilter}` : `Rent Collected · ${selectedDistrictFilter}`)
                              : (isMs ? 'Kutipan Sewa Masuk (RM)' : 'Rent Collection (RM)')}
                          </h3>
                        </div>
                        <p className="text-[0.8125rem] text-slate-500 dark:text-stone-400 mt-0.5">
                          {isMs ? '4 bulan terkini' : 'Last 4 months'}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setAdminTab('bookings')}
                        className={`text-xs font-semibold hover:underline cursor-pointer ${adminTheme.accentTextClass}`}
                      >
                        {isMs ? 'Urus Sewaan' : 'Manage Rent'}
                      </button>
                    </div>

                    <div className="p-4 sm:p-5 flex-1 flex flex-col justify-center">
                      {!hasMonthlyRentCollection ? (
                        <div className="min-h-[220px] flex flex-col items-center justify-center py-4 text-center space-y-2.5">
                          <EmptyStateSvgArtwork variant="ledger" role="admin" />
                          <p className="text-sm font-bold text-slate-900 dark:text-[#F5F2EC]">
                            {isMs ? 'Belum Ada Kutipan Lunas' : 'No Settled Rent Yet'}
                          </p>
                          <p className="text-[0.8125rem] text-slate-600 dark:text-stone-400 max-w-xs mx-auto">
                            {isMs
                              ? 'Kutipan sewa bulanan akan dipaparkan selepas bayaran kontrak kiosk disahkan.'
                              : 'Monthly rent collection appears once kiosk rental payments are confirmed.'}
                          </p>
                          <button
                            type="button"
                            onClick={() => setAdminTab('bookings')}
                            className={`mt-1 px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${adminTheme.primaryButtonClass}`}
                          >
                            {isMs ? 'Semak Tempahan' : 'Review Bookings'}
                          </button>
                        </div>
                      ) : (
                        <div className="relative h-[220px] w-full min-w-0 [&_.recharts-cartesian-axis-tick_text]:fill-slate-600 dark:[&_.recharts-cartesian-axis-tick_text]:fill-stone-300">
                          <ResponsiveContainer width="100%" height={220} minWidth={0} initialDimension={{ width: 460, height: 220 }}>
                            <BarChart
                              data={monthlyRentCollectionBars}
                              barCategoryGap="24%"
                              margin={{ top: 24, right: 12, left: 0, bottom: 4 }}
                              onClick={() => setAdminTab('bookings')}
                            >
                              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(168, 162, 158, 0.2)" />
                              <XAxis
                                dataKey="label"
                                tick={{ fontSize: 12.5, fontWeight: 600 }}
                                axisLine={false}
                                tickLine={false}
                              />
                              <YAxis
                                width={54}
                                domain={[0, (dataMax: number) => Math.max(dataMax, 150)]}
                                allowDecimals={false}
                                tick={{ fontSize: 11.5, fontWeight: 500 }}
                                axisLine={false}
                                tickLine={false}
                                tickFormatter={(val) => `RM${val}`}
                              />
                              <Bar
                                dataKey="amount"
                                fill={adminTheme.chartPrimary}
                                radius={[8, 8, 0, 0]}
                                maxBarSize={56}
                                minPointSize={(val) => (Number(val) > 0 ? 6 : 0)}
                                className="cursor-pointer"
                                isAnimationActive={!prefersReducedMotion}
                                animationDuration={620}
                                shape={(barProps: unknown) => (
                                  <AnimatedShimmerBar
                                    {...(barProps as AnimatedShimmerBarProps)}
                                    radius={8}
                                    reducedMotion={prefersReducedMotion}
                                  />
                                )}
                              >
                                <LabelList
                                  dataKey="amount"
                                  position="top"
                                  formatter={(val: unknown) => {
                                    const num = Number(val);
                                    return num > 0 ? `RM ${num.toLocaleString()}` : 'RM 0';
                                  }}
                                  className="fill-slate-800 dark:fill-stone-200 font-mono"
                                  style={{ fontSize: 11.5, fontWeight: 700 }}
                                />
                              </Bar>
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Graf Baharu 2 Admin: Corong Kelulusan Semasa (4 Bar Mendatar) */}
                  <div
                    style={{ '--stagger': 6 } as React.CSSProperties}
                    className={`animate-dashboard-card min-w-0 rounded-2xl border backdrop-blur-xs overflow-hidden flex flex-col justify-between ${adminTheme.surfaceClass}`}
                  >
                    <div className={`px-5 py-3.5 border-b flex flex-wrap items-center justify-between gap-2 ${adminTheme.dividerClass}`}>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2.5">
                          <CardHeaderSvgEmblem kind="approvalFunnel" role="admin" className="w-8 h-8 shrink-0" />
                          <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-[#F5F2EC] tracking-tight truncate">
                            {isMs ? 'Corong Kelulusan Semasa' : 'Current Approval Funnel'}
                          </h3>
                        </div>
                        <p className="text-[0.8125rem] text-slate-500 dark:text-stone-400 mt-0.5">
                          {isMs ? 'Ringkasan peringkat kelulusan' : 'Approval stage overview'}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setAdminTab('programs')}
                        className={`text-xs font-semibold hover:underline cursor-pointer ${adminTheme.accentTextClass}`}
                      >
                        {isMs ? 'Buka Geran' : 'Open Grants'}
                      </button>
                    </div>

                    <div className="p-4 sm:p-5 flex-1 flex flex-col justify-center">
                      {!hasApprovalFunnelData ? (
                        <div className="min-h-[220px] flex flex-col items-center justify-center py-4 text-center space-y-2.5">
                          <EmptyStateSvgArtwork variant="grant" role="admin" />
                          <p className="text-sm font-bold text-slate-900 dark:text-[#F5F2EC]">
                            {isMs ? 'Belum Ada Permohonan' : 'No Applications Yet'}
                          </p>
                          <p className="text-[0.8125rem] text-slate-600 dark:text-stone-400 max-w-xs mx-auto">
                            {isMs
                              ? 'Peringkat corong kelulusan akan terisi apabila permohonan kiosk atau geran masuk.'
                              : 'Funnel stages populate as kiosk and grant applications arrive.'}
                          </p>
                        </div>
                      ) : (
                        <div className="relative h-[220px] w-full min-w-0 [&_.recharts-cartesian-axis-tick_text]:fill-slate-700 dark:[&_.recharts-cartesian-axis-tick_text]:fill-stone-200">
                          <ResponsiveContainer width="100%" height={220} minWidth={0} initialDimension={{ width: 460, height: 220 }}>
                            <BarChart
                              layout="vertical"
                              data={approvalFunnelBars}
                              margin={{ top: 8, right: 48, left: 4, bottom: 8 }}
                            >
                              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="rgba(168, 162, 158, 0.2)" />
                              <XAxis
                                type="number"
                                hide
                                domain={[0, (dataMax: number) => Math.max(dataMax, 4)]}
                              />
                              <YAxis
                                type="category"
                                dataKey="label"
                                width={132}
                                axisLine={false}
                                tickLine={false}
                                tick={{ fontSize: 12.5, fontWeight: 600 }}
                              />
                              <Bar
                                dataKey="count"
                                barSize={22}
                                radius={[0, 8, 8, 0]}
                                minPointSize={6}
                                className="cursor-pointer"
                                isAnimationActive={!prefersReducedMotion}
                                animationDuration={650}
                                animationEasing="ease-out"
                                shape={(barProps: unknown) => (
                                  <AnimatedShimmerBar
                                    {...(barProps as AnimatedShimmerBarProps)}
                                    radius={8}
                                    orientation="horizontal"
                                    reducedMotion={prefersReducedMotion}
                                  />
                                )}
                                onClick={(entry) => {
                                  const payload = entry as unknown as {
                                    targetTab?: AdminSubTab;
                                    payload?: { targetTab?: AdminSubTab };
                                  };
                                  const nextTab = payload?.targetTab ?? payload?.payload?.targetTab;
                                  if (nextTab) {
                                    setAdminTab(nextTab);
                                  }
                                }}
                              >
                                {approvalFunnelBars.map((stage) => (
                                  <Cell key={stage.key} fill={stage.color} />
                                ))}
                                <LabelList
                                  dataKey="count"
                                  position="right"
                                  className="fill-slate-900 dark:fill-[#F5F2EC] font-mono"
                                  style={{ fontSize: 12.5, fontWeight: 700 }}
                                />
                              </Bar>
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* 2. Dua Lajur Seimbang: Ringkasan Operasi & Kutipan Sewa (Kiri) + Barisan Kelulusan 1-Klik Bersepadu (Kanan) */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5 items-stretch">
                  {/* Lajur Kiri: Ringkasan Operasi & Kutipan Sewa Kelantan */}
                  <div
                    style={{ '--stagger': 5 } as React.CSSProperties}
                    className={`animate-dashboard-card relative min-w-0 h-full rounded-2xl border backdrop-blur-xs overflow-hidden transition-all duration-200 flex flex-col justify-start ${adminTheme.surfaceClass}`}
                  >
                    <div className={`px-4 py-3.5 border-b flex flex-wrap items-center justify-between gap-2 ${adminTheme.dividerClass}`}>
                      <div className="flex items-center gap-2.5 min-w-0">
                        <CardHeaderSvgEmblem kind="operationsSummary" role="admin" className="w-8 h-8 shrink-0" />
                        <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-[#F5F2EC] tracking-tight truncate">
                          {selectedDistrictFilter
                            ? (isMs ? `Operasi & Sewaan · ${selectedDistrictFilter}` : `Operations & Rent · ${selectedDistrictFilter}`)
                            : (isMs ? 'Ringkasan Operasi & Kutipan Sewa' : 'Operations & Rent Collection Summary')}
                        </h3>
                      </div>
                      {selectedDistrictFilter && (
                        <button
                          type="button"
                          onClick={() => setSelectedDistrictFilter(null)}
                          className={`text-xs font-semibold hover:underline cursor-pointer ${adminTheme.accentTextClass}`}
                        >
                          {isMs ? 'Semua Daerah' : 'All Districts'}
                        </button>
                      )}
                    </div>

                    {/* Baris 1: 3 Kolum Kewangan & Kontrak */}
                    <div className={`grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x ${adminTheme.dividerClass} border-b`}>
                      <div className="px-5 py-4 flex flex-col gap-1.5 min-w-0">
                        <div className="text-xs font-medium text-slate-500 dark:text-stone-400 leading-snug">
                          {isMs ? 'Sewa Lunas' : 'Paid Rent'}
                        </div>
                        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                          <span className="text-base sm:text-lg font-bold font-mono tabular-nums whitespace-nowrap leading-snug">
                            <LivingNumber value={`RM ${paidRentRm.toLocaleString(isMs ? 'ms-MY' : 'en-MY')}`} tone="emerald" durationMs={520} />
                          </span>
                          {scopedApprovedBookings.length > 0 && paidScopedBookings.length > 0 && paidScopedBookings.length < scopedApprovedBookings.length && (
                            <span className="text-xs font-mono text-slate-500 dark:text-stone-400 tabular-nums leading-snug">
                              <LivingNumber value={paidScopedBookings.length} role="admin" durationMs={460} />{' '}
                              {isMs ? 'akaun lunas' : 'accounts settled'}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="px-5 py-4 flex flex-col gap-1.5 min-w-0">
                        <div className="text-xs font-medium text-slate-500 dark:text-stone-400 leading-snug">
                          {isMs ? 'Tunggakan Sewa' : 'Unpaid Arrears'}
                        </div>
                        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                          <span className="text-base sm:text-lg font-bold font-mono tabular-nums whitespace-nowrap leading-snug">
                            <LivingNumber
                              value={`RM ${unpaidRentRm.toLocaleString(isMs ? 'ms-MY' : 'en-MY')}`}
                              tone={unpaidRentRm > 0 ? 'amber' : 'admin'}
                              durationMs={520}
                            />
                          </span>
                          {unpaidScopedBookings.length > 0 && (
                            <span className="text-xs font-mono text-slate-500 dark:text-stone-400 tabular-nums leading-snug">
                              <LivingNumber value={unpaidScopedBookings.length} role="admin" durationMs={460} /> {isMs ? 'akaun' : 'accts'}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="px-5 py-4 flex flex-col gap-1.5 min-w-0">
                        <div className="text-xs font-medium text-slate-500 dark:text-stone-400 leading-snug">
                          {isMs ? 'Sewa Tapak Kosong' : 'Vacant Kiosk Value'}
                        </div>
                        <div className="flex flex-col gap-1">
                          <span className="text-base sm:text-lg font-bold font-mono tabular-nums leading-snug">
                            <LivingNumber value={`RM ${vacantPotentialRm.toLocaleString(isMs ? 'ms-MY' : 'en-MY')}`} role="admin" highlight="primary" durationMs={520} />{' '}
                            <span className="text-xs font-medium text-slate-600 dark:text-stone-300">{isMs ? 'sebulan' : 'monthly'}</span>
                          </span>
                          {expiringWithin14DaysCount > 0 && (
                            <span className="text-xs font-mono text-slate-500 dark:text-stone-400 tabular-nums leading-snug">
                              <LivingNumber value={expiringWithin14DaysCount} role="admin" durationMs={460} /> {isMs ? 'tamat dalam 14 hari' : 'ending in 14d'}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Baris 2: 2 Lajur Terbuka Berpembahagi Tengah */}
                    <div className={`grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x ${adminTheme.dividerClass} flex-1`}>
                      <div className="p-5 flex flex-col justify-start gap-3">
                        <div className="flex flex-wrap items-center justify-between gap-2.5">
                          <span className="text-sm font-semibold text-slate-900 dark:text-[#F5F2EC] leading-snug">
                            {isMs ? 'Daerah Ada Kiosk Kosong' : 'Districts With Vacancies'}
                          </span>
                          <button
                            type="button"
                            onClick={() => setAdminTab('slots')}
                            className={`text-[0.8125rem] font-semibold hover:underline inline-flex items-center gap-1 cursor-pointer shrink-0 ${adminTheme.accentTextClass}`}
                          >
                            <span>{isMs ? 'Urus Kiosk' : 'Manage Kiosks'}</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {availableDistricts.length > 0 ? (
                          <div className="flex flex-wrap gap-2">
                            {availableDistricts.map((d) => {
                              const isSelectedChip = selectedDistrictFilter === d.fullName;
                              return (
                                <button
                                  key={d.fullName}
                                  type="button"
                                  onClick={() =>
                                    setSelectedDistrictFilter(prev =>
                                      prev === d.fullName ? null : (d.fullName as KelantanDistrict)
                                    )
                                  }
                                  className={`px-3 py-1.5 rounded-xl border text-[0.8125rem] font-medium inline-flex items-center gap-2 transition-colors cursor-pointer ${
                                    isSelectedChip
                                      ? adminTheme.segmentedActiveClass
                                      : `${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass} text-slate-800 dark:text-[#F5F2EC] hover:border-[#9A5628] dark:hover:border-[#D98A4E]`
                                  }`}
                                >
                                  <span>{d.fullName}</span>
                                  <span className={`font-mono font-bold tabular-nums ${isSelectedChip ? '' : adminTheme.accentStrongTextClass}`}>
                                    {d.tersedia}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        ) : (
                          <p className="text-[0.8125rem] text-slate-600 dark:text-stone-400 leading-relaxed">
                            {isMs
                              ? 'Semua unit kiosk di seluruh Kelantan telah penuh disewa buat masa ini.'
                              : 'All kiosk units across Kelantan are fully occupied right now.'}
                          </p>
                        )}
                      </div>

                      <div className="p-5 flex flex-col justify-start gap-3">
                        <div className="flex flex-wrap items-center justify-between gap-2.5">
                          <span className="text-sm font-semibold text-slate-900 dark:text-[#F5F2EC] leading-snug">
                            {isMs ? 'Aduan Kerosakan & Semakan' : 'Top Fault & Review Load'}
                          </span>
                          <button
                            type="button"
                            onClick={() => setAdminTab('bookings')}
                            className={`text-[0.8125rem] font-semibold hover:underline inline-flex items-center gap-1 cursor-pointer shrink-0 ${adminTheme.accentTextClass}`}
                          >
                            <span>{isMs ? 'Semak' : 'Review'}</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="space-y-2.5">
                          <PortalLinearProgress
                            value={scopedOccupancyRate}
                            role="admin"
                            variant="detailed"
                            showMilestones
                            label={isMs ? 'Bilangan Kiosk Diisi' : 'Kiosks Occupied'}
                            valueText={
                              <span className="font-mono font-bold text-slate-900 dark:text-[#F5F2EC] tabular-nums">
                                <LivingNumber value={scopedOccupiedCount} role="admin" highlight="primary" durationMs={480} />{' '}
                                {isMs ? 'unit aktif' : 'active'}
                              </span>
                            }
                            ariaLabel={isMs ? 'Kadar pengisian kiosk' : 'Kiosk occupancy rate'}
                          />
                          {topFaultEntry && (
                            <p className="text-xs text-slate-600 dark:text-stone-300">
                              {isMs
                                ? `Kerosakan tertinggi: ${topFaultEntry[0]} (${topFaultEntry[1]} tiket)`
                                : `Top fault category: ${topFaultEntry[0]} (${topFaultEntry[1]} tickets)`}
                            </p>
                          )}
                          {scopedPendingBookingsCount + pendingGrantsCount > 0 && (
                            <p className="text-xs text-slate-500 dark:text-stone-400 tabular-nums">
                              {scopedPendingBookingsCount + pendingGrantsCount}{' '}
                              {isMs ? 'permohonan menunggu semakan.' : 'applications awaiting review.'}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Lajur Kanan: Barisan Kelulusan 1-Klik Bersepadu */}
                  <div
                    style={{ '--stagger': 6 } as React.CSSProperties}
                    className={`animate-dashboard-card relative min-w-0 h-full rounded-2xl border backdrop-blur-xs overflow-hidden transition-all duration-200 flex flex-col justify-between ${adminTheme.surfaceClass}`}
                  >
                    <div>
                      <div className={`px-4 py-3.5 border-b flex flex-wrap items-center justify-between gap-2 ${adminTheme.dividerClass}`}>
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Activity className={`w-4.5 h-4.5 shrink-0 ${adminTheme.accentTextClass}`} />
                          <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-[#F5F2EC] tracking-tight truncate">
                            {isMs ? 'Senarai Menunggu Kelulusan' : 'Pending Approvals'}
                          </h3>
                        </div>
                        <span className="font-mono text-xs font-bold tabular-nums text-slate-600 dark:text-stone-300">
                          {unifiedApprovalItems.length} {isMs ? 'item' : 'items'}
                        </span>
                      </div>

                      <div className={`divide-y ${adminTheme.dividerClass} px-4 sm:px-5`}>
                        {unifiedApprovalItems.slice(0, 5).map((item) => (
                          <div
                            key={item.uid}
                            className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                          >
                            <div className="min-w-0 flex-1 space-y-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className={`text-[11px] font-semibold uppercase tracking-wide ${adminTheme.accentStrongTextClass}`}>
                                  {item.categoryLabel}
                                </span>
                                {item.isSlaOverdue && (
                                  <span className="text-[11px] font-mono font-bold text-rose-700 dark:text-rose-400">
                                    &middot; {isMs ? `Tertunggak ${item.ageDays} Hari` : `Overdue ${item.ageDays} Days`}
                                  </span>
                                )}
                              </div>
                              <div className="text-sm font-semibold text-slate-900 dark:text-[#F5F2EC] truncate">
                                {item.title}
                              </div>
                              <div className="text-xs text-slate-500 dark:text-stone-400 truncate">
                                {item.subtitle}
                              </div>
                            </div>

                            <button
                              type="button"
                              disabled={oneClickBusyId === item.uid}
                              onClick={() => void item.onOneClick()}
                              className={`px-3 py-1.5 rounded-xl text-xs font-semibold shrink-0 cursor-pointer disabled:opacity-60 ${adminTheme.primaryButtonClass}`}
                            >
                              {oneClickBusyId === item.uid
                                ? (isMs ? 'Memproses...' : 'Processing...')
                                : item.actionLabel}
                            </button>
                          </div>
                        ))}

                        {unifiedApprovalItems.length === 0 && (
                          <div className="py-10 text-center space-y-1.5">
                            <CheckCircle2 className="w-6 h-6 mx-auto text-emerald-600 dark:text-emerald-400" />
                            <p className="text-sm font-semibold text-slate-900 dark:text-[#F5F2EC]">
                              {isMs ? 'Tiada Permohonan Tertunggak' : 'No Pending Applications'}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-stone-400">
                              {isMs
                                ? 'Semua permohonan kiosk, geran disokong mentor, perniagaan baharu dan aduan telah diselesaikan.'
                                : 'All kiosk bookings, endorsed grants, new businesses, and tickets are up to date.'}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className={`px-4 py-2.5 border-t flex flex-wrap items-center justify-between gap-2 text-xs ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
                      <span className="text-slate-600 dark:text-stone-300">
                        {isMs ? 'Sesi mentor aktif:' : 'Active mentorship sessions:'}{' '}
                        <strong className="font-mono tabular-nums text-slate-900 dark:text-[#F5F2EC]">{mentorshipRegistrations.length}</strong>
                      </span>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setAdminTab('bookings')}
                          className={`font-semibold hover:underline cursor-pointer ${adminTheme.accentTextClass}`}
                        >
                          {isMs ? 'Tempahan' : 'Bookings'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setAdminTab('businesses')}
                          className={`font-semibold hover:underline cursor-pointer ${adminTheme.accentTextClass}`}
                        >
                          {isMs ? 'Perniagaan' : 'Businesses'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setAdminTab('mentors')}
                          className={`font-semibold hover:underline cursor-pointer ${adminTheme.accentTextClass}`}
                        >
                          {isMs ? 'Mentor' : 'Mentors'}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Collapsible Ecosystem Report Section Across All User Types */}
            {adminTab === 'queue' && (
              <div className={`rounded-2xl border backdrop-blur-xs overflow-hidden ${adminTheme.surfaceClass}`}>
                <button
                  type="button"
                  onClick={() => setShowEcosystemReport(prev => !prev)}
                  className="w-full px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:opacity-90 cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <FileText className={`w-4.5 h-4.5 shrink-0 ${adminTheme.accentTextClass}`} />
                    <div className="min-w-0">
                      <span className="text-sm sm:text-base font-bold text-slate-900 dark:text-[#F5F2EC] block truncate">
                        {isMs ? 'Laporan Ekosistem Mengikut Segmen Pengguna' : 'Ecosystem Report by User Segment'}
                      </span>
                      <span className="text-xs text-slate-500 dark:text-stone-400">
                        {isMs
                          ? 'Buka untuk melihat ringkasan Usahawan Belia, Mentor, Pentadbir & B2B'
                          : 'Expand to view Youth Entrepreneurs, Mentors, Admin & B2B breakdown'}
                      </span>
                    </div>
                  </div>
                  <span className={`inline-flex items-center gap-1 text-xs font-semibold shrink-0 ${adminTheme.accentTextClass}`}>
                    <span>{showEcosystemReport ? (isMs ? 'Tutup' : 'Collapse') : (isMs ? 'Lihat Laporan' : 'Expand Report')}</span>
                    {showEcosystemReport ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </span>
                </button>

                {showEcosystemReport && (
                  <div className={`p-4 border-t ${adminTheme.dividerClass}`}>
                    <UserTypeReportSection
                      businesses={safeBusinesses}
                      bookings={safeBookings}
                      grantApplications={grantApplications || []}
                      mentors={mentors}
                      mentorshipRegistrations={mentorshipRegistrations}
                      maintenanceTickets={maintenanceTickets || []}
                      programs={safePrograms}
                      newsItems={newsItems}
                      communityPosts={communityPosts}
                      portalSettings={portalSettings}
                    />
                  </div>
                )}
              </div>
            )}
          </>
        );
      })()}

      {/* TAB 0: ADVANCED 1-CLICK APPROVAL QUEUE & AUDIT EXPORTS */}
      {(adminTab === 'queue' || adminTab === 'sync') && (
        <AdminApprovalQueue
          bookings={safeBookings}
          grantApplications={grantApplications || []}
          grantEndorsements={grantEndorsements || []}
          slots={safeSlots}
          maintenanceTickets={maintenanceTickets || []}
          onApproveBooking={async (bId, notes) => {
            const b = safeBookings.find(x => x.id === bId);
            if (b) await handleApproveBooking({ ...b, adminNotes: notes });
          }}
          onRejectBooking={async (bId, notes) => {
            const b = safeBookings.find(x => x.id === bId);
            if (b) await handleRejectBooking({ ...b, adminNotes: notes });
          }}
          onApproveGrant={async (gId, notes) => {
            const targetGrant = (grantApplications || []).find(g => g.id === gId);
            if (!targetGrant?.mentorEndorsed) {
              showToast(
                isMs
                  ? 'Permohonan geran ini wajib menerima sokongan Mentor dahulu sebelum diluluskan.'
                  : 'This grant application requires Mentor endorsement before approval.',
                'warning'
              );
              return;
            }
            try {
              await updateGrantApplicationStatus(gId, 'approved', notes, targetGrant);
              emitAdminOrMentorNotification({
                title: isMs
                  ? `Geran Belia Diluluskan: ${targetGrant.grantAmount}`
                  : `Youth Grant Approved: ${targetGrant.grantAmount}`,
                message: isMs
                  ? `Tahniah! Permohonan ${targetGrant.programTitle} bagi ${targetGrant.businessName} telah diluluskan rasmi.`
                  : `Congratulations! The ${targetGrant.programTitle} application for ${targetGrant.businessName} has been officially approved.`,
                type: 'grant',
                senderRole: 'admin',
                targetRole: 'youth',
                targetUserId: targetGrant.applicantId,
                sender: isMs ? 'Admin K-Belia' : 'K-Belia Admin',
                actionTab: 'merchant'
              });
              confetti({ particleCount: 50 });
              onRefresh();
            } catch (err: any) {
              if (err?.message === 'MENTOR_ENDORSEMENT_REQUIRED') {
                showToast(
                  isMs
                    ? 'Permohonan geran ini belum disokong oleh Mentor.'
                    : 'This grant application has not been endorsed by a Mentor yet.',
                  'warning'
                );
              } else {
                showToast(
                  isMs ? 'Gagal meluluskan permohonan geran.' : 'Failed to approve grant application.',
                  'error'
                );
              }
            }
          }}
          onRejectGrant={async (gId, notes) => {
            const targetGrant = (grantApplications || []).find(g => g.id === gId);
            await updateGrantApplicationStatus(gId, 'rejected', notes, targetGrant);
            if (targetGrant) {
              emitAdminOrMentorNotification({
                title: isMs
                  ? `Status Permohonan Geran: ${targetGrant.businessName}`
                  : `Grant Application Status: ${targetGrant.businessName}`,
                message: isMs
                  ? `Permohonan ${targetGrant.programTitle} tidak dapat diluluskan. Catatan: ${notes || 'Dokumen sokongan tidak lengkap.'}`
                  : `The ${targetGrant.programTitle} application was not approved. Note: ${notes || 'Incomplete supporting documents.'}`,
                type: 'grant',
                senderRole: 'admin',
                targetRole: 'youth',
                targetUserId: targetGrant.applicantId,
                sender: isMs ? 'Admin K-Belia' : 'K-Belia Admin',
                actionTab: 'merchant'
              });
            }
            onRefresh();
          }}
          onUpdateTicketStatus={async (ticketId, status, adminNotes) => {
            const targetTicket = (maintenanceTickets || []).find(t => t.id === ticketId);
            await updateMaintenanceTicketStatus(ticketId, status, adminNotes, targetTicket);
            if (targetTicket?.ownerId) {
              const statusText = isMs
                ? status === 'resolved'
                  ? 'Diselesaikan'
                  : status === 'in_progress'
                  ? 'Sedang Dibaiki'
                  : 'Diterima'
                : status === 'resolved'
                ? 'Resolved'
                : status === 'in_progress'
                ? 'In Progress'
                : 'Received';
              emitAdminOrMentorNotification({
                title: isMs
                  ? `Kemas Kini Aduan ${targetTicket.slotCode}: ${statusText}`
                  : `Ticket Update ${targetTicket.slotCode}: ${statusText}`,
                message: isMs
                  ? `Tiket aduan fasiliti anda bagi ${targetTicket.kioskName} kini berstatus ${statusText}.`
                  : `Your facility maintenance ticket for ${targetTicket.kioskName} is now ${statusText}.`,
                type: 'kiosk',
                senderRole: 'admin',
                targetRole: 'youth',
                targetUserId: targetTicket.ownerId,
                sender: isMs ? 'Unit Teknikal & Fasiliti K-Belia' : 'K-Belia Technical & Facilities Unit',
                actionTab: 'merchant'
              });
            }
            showToast(
              isMs ? 'Status aduan fasiliti dikemaskini!' : 'Facility ticket status updated!',
              'success'
            );
            onRefresh();
          }}
          onNavigateAdminTab={setAdminTab}
          onRefresh={onRefresh}
        />
      )}

      {/* TAB 1: BOOKINGS MANAGEMENT */}
      {adminTab === 'bookings' && (
        <div key="bookings" className="space-y-4 animate-dashboard-tab">
          <WorkspaceHeaderCard
            role="admin"
            icon={<CardHeaderSvgEmblem kind="inboxAction" role="admin" className="w-8 h-8" />}
            title={isMs ? 'Permohonan Kiosk' : 'Kiosk Applications'}
            subtitle={isMs ? 'Semak cadangan perniagaan, status permohonan dan kelulusan ruang sewaan kiosk.' : 'Review business proposals, application status, and kiosk rental approvals.'}
            rightActions={
              <button
                type="button"
                onClick={() => {
                  setEditingBooking(null);
                  setIsCreatingBooking(true);
                }}
                className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors ${adminTheme.primaryButtonClass}`}
              >
                <Plus className="w-4 h-4" />
                <span>{isMs ? 'Tambah' : 'Add'}</span>
              </button>
            }
            searchValue={adminBookingSearch}
            onSearchChange={setAdminBookingSearch}
            searchPlaceholder={isMs ? 'Cari pemohon, syarikat atau kod...' : 'Search applicant, business or code...'}
            filterCount={(bookingFilter !== 'all' ? 1 : 0) + (adminBookingSortPreset !== DEFAULT_SORT_VALUE ? 1 : 0)}
            onResetFilters={() => {
              setBookingFilter('all');
              setAdminBookingSortPreset(DEFAULT_SORT_VALUE);
              setMobileBookingOpen(false);
            }}
            sortOptions={adminBookingSortOptions}
            sortValue={adminBookingSortPreset}
            onSortChange={setAdminBookingSortPreset}
            filterContent={
              <div>
                <span className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1.5">
                  {isMs ? 'Status Permohonan' : 'Application Status'}
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  {(
                    [
                      { id: 'all', label: isMs ? 'Semua' : 'All' },
                      { id: 'pending', label: isMs ? 'Menunggu' : 'Pending' },
                      { id: 'approved', label: isMs ? 'Diluluskan' : 'Approved' },
                      { id: 'rejected', label: isMs ? 'Ditolak' : 'Rejected' }
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setBookingFilter(opt.id);
                        setMobileBookingOpen(false);
                      }}
                      className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer transition-colors ${
                        bookingFilter === opt.id
                          ? adminTheme.activeMiniBtnClass
                          : adminTheme.secondaryButtonClass
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            }
          />

          {sortedBookings.length === 0 ? (
            <div className={`rounded-2xl border backdrop-blur-xs py-12 px-6 text-center space-y-2 ${adminTheme.surfaceClass}`}>
              <Clock className="w-10 h-10 text-stone-400 dark:text-stone-500 mx-auto" />
              <p className="text-sm font-bold text-stone-900 dark:text-[#F5F2EC] kbelia-trim">
                {isMs ? 'Tiada Permohonan Dalam Kategori Ini' : 'No Applications in This Category'}
              </p>
              {(adminBookingSearch || bookingFilter !== 'all' || adminBookingSortPreset !== DEFAULT_SORT_VALUE) && (
                <button
                  type="button"
                  onClick={() => {
                    setAdminBookingSearch('');
                    setBookingFilter('all');
                    setAdminBookingSortPreset(DEFAULT_SORT_VALUE);
                  }}
                  className={`mt-1 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border cursor-pointer ${adminTheme.secondaryButtonClass}`}
                >
                  {isMs ? 'Reset' : 'Reset'}
                </button>
              )}
            </div>
          ) : (
            <GoogleWorkspaceSplitPane
              role="admin"
              mobileOpen={mobileBookingOpen && Boolean(selectedBooking)}
              onMobileClose={() => setMobileBookingOpen(false)}
              mobileTitle={selectedBooking ? `${selectedBooking.slotCode} · ${selectedBooking.businessName}` : undefined}
              leftHeader={
                <div className={`px-4 py-2.5 border-b flex items-center justify-between text-xs font-semibold text-stone-600 dark:text-stone-300 ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
                  <span>
                    {sortedBookings.length} {isMs ? 'permohonan sewaan' : 'rental applications'}
                  </span>
                  {(adminBookingSearch || bookingFilter !== 'all' || adminBookingSortPreset !== DEFAULT_SORT_VALUE) && (
                    <button
                      type="button"
                      onClick={() => {
                        setAdminBookingSearch('');
                        setBookingFilter('all');
                        setAdminBookingSortPreset(DEFAULT_SORT_VALUE);
                      }}
                      className={`font-bold hover:underline cursor-pointer ${adminTheme.accentTextClass}`}
                    >
                      {isMs ? 'Reset' : 'Reset'}
                    </button>
                  )}
                </div>
              }
              leftContent={adminBookingsPagination.paginatedItems.map((b) => {
                const isSelected = selectedBooking?.id === b.id;
                const isKioskActive = b.status === 'approved' && Boolean(b.tenancySigned) && b.paymentStatus === 'paid';
                const statusLabel =
                  b.status === 'approved'
                    ? isKioskActive
                      ? (isMs ? 'Aktif' : 'Active')
                      : (isMs ? 'Ditempah' : 'Reserved')
                    : localizeApprovalStatus(b.status, language);
                const statusColor =
                  b.status === 'approved'
                    ? isKioskActive
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-amber-700 dark:text-amber-300'
                    : b.status === 'rejected'
                    ? 'text-rose-700 dark:text-rose-400'
                    : b.status === 'cancelled'
                    ? 'text-stone-500 dark:text-stone-400'
                    : 'text-amber-700 dark:text-amber-300';

                return (
                  <div
                    key={b.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      setSelectedBookingId(b.id);
                      setMobileBookingOpen(true);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedBookingId(b.id);
                        setMobileBookingOpen(true);
                      }
                    }}
                    className={`px-4 py-3.5 cursor-pointer transition-colors flex items-start gap-3 ${
                      isSelected ? getWorkspaceActiveRowClass('admin') : adminTheme.rowHoverClass
                    }`}
                  >
                    <div className={`w-12 h-12 rounded-xl overflow-hidden border shrink-0 ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
                      <PortalImage
                        src={resolveBookingKioskImage(b, safeSlots)}
                        alt={isMs ? `Reka bentuk kiosk ${b.slotName}` : `Kiosk layout ${b.slotName}`}
                        fallbackType="kiosk"
                        fallbackLabel={b.slotCode}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-bold text-stone-900 dark:text-[#F5F2EC] leading-snug truncate kbelia-trim">
                          {b.slotCode} · {b.businessName}
                        </p>
                        <span className={`text-[11px] font-bold shrink-0 ${statusColor}`}>
                          {statusLabel}
                        </span>
                      </div>
                      <p className="text-xs text-stone-600 dark:text-stone-400 truncate tabular-nums">
                        {b.applicantName} · {b.hubLocation} · {b.durationMonths} {isMs ? 'bln' : 'mo'}
                      </p>
                    </div>
                  </div>
                );
              })}
              leftFooter={
                <PaginationBar
                  currentPage={adminBookingsPagination.currentPage}
                  totalItems={adminBookingsPagination.totalItems}
                  itemsPerPage={7}
                  onPageChange={adminBookingsPagination.setCurrentPage}
                  itemLabel={isMs ? 'permohonan sewaan' : 'rental applications'}
                  accent="amber"
                />
              }
              rightContent={
                selectedBooking ? (
                  <div>
                    <SidePreviewHeader
                      role="admin"
                      media={
                        <div className={`w-14 h-14 rounded-xl overflow-hidden border ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
                          <PortalImage
                            src={resolveBookingKioskImage(selectedBooking, safeSlots)}
                            alt={isMs ? `Reka bentuk kiosk ${selectedBooking.slotName}` : `Kiosk layout ${selectedBooking.slotName}`}
                            fallbackType="kiosk"
                            fallbackLabel={selectedBooking.slotCode}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      }
                      title={`${selectedBooking.slotCode} · ${selectedBooking.businessName}`}
                      status={
                        <span
                          className={`px-2.5 py-0.5 rounded-lg text-[11px] font-bold ${
                            selectedBooking.status === 'approved'
                              ? (selectedBooking.tenancySigned && selectedBooking.paymentStatus === 'paid'
                                  ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400'
                                  : 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300')
                              : selectedBooking.status === 'rejected'
                              ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400'
                              : selectedBooking.status === 'cancelled'
                              ? 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400'
                              : adminTheme.activeNavClass
                          }`}
                        >
                          {selectedBooking.status === 'approved'
                            ? (selectedBooking.tenancySigned && selectedBooking.paymentStatus === 'paid'
                                ? (isMs ? 'Aktif' : 'Active')
                                : (isMs ? 'Ditempah' : 'Reserved'))
                            : localizeApprovalStatus(selectedBooking.status, language)}
                        </span>
                      }
                      subtitle={selectedBooking.slotName}
                      meta={
                        <>
                          <span>
                            {localizeBusinessCategory(
                              formatBusinessCategory(selectedBooking.businessCategory),
                              language
                            )}
                          </span>
                          <span>·</span>
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5" />
                            {selectedBooking.hubLocation}
                          </span>
                        </>
                      }
                      actions={
                        <ActionButtonGroup
                          roleOverride="admin"
                          primaryActions={[
                            {
                              label: isMs ? 'Luluskan' : 'Approve',
                              icon: <CheckCircle2 className="w-3.5 h-3.5" />,
                              tone: 'primary',
                              disabled: loading || selectedBooking.status === 'approved',
                              onClick: () => handleApproveBooking(selectedBooking)
                            },
                            {
                              label: isMs ? 'Tolak' : 'Reject',
                              icon: <XCircle className="w-3.5 h-3.5" />,
                              tone: 'danger',
                              disabled: loading || selectedBooking.status === 'rejected',
                              onClick: () => handleRejectBooking(selectedBooking)
                            },
                            ...(selectedBooking.status !== 'pending'
                              ? [
                                  {
                                    label: isMs ? 'Set Menunggu' : 'Set Pending',
                                    icon: <Clock className="w-3.5 h-3.5" />,
                                    tone: 'secondary' as const,
                                    disabled: loading,
                                    onClick: () => handleDirectAdminBookingStatus(selectedBooking, 'pending')
                                  }
                                ]
                              : [])
                          ]}
                          onEdit={() => {
                            setIsCreatingBooking(false);
                            setEditingBooking(selectedBooking);
                          }}
                          editLabel={isMs ? 'Sunting Rekod' : 'Edit Record'}
                          onDelete={() =>
                            confirmDelete({
                              itemName: `${selectedBooking.businessName} (${selectedBooking.slotCode})`,
                              itemType: isMs ? 'Permohonan Sewaan Kiosk' : 'Kiosk Rental Application',
                              onConfirm: () => handleDeleteAdminBooking(selectedBooking)
                            })
                          }
                          deleteLabel={isMs ? 'Padam Rekod' : 'Delete Record'}
                        />
                      }
                    />

                    <div className="p-4 sm:p-5 space-y-4">
                      {selectedBooking.status === 'approved' && (
                        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                          <span className={`px-2.5 py-1 rounded-lg border ${selectedBooking.tenancySigned ? 'bg-emerald-50/70 border-emerald-200 text-emerald-700 dark:bg-emerald-950/30 dark:border-emerald-800/60 dark:text-emerald-300' : 'bg-amber-50/70 border-amber-200 text-amber-700 dark:bg-amber-950/30 dark:border-amber-800/60 dark:text-amber-300'}`}>
                            {selectedBooking.tenancySigned
                              ? (isMs ? 'Perjanjian: ✓' : 'Agreement: ✓')
                              : (isMs ? 'Perjanjian: Belum' : 'Agreement: Pending')}
                          </span>
                          <span className={`px-2.5 py-1 rounded-lg border ${selectedBooking.paymentStatus === 'paid' ? 'bg-emerald-50/70 border-emerald-200 text-emerald-700 dark:bg-emerald-950/30 dark:border-emerald-800/60 dark:text-emerald-300' : 'bg-amber-50/70 border-amber-200 text-amber-700 dark:bg-amber-950/30 dark:border-amber-800/60 dark:text-amber-300'}`}>
                            {selectedBooking.paymentStatus === 'paid'
                              ? (isMs ? 'Bayaran: ✓' : 'Payment: ✓')
                              : (isMs ? 'Bayaran: Belum' : 'Payment: Unpaid')}
                          </span>
                        </div>
                      )}

                      <SidePreviewMetricsStrip
                        role="admin"
                        columns={3}
                        items={[
                          { label: isMs ? 'Pemohon' : 'Applicant', value: selectedBooking.applicantName },
                          {
                            label: isMs ? 'E-mel dan Telefon' : 'Email & Phone',
                            value: `${selectedBooking.applicantEmail || '-'} · ${selectedBooking.applicantPhone || '-'}`,
                            mono: true
                          },
                          {
                            label: isMs ? 'Tempoh & Tarikh Mula' : 'Duration & Start Date',
                            value: isMs
                              ? `${selectedBooking.durationMonths} Bulan (Mulai ${selectedBooking.startDate})`
                              : `${selectedBooking.durationMonths} Months (From ${selectedBooking.startDate})`
                          }
                        ]}
                      />

                      {selectedBooking.pitchNotes && (
                        <div className={`p-4 rounded-xl border space-y-1.5 ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
                          <span className="text-[11px] kbelia-small-caps text-stone-500 dark:text-stone-400 block">
                            {isMs ? 'Cadangan Pitching Usahawan' : 'Entrepreneur Pitch Proposal'}
                          </span>
                          <p className="text-sm text-stone-800 dark:text-stone-200 leading-relaxed whitespace-pre-line">
                            {selectedBooking.pitchNotes}
                          </p>
                        </div>
                      )}

                      {selectedBooking.status === 'pending' && (
                        <div className={`p-4 rounded-xl border space-y-3 ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
                          <div>
                            <label className="block text-xs kbelia-small-caps text-stone-600 dark:text-stone-300 mb-1.5">
                              {isMs ? 'Catatan Pentadbir' : 'Administrator Notes'}
                            </label>
                            <input
                              type="text"
                              placeholder={isMs ? 'Masukkan catatan pentadbir' : 'Enter administrator notes'}
                              value={reviewNoteInput[selectedBooking.id] || ''}
                              onChange={(e) =>
                                setReviewNoteInput({ ...reviewNoteInput, [selectedBooking.id]: e.target.value })
                              }
                              className={`w-full px-3.5 py-2 text-sm border rounded-xl focus:outline-none ${adminTheme.inputClass}`}
                            />
                          </div>
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => handleRejectBooking(selectedBooking)}
                              disabled={loading}
                              className={`px-3.5 py-1.5 text-xs font-bold rounded-xl cursor-pointer ${adminTheme.dangerOutlineButtonClass}`}
                            >
                              {isMs ? 'Tolak' : 'Reject'}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleApproveBooking(selectedBooking)}
                              disabled={loading}
                              className={`px-4 py-1.5 font-bold text-xs rounded-xl shadow-xs inline-flex items-center gap-1.5 cursor-pointer ${adminTheme.primaryButtonClass}`}
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>{isMs ? 'Lulus' : 'Approve'}</span>
                            </button>
                          </div>
                        </div>
                      )}

                      {selectedBooking.adminNotes && selectedBooking.status !== 'pending' && (
                        <div className={`p-4 rounded-xl border space-y-1 ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
                          <span className="text-[11px] kbelia-small-caps text-stone-500 dark:text-stone-400 block">
                            {isMs ? 'Catatan Pentadbir' : 'Administrator Notes'}
                          </span>
                          <p className="text-sm text-stone-800 dark:text-stone-200 leading-relaxed">
                            {selectedBooking.adminNotes}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <SidePreviewEmptyState
                    icon={<Clock className="w-10 h-10 text-stone-400" />}
                    title={isMs ? 'Tiada Permohonan Dipilih' : 'No Application Selected'}
                    description={isMs ? 'Butiran permohonan kiosk akan dipaparkan di sini.' : 'Kiosk application details will be displayed here.'}
                  />
                )
              }
            />
          )}
        </div>
      )}

      {/* TAB 2: BUSINESSES DIRECTORY MANAGEMENT */}
      {adminTab === 'businesses' && (
        <div key="businesses" className="space-y-4 animate-dashboard-tab">
          <WorkspaceHeaderCard
            role="admin"
            icon={<CardHeaderSvgEmblem kind="b2bTrade" role="admin" className="w-8 h-8" />}
            title={isMs ? 'Senarai Usahawan' : 'Registered Entrepreneurs'}
            subtitle={isMs ? 'Pantau direktori perniagaan belia, katalog produk dan status paparan awam.' : 'Monitor registered youth businesses, product catalogs, and public listing status.'}
            rightActions={
              <button
                type="button"
                onClick={() => {
                  setEditingBusiness(null);
                  setIsCreatingBusiness(true);
                }}
                className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors ${adminTheme.primaryButtonClass}`}
              >
                <Plus className="w-4 h-4" />
                <span>{isMs ? 'Tambah' : 'Add'}</span>
              </button>
            }
            searchValue={bizSearch}
            onSearchChange={setBizSearch}
            searchPlaceholder={isMs ? 'Cari perniagaan atau kategori...' : 'Search business or category...'}
            filterCount={
              (bizStatusFilter !== 'all' ? 1 : 0) +
              (bizDistrictFilter !== 'Semua' ? 1 : 0) +
              (bizSortPreset !== DEFAULT_SORT_VALUE ? 1 : 0)
            }
            onResetFilters={() => {
              setBizStatusFilter('all');
              setBizDistrictFilter('Semua');
              setBizSortPreset(DEFAULT_SORT_VALUE);
              setMobileBizOpen(false);
            }}
            sortOptions={bizSortOptions}
            sortValue={bizSortPreset}
            onSortChange={setBizSortPreset}
            filterContent={
              <>
                <div>
                  <span className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1.5">
                    {isMs ? 'Status Paparan' : 'Directory Status'}
                  </span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(
                      [
                        { id: 'all', label: isMs ? 'Semua' : 'All' },
                        { id: 'approved', label: isMs ? 'Aktif' : 'Active' },
                        { id: 'hidden', label: isMs ? 'Perlu Sah' : 'Pending Verify' },
                        { id: 'featured', label: isMs ? 'Pilihan' : 'Featured' }
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setBizStatusFilter(opt.id);
                          setMobileBizOpen(false);
                        }}
                        className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer transition-colors ${
                          bizStatusFilter === opt.id
                            ? adminTheme.activeMiniBtnClass
                            : adminTheme.secondaryButtonClass
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1.5">
                    {isMs ? 'Daerah' : 'District'}
                  </label>
                  <select
                    value={bizDistrictFilter}
                    onChange={(e) => setBizDistrictFilter(e.target.value)}
                    aria-label={isMs ? 'Tapis daerah perniagaan' : 'Filter business district'}
                    className={`w-full px-3 py-2 rounded-xl text-sm font-medium cursor-pointer focus:outline-none ${adminTheme.inputClass}`}
                  >
                    <option value="Semua">{isMs ? 'Semua Daerah' : 'All Districts'}</option>
                    {DISTRICTS.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
              </>
            }
          />

          {filteredBusinesses.length === 0 ? (
            <div className={`rounded-2xl border backdrop-blur-xs py-12 px-6 text-center space-y-2 ${adminTheme.surfaceClass}`}>
              <Store className="w-10 h-10 text-stone-400 dark:text-stone-500 mx-auto" />
              <p className="text-sm font-bold text-stone-900 dark:text-[#F5F2EC] kbelia-trim">
                {isMs
                  ? 'Tiada perniagaan sepadan dengan carian atau penapis.'
                  : 'No businesses match your search or filters.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setBizSearch('');
                  setBizStatusFilter('all');
                  setBizDistrictFilter('Semua');
                  setBizSortPreset(DEFAULT_SORT_VALUE);
                }}
                className={`mt-1 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border cursor-pointer ${adminTheme.secondaryButtonClass}`}
              >
                {isMs ? 'Reset' : 'Reset'}
              </button>
            </div>
          ) : (
            <GoogleWorkspaceSplitPane
              role="admin"
              mobileOpen={mobileBizOpen && Boolean(selectedBusiness)}
              onMobileClose={() => setMobileBizOpen(false)}
              mobileTitle={selectedBusiness?.businessName}
              leftHeader={
                <div className={`px-4 py-2.5 border-b flex items-center justify-between text-xs font-semibold text-stone-600 dark:text-stone-300 ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
                  <span>
                    {filteredBusinesses.length} {isMs ? 'perniagaan dipaparkan' : 'businesses shown'}
                  </span>
                  {(bizSearch || bizStatusFilter !== 'all' || bizDistrictFilter !== 'Semua' || bizSortPreset !== DEFAULT_SORT_VALUE) && (
                    <button
                      type="button"
                      onClick={() => {
                        setBizSearch('');
                        setBizStatusFilter('all');
                        setBizDistrictFilter('Semua');
                        setBizSortPreset(DEFAULT_SORT_VALUE);
                      }}
                      className={`font-bold hover:underline cursor-pointer ${adminTheme.accentTextClass}`}
                    >
                      {isMs ? 'Reset' : 'Reset'}
                    </button>
                  )}
                </div>
              }
              leftContent={businessesPagination.paginatedItems.map((rawBiz) => {
                const biz = localizeBusinessDisplay(rawBiz, language);
                const bizProductCount = products.filter(p => p.businessId === biz.id).length;
                const isSelected = selectedBusiness?.id === biz.id;
                return (
                  <div
                    key={biz.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      setSelectedBizId(biz.id);
                      setMobileBizOpen(true);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedBizId(biz.id);
                        setMobileBizOpen(true);
                      }
                    }}
                    className={`px-4 py-3.5 cursor-pointer transition-colors flex items-start gap-3 ${
                      isSelected ? getWorkspaceActiveRowClass('admin') : adminTheme.rowHoverClass
                    }`}
                  >
                    <img
                      src={
                        biz.logoUrl && !isLegacyAvatarUrl(biz.logoUrl)
                          ? resolveMediaUrl(biz.logoUrl)
                          : getUniqueDemoAvatarUrl({
                              id: biz.ownerId || biz.id,
                              fullName: biz.ownerName || biz.businessName,
                              role: 'user'
                            })
                      }
                      alt={biz.businessName}
                      width={80}
                      height={80}
                      loading="eager" decoding="sync"
                      className={`w-20 h-20 rounded-xl object-cover object-top border shrink-0 ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}
                    />
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-bold text-stone-900 dark:text-[#F5F2EC] leading-snug truncate kbelia-trim">
                          {biz.businessName}
                        </p>
                        <span
                          className={`text-[11px] font-bold shrink-0 ${
                            biz.isApproved ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-300'
                          }`}
                        >
                          {biz.isApproved ? (isMs ? 'Aktif' : 'Active') : (isMs ? 'Perlu Sah' : 'Pending Verify')}
                        </span>
                      </div>
                      <p className="text-xs text-stone-600 dark:text-stone-400 truncate tabular-nums">
                        {biz.ownerName} · {biz.district} · {bizProductCount} {isMs ? 'item' : 'items'}{biz.isFeatured ? (isMs ? ' · Pilihan' : ' · Featured') : ''}
                      </p>
                    </div>
                  </div>
                );
              })}
              leftFooter={
                <PaginationBar
                  currentPage={businessesPagination.currentPage}
                  totalItems={businessesPagination.totalItems}
                  itemsPerPage={7}
                  onPageChange={businessesPagination.setCurrentPage}
                  itemLabel={isMs ? 'perniagaan' : 'businesses'}
                  accent="amber"
                />
              }
              rightContent={
                selectedBusiness ? (
                  (() => {
                    const displayBiz = localizeBusinessDisplay(selectedBusiness, language);
                    const selectedBizProductCount = products.filter(p => p.businessId === selectedBusiness.id).length;
                    return (
                      <div>
                        <SidePreviewHeader
                          role="admin"
                          media={
                            <img
                              src={
                                selectedBusiness.logoUrl && !isLegacyAvatarUrl(selectedBusiness.logoUrl)
                                  ? resolveMediaUrl(selectedBusiness.logoUrl)
                                  : getUniqueDemoAvatarUrl({
                                      id: selectedBusiness.ownerId || selectedBusiness.id,
                                      fullName: selectedBusiness.ownerName || selectedBusiness.businessName,
                                      role: 'user'
                                    })
                              }
                              alt={selectedBusiness.businessName}
                              width={96}
                              height={96}
                              loading="eager" decoding="sync"
                              className={`w-24 h-24 rounded-xl object-cover object-top border ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}
                            />
                          }
                          title={displayBiz.businessName}
                          status={
                            <div className="flex items-center gap-1.5">
                              <span
                                className={`px-2.5 py-0.5 rounded-lg text-[11px] font-bold ${
                                  selectedBusiness.isApproved
                                    ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400'
                                    : 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300'
                                }`}
                              >
                                {selectedBusiness.isApproved ? (isMs ? 'Aktif' : 'Active') : (isMs ? 'Perlu Sah' : 'Pending Verify')}
                              </span>
                              {selectedBusiness.isFeatured && (
                                <span className={`px-2.5 py-0.5 rounded-lg text-[11px] font-bold ${adminTheme.activeNavClass}`}>
                                  {isMs ? 'Pilihan' : 'Featured'}
                                </span>
                              )}
                            </div>
                          }
                          subtitle={displayBiz.ownerName}
                          meta={
                            <>
                              <span>{localizeBusinessCategory(formatBusinessCategory(selectedBusiness.category), language)}</span>
                              <span>·</span>
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="w-3.5 h-3.5" />
                                {selectedBusiness.district}
                              </span>
                            </>
                          }
                          actions={
                            <ActionButtonGroup
                              roleOverride="admin"
                              primaryActions={[
                                {
                                  label: isMs ? `Produk (${selectedBizProductCount})` : `Products (${selectedBizProductCount})`,
                                  icon: <Store className="w-3.5 h-3.5" />,
                                  tone: 'primary',
                                  onClick: () => setManagingProductsBusiness(selectedBusiness)
                                },
                                {
                                  label: selectedBusiness.isApproved
                                    ? (isMs ? 'Sembunyi' : 'Hide')
                                    : (isMs ? 'Aktifkan' : 'Verify'),
                                  icon: selectedBusiness.isApproved ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />,
                                  tone: 'secondary',
                                  onClick: () => handleToggleApprovedBusiness(selectedBusiness)
                                },
                                {
                                  label: selectedBusiness.isFeatured
                                    ? (isMs ? 'Nyahpilihan' : 'Unfeature')
                                    : (isMs ? 'Pilihan' : 'Feature'),
                                  icon: <Star className="w-3.5 h-3.5" />,
                                  tone: 'secondary',
                                  onClick: () => handleToggleFeatured(selectedBusiness)
                                }
                              ]}
                              onEdit={() => {
                                setIsCreatingBusiness(false);
                                setEditingBusiness(selectedBusiness);
                              }}
                              editLabel={isMs ? 'Sunting Perniagaan' : 'Edit Business'}
                              onDelete={() =>
                                confirmDelete({
                                  itemName: selectedBusiness.businessName,
                                  itemType: isMs ? 'Senarai Perniagaan' : 'Business Listing',
                                  onConfirm: () => handleDeleteBusiness(selectedBusiness.id, selectedBusiness.businessName)
                                })
                              }
                              deleteLabel={isMs ? 'Padam Perniagaan' : 'Delete Business'}
                            />
                          }
                        />

                        <div className="p-4 sm:p-5 space-y-4">
                          {!selectedBusiness.isApproved && (
                            <div className="p-3 rounded-xl border border-amber-200 dark:border-amber-800/60 bg-amber-50/70 dark:bg-amber-950/30 flex items-center justify-between gap-3">
                              <span className="text-xs font-semibold text-amber-800 dark:text-amber-200">
                                {isMs ? 'Menunggu pengesahan direktori' : 'Pending directory verification'}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleToggleApprovedBusiness(selectedBusiness)}
                                className={`px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 shrink-0 cursor-pointer ${adminTheme.primaryButtonClass}`}
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>{isMs ? 'Sahkan Direktori' : 'Verify Listing'}</span>
                              </button>
                            </div>
                          )}

                          <SidePreviewMetricsStrip
                            role="admin"
                            columns={3}
                            items={[
                              { label: isMs ? 'Pemilik' : 'Owner', value: selectedBusiness.ownerName },
                              {
                                label: isMs ? 'Kategori' : 'Category',
                                value: localizeBusinessCategory(formatBusinessCategory(selectedBusiness.category), language)
                              },
                              { label: isMs ? 'Daerah' : 'District', value: selectedBusiness.district },
                              {
                                label: isMs ? 'No. Pendaftaran SSM' : 'SSM Reg. No.',
                                value: selectedBusiness.ssmNumber ? (
                                  <MiddleTruncate text={selectedBusiness.ssmNumber} startChars={8} endChars={5} />
                                ) : (
                                  isMs ? 'Tiada' : 'None'
                                ),
                                mono: true
                              },
                              {
                                label: isMs ? 'Katalog Produk' : 'Product Catalog',
                                value: `${selectedBizProductCount} ${isMs ? 'item' : 'items'}`,
                                accent: true
                              },
                              {
                                label: isMs ? 'Status Paparan' : 'Listing Status',
                                value: selectedBusiness.isApproved
                                  ? (isMs ? 'Aktif dalam Direktori' : 'Live in Directory')
                                  : (isMs ? 'Disembunyikan' : 'Hidden')
                              }
                            ]}
                          />
                        </div>
                      </div>
                    );
                  })()
                ) : (
                  <SidePreviewEmptyState
                    icon={<Store className="w-10 h-10 text-stone-400" />}
                    title={isMs ? 'Tiada Perniagaan Dipilih' : 'No Business Selected'}
                    description={isMs ? 'Maklumat perniagaan dan senarai produk akan dipaparkan di sini.' : 'Business details and product catalog will appear here.'}
                  />
                )
              }
            />
          )}
        </div>
      )}

      {/* TAB 3: CAPSULE SLOTS MANAGEMENT */}
      {adminTab === 'slots' && (
        <div key="slots" className="space-y-4 animate-dashboard-tab">
          <WorkspaceHeaderCard
            role="admin"
            icon={<CardHeaderSvgEmblem kind="kioskStatus" role="admin" className="w-8 h-8" />}
            title={isMs ? 'Pengurusan Slot Kiosk' : 'Kiosk Slot Management'}
            subtitle={isMs ? 'Selaraskan unit kiosk, kadar sewaan bulanan dan status ketersediaan.' : 'Manage kiosk units, monthly rental rates, and availability status.'}
            rightActions={
              <div className="flex flex-wrap items-center gap-2">
                <div className={`inline-flex items-center p-1 rounded-xl border ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
                  <button
                    type="button"
                    onClick={() => setAdminSlotsViewMode('manage')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                      adminSlotsViewMode === 'manage'
                        ? adminTheme.activeMiniBtnClass
                        : 'text-stone-600 dark:text-stone-300'
                    }`}
                  >
                    <List className="w-3.5 h-3.5" />
                    <span>{isMs ? 'Senarai Pengurusan' : 'List View'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAdminSlotsViewMode('grid')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                      adminSlotsViewMode === 'grid'
                        ? adminTheme.activeMiniBtnClass
                        : 'text-stone-600 dark:text-stone-300'
                    }`}
                  >
                    <LayoutGrid className="w-3.5 h-3.5" />
                    <span>{isMs ? 'Peta Grid Kiosk' : 'Kiosk Grid'}</span>
                  </button>
                </div>
                <button
                  type="button"
                  id="btn-admin-add-slot-toggle"
                  onClick={() => setShowSlotForm(!showSlotForm)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold shadow-xs transition-colors cursor-pointer whitespace-nowrap shrink-0 ${adminTheme.primaryButtonClass}`}
                >
                  <Building2 className="w-4 h-4" />
                  <span>{showSlotForm ? (isMs ? 'Tutup' : 'Close') : (isMs ? 'Tambah Kiosk' : 'Add Kiosk')}</span>
                </button>
              </div>
            }
            searchValue={adminSlotSearch}
            onSearchChange={setAdminSlotSearch}
            searchPlaceholder={isMs ? 'Cari kod, nama, hab atau daerah...' : 'Search code, name, hub or district...'}
            filterCount={
              (adminSlotStatusFilter !== 'all' ? 1 : 0) +
              (adminSlotDistrictFilter !== 'Semua' ? 1 : 0) +
              (adminSlotSortPreset !== DEFAULT_SORT_VALUE ? 1 : 0)
            }
            onResetFilters={() => {
              setAdminSlotStatusFilter('all');
              setAdminSlotDistrictFilter('Semua');
              setAdminSlotSortPreset(DEFAULT_SORT_VALUE);
              setMobileSlotOpen(false);
            }}
            sortOptions={adminSlotSortOptions}
            sortValue={adminSlotSortPreset}
            onSortChange={setAdminSlotSortPreset}
            filterContent={
              <>
                <div>
                  <span className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1.5">
                    {isMs ? 'Status Unit' : 'Unit Status'}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        { id: 'all', label: isMs ? 'Semua' : 'All' },
                        { id: 'available', label: isMs ? 'Tersedia' : 'Available' },
                        { id: 'occupied', label: isMs ? 'Beroperasi' : 'Occupied' },
                        { id: 'reserved', label: isMs ? 'Ditempah' : 'Reserved' },
                        { id: 'maintenance', label: isMs ? 'Selenggara' : 'Maintenance' }
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setAdminSlotStatusFilter(opt.id);
                          setMobileSlotOpen(false);
                        }}
                        className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer transition-colors ${
                          adminSlotStatusFilter === opt.id
                            ? adminTheme.activeMiniBtnClass
                            : adminTheme.secondaryButtonClass
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1.5">
                    {isMs ? 'Daerah' : 'District'}
                  </label>
                  <select
                    value={adminSlotDistrictFilter}
                    onChange={(e) => setAdminSlotDistrictFilter(e.target.value)}
                    aria-label={isMs ? 'Tapis daerah slot kapsul' : 'Filter kiosk slot district'}
                    className={`w-full px-3 py-2 rounded-xl text-sm font-medium cursor-pointer focus:outline-none ${adminTheme.inputClass}`}
                  >
                    <option value="Semua">{isMs ? 'Semua Daerah' : 'All Districts'}</option>
                    {DISTRICTS.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
              </>
            }
          />

          {/* New Slot Form */}
          {showSlotForm && (
            <div className={`rounded-2xl border shadow-2xs overflow-hidden animate-dashboard-tab transition-colors ${adminTheme.surfaceClass}`}>
              <div className={`border-b py-3.5 px-5 flex items-center justify-between ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
                <h4 className="font-extrabold text-base sm:text-lg text-stone-900 dark:text-[#F5F2EC] tracking-tight flex items-center gap-2">
                  <Building2 className={`w-4.5 h-4.5 ${adminTheme.accentTextClass}`} />
                  <span>{isMs ? 'Borang Tambah Kiosk Baharu' : 'Add New Kiosk Slot'}</span>
                </h4>
                <button
                  type="button"
                  onClick={() => setShowSlotForm(false)}
                  className="p-1.5 rounded-xl text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-[#F5F2EC] cursor-pointer"
                >
                  <XCircle className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSaveSlot} className="p-4 sm:p-5 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm sm:text-[0.9375rem] font-medium text-stone-900 dark:text-[#F5F2EC] mb-2">
                      {isMs ? 'Kod Kiosk' : 'Kiosk Code'} <span className="text-rose-600 dark:text-rose-400">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder={isMs ? 'Masukkan kod kiosk' : 'Enter kiosk code'}
                      value={slotCode}
                      onChange={(e) => setSlotCode(e.target.value)}
                      className={`w-full px-4.5 py-3 rounded-lg text-sm sm:text-[0.9375rem] border focus:outline-none transition-all font-mono ${adminTheme.inputClass}`}
                    />
                  </div>
                  <div>
                    <label className="block text-sm sm:text-[0.9375rem] font-medium text-stone-900 dark:text-[#F5F2EC] mb-2">
                      {isMs ? 'Nama Kiosk' : 'Kiosk Name'} <span className="text-rose-600 dark:text-rose-400">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder={isMs ? 'Contoh: Kiosk Belia Bachok 02' : 'e.g. Bachok Youth Kiosk 02'}
                      value={slotName}
                      onChange={(e) => setSlotName(e.target.value)}
                      className={`w-full px-4.5 py-3 rounded-lg text-sm sm:text-[0.9375rem] border focus:outline-none transition-all font-medium ${adminTheme.inputClass}`}
                    />
                  </div>
                  <div>
                    <label className="block text-sm sm:text-[0.9375rem] font-medium text-stone-900 dark:text-[#F5F2EC] mb-2">
                      {isMs ? 'Kadar Sewa Bulanan' : 'Monthly Rental Rate (RM)'} <span className="text-rose-600 dark:text-rose-400">*</span>
                    </label>
                    <input
                      type="number"
                      required
                      placeholder={isMs ? 'Masukkan kadar sewa bulanan' : 'Enter monthly rental rate'}
                      value={slotMonthlyRate}
                      onChange={(e) => setSlotMonthlyRate(e.target.value)}
                      className={`w-full px-4.5 py-3 rounded-lg text-sm sm:text-[0.9375rem] border focus:outline-none transition-all font-bold ${adminTheme.inputClass}`}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm sm:text-[0.9375rem] font-medium text-stone-900 dark:text-[#F5F2EC] mb-2">
                      {isMs ? 'Lokasi Hab' : 'Hub Location'}
                    </label>
                    <input
                      type="text"
                      placeholder={isMs ? 'Masukkan lokasi hab' : 'Enter hub location'}
                      value={slotHub}
                      onChange={(e) => setSlotHub(e.target.value)}
                      className={`w-full px-4.5 py-3 rounded-lg text-sm sm:text-[0.9375rem] border focus:outline-none transition-all ${adminTheme.inputClass}`}
                    />
                  </div>
                  <div>
                    <label className="block text-sm sm:text-[0.9375rem] font-medium text-stone-900 dark:text-[#F5F2EC] mb-2">
                      {isMs ? 'Daerah' : 'District'}
                    </label>
                    <select
                      value={slotDistrict}
                      onChange={(e) => setSlotDistrict(e.target.value as KelantanDistrict)}
                      className={`w-full px-4.5 py-3 rounded-lg text-sm sm:text-[0.9375rem] border font-medium focus:outline-none transition-all cursor-pointer ${adminTheme.inputClass}`}
                    >
                      {DISTRICTS.map((d) => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm sm:text-[0.9375rem] font-medium text-stone-900 dark:text-[#F5F2EC] mb-2">
                      {isMs ? 'Status Kiosk' : 'Kiosk Status'}
                    </label>
                    <select
                      value={slotStatus}
                      onChange={(e) => setSlotStatus(e.target.value as SlotStatus)}
                      className={`w-full px-4.5 py-3 rounded-lg text-sm sm:text-[0.9375rem] border font-medium focus:outline-none transition-all cursor-pointer ${adminTheme.inputClass}`}
                    >
                      <option value="available">{isMs ? 'Tersedia (Kosong)' : 'Available (Vacant)'}</option>
                      <option value="occupied">{isMs ? 'Sedang Beroperasi' : 'Occupied'}</option>
                      <option value="reserved">{isMs ? 'Dalam Tempahan' : 'Reserved'}</option>
                      <option value="maintenance">{isMs ? 'Penyelenggaraan' : 'Maintenance'}</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm sm:text-[0.9375rem] font-medium text-stone-900 dark:text-[#F5F2EC] mb-2">
                    {isMs ? 'Kemudahan Disediakan' : 'Included Amenities'}
                  </label>
                  <input
                    type="text"
                    placeholder={isMs ? 'Masukkan senarai kemudahan' : 'Enter comma-separated amenities'}
                    value={slotAmenities}
                    onChange={(e) => setSlotAmenities(e.target.value)}
                    className={`w-full px-4.5 py-3 rounded-lg text-sm sm:text-[0.9375rem] border focus:outline-none transition-all ${adminTheme.inputClass}`}
                  />
                </div>

                <div>
                  <ImageDropzone
                    value={slotImageUrl}
                    onChange={(val) => setSlotImageUrl(val)}
                    label={isMs ? 'Gambar Kiosk' : 'Kiosk Photo'}
                    aspectRatio="16:9"
                  />
                </div>

                <div className={`flex justify-end items-center gap-3 pt-5 border-t ${adminTheme.dividerClass}`}>
                  <button
                    type="button"
                    onClick={() => setShowSlotForm(false)}
                    className={`py-2.5 px-5 rounded-xl text-sm sm:text-[0.9375rem] font-semibold border transition-all cursor-pointer ${adminTheme.secondaryButtonClass}`}
                  >
                    {isMs ? 'Batal' : 'Cancel'}
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className={`py-2.5 px-6 rounded-xl text-sm sm:text-[0.9375rem] font-semibold shadow-sm transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50 ${adminTheme.primaryButtonClass}`}
                  >
                    <span>{loading ? (isMs ? 'Menyimpan...' : 'Saving...') : (isMs ? 'Simpan' : 'Save')}</span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Slots View: Peta Grid Kiosk OR Google Workspace Split-Pane */}
          {adminSlotsViewMode === 'grid' ? (
            <CapsuleGrid
              hideHeader
              slots={slots}
              bookings={bookings}
              portalSettings={portalSettings}
              isReadOnly={true}
              onSelectSlot={(s) => {
                setSelectedSlotId(s.id);
                setAdminSlotsViewMode('manage');
                setMobileSlotOpen(true);
              }}
              onViewTenantDetail={(s) => {
                setSelectedSlotId(s.id);
                setAdminSlotsViewMode('manage');
                setMobileSlotOpen(true);
              }}
              onOpenNewBooking={() => setShowSlotForm(true)}
              onAddSlot={() => setShowSlotForm(true)}
            />
          ) : filteredAdminSlots.length === 0 ? (
            <div className={`rounded-2xl border backdrop-blur-xs py-12 px-6 text-center space-y-2 ${adminTheme.surfaceClass}`}>
              <Building2 className="w-10 h-10 text-stone-400 dark:text-stone-500 mx-auto" />
              <p className="text-sm font-bold text-stone-900 dark:text-[#F5F2EC] kbelia-trim">
                {isMs
                  ? 'Tiada slot kapsul sepadan dengan carian atau penapis.'
                  : 'No kiosk slots match your search or filters.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setAdminSlotSearch('');
                  setAdminSlotStatusFilter('all');
                  setAdminSlotDistrictFilter('Semua');
                  setAdminSlotSortPreset(DEFAULT_SORT_VALUE);
                }}
                className={`mt-1 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border cursor-pointer ${adminTheme.secondaryButtonClass}`}
              >
                {isMs ? 'Reset' : 'Reset'}
              </button>
            </div>
          ) : (
            <GoogleWorkspaceSplitPane
              role="admin"
              mobileOpen={mobileSlotOpen && Boolean(selectedSlot)}
              onMobileClose={() => setMobileSlotOpen(false)}
              mobileTitle={selectedSlot ? `${selectedSlot.code} · ${localizeSlotDisplay(selectedSlot, language).name}` : undefined}
              leftHeader={
                <div className={`px-4 py-2.5 border-b flex items-center justify-between text-xs font-semibold text-stone-600 dark:text-stone-300 ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
                  <span>
                    {filteredAdminSlots.length} {isMs ? 'unit kapsul' : 'kiosk units'}
                  </span>
                  {(adminSlotSearch || adminSlotStatusFilter !== 'all' || adminSlotDistrictFilter !== 'Semua' || adminSlotSortPreset !== DEFAULT_SORT_VALUE) && (
                    <button
                      type="button"
                      onClick={() => {
                        setAdminSlotSearch('');
                        setAdminSlotStatusFilter('all');
                        setAdminSlotDistrictFilter('Semua');
                        setAdminSlotSortPreset(DEFAULT_SORT_VALUE);
                      }}
                      className={`font-bold hover:underline cursor-pointer ${adminTheme.accentTextClass}`}
                    >
                      {isMs ? 'Reset' : 'Reset'}
                    </button>
                  )}
                </div>
              }
              leftContent={slotsPagination.paginatedItems.map((rawSlot) => {
                const s = localizeSlotDisplay(rawSlot, language);
                const isSelected = selectedSlot?.id === s.id;
                const slotStatusLabel = localizeSlotStatus(s.status, language);
                const slotStatusColor =
                  s.status === 'available'
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : s.status === 'occupied'
                    ? adminTheme.accentTextClass
                    : 'text-amber-700 dark:text-amber-300';

                return (
                  <div
                    key={s.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      setSelectedSlotId(s.id);
                      setMobileSlotOpen(true);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedSlotId(s.id);
                        setMobileSlotOpen(true);
                      }
                    }}
                    className={`px-4 py-3.5 cursor-pointer transition-colors flex items-start gap-3 ${
                      isSelected ? getWorkspaceActiveRowClass('admin') : adminTheme.rowHoverClass
                    }`}
                  >
                    <div className={`w-12 h-12 rounded-xl overflow-hidden border shrink-0 ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
                      <PortalImage
                        src={resolveSlotImage(s)}
                        alt={s.name}
                        fallbackType="kiosk"
                        fallbackLabel={s.code}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-bold text-stone-900 dark:text-[#F5F2EC] leading-snug truncate kbelia-trim">
                          {s.code} · {s.name}
                        </p>
                        <span className={`text-[11px] font-bold shrink-0 ${slotStatusColor}`}>
                          {slotStatusLabel}
                        </span>
                      </div>
                      <p className="text-xs text-stone-600 dark:text-stone-400 truncate tabular-nums">
                        {s.hubLocation} · {s.district} · RM{s.monthlyRate} {isMs ? 'sebulan' : '/mo'}
                      </p>
                    </div>
                  </div>
                );
              })}
              leftFooter={
                <PaginationBar
                  currentPage={slotsPagination.currentPage}
                  totalItems={slotsPagination.totalItems}
                  itemsPerPage={7}
                  onPageChange={slotsPagination.setCurrentPage}
                  itemLabel={isMs ? 'slot kapsul' : 'kiosk slots'}
                  accent="amber"
                />
              }
              rightContent={
                selectedSlot ? (
                  (() => {
                    const displaySlot = localizeSlotDisplay(selectedSlot, language);
                    return (
                      <div>
                        <SidePreviewHeader
                          role="admin"
                          media={
                            <div className={`w-14 h-14 rounded-xl overflow-hidden border ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
                              <PortalImage
                                src={resolveSlotImage(selectedSlot)}
                                alt={displaySlot.name}
                                fallbackType="kiosk"
                                fallbackLabel={selectedSlot.code}
                                className="w-full h-full object-cover"
                              />
                            </div>
                          }
                          title={`${selectedSlot.code} · ${displaySlot.name}`}
                          status={
                            <span
                              className={`px-2.5 py-0.5 rounded-lg text-[11px] font-bold ${
                                selectedSlot.status === 'available'
                                  ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400'
                                  : selectedSlot.status === 'occupied'
                                  ? adminTheme.activeNavClass
                                  : 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300'
                              }`}
                            >
                              {localizeSlotStatus(selectedSlot.status, language)}
                            </span>
                          }
                          subtitle={displaySlot.hubLocation}
                          meta={
                            <>
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="w-3.5 h-3.5" />
                                {selectedSlot.district}
                              </span>
                              <span>·</span>
                              <span>{displaySlot.size}</span>
                            </>
                          }
                          actions={
                            <ActionButtonGroup
                              roleOverride="admin"
                              overflowAriaLabel={isMs ? `Tukar status untuk ${selectedSlot.code}` : `Change status for ${selectedSlot.code}`}
                              overflowItems={[
                                {
                                  label: isMs ? 'Set Tersedia' : 'Set Available',
                                  icon: <CheckCircle2 className="w-3.5 h-3.5" />,
                                  disabled: selectedSlot.status === 'available',
                                  onClick: () => handleDirectSlotStatusChange(selectedSlot, 'available')
                                },
                                {
                                  label: isMs ? 'Set Beroperasi' : 'Set Occupied',
                                  icon: <Store className="w-3.5 h-3.5" />,
                                  disabled: selectedSlot.status === 'occupied',
                                  onClick: () => handleDirectSlotStatusChange(selectedSlot, 'occupied')
                                },
                                {
                                  label: isMs ? 'Set Ditempah' : 'Set Reserved',
                                  icon: <Clock className="w-3.5 h-3.5" />,
                                  disabled: selectedSlot.status === 'reserved',
                                  onClick: () => handleDirectSlotStatusChange(selectedSlot, 'reserved')
                                },
                                {
                                  label: isMs ? 'Set Selenggara' : 'Set Maintenance',
                                  icon: <Wrench className="w-3.5 h-3.5" />,
                                  disabled: selectedSlot.status === 'maintenance',
                                  onClick: () => handleDirectSlotStatusChange(selectedSlot, 'maintenance')
                                }
                              ]}
                              onEdit={() => setEditingSlot(selectedSlot)}
                              editLabel={isMs ? 'Edit Slot Kapsul' : 'Edit Kiosk Slot'}
                              onDelete={() =>
                                confirmDelete({
                                  itemName: `${selectedSlot.code} · ${displaySlot.name}`,
                                  itemType: isMs ? 'Slot Kiosk' : 'Kiosk Slot',
                                  onConfirm: () => handleDeleteSlot(selectedSlot.id)
                                })
                              }
                              deleteLabel={isMs ? 'Padam Slot' : 'Delete Slot'}
                            />
                          }
                        />

                        <div className="p-4 sm:p-5 space-y-4">
                          <SidePreviewMetricsStrip
                            role="admin"
                            columns={3}
                            items={[
                              {
                                label: isMs ? 'Kadar Sewa Bulanan' : 'Monthly Rent Rate',
                                value: isMs ? `RM${selectedSlot.monthlyRate} sebulan` : `RM${selectedSlot.monthlyRate}/mo`,
                                accent: true,
                                mono: true
                              },
                              { label: isMs ? 'Saiz Unit' : 'Unit Size', value: displaySlot.size },
                              {
                                label: isMs ? 'Penyewa Semasa' : 'Current Tenant',
                                value: selectedSlot.currentTenantBusinessName || (isMs ? 'Tiada Penyewa' : 'Vacant')
                              }
                            ]}
                          />

                          {displaySlot.amenities && displaySlot.amenities.length > 0 && (
                            <div className={`p-4 rounded-xl border space-y-2 ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
                              <span className="text-[11px] kbelia-small-caps text-stone-500 dark:text-stone-400 block">
                                {isMs ? 'Kemudahan Disediakan' : 'Included Amenities'}
                              </span>
                              <div className="flex flex-wrap gap-1.5">
                                {displaySlot.amenities.map((item, idx) => (
                                  <span
                                    key={idx}
                                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold border ${adminTheme.surfaceClass} ${adminTheme.dividerClass} text-stone-700 dark:text-stone-300`}
                                  >
                                    {item}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })()
                ) : (
                  <SidePreviewEmptyState
                    icon={<Building2 className="w-10 h-10 text-stone-400" />}
                    title={isMs ? 'Tiada Unit Kiosk Dipilih' : 'No Kiosk Unit Selected'}
                    description={isMs ? 'Status dan maklumat unit kiosk akan dipaparkan di sini.' : 'Kiosk unit status and specifications will appear here.'}
                  />
                )
              }
            />
          )}
        </div>
      )}

      {/* TAB 4: PROGRAMS MANAGEMENT */}
      {adminTab === 'programs' && (
        <div key="programs" className="space-y-4 animate-dashboard-tab">
          <WorkspaceHeaderCard
            role="admin"
            icon={<CardHeaderSvgEmblem kind="grantSupport" role="admin" className="w-8 h-8" />}
            title={isMs ? 'Urus Geran & Program' : 'Manage Grants & Programs'}
            subtitle={isMs ? 'Terbitkan program geran, bengkel latihan, ekspo dan sesi pembentangan usahawan.' : 'Publish grant programs, training workshops, expos, and entrepreneur pitching sessions.'}
            rightActions={
              <button
                type="button"
                id="btn-admin-add-prog-toggle"
                onClick={() => setShowProgramForm(!showProgramForm)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold shadow-xs transition-colors cursor-pointer whitespace-nowrap shrink-0 ${adminTheme.primaryButtonClass}`}
              >
                <Award className="w-4 h-4" />
                <span>{showProgramForm ? (isMs ? 'Tutup' : 'Close') : (isMs ? 'Tambah Program' : 'Add Program')}</span>
              </button>
            }
            searchValue={progSearch}
            onSearchChange={setProgSearch}
            searchPlaceholder={isMs ? 'Cari tajuk atau kategori program...' : 'Search program title or category...'}
            filterCount={
              (progCategoryFilter !== 'Semua' ? 1 : 0) +
              (progSortPreset !== DEFAULT_SORT_VALUE ? 1 : 0)
            }
            onResetFilters={() => {
              setProgCategoryFilter('Semua');
              setProgSortPreset(DEFAULT_SORT_VALUE);
              setMobileProgramOpen(false);
            }}
            sortOptions={progSortOptions}
            sortValue={progSortPreset}
            onSortChange={setProgSortPreset}
            filterContent={
              <div>
                <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1.5">
                  {isMs ? 'Kategori Program' : 'Program Category'}
                </label>
                <select
                  value={progCategoryFilter}
                  onChange={(e) => {
                    setProgCategoryFilter(e.target.value as 'Semua' | YouthProgram['category']);
                    setMobileProgramOpen(false);
                  }}
                  aria-label={isMs ? 'Tapis kategori program' : 'Filter program category'}
                  className={`w-full px-3 py-2 rounded-xl text-sm font-medium cursor-pointer focus:outline-none ${adminTheme.inputClass}`}
                >
                  <option value="Semua">{isMs ? 'Semua Kategori' : 'All Categories'}</option>
                  <option value="Geran & Dana">{localizeProgramCategory('Geran & Dana', language)}</option>
                  <option value="Bengkel & Latihan">{localizeProgramCategory('Bengkel & Latihan', language)}</option>
                  <option value="Pameran & Ekspo">{localizeProgramCategory('Pameran & Ekspo', language)}</option>
                  <option value="Pitching & Inkubasi">{localizeProgramCategory('Pitching & Inkubasi', language)}</option>
                </select>
              </div>
            }
          />

          {/* New Program Form */}
          {showProgramForm && (
            <div className={`rounded-2xl border shadow-2xs overflow-hidden animate-dashboard-tab transition-colors ${adminTheme.surfaceClass}`}>
              <div className={`border-b py-3.5 px-5 flex items-center justify-between ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
                <h4 className="font-extrabold text-base sm:text-lg text-stone-900 dark:text-[#F5F2EC] tracking-tight flex items-center gap-2">
                  <Award className={`w-4.5 h-4.5 ${adminTheme.accentTextClass}`} />
                  <span>{isMs ? 'Borang Terbit Program Keusahawanan Baharu' : 'Publish New Entrepreneurship Program'}</span>
                </h4>
                <button
                  type="button"
                  onClick={() => setShowProgramForm(false)}
                  className="p-1.5 rounded-xl text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-[#F5F2EC] cursor-pointer"
                >
                  <XCircle className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSaveProgram} className="p-4 sm:p-5 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm sm:text-[0.9375rem] font-medium text-stone-900 dark:text-[#F5F2EC] mb-2">
                      {isMs ? 'Tajuk Program' : 'Program Title'} <span className="text-rose-600 dark:text-rose-400">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder={isMs ? 'Masukkan tajuk program' : 'Enter program title'}
                      value={progTitle}
                      onChange={(e) => setProgTitle(e.target.value)}
                      className={`w-full px-4.5 py-3 rounded-lg text-sm sm:text-[0.9375rem] border focus:outline-none transition-all font-bold ${adminTheme.inputClass}`}
                    />
                  </div>
                  <div>
                    <label className="block text-sm sm:text-[0.9375rem] font-medium text-stone-900 dark:text-[#F5F2EC] mb-2">
                      {isMs ? 'Kategori Program' : 'Program Category'} <span className="text-rose-600 dark:text-rose-400">*</span>
                    </label>
                    <select
                      value={progCategory}
                      onChange={(e) => setProgCategory(e.target.value as YouthProgram['category'])}
                      className={`w-full px-4.5 py-3 rounded-lg text-sm sm:text-[0.9375rem] border font-medium focus:outline-none transition-all cursor-pointer ${adminTheme.inputClass}`}
                    >
                      <option value="Geran & Dana">{localizeProgramCategory('Geran & Dana', language)}</option>
                      <option value="Bengkel & Latihan">{localizeProgramCategory('Bengkel & Latihan', language)}</option>
                      <option value="Pameran & Ekspo">{localizeProgramCategory('Pameran & Ekspo', language)}</option>
                      <option value="Pitching & Inkubasi">{localizeProgramCategory('Pitching & Inkubasi', language)}</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm sm:text-[0.9375rem] font-medium text-stone-900 dark:text-[#F5F2EC] mb-2">
                      {isMs ? 'Tarikh Pelaksanaan' : 'Program Date'}
                    </label>
                    <ModernDatePicker
                      value={progDate}
                      onChange={setProgDate}
                      valueFormat="program-date"
                      allowRange
                      allowOngoingPreset
                      accentColor="amber"
                      placeholder={isMs ? 'Pilih tarikh atau tempoh' : 'Select date or schedule'}
                    />
                  </div>
                  <div>
                    <label className="block text-sm sm:text-[0.9375rem] font-medium text-stone-900 dark:text-[#F5F2EC] mb-2">
                      {isMs ? 'Lokasi' : 'Location'}
                    </label>
                    <input
                      type="text"
                      placeholder={isMs ? 'Masukkan lokasi' : 'Enter location'}
                      value={progLocation}
                      onChange={(e) => setProgLocation(e.target.value)}
                      className={`w-full px-4.5 py-3 rounded-lg text-sm sm:text-[0.9375rem] border focus:outline-none transition-all ${adminTheme.inputClass}`}
                    />
                  </div>
                  <div>
                    <label className="block text-sm sm:text-[0.9375rem] font-medium text-stone-900 dark:text-[#F5F2EC] mb-2">
                      {isMs ? 'Nilai Bantuan' : 'Grant / Fee Value'}
                    </label>
                    <input
                      type="text"
                      placeholder={isMs ? 'Masukkan nilai bantuan' : 'Enter grant or fee value'}
                      value={progAmount}
                      onChange={(e) => setProgAmount(e.target.value)}
                      className={`w-full px-4.5 py-3 rounded-lg text-sm sm:text-[0.9375rem] border focus:outline-none transition-all font-bold ${adminTheme.inputClass}`}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm sm:text-[0.9375rem] font-medium text-stone-900 dark:text-[#F5F2EC] mb-2">
                    {isMs ? 'Keterangan Program' : 'Program Description'}
                  </label>
                  <textarea
                    rows={3}
                    placeholder={isMs ? 'Masukkan keterangan program' : 'Enter program description'}
                    value={progDesc}
                    onChange={(e) => setProgDesc(e.target.value)}
                    className={`w-full px-4.5 py-3 rounded-lg text-sm sm:text-[0.9375rem] border focus:outline-none transition-all ${adminTheme.inputClass}`}
                  />
                </div>

                <div>
                  <ImageDropzone
                    value={progImageUrl}
                    onChange={(val) => setProgImageUrl(val)}
                    label={isMs ? 'Poster Program' : 'Program Poster'}
                    aspectRatio="16:9"
                  />
                </div>

                <div className={`flex justify-end items-center gap-3 pt-5 border-t ${adminTheme.dividerClass}`}>
                  <button
                    type="button"
                    onClick={() => setShowProgramForm(false)}
                    className={`py-2.5 px-5 rounded-xl text-sm sm:text-[0.9375rem] font-semibold border transition-all cursor-pointer ${adminTheme.secondaryButtonClass}`}
                  >
                    {isMs ? 'Batal' : 'Cancel'}
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className={`py-2.5 px-6 rounded-xl text-sm sm:text-[0.9375rem] font-semibold shadow-sm transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50 ${adminTheme.primaryButtonClass}`}
                  >
                    <span>{loading ? (isMs ? 'Menerbitkan...' : 'Publishing...') : (isMs ? 'Terbitkan' : 'Publish')}</span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {filteredAdminPrograms.length === 0 ? (
            <div className={`rounded-2xl border backdrop-blur-xs py-12 px-6 text-center space-y-2 ${adminTheme.surfaceClass}`}>
              <Award className="w-10 h-10 text-stone-400 dark:text-stone-500 mx-auto" />
              <p className="text-sm font-bold text-stone-900 dark:text-[#F5F2EC] kbelia-trim">
                {isMs
                  ? 'Tiada program atau geran sepadan dengan carian atau penapis.'
                  : 'No programs or grants match your search or filters.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setProgSearch('');
                  setProgCategoryFilter('Semua');
                  setProgSortPreset(DEFAULT_SORT_VALUE);
                }}
                className={`mt-1 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border cursor-pointer ${adminTheme.secondaryButtonClass}`}
              >
                {isMs ? 'Reset' : 'Reset'}
              </button>
            </div>
          ) : (
            <GoogleWorkspaceSplitPane
              role="admin"
              mobileOpen={mobileProgramOpen && Boolean(selectedProgram)}
              onMobileClose={() => setMobileProgramOpen(false)}
              mobileTitle={selectedProgram ? localizeProgramDisplay(selectedProgram, language).title : undefined}
              leftHeader={
                <div className={`px-4 py-2.5 border-b flex items-center justify-between text-xs font-semibold text-stone-600 dark:text-stone-300 ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
                  <span>
                    {filteredAdminPrograms.length} {isMs ? 'program disenaraikan' : 'programs listed'}
                  </span>
                  {(progSearch || progCategoryFilter !== 'Semua' || progSortPreset !== DEFAULT_SORT_VALUE) && (
                    <button
                      type="button"
                      onClick={() => {
                        setProgSearch('');
                        setProgCategoryFilter('Semua');
                        setProgSortPreset(DEFAULT_SORT_VALUE);
                      }}
                      className={`font-bold hover:underline cursor-pointer ${adminTheme.accentTextClass}`}
                    >
                      {isMs ? 'Reset' : 'Reset'}
                    </button>
                  )}
                </div>
              }
              leftContent={programsPagination.paginatedItems.map((rawProg) => {
                const p = localizeProgramDisplay(rawProg, language);
                const isSelected = selectedProgram?.id === p.id;
                return (
                  <div
                    key={p.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      setSelectedProgramId(p.id);
                      setMobileProgramOpen(true);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedProgramId(p.id);
                        setMobileProgramOpen(true);
                      }
                    }}
                    className={`px-4 py-3.5 cursor-pointer transition-colors flex items-start gap-3 ${
                      isSelected ? getWorkspaceActiveRowClass('admin') : adminTheme.rowHoverClass
                    }`}
                  >
                    <div className={`w-12 h-12 rounded-xl overflow-hidden border shrink-0 ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
                      <PortalImage
                        src={resolveProgramImage(p)}
                        alt={p.title}
                        fallbackType="program"
                        fallbackLabel={localizeProgramCategory(p.category, language)}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-bold text-stone-900 dark:text-[#F5F2EC] leading-snug kbelia-clamp-2 kbelia-trim">
                          {p.title}
                        </p>
                        <span className={`text-[11px] font-bold shrink-0 ${adminTheme.accentTextClass}`}>
                          {localizeProgramCategory(p.category, language)}
                        </span>
                      </div>
                      <p className="text-xs text-stone-600 dark:text-stone-400 truncate tabular-nums">
                        {p.grantAmount || '-'} · {p.date || '-'}
                      </p>
                    </div>
                  </div>
                );
              })}
              leftFooter={
                <PaginationBar
                  currentPage={programsPagination.currentPage}
                  totalItems={programsPagination.totalItems}
                  itemsPerPage={7}
                  onPageChange={programsPagination.setCurrentPage}
                  itemLabel={isMs ? 'program' : 'programs'}
                  accent="amber"
                />
              }
              rightContent={
                selectedProgram ? (
                  (() => {
                    const displayProgram = localizeProgramDisplay(selectedProgram, language);
                    const activeRegs = programRegistrations.filter(
                      (reg) => reg.programId === selectedProgram.id && reg.status === 'registered'
                    );
                    return (
                      <div>
                        <SidePreviewHeader
                          role="admin"
                          media={
                            <div className={`w-14 h-14 rounded-xl overflow-hidden border ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
                              <PortalImage
                                src={resolveProgramImage(selectedProgram)}
                                alt={displayProgram.title}
                                fallbackType="program"
                                fallbackLabel={localizeProgramCategory(selectedProgram.category, language)}
                                className="w-full h-full object-cover"
                              />
                            </div>
                          }
                          title={displayProgram.title}
                          status={
                            <span className={`px-2.5 py-0.5 rounded-lg text-[11px] font-bold ${adminTheme.activeNavClass}`}>
                              {localizeProgramCategory(selectedProgram.category, language)}
                            </span>
                          }
                          subtitle={displayProgram.organizer || (isMs ? 'Unit Belia & Keusahawanan Kelantan' : 'Kelantan Youth Entrepreneurship Unit')}
                          meta={
                            <>
                              <span>{displayProgram.date || '-'}</span>
                              <span>·</span>
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="w-3.5 h-3.5" />
                                {displayProgram.location || '-'}
                              </span>
                            </>
                          }
                          actions={
                            <ActionButtonGroup
                              roleOverride="admin"
                              onEdit={() => setEditingProgram(selectedProgram)}
                              editLabel={isMs ? 'Sunting Program' : 'Edit Program'}
                              onDelete={() =>
                                confirmDelete({
                                  itemName: displayProgram.title,
                                  itemType: isMs ? 'Program & Geran' : 'Program & Grant',
                                  onConfirm: () => handleDeleteProg(selectedProgram.id)
                                })
                              }
                              deleteLabel={isMs ? 'Padam Program' : 'Delete Program'}
                            />
                          }
                        />

                        <div className="p-4 sm:p-5 space-y-4">
                          <SidePreviewMetricsStrip
                            role="admin"
                            columns={3}
                            items={[
                              { label: isMs ? 'Kategori' : 'Category', value: localizeProgramCategory(selectedProgram.category, language) },
                              selectedProgram.category === 'Geran & Dana'
                                ? { label: isMs ? 'Nilai Bantuan' : 'Grant Amount', value: displayProgram.grantAmount || '-', accent: true, mono: true }
                                : {
                                    label: isMs ? 'Peserta Berdaftar' : 'Registered Participants',
                                    value: `${activeRegs.length} ${isMs ? 'usahawan' : 'entrepreneurs'}`,
                                    accent: true,
                                    mono: true
                                  },
                              { label: isMs ? 'Tarikh Pelaksanaan' : 'Schedule Date', value: displayProgram.date || '-' }
                            ]}
                          />

                          {displayProgram.description && (
                            <div className={`p-4 rounded-xl border space-y-1.5 ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
                              <span className="text-[11px] kbelia-small-caps text-stone-500 dark:text-stone-400 block">
                                {isMs ? 'Keterangan Program' : 'Program Description'}
                              </span>
                              <p className="text-sm text-stone-800 dark:text-stone-200 leading-relaxed whitespace-pre-line">
                                {displayProgram.description}
                              </p>
                            </div>
                          )}

                          {selectedProgram.category !== 'Geran & Dana' && (
                            <div className={`p-4 rounded-xl border space-y-2.5 ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[11px] kbelia-small-caps text-stone-500 dark:text-stone-400">
                                  {isMs ? 'Senarai Peserta Program' : 'Registered Participant List'} ({activeRegs.length})
                                </span>
                              </div>
                              {activeRegs.length === 0 ? (
                                <p className="text-xs text-stone-500 dark:text-stone-400">
                                  {isMs
                                    ? 'Belum ada pendaftaran peserta direkodkan setakat ini.'
                                    : 'No participant registrations recorded yet.'}
                                </p>
                              ) : (
                                <div className="divide-y divide-stone-200 dark:divide-stone-700/70">
                                  {activeRegs.slice(0, 8).map((reg) => (
                                    <div key={reg.id} className="py-2 first:pt-0 last:pb-0 flex items-center justify-between gap-2 text-xs">
                                      <div className="min-w-0">
                                        <p className="font-bold text-stone-900 dark:text-[#F5F2EC] truncate">
                                          {reg.userName}
                                        </p>
                                        <p className="text-stone-600 dark:text-stone-400 truncate">
                                          {reg.businessName || reg.userEmail || (isMs ? 'Usahawan Belia' : 'Youth Entrepreneur')}
                                        </p>
                                      </div>
                                      {reg.userPhone && (
                                        <span className="font-mono text-[11px] text-stone-500 dark:text-stone-400 shrink-0">
                                          {reg.userPhone}
                                        </span>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })()
                ) : (
                  <SidePreviewEmptyState
                    icon={<Award className="w-10 h-10 text-stone-400" />}
                    title={isMs ? 'Tiada Program Dipilih' : 'No Program Selected'}
                    description={isMs ? 'Butiran program dan geran akan dipaparkan di sini.' : 'Program and grant details will appear here.'}
                  />
                )
              }
            />
          )}
        </div>
      )}

      {/* TAB: MENTOR & MENTEE MONITORING HUB */}
      {adminTab === 'mentors' && (
        <div key="mentors" className="space-y-5 animate-dashboard-tab">
          {/* Mentor Management Split-Pane */}
          <div className="space-y-4">
            <WorkspaceHeaderCard
              role="admin"
              icon={<CardHeaderSvgEmblem kind="mentorDirectory" role="admin" className="w-8 h-8" />}
              title={isMs ? 'Senarai Panel Mentor' : 'Mentor Panel'}
              subtitle={isMs ? 'Urus profil mentor bertauliah dan bilangan usahawan di bawah seliaan.' : 'Manage certified mentor profiles and assigned youth entrepreneurs.'}
              rightActions={
                <button
                  type="button"
                  onClick={() => {
                    setSelectedMentorForEdit(null);
                    setIsCreatingMentor(true);
                  }}
                  className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors whitespace-nowrap shrink-0 ${adminTheme.primaryButtonClass}`}
                >
                  <Plus className="w-4 h-4" />
                  <span>{isMs ? 'Tambah' : 'Add'}</span>
                </button>
              }
              searchValue={mentorListSearch}
              onSearchChange={setMentorListSearch}
              searchPlaceholder={isMs ? 'Cari mentor, agensi atau jawatan...' : 'Search mentor, agency or title...'}
              filterCount={mentorListSortPreset !== DEFAULT_SORT_VALUE ? 1 : 0}
              onResetFilters={() => setMentorListSortPreset(DEFAULT_SORT_VALUE)}
              sortOptions={mentorListSortOptions}
              sortValue={mentorListSortPreset}
              onSortChange={setMentorListSortPreset}
            />

            {filteredAdminMentors.length === 0 ? (
              <div className={`rounded-2xl border backdrop-blur-xs py-10 px-6 text-center text-sm text-stone-600 dark:text-stone-300 ${adminTheme.surfaceClass}`}>
                {isMs ? 'Tiada profil mentor sepadan dengan carian anda.' : 'No mentor profiles match your search.'}
              </div>
            ) : (
              <GoogleWorkspaceSplitPane
                role="admin"
                mobileOpen={mobileMentorOpen && Boolean(selectedMentorItem)}
                onMobileClose={() => setMobileMentorOpen(false)}
                mobileTitle={selectedMentorItem?.name}
                leftHeader={
                  <div className={`px-4 py-2.5 border-b flex items-center justify-between text-xs font-semibold text-stone-600 dark:text-stone-300 ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
                    <span>
                      {filteredAdminMentors.length} {isMs ? 'mentor berdaftar' : 'registered mentors'}
                    </span>
                    {(mentorListSearch || mentorListSortPreset !== DEFAULT_SORT_VALUE) && (
                      <button
                        type="button"
                        onClick={() => {
                          setMentorListSearch('');
                          setMentorListSortPreset(DEFAULT_SORT_VALUE);
                        }}
                        className={`font-bold hover:underline cursor-pointer ${adminTheme.accentTextClass}`}
                      >
                        {isMs ? 'Reset' : 'Reset'}
                      </button>
                    )}
                  </div>
                }
                leftContent={adminMentorsPagination.paginatedItems.map((rawMentor) => {
                  const m = localizeMentorDisplay(rawMentor, language);
                  const menteeCount = mentorshipRegistrations.filter(r => r.mentorId === m.id).length;
                  const isSelected = selectedMentorItem?.id === m.id;
                  return (
                    <div
                      key={m.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => {
                        setSelectedMentorId(m.id);
                        setMobileMentorOpen(true);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedMentorId(m.id);
                          setMobileMentorOpen(true);
                        }
                      }}
                      className={`px-4 py-3.5 cursor-pointer transition-colors flex items-start gap-3 ${
                        isSelected ? getWorkspaceActiveRowClass('admin') : adminTheme.rowHoverClass
                      }`}
                    >
                      <img
                        src={
                          m.avatarUrl && !isLegacyAvatarUrl(m.avatarUrl)
                            ? m.avatarUrl
                            : getUniqueDemoAvatarUrl({ id: m.id, fullName: m.name, role: 'mentor' })
                        }
                        alt={m.name}
                        width={48}
                        height={48}
                        loading="eager" decoding="sync"
                        className={`w-12 h-12 rounded-xl object-cover object-top border shrink-0 ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}
                      />
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-bold text-stone-900 dark:text-[#F5F2EC] leading-snug truncate kbelia-trim">
                            {m.name}
                          </p>
                          <span className={`text-[11px] font-bold shrink-0 tabular-nums ${adminTheme.accentTextClass}`}>
                            {menteeCount} {isMs ? 'Usahawan' : 'Mentees'}
                          </span>
                        </div>
                        <p className="text-xs text-stone-600 dark:text-stone-400 truncate">
                          {m.agency.split('(')[0].trim()} · {m.title}
                        </p>
                      </div>
                    </div>
                  );
                })}
                leftFooter={
                  <PaginationBar
                    currentPage={adminMentorsPagination.currentPage}
                    totalItems={adminMentorsPagination.totalItems}
                    itemsPerPage={7}
                    onPageChange={adminMentorsPagination.setCurrentPage}
                    itemLabel={isMs ? 'mentor' : 'mentors'}
                    accent="amber"
                  />
                }
                rightContent={
                  selectedMentorItem ? (
                    (() => {
                      const displayMentor = localizeMentorDisplay(selectedMentorItem, language);
                      const selectedMenteeCount = mentorshipRegistrations.filter(
                        r => r.mentorId === selectedMentorItem.id
                      ).length;
                      return (
                        <div>
                          <SidePreviewHeader
                            role="admin"
                            media={
                              <img
                                src={
                                  selectedMentorItem.avatarUrl && !isLegacyAvatarUrl(selectedMentorItem.avatarUrl)
                                    ? selectedMentorItem.avatarUrl
                                    : getUniqueDemoAvatarUrl({
                                        id: selectedMentorItem.id,
                                        fullName: selectedMentorItem.name,
                                        role: 'mentor'
                                      })
                                }
                                alt={displayMentor.name}
                                width={56}
                                height={56}
                                loading="eager" decoding="sync"
                                className={`w-14 h-14 rounded-xl object-cover object-top border ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}
                              />
                            }
                            title={displayMentor.name}
                            status={
                              <span className={`px-2.5 py-0.5 rounded-lg text-[11px] font-bold tabular-nums ${adminTheme.activeNavClass}`}>
                                {selectedMenteeCount} {isMs ? 'Usahawan' : 'Mentees'}
                              </span>
                            }
                            subtitle={displayMentor.title}
                            meta={<span>{displayMentor.agency}</span>}
                            actions={
                              <ActionButtonGroup
                                roleOverride="admin"
                                onEdit={() => {
                                  setIsCreatingMentor(false);
                                  setSelectedMentorForEdit(selectedMentorItem);
                                }}
                                editLabel={isMs ? 'Sunting Profil' : 'Edit Profile'}
                                onDelete={() =>
                                  confirmDelete({
                                    itemName: displayMentor.name,
                                    itemType: isMs ? 'Profil Mentor' : 'Mentor Profile',
                                    onConfirm: () => handleDeleteMentor(selectedMentorItem)
                                  })
                                }
                                deleteLabel={isMs ? 'Padam Profil' : 'Delete Profile'}
                              />
                            }
                          />

                          <div className="p-4 sm:p-5 space-y-4">
                            <SidePreviewMetricsStrip
                              role="admin"
                              columns={3}
                              items={[
                                { label: isMs ? 'Agensi' : 'Agency', value: displayMentor.agency.split('(')[0].trim() },
                                { label: isMs ? 'Jawatan' : 'Title', value: displayMentor.title },
                                {
                                  label: isMs ? 'Usahawan Diselia' : 'Assigned Mentees',
                                  value: `${selectedMenteeCount} ${isMs ? 'Usahawan' : 'Mentees'}`,
                                  accent: true
                                }
                              ]}
                            />

                            <div className={`p-4 rounded-xl border space-y-1 ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
                              <span className="text-[11px] kbelia-small-caps text-stone-500 dark:text-stone-400 block">
                                {isMs ? 'Alamat E-mel Rasmi' : 'Official Email Address'}
                              </span>
                              <p className="text-sm font-mono text-stone-800 dark:text-stone-200">
                                {selectedMentorItem.email || '-'}
                              </p>
                            </div>
                          </div>
                        </div>
                      );
                    })()
                  ) : (
                    <SidePreviewEmptyState
                      icon={<GraduationCap className="w-10 h-10 text-stone-400" />}
                      title={isMs ? 'Tiada Mentor Dipilih' : 'No Mentor Selected'}
                      description={isMs ? 'Maklumat profil mentor akan dipaparkan di sini.' : 'Mentor profile details will appear here.'}
                    />
                  )
                }
              />
            )}
          </div>

          {/* Mentee Sessions Split-Pane View */}
          <div className="space-y-4">
            <WorkspaceHeaderCard
              role="admin"
              icon={<CardHeaderSvgEmblem kind="sessionsDone" role="admin" className="w-8 h-8" />}
              title={isMs ? 'Rekod Sesi Bimbingan Mentor' : 'Mentor Advisory Session Records'}
              subtitle={isMs ? 'Pantau pendaftaran sesi bimbingan, mod pertemuan dan status pengesahan.' : 'Monitor advisory session registrations, meeting modes, and confirmation status.'}
              rightActions={
                <button
                  type="button"
                  onClick={() => {
                    setEditingMentorship(null);
                    setIsCreatingMentorship(true);
                  }}
                  className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors whitespace-nowrap shrink-0 ${adminTheme.primaryButtonClass}`}
                >
                  <Plus className="w-4 h-4" />
                  <span>{isMs ? 'Tambah Sesi' : 'Add Session'}</span>
                </button>
              }
              searchValue={mentorshipSearch}
              onSearchChange={setMentorshipSearch}
              searchPlaceholder={isMs ? 'Cari usahawan, mentor atau topik...' : 'Search entrepreneur, mentor or topic...'}
              filterCount={
                (mentorshipStatusFilter !== 'all' ? 1 : 0) +
                (mentorshipSortPreset !== DEFAULT_SORT_VALUE ? 1 : 0)
              }
              onResetFilters={() => {
                setMentorshipStatusFilter('all');
                setMentorshipSortPreset(DEFAULT_SORT_VALUE);
                setMobileMentorshipOpen(false);
              }}
              sortOptions={mentorshipSortOptions}
              sortValue={mentorshipSortPreset}
              onSortChange={setMentorshipSortPreset}
              filterContent={
                <div>
                  <span className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1.5">
                    {isMs ? 'Status Sesi' : 'Session Status'}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        { id: 'all', label: isMs ? 'Semua' : 'All' },
                        { id: 'pending', label: isMs ? 'Menunggu' : 'Pending' },
                        { id: 'confirmed', label: isMs ? 'Disahkan' : 'Confirmed' },
                        { id: 'completed', label: isMs ? 'Selesai' : 'Completed' },
                        { id: 'cancelled', label: isMs ? 'Dibatalkan' : 'Cancelled' }
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setMentorshipStatusFilter(opt.id);
                          setMobileMentorshipOpen(false);
                        }}
                        className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer transition-colors ${
                          mentorshipStatusFilter === opt.id
                            ? adminTheme.activeMiniBtnClass
                            : adminTheme.secondaryButtonClass
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              }
            />

            {sortedMentorships.length === 0 ? (
              <div className={`rounded-2xl border backdrop-blur-xs py-12 px-6 text-center space-y-2 ${adminTheme.surfaceClass}`}>
                <UserCheck className="w-9 h-9 text-stone-400 dark:text-stone-500 mx-auto" />
                <p className="text-sm font-bold text-stone-900 dark:text-[#F5F2EC] kbelia-trim">
                  {isMs ? 'Tiada pendaftaran bimbingan ditemui.' : 'No mentorship registrations found.'}
                </p>
                {(mentorshipSearch || mentorshipStatusFilter !== 'all' || mentorshipSortPreset !== DEFAULT_SORT_VALUE) && (
                  <button
                    type="button"
                    onClick={() => {
                      setMentorshipSearch('');
                      setMentorshipStatusFilter('all');
                      setMentorshipSortPreset(DEFAULT_SORT_VALUE);
                    }}
                    className={`mt-1 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border cursor-pointer ${adminTheme.secondaryButtonClass}`}
                  >
                    {isMs ? 'Reset' : 'Reset'}
                  </button>
                )}
              </div>
            ) : (
              <GoogleWorkspaceSplitPane
                role="admin"
                mobileOpen={mobileMentorshipOpen && Boolean(selectedMentorship)}
                onMobileClose={() => setMobileMentorshipOpen(false)}
                mobileTitle={selectedMentorship?.entrepreneurName}
                leftHeader={
                  <div className={`px-4 py-2.5 border-b flex items-center justify-between text-xs font-semibold text-stone-600 dark:text-stone-300 ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
                    <span>
                      {sortedMentorships.length} {isMs ? 'pendaftaran bimbingan' : 'advisory registrations'}
                    </span>
                    {(mentorshipSearch || mentorshipStatusFilter !== 'all' || mentorshipSortPreset !== DEFAULT_SORT_VALUE) && (
                      <button
                        type="button"
                        onClick={() => {
                          setMentorshipSearch('');
                          setMentorshipStatusFilter('all');
                          setMentorshipSortPreset(DEFAULT_SORT_VALUE);
                        }}
                        className={`font-bold hover:underline cursor-pointer ${adminTheme.accentTextClass}`}
                      >
                        {isMs ? 'Reset' : 'Reset'}
                      </button>
                    )}
                  </div>
                }
                leftContent={adminMentorshipsPagination.paginatedItems.map((m) => {
                  const isSelected = selectedMentorship?.id === m.id;
                  const statusLabel = localizeMentorshipStatus(m.status, language);
                  const statusColor =
                    m.status === 'completed'
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : m.status === 'confirmed'
                      ? adminTheme.accentTextClass
                      : m.status === 'cancelled'
                      ? 'text-stone-500 dark:text-stone-400'
                      : 'text-amber-700 dark:text-amber-300';

                  return (
                    <div
                      key={m.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => {
                        setSelectedMentorshipId(m.id);
                        setMobileMentorshipOpen(true);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedMentorshipId(m.id);
                          setMobileMentorshipOpen(true);
                        }
                      }}
                      className={`px-4 py-3.5 cursor-pointer transition-colors flex items-start gap-3 ${
                        isSelected ? getWorkspaceActiveRowClass('admin') : adminTheme.rowHoverClass
                      }`}
                    >
                      <div className={`w-10 h-10 rounded-xl shrink-0 border flex items-center justify-center ${adminTheme.activeMiniBtnClass}`}>
                        <UserCheck className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-bold text-stone-900 dark:text-[#F5F2EC] leading-snug truncate kbelia-trim">
                            {m.entrepreneurName}
                          </p>
                          <span className={`text-[11px] font-bold shrink-0 ${statusColor}`}>
                            {statusLabel}
                          </span>
                        </div>
                        <p className="text-xs text-stone-600 dark:text-stone-400 truncate tabular-nums">
                          {m.businessName} · {m.mentorName} · {m.preferredDate}
                        </p>
                      </div>
                    </div>
                  );
                })}
                leftFooter={
                  <PaginationBar
                    currentPage={adminMentorshipsPagination.currentPage}
                    totalItems={adminMentorshipsPagination.totalItems}
                    itemsPerPage={7}
                    onPageChange={adminMentorshipsPagination.setCurrentPage}
                    itemLabel={isMs ? 'pendaftaran bimbingan' : 'advisory sessions'}
                    accent="amber"
                  />
                }
                rightContent={
                  selectedMentorship ? (
                    <div>
                      <SidePreviewHeader
                        role="admin"
                        media={
                          <div className={`w-12 h-12 rounded-xl border flex items-center justify-center ${adminTheme.activeMiniBtnClass}`}>
                            <UserCheck className="w-5 h-5" />
                          </div>
                        }
                        title={selectedMentorship.entrepreneurName}
                        status={
                          <span
                            className={`px-2.5 py-0.5 rounded-lg text-[11px] font-bold ${
                              selectedMentorship.status === 'completed'
                                ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400'
                                : selectedMentorship.status === 'confirmed'
                                ? adminTheme.activeNavClass
                                : selectedMentorship.status === 'cancelled'
                                ? 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400'
                                : 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300'
                            }`}
                          >
                            {localizeMentorshipStatus(selectedMentorship.status, language)}
                          </span>
                        }
                        subtitle={`${selectedMentorship.businessName} · ${selectedMentorship.district}`}
                        meta={
                          <>
                            <span>{selectedMentorship.preferredDate}</span>
                            <span>·</span>
                            <span>{localizeMentorshipMode(normalizeMentorshipMode(selectedMentorship.mode), language)}</span>
                          </>
                        }
                        actions={
                          <ActionButtonGroup
                            roleOverride="admin"
                            overflowAriaLabel={isMs ? `Tukar status untuk ${selectedMentorship.entrepreneurName}` : `Change status for ${selectedMentorship.entrepreneurName}`}
                            overflowItems={[
                              {
                                label: isMs ? 'Set Disahkan' : 'Set Confirmed',
                                icon: <CheckCircle2 className="w-3.5 h-3.5" />,
                                disabled: selectedMentorship.status === 'confirmed',
                                onClick: () => handleDirectMentorshipStatus(selectedMentorship, 'confirmed')
                              },
                              {
                                label: isMs ? 'Set Selesai' : 'Set Completed',
                                icon: <Award className="w-3.5 h-3.5" />,
                                disabled: selectedMentorship.status === 'completed',
                                onClick: () => handleDirectMentorshipStatus(selectedMentorship, 'completed')
                              },
                              {
                                label: isMs ? 'Set Menunggu' : 'Set Pending',
                                icon: <Clock className="w-3.5 h-3.5" />,
                                disabled: selectedMentorship.status === 'pending',
                                onClick: () => handleDirectMentorshipStatus(selectedMentorship, 'pending')
                              },
                              {
                                label: isMs ? 'Set Dibatalkan' : 'Set Cancelled',
                                icon: <XCircle className="w-3.5 h-3.5" />,
                                disabled: selectedMentorship.status === 'cancelled',
                                onClick: () => handleDirectMentorshipStatus(selectedMentorship, 'cancelled')
                              }
                            ]}
                            onEdit={() => {
                              setIsCreatingMentorship(false);
                              setEditingMentorship(selectedMentorship);
                            }}
                            editLabel={isMs ? 'Edit Sesi Bimbingan' : 'Edit Session'}
                            onDelete={() =>
                              confirmDelete({
                                itemName: `${selectedMentorship.entrepreneurName} (${selectedMentorship.topic})`,
                                itemType: isMs ? 'Sesi Bimbingan Mentor' : 'Mentor Advisory Session',
                                onConfirm: () => handleDeleteMentorship(selectedMentorship)
                              })
                            }
                            deleteLabel={isMs ? 'Padam Sesi' : 'Delete Session'}
                          />
                        }
                      />

                      <div className="p-4 sm:p-5 space-y-4">
                        <SidePreviewMetricsStrip
                          role="admin"
                          columns={3}
                          items={[
                            { label: 'Mentor', value: selectedMentorship.mentorName },
                            { label: isMs ? 'Tarikh Pilihan' : 'Preferred Date', value: selectedMentorship.preferredDate, mono: true },
                            {
                              label: isMs ? 'Mod Sesi' : 'Session Mode',
                              value: localizeMentorshipMode(normalizeMentorshipMode(selectedMentorship.mode), language),
                              accent: true
                            }
                          ]}
                        />

                        <div className={`p-4 rounded-xl border space-y-1.5 ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
                          <span className="text-[11px] kbelia-small-caps text-stone-500 dark:text-stone-400 block">
                            {isMs ? 'Topik Bimbingan' : 'Advisory Topic'}
                          </span>
                          <p className="text-sm text-stone-800 dark:text-stone-200 leading-relaxed">
                            {selectedMentorship.topic}
                          </p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <SidePreviewEmptyState
                      icon={<UserCheck className="w-10 h-10 text-stone-400" />}
                      title={isMs ? 'Tiada Sesi Bimbingan Dipilih' : 'No Session Selected'}
                      description={isMs ? 'Butiran pendaftaran sesi bimbingan akan dipaparkan di sini.' : 'Advisory session registration details will appear here.'}
                    />
                  )
                }
              />
            )}
          </div>
        </div>
      )}

      {/* TAB: PORTAL NEWS MANAGEMENT (ADMIN ONLY) */}
      {adminTab === 'news' && (
        <div key="news" className="animate-dashboard-tab">
          <AdminNewsManager
            newsItems={newsItems}
            onRefresh={onRefresh}
          />
        </div>
      )}

      {/* TAB: RUANG NIAGA VISUAL AD MANAGEMENT (ADMIN ONLY) */}
      {adminTab === 'b2b' && (
        <div key="b2b" className="animate-dashboard-tab">
          <AdminB2BManager />
        </div>
      )}

      {/* TAB: EVENTS & BOOKINGS MANAGEMENT (ADMIN ONLY) */}
      {adminTab === 'events' && (
        <div key="events" className="animate-dashboard-tab">
          <AdminEventsManager onRefresh={onRefresh} />
        </div>
      )}

      {/* TAB: USER ACCOUNT MANAGEMENT (ADMIN ONLY) */}
      {adminTab === 'users' && (
        <div key="users" className="animate-dashboard-tab">
          <AdminUsersManager onRefresh={onRefresh} />
        </div>
      )}

      {/* TAB 5: ADMIN & SYSTEM SETTINGS */}
      {adminTab === 'settings' && (
        <div key="settings" className="space-y-4 animate-dashboard-tab">
          {/* Header Banner */}
          <div className={`p-5 rounded-2xl shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 border ${adminTheme.surfaceClass}`}>
            <div className="space-y-1">
              <div className={`inline-flex items-center gap-1.5 text-[0.8125rem] kbelia-small-caps ${adminTheme.accentTextClass}`}>
                <Shield className="w-3.5 h-3.5" />
                <span>{isMs ? 'Pengurusan Sistem Pentadbir' : 'System Administrator Management'}</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-extrabold text-stone-900 dark:text-[#F5F2EC] tracking-tight">
                {isMs ? 'Tetapan Operasi' : 'Portal Operations'}
              </h3>
            </div>
            <div className="shrink-0 flex items-center gap-2">
              <span className="text-emerald-700 dark:text-emerald-400 text-sm font-semibold flex items-center gap-1.5">
                <UserCheck className="w-4 h-4" />
                {isMs ? 'Pentadbir Sistem Disahkan' : 'Verified System Administrator'}
              </span>
            </div>
          </div>

          {/* Feedback Alert */}
          {adminSettingsSuccess && (
            <div className="p-4 rounded-xl text-sm font-medium flex items-center justify-between shadow-xs bg-emerald-50 dark:bg-emerald-950/40 text-stone-900 dark:text-[#F5F2EC] border border-emerald-200 dark:border-emerald-800/70">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                <span>{adminSettingsSuccess}</span>
              </div>
              <button
                type="button"
                onClick={() => setAdminSettingsSuccess(null)}
                className="text-[0.8125rem] font-bold opacity-60 hover:opacity-100 px-2 py-0.5 cursor-pointer"
              >
                ×
              </button>
            </div>
          )}

          <form onSubmit={handleSaveAdminSettings} className="space-y-4">
            {/* Section 1: Profil Pentadbir */}
            <div className={`p-4 sm:p-5 rounded-2xl border shadow-xs space-y-4 transition-colors ${adminTheme.surfaceClass}`}>
              <div className={`flex items-center gap-2.5 pb-3 border-b ${adminTheme.dividerClass}`}>
                <div className={`w-8 h-8 rounded-lg border flex items-center justify-center font-bold ${adminTheme.activeMiniBtnClass}`}>
                  <UserCheck className="w-4 h-4" />
                </div>
                <h4 className="text-base sm:text-lg font-extrabold text-stone-900 dark:text-[#F5F2EC] tracking-tight">
                  {isMs ? 'Profil Pentadbir & Saluran Sokongan Rasmi' : 'Administrator Profile & Official Support Channels'}
                </h4>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Nama Pentadbir */}
                <div>
                  <label className="block text-sm font-bold text-stone-900 dark:text-[#F5F2EC] mb-1.5">
                    {isMs ? 'Nama Pegawai Urusetia' : 'Secretariat Officer Name'} <span className="text-rose-600 dark:text-rose-400">*</span>
                  </label>
                  <div className="relative">
                    <UserCheck className="w-4 h-4 text-stone-500 dark:text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      required
                      value={adminOfficerName}
                      onChange={(e) => setAdminOfficerName(e.target.value)}
                      placeholder={isMs ? 'Masukkan nama penuh' : 'Enter full name'}
                      className={`w-full pl-10 pr-3.5 py-2.5 border rounded-xl text-sm font-medium focus:outline-hidden transition-all ${adminTheme.inputClass}`}
                    />
                  </div>
                </div>

                {/* Emel Pentadbir */}
                <div>
                  <label className="block text-sm font-bold text-stone-900 dark:text-[#F5F2EC] mb-1.5">
                    {isMs ? 'Alamat Emel' : 'Email Address'}
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-stone-500 dark:text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="email"
                      disabled
                      value={user?.email || 'admin@kbelia.kelantan.gov.my'}
                      placeholder={isMs ? 'Masukkan alamat emel' : 'Enter email address'}
                      className={`w-full pl-10 pr-3.5 py-2.5 border rounded-xl text-[0.9375rem] font-medium text-stone-500 dark:text-stone-400 cursor-not-allowed ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}
                    />
                  </div>
                </div>

                {/* Talian Sokongan WhatsApp Urusetia */}
                <div>
                  <label className="block text-sm font-bold text-stone-900 dark:text-[#F5F2EC] mb-1.5">
                    {isMs ? 'Nombor Telefon Urusetia' : 'Secretariat Phone Number'} <span className="text-rose-600 dark:text-rose-400">*</span>
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-stone-500 dark:text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="tel"
                      inputMode="tel"
                      required
                      value={adminHelpdeskPhone}
                      onChange={(e) => setAdminHelpdeskPhone(e.target.value)}
                      placeholder={isMs ? 'Masukkan nombor telefon urusetia' : 'Enter secretariat phone number'}
                      className={`w-full pl-10 pr-3.5 py-2.5 border rounded-xl text-sm font-medium focus:outline-hidden transition-all font-mono ${adminTheme.inputClass}`}
                    />
                  </div>
                </div>

                {/* Waktu Operasi Urusetia */}
                <div>
                  <label className="block text-sm font-bold text-stone-900 dark:text-[#F5F2EC] mb-1.5">
                    {isMs ? 'Waktu Operasi Urusetia' : 'Secretariat Operating Hours'}
                  </label>
                  <ModernTimePicker
                    mode="range"
                    allowRangeToggle
                    allowCustomText
                    value={portalOperatingHours}
                    onChange={setPortalOperatingHours}
                    isEn={!isMs}
                    accentColor="amber"
                    placeholder={isMs ? 'cth: 08:00 PG - 05:00 PTG' : 'e.g. 08:00 AM - 05:00 PM'}
                  />
                </div>
              </div>
            </div>

            {/* Section 2: Tetapan & Parameter Portal */}
            <div className={`p-4 sm:p-5 rounded-2xl border shadow-xs space-y-4 transition-colors ${adminTheme.surfaceClass}`}>
              <div className={`flex items-center gap-2.5 pb-3 border-b ${adminTheme.dividerClass}`}>
                <div className={`w-8 h-8 rounded-lg border flex items-center justify-center font-bold ${adminTheme.activeMiniBtnClass}`}>
                  <Sliders className="w-4 h-4" />
                </div>
                <h4 className="text-base sm:text-lg font-extrabold text-stone-900 dark:text-[#F5F2EC] tracking-tight">
                  {isMs ? 'Tetapan Portal & Urusetia K-Belia' : 'K-Belia Portal & Secretariat Settings'}
                </h4>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Kadar Subsidi Sewaan */}
                <div>
                  <label className="block text-sm font-bold text-stone-900 dark:text-[#F5F2EC] mb-1.5">
                    {isMs ? 'Kadar Subsidi Sewaan (%)' : 'Rental Subsidy Rate (%)'}
                  </label>
                  <input
                    type="number"
                    inputMode="numeric"
                    min="0"
                    max="100"
                    value={portalSubsidyRate}
                    onChange={(e) => setPortalSubsidyRate(e.target.value)}
                    placeholder={isMs ? 'Masukkan peratusan subsidi' : 'Enter subsidy percentage'}
                    className={`w-full px-3.5 py-2.5 border rounded-xl text-sm font-medium focus:outline-hidden transition-all ${adminTheme.inputClass}`}
                  />
                </div>

                {/* Had Tempoh Sewaan */}
                <div>
                  <label className="block text-sm font-bold text-stone-900 dark:text-[#F5F2EC] mb-1.5">
                    {isMs ? 'Tempoh Maksimum Sewaan (Bulan)' : 'Max Lease Duration (Months)'}
                  </label>
                  <input
                    type="number"
                    inputMode="numeric"
                    min="1"
                    max="36"
                    value={maxLeaseDurationMonths}
                    onChange={(e) => setMaxLeaseDurationMonths(e.target.value)}
                    placeholder={isMs ? 'Masukkan tempoh dalam bulan' : 'Enter duration in months'}
                    className={`w-full px-3.5 py-2.5 border rounded-xl text-sm font-medium focus:outline-hidden transition-all ${adminTheme.inputClass}`}
                  />
                </div>

                {/* Status Mod Sistem */}
                <div>
                  <label className="block text-sm font-bold text-stone-900 dark:text-[#F5F2EC] mb-1.5">
                    {isMs ? 'Status Operasi Portal' : 'Portal Operational Status'}
                  </label>
                  <select
                    value={systemStatus}
                    onChange={(e) => setSystemStatus(e.target.value as 'operational' | 'maintenance')}
                    className={`w-full px-3.5 py-2.5 border rounded-xl text-sm font-medium focus:outline-hidden transition-all cursor-pointer ${adminTheme.inputClass}`}
                  >
                    <option value="operational">
                      {isMs ? 'Portal Aktif & Permohonan Dibuka' : 'Portal Active & Applications Open'}
                    </option>
                    <option value="maintenance">
                      {isMs ? 'Mod Penyelenggaraan Sistem (Sementara)' : 'System Maintenance Mode (Temporary)'}
                    </option>
                  </select>
                </div>

                {/* Pengumuman Khas Banner */}
                <div>
                  <label className="block text-sm font-bold text-stone-900 dark:text-[#F5F2EC] mb-1.5">
                    {isMs ? 'Teks Pengumuman Portal' : 'Portal Announcement Banner Text'}
                  </label>
                  <input
                    type="text"
                    value={portalAnnouncement}
                    onChange={(e) => setPortalAnnouncement(e.target.value)}
                    placeholder={isMs ? 'Masukkan teks pengumuman portal' : 'Enter portal announcement text'}
                    className={`w-full px-3.5 py-2.5 border rounded-xl text-sm font-medium focus:outline-hidden transition-all ${adminTheme.inputClass}`}
                  />
                </div>
              </div>
            </div>

            {/* Section 3: Ringkasan Pengguna & Kawalan Pangkalan Data */}
            <div className={`p-4 sm:p-5 rounded-2xl border shadow-xs space-y-4 transition-colors ${adminTheme.surfaceClass}`}>
              <div className={`flex flex-wrap items-center justify-between gap-2 pb-3 border-b ${adminTheme.dividerClass}`}>
                <div className="flex items-center gap-2.5">
                  <div className={`w-8 h-8 rounded-lg border flex items-center justify-center font-bold ${adminTheme.activeMiniBtnClass}`}>
                    <Database className="w-4 h-4" />
                  </div>
                  <h4 className="text-base sm:text-lg font-extrabold text-stone-900 dark:text-[#F5F2EC] tracking-tight">
                    {isMs ? 'Kawalan Pangkalan Data & Penyelenggaraan Sesi' : 'Database Controls & Session Maintenance'}
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={() => void refreshDbAuditStats()}
                  disabled={loadingDbStats}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 border transition-colors cursor-pointer disabled:opacity-50 ${adminTheme.secondaryButtonClass}`}
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loadingDbStats ? 'animate-spin' : ''}`} />
                  <span>{isMs ? 'Semak Semula' : 'Refresh Counts'}</span>
                </button>
              </div>

              {/* Compact Hairline-Divided Live Database Summary Strip */}
              <div className={`rounded-xl border overflow-hidden ${adminTheme.dividerClass}`}>
                <div className={`grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 divide-y sm:divide-y-0 sm:divide-x ${adminTheme.dividerClass}`}>
                  <div className="px-3.5 py-3">
                    <div className="text-xs font-semibold text-stone-500 dark:text-stone-400">
                      {isMs ? 'Belia' : 'Youth'}
                    </div>
                    <div className="mt-0.5 text-lg font-extrabold tabular-nums text-stone-900 dark:text-[#F5F2EC]">
                      {dbStats ? `${dbStats.beliaCount}/100` : loadingDbStats ? '…' : '—'}
                    </div>
                  </div>
                  <div className="px-3.5 py-3">
                    <div className="text-xs font-semibold text-stone-500 dark:text-stone-400">
                      {isMs ? 'Mentor' : 'Mentors'}
                    </div>
                    <div className="mt-0.5 text-lg font-extrabold tabular-nums text-stone-900 dark:text-[#F5F2EC]">
                      {dbStats ? `${dbStats.mentorProfileCount}/10` : loadingDbStats ? '…' : '—'}
                    </div>
                  </div>
                  <div className="px-3.5 py-3">
                    <div className="text-xs font-semibold text-stone-500 dark:text-stone-400">
                      {isMs ? 'Admin' : 'Admins'}
                    </div>
                    <div className="mt-0.5 text-lg font-extrabold tabular-nums text-stone-900 dark:text-[#F5F2EC]">
                      {dbStats ? dbStats.adminCount : loadingDbStats ? '…' : '—'}
                    </div>
                  </div>
                  <div className="px-3.5 py-3">
                    <div className="text-xs font-semibold text-stone-500 dark:text-stone-400">
                      {isMs ? 'Perniagaan' : 'Businesses'}
                    </div>
                    <div className="mt-0.5 text-lg font-extrabold tabular-nums text-stone-900 dark:text-[#F5F2EC]">
                      {dbStats ? `${dbStats.businessCount}/100` : loadingDbStats ? '…' : '—'}
                    </div>
                  </div>
                  <div className="px-3.5 py-3">
                    <div className="text-xs font-semibold text-stone-500 dark:text-stone-400">
                      {isMs ? 'Produk' : 'Products'}
                    </div>
                    <div className="mt-0.5 text-lg font-extrabold tabular-nums text-stone-900 dark:text-[#F5F2EC]">
                      {dbStats ? `${dbStats.productCount}/126` : loadingDbStats ? '…' : '—'}
                    </div>
                  </div>
                  <div className="px-3.5 py-3">
                    <div className="text-xs font-semibold text-stone-500 dark:text-stone-400">
                      {isMs ? 'Rekod Manual' : 'Manual Records'}
                    </div>
                    <div
                      className={`mt-0.5 text-lg font-extrabold tabular-nums ${
                        !dbStats
                          ? 'text-stone-900 dark:text-[#F5F2EC]'
                          : dbStats.manualRecordCount === 0
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-amber-700 dark:text-amber-400'
                      }`}
                    >
                      {dbStats ? dbStats.manualRecordCount : loadingDbStats ? '…' : '—'}
                    </div>
                  </div>
                  <div className="px-3.5 py-3">
                    <div className="text-xs font-semibold text-stone-500 dark:text-stone-400">
                      {isMs ? 'Gambar Pendua' : 'Duplicate Images'}
                    </div>
                    <div
                      className={`mt-0.5 text-lg font-extrabold tabular-nums ${
                        !dbStats
                          ? 'text-stone-900 dark:text-[#F5F2EC]'
                          : dbStats.totalDuplicateImages === 0
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-amber-700 dark:text-amber-400'
                      }`}
                    >
                      {dbStats ? dbStats.totalDuplicateImages : loadingDbStats ? '…' : '—'}
                    </div>
                  </div>
                </div>
              </div>

              <div className="text-xs text-stone-600 dark:text-stone-300 leading-relaxed">
                {isMs
                  ? 'Gunakan "Segerak & Unikkan Data" untuk tambah rekod yang kurang dan unikkan gambar tanpa memadam data. Gunakan "Bersihkan Data Manual & Bina Semula" untuk memadam semua rekod manual merentas semua modul dan menggantikannya dengan set data bersih sistem (akaun admin anda dikekalkan).'
                  : 'Use "Sync & Deduplicate" to append missing records and replace duplicate images non-destructively. Use "Clean Manual Data & Rebuild" to remove all manual records across every module and restore the clean system dataset (your admin account is preserved).'}
                {dbStats && (
                  <span className="ml-1.5 font-semibold text-stone-700 dark:text-stone-200">
                    ({dbStats.source === 'firebase'
                      ? isMs ? 'Sumber: Firebase Langsung' : 'Source: Live Firebase'
                      : isMs ? 'Sumber: Cache Tempatan' : 'Source: Local Cache'})
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleSeedDatabase}
                  disabled={loading}
                  className={`px-4 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 transition-colors disabled:opacity-50 cursor-pointer shadow-xs ${adminTheme.primaryButtonClass}`}
                >
                  <Database className="w-4 h-4" />
                  <span>
                    {loading && !runningCleanReset
                      ? seedProgress
                        ? `${seedProgress.stage} (${seedProgress.completed}/${seedProgress.total})`
                        : isMs ? 'Menyegerak ke Firebase...' : 'Syncing to Firebase...'
                      : isMs ? 'Segerak & Unikkan Data di Firebase' : 'Sync & Deduplicate Data in Firebase'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowCleanResetConfirm(true)}
                  disabled={loading}
                  className="px-4 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 border border-red-300 dark:border-red-800/80 text-red-700 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors disabled:opacity-50 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>
                    {runningCleanReset
                      ? seedProgress
                        ? `${seedProgress.stage} (${seedProgress.completed}/${seedProgress.total})`
                        : isMs ? 'Membersihkan rekod manual...' : 'Cleaning manual records...'
                      : isMs ? 'Bersihkan Data Manual & Bina Semula' : 'Clean Manual Data & Rebuild'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleClearLocalSessionCache}
                  disabled={loading}
                  className={`px-4 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 border transition-colors cursor-pointer disabled:opacity-50 ${adminTheme.secondaryButtonClass}`}
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>{isMs ? 'Kosongkan Cache' : 'Clear Cache'}</span>
                </button>
              </div>

              {/* In-App Confirmation Panel for Clean Reset (no browser confirm/alert) */}
              {showCleanResetConfirm && (
                <div
                  role="dialog"
                  aria-modal="false"
                  aria-label={isMs ? 'Sahkan Pembersihan Data Manual' : 'Confirm Manual Data Cleanup'}
                  className="mt-3 p-4 rounded-xl border border-red-200 dark:border-red-900/70 bg-red-50/70 dark:bg-red-950/30 space-y-3"
                >
                  <div className="flex items-start gap-2.5">
                    <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
                    <div className="space-y-1 text-sm">
                      <div className="font-bold text-red-900 dark:text-red-200">
                        {isMs
                          ? 'Sahkan Pembersihan Semua Rekod Manual & Bina Semula?'
                          : 'Confirm Removal of All Manual Records & Rebuild?'}
                      </div>
                      <p className="text-xs text-red-800/90 dark:text-red-200/85 leading-relaxed">
                        {isMs
                          ? `Tindakan ini akan memadam semua rekod manual merentas semua 22 modul (${dbStats?.manualRecordCount ?? 0} dikesan sekarang: ${dbStats?.manualUsers ?? 0} pengguna, ${dbStats?.manualBusinesses ?? 0} perniagaan, ${dbStats?.manualProducts ?? 0} produk, ${dbStats?.manualOtherModules ?? 0} modul lain) dan menulis semula set data bersih K-Belia dengan gambar 100% unik. Akaun admin anda (nabilwahab03020302@gmail.com) akan dikekalkan sepenuhnya.`
                          : `This will permanently delete manual records across all 22 modules (${dbStats?.manualRecordCount ?? 0} currently detected: ${dbStats?.manualUsers ?? 0} users, ${dbStats?.manualBusinesses ?? 0} businesses, ${dbStats?.manualProducts ?? 0} products, ${dbStats?.manualOtherModules ?? 0} other modules) and rewrite the clean K-Belia dataset with 100% unique images. Your admin account (nabilwahab03020302@gmail.com) will be preserved.`}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => void handleConfirmCleanReset()}
                      disabled={loading}
                      className="px-4 py-2 rounded-lg text-xs font-bold bg-red-700 hover:bg-red-800 text-white transition-colors cursor-pointer disabled:opacity-50"
                    >
                      {isMs ? 'Ya, Padam Manual & Bina Semula' : 'Yes, Remove Manual & Rebuild'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowCleanResetConfirm(false)}
                      disabled={loading}
                      className={`px-4 py-2 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${adminTheme.secondaryButtonClass}`}
                    >
                      {isMs ? 'Batal' : 'Cancel'}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Submit Action */}
            <div className={`p-5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${adminTheme.surfaceClass}`}>
              <div className="space-y-1">
                <div className="text-sm font-bold text-stone-900 dark:text-[#F5F2EC]">
                  {isMs ? 'Simpan Tetapan Pentadbir' : 'Save Administrator Settings'}
                </div>
                <p className="text-[0.875rem] text-stone-600 dark:text-stone-300">
                  {isMs
                    ? 'Semua perubahan akan terus aktif pada portal usahawan.'
                    : 'All changes take effect immediately across the entrepreneur portal.'}
                </p>
              </div>

              <button
                type="submit"
                disabled={savingAdminSettings}
                className={`px-6 py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2 shadow-md transition-colors shrink-0 disabled:opacity-50 cursor-pointer ${adminTheme.primaryButtonClass}`}
              >
                <Save className="w-4 h-4" />
                <span>{savingAdminSettings ? (isMs ? 'Menyimpan...' : 'Saving...') : (isMs ? 'Simpan' : 'Save')}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {(selectedMentorForEdit || isCreatingMentor) && (
        <MentorProfileEditModal
          isOpen={Boolean(selectedMentorForEdit) || isCreatingMentor}
          onClose={() => {
            setSelectedMentorForEdit(null);
            setIsCreatingMentor(false);
          }}
          mentor={isCreatingMentor ? null : selectedMentorForEdit}
          isAdminEditing={true}
          onSave={(updated) => {
            onUpdateMentor?.(updated);
            setSelectedMentorForEdit(null);
            setIsCreatingMentor(false);
            showToast(
              isCreatingMentor
                ? isMs ? 'Mentor baharu berjaya didaftarkan!' : 'New mentor registered successfully!'
                : isMs ? 'Profil mentor berjaya dikemas kini!' : 'Mentor profile updated successfully!',
              'success'
            );
            onRefresh();
          }}
        />
      )}

      <EditBusinessModal
        isOpen={Boolean(editingBusiness) || isCreatingBusiness}
        business={isCreatingBusiness ? null : editingBusiness}
        isCreating={isCreatingBusiness}
        onClose={() => {
          setEditingBusiness(null);
          setIsCreatingBusiness(false);
        }}
        onSaved={() => {
          const created = isCreatingBusiness;
          setEditingBusiness(null);
          setIsCreatingBusiness(false);
          showToast(
            created
              ? isMs ? 'Perniagaan baharu berjaya ditambah!' : 'New business added successfully!'
              : isMs ? 'Maklumat perniagaan berjaya dikemas kini!' : 'Business details updated successfully!',
            'success'
          );
          onRefresh();
        }}
      />

      <EditBookingModal
        isOpen={Boolean(editingBooking) || isCreatingBooking}
        booking={isCreatingBooking ? null : editingBooking}
        slots={safeSlots}
        onClose={() => {
          setEditingBooking(null);
          setIsCreatingBooking(false);
        }}
        onSaved={() => {
          const created = isCreatingBooking;
          setEditingBooking(null);
          setIsCreatingBooking(false);
          showToast(
            created
              ? isMs ? 'Permohonan kiosk baharu ditambah!' : 'New kiosk application added!'
              : isMs ? 'Permohonan kiosk dikemas kini!' : 'Kiosk application updated!',
            'success'
          );
          onRefresh();
        }}
      />

      <EditMentorshipModal
        isOpen={Boolean(editingMentorship) || isCreatingMentorship}
        registration={isCreatingMentorship ? null : editingMentorship}
        mentors={mentors}
        onClose={() => {
          setEditingMentorship(null);
          setIsCreatingMentorship(false);
        }}
        onSaved={() => {
          const created = isCreatingMentorship;
          setEditingMentorship(null);
          setIsCreatingMentorship(false);
          showToast(
            created
              ? isMs ? 'Sesi bimbingan baharu ditambah!' : 'New advisory session added!'
              : isMs ? 'Sesi bimbingan dikemas kini!' : 'Advisory session updated!',
            'success'
          );
          onRefresh();
        }}
      />

      <ManageBusinessProductsModal
        isOpen={Boolean(managingProductsBusiness)}
        business={managingProductsBusiness}
        products={products}
        onClose={() => setManagingProductsBusiness(null)}
        onRefresh={onRefresh}
      />

      <EditSlotModal
        isOpen={Boolean(editingSlot)}
        slot={editingSlot}
        onClose={() => setEditingSlot(null)}
        onSaved={() => {
          setEditingSlot(null);
          showToast(
            isMs ? 'Maklumat slot kiosk berjaya dikemas kini!' : 'Kiosk slot details updated successfully!',
            'success'
          );
          onRefresh();
        }}
      />

      <EditProgramModal
        isOpen={Boolean(editingProgram)}
        program={editingProgram}
        onClose={() => setEditingProgram(null)}
        onSaved={() => {
          setEditingProgram(null);
          showToast(
            isMs ? 'Maklumat program berjaya dikemas kini!' : 'Program details updated successfully!',
            'success'
          );
          onRefresh();
        }}
      />
    </div>
  );
};
