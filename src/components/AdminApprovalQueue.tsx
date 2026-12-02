import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  X,
  XCircle,
  AlertCircle,
  FileText,
  Store,
  Coins,
  ShieldCheck,
  Wrench,
  TrendingUp,
  MapPin,
  Building2,
  Printer,
  Check,
  LayoutDashboard,
  Award,
  Edit3,
  Trash2,
  Plus,
  Clock,
  Download
} from 'lucide-react';
import { CapsuleBooking, GrantApplication, GrantEndorsement, CapsuleSlot, KelantanDistrict, YouthProgram, MaintenanceTicket, BookingStatus } from '../types';
import { formatDisplayDate, calculateOperationEndDate, generateMentorEndorsementOfficialHtml } from '../utils/printUtils';
import { downloadHtmlAsPdf } from '../utils/pdfGenerator';
import { OfficialApprovalReportModal } from './OfficialApprovalReportModal';
import {
  saveCapsuleSlot,
  saveProgram,
  deleteCapsuleSlot,
  deleteCapsuleBooking,
  deleteGrantApplication,
  updateBookingStatus,
  updateGrantApplicationStatus,
  updateMaintenanceTicketStatus,
  deleteMaintenanceTicket
} from '../services/dataService';
import { emitAdminOrMentorNotification } from '../services/notificationStore';
import { ImageDropzone } from './ImageDropzone';
import { showToast } from './ToastNotification';
import { ModernDatePicker } from './ModernDateTimePicker';
import { PortalImage } from './PortalImage';
import { resolveBookingKioskImage, resolveSlotImage } from '../utils/visualAssets';
import { PaginationBar, usePagination } from './PaginationBar';
import {
  DEFAULT_SORT_VALUE,
  ToolbarSortOption,
  buildStandardSortOptions,
  compareText,
  parseNumericAmount,
  sortRecords
} from '../utils/sortUtils';
import { useConfirmDelete } from '../context/ConfirmDeleteContext';
import { EditSlotModal } from './EditSlotModal';
import { EditBookingModal, EditGrantModal, EditMaintenanceTicketModal } from './AdminEditModals';
import { getRoleTheme } from '../utils/roleTheme';
import { AcronymText, MiddleTruncate, TabLabel } from './TypographyPrimitives';
import {
  GoogleWorkspaceSplitPane,
  SidePreviewEmptyState,
  SidePreviewHeader,
  SidePreviewMetricsStrip,
  WorkspaceHeaderCard,
  getWorkspaceActiveRowClass
} from './GoogleWorkspaceSplitPane';
import { useModalDismiss } from '../hooks/useModalDismiss';

const adminTheme = getRoleTheme('admin');

interface AdminApprovalQueueProps {
  bookings: CapsuleBooking[];
  grantApplications: GrantApplication[];
  grantEndorsements?: GrantEndorsement[];
  slots: CapsuleSlot[];
  maintenanceTickets?: MaintenanceTicket[];
  onApproveBooking: (bookingId: string, notes?: string) => Promise<void>;
  onRejectBooking: (bookingId: string, notes?: string) => Promise<void>;
  onApproveGrant: (grantId: string, notes?: string) => Promise<void>;
  onRejectGrant: (grantId: string, notes?: string) => Promise<void>;
  onUpdateSlotStatus?: (slotId: string, newStatus: 'available' | 'occupied' | 'maintenance') => Promise<void>;
  onUpdateTicketStatus?: (ticketId: string, status: MaintenanceTicket['status'], adminNotes?: string) => Promise<void>;
  onRefresh?: () => void;
}

export const AdminApprovalQueue: React.FC<AdminApprovalQueueProps> = ({
  bookings,
  grantApplications,
  grantEndorsements = [],
  slots,
  maintenanceTickets = [],
  onApproveBooking,
  onRejectBooking,
  onApproveGrant,
  onRejectGrant,
  onUpdateSlotStatus,
  onUpdateTicketStatus,
  onRefresh
}) => {
  const { confirmDelete } = useConfirmDelete();
  const [activeTab, setActiveTab] = useState<'overview' | 'kiosks' | 'grants' | 'facility' | 'audit'>('overview');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [adminNoteInput, setAdminNoteInput] = useState<{ [key: string]: string }>({});
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  // Admin Edit / Create Modals
  const [editingBooking, setEditingBooking] = useState<CapsuleBooking | null>(null);
  const [showCreateBooking, setShowCreateBooking] = useState(false);
  const [editingGrant, setEditingGrant] = useState<GrantApplication | null>(null);
  const [showCreateGrant, setShowCreateGrant] = useState(false);
  const [editingSlot, setEditingSlot] = useState<CapsuleSlot | null>(null);
  const [editingTicket, setEditingTicket] = useState<MaintenanceTicket | null>(null);
  const [showCreateTicket, setShowCreateTicket] = useState(false);

  // Reject Confirmation Modal State: "Adakah anda ingin tolak? Ya / Tidak"
  const [rejectModalData, setRejectModalData] = useState<{
    type: 'kiosk' | 'grant';
    id: string;
    name: string;
    business: string;
    slotOrProgram?: string;
  } | null>(null);

  // Selection states for Google Workspace Split-Pane previews
  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(null);
  const [mobileBookingOpen, setMobileBookingOpen] = useState(false);

  const [selectedGrantId, setSelectedGrantId] = useState<string | null>(null);
  const [mobileGrantOpen, setMobileGrantOpen] = useState(false);

  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);
  const [mobileSlotOpen, setMobileSlotOpen] = useState(false);

  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [mobileTicketOpen, setMobileTicketOpen] = useState(false);

  const [bookingSortPreset, setBookingSortPreset] = useState<string>(DEFAULT_SORT_VALUE);
  const [grantSortPreset, setGrantSortPreset] = useState<string>(DEFAULT_SORT_VALUE);

  const [slotSearch, setSlotSearch] = useState('');
  const [slotStatusFilter, setSlotStatusFilter] = useState<'all' | 'available' | 'occupied' | 'maintenance'>('all');
  const [slotSortPreset, setSlotSortPreset] = useState<string>(DEFAULT_SORT_VALUE);

  const [ticketSearch, setTicketSearch] = useState('');
  const [ticketStatusFilter, setTicketStatusFilter] = useState<'all' | 'received' | 'in_progress' | 'resolved'>('all');
  const [ticketSortPreset, setTicketSortPreset] = useState<string>(DEFAULT_SORT_VALUE);

  const bookingSortOptions: ToolbarSortOption[] = buildStandardSortOptions([
    { value: 'status_pending', label: 'Status (Menunggu Dahulu)' },
    { value: 'hub_asc', label: 'Hab Lokasi (A - Z)' },
    { value: 'category_asc', label: 'Kategori Perniagaan (A - Z)' }
  ]);

  const grantSortOptions: ToolbarSortOption[] = buildStandardSortOptions([
    { value: 'status_pending', label: 'Status (Menunggu Dahulu)' },
    { value: 'amount_desc', label: 'Jumlah Geran (Tertinggi)' },
    { value: 'program_asc', label: 'Nama Program (A - Z)' }
  ]);

  const slotSortOptions: ToolbarSortOption[] = buildStandardSortOptions([
    { value: 'rate_asc', label: 'Kadar Sewa (Terendah)' },
    { value: 'rate_desc', label: 'Kadar Sewa (Tertinggi)' },
    { value: 'district_asc', label: 'Jajahan (A - Z)' },
    { value: 'status_available', label: 'Status (Tersedia Dahulu)' }
  ]);

  const ticketSortOptions: ToolbarSortOption[] = buildStandardSortOptions([
    { value: 'status_received', label: 'Status (Diterima Dahulu)' },
    { value: 'slot_asc', label: 'Kod Kiosk (A - Z)' },
    { value: 'category_asc', label: 'Kategori Aduan (A - Z)' }
  ]);

  // Filter Bookings directly by statusFilter so real-time updates reflect consistently across tabs
  const filteredBookings = bookings.filter((b) => {
    const matchStatus = statusFilter === 'all' ? true : b.status === statusFilter;
    const matchSearch =
      (b.applicantName || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (b.businessName || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (b.slotCode || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (b.hubLocation || '').toLowerCase().includes(searchQuery.toLowerCase());
    return matchStatus && matchSearch;
  });

  // Filter Grants directly by statusFilter
  const filteredGrants = grantApplications.filter((g) => {
    const matchStatus = statusFilter === 'all' ? true : g.status === statusFilter;
    const matchSearch =
      (g.applicantName || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (g.businessName || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (g.programTitle || '').toLowerCase().includes(searchQuery.toLowerCase());
    return matchStatus && matchSearch;
  });

  const statusOrder: Record<string, number> = { pending: 0, approved: 1, rejected: 2, cancelled: 3 };
  const sortedBookings = sortRecords(filteredBookings, {
    sortBy: bookingSortPreset,
    getName: (b) => b.businessName || b.applicantName || b.slotCode || '',
    customCompare: (a, b, mode) => {
      if (mode === 'status_pending') return (statusOrder[a.status] ?? 3) - (statusOrder[b.status] ?? 3);
      if (mode === 'hub_asc') return compareText(a.hubLocation, b.hubLocation);
      if (mode === 'category_asc') return compareText(a.businessCategory, b.businessCategory);
      return null;
    }
  });

  const sortedGrants = sortRecords(filteredGrants, {
    sortBy: grantSortPreset,
    getName: (g) => g.businessName || g.applicantName || g.programTitle || '',
    customCompare: (a, b, mode) => {
      if (mode === 'status_pending') return (statusOrder[a.status] ?? 3) - (statusOrder[b.status] ?? 3);
      if (mode === 'amount_desc') return parseNumericAmount(b.grantAmount) - parseNumericAmount(a.grantAmount);
      if (mode === 'program_asc') return compareText(a.programTitle, b.programTitle);
      return null;
    }
  });

  const baseFacilitySlots = slots.filter((s) => {
    if (slotStatusFilter !== 'all' && s.status !== slotStatusFilter) return false;
    const q = slotSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      (s.code || '').toLowerCase().includes(q) ||
      (s.name || '').toLowerCase().includes(q) ||
      (s.hubLocation || '').toLowerCase().includes(q) ||
      (s.district || '').toLowerCase().includes(q)
    );
  });

  const slotStatusOrder: Record<string, number> = { available: 0, occupied: 1, maintenance: 2 };
  const filteredFacilitySlots = sortRecords(baseFacilitySlots, {
    sortBy: slotSortPreset,
    getName: (s) => `${s.code || ''} ${s.name || ''}`.trim(),
    customCompare: (a, b, mode) => {
      if (mode === 'rate_asc') return (Number(a.monthlyRate) || 0) - (Number(b.monthlyRate) || 0);
      if (mode === 'rate_desc') return (Number(b.monthlyRate) || 0) - (Number(a.monthlyRate) || 0);
      if (mode === 'district_asc') return compareText(a.district, b.district);
      if (mode === 'status_available') return (slotStatusOrder[a.status] ?? 3) - (slotStatusOrder[b.status] ?? 3);
      return null;
    }
  });

  const ticketOrder: Record<string, number> = { received: 0, in_progress: 1, resolved: 2 };
  const baseFilteredTickets = maintenanceTickets.filter((t) => {
    if (ticketStatusFilter !== 'all' && t.status !== ticketStatusFilter) return false;
    const q = ticketSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      (t.slotCode || '').toLowerCase().includes(q) ||
      (t.kioskName || '').toLowerCase().includes(q) ||
      (t.reporterName || '').toLowerCase().includes(q) ||
      (t.issueCategory || '').toLowerCase().includes(q) ||
      (t.description || '').toLowerCase().includes(q)
    );
  });

  const sortedTickets = sortRecords(baseFilteredTickets, {
    sortBy: ticketSortPreset,
    getName: (t) => `${t.slotCode || ''} ${t.kioskName || ''} ${t.reporterName || ''}`.trim(),
    customCompare: (a, b, mode) => {
      if (mode === 'status_received') return (ticketOrder[a.status] ?? 3) - (ticketOrder[b.status] ?? 3);
      if (mode === 'slot_asc') return compareText(a.slotCode, b.slotCode);
      if (mode === 'category_asc') return compareText(a.issueCategory, b.issueCategory);
      return null;
    }
  });

  const bookingsPagination = usePagination(sortedBookings, 7, [
    statusFilter,
    searchQuery,
    bookingSortPreset,
    sortedBookings.length
  ]);
  const grantsPagination = usePagination(sortedGrants, 7, [
    statusFilter,
    searchQuery,
    grantSortPreset,
    sortedGrants.length
  ]);
  const facilitySlotsPagination = usePagination(filteredFacilitySlots, 7, [
    slotSearch,
    slotStatusFilter,
    slotSortPreset,
    filteredFacilitySlots.length
  ]);
  const ticketsPagination = usePagination(sortedTickets, 7, [
    ticketSearch,
    ticketStatusFilter,
    ticketSortPreset,
    sortedTickets.length
  ]);

  const selectedBooking = useMemo(
    () =>
      sortedBookings.find((b) => b.id === selectedBookingId) ||
      bookingsPagination.paginatedItems[0] ||
      sortedBookings[0] ||
      null,
    [sortedBookings, selectedBookingId, bookingsPagination.paginatedItems]
  );

  const selectedGrant = useMemo(
    () =>
      sortedGrants.find((g) => g.id === selectedGrantId) ||
      grantsPagination.paginatedItems[0] ||
      sortedGrants[0] ||
      null,
    [sortedGrants, selectedGrantId, grantsPagination.paginatedItems]
  );

  const selectedSlot = useMemo(
    () =>
      filteredFacilitySlots.find((s) => s.id === selectedSlotId) ||
      facilitySlotsPagination.paginatedItems[0] ||
      filteredFacilitySlots[0] ||
      null,
    [filteredFacilitySlots, selectedSlotId, facilitySlotsPagination.paginatedItems]
  );

  const selectedTicket = useMemo(
    () =>
      sortedTickets.find((t) => t.id === selectedTicketId) ||
      ticketsPagination.paginatedItems[0] ||
      sortedTickets[0] ||
      null,
    [sortedTickets, selectedTicketId, ticketsPagination.paginatedItems]
  );

  const handleApproveBooking = async (id: string) => {
    setActionLoading(id);
    try {
      await onApproveBooking(id, adminNoteInput[id] || 'Permohonan diluluskan dengan subsidi 50% tajaan Kerajaan Negeri Kelantan.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleRejectBooking = async (id: string) => {
    setActionLoading(id);
    try {
      await onRejectBooking(id, adminNoteInput[id] || 'Permohonan tidak dapat dipertimbangkan buat masa ini.');
    } finally {
      setActionLoading(null);
    }
  };

  const findMatchingEndorsement = (grant: GrantApplication): GrantEndorsement | null => {
    return (
      grantEndorsements.find(
        (e) =>
          (grant.endorsementId && e.id === grant.endorsementId) ||
          (grant.endorsementCode && e.endorsementCode === grant.endorsementCode) ||
          (e.grantApplicationId && e.grantApplicationId === grant.id) ||
          (grant.endorsedByMentorId &&
            e.mentorId === grant.endorsedByMentorId &&
            e.businessName?.trim().toLowerCase() === grant.businessName?.trim().toLowerCase())
      ) || null
    );
  };

  const handleDownloadGrantEndorsementPdf = async (grant: GrantApplication) => {
    const matched = findMatchingEndorsement(grant);
    const letterPayload: GrantEndorsement = matched || {
      id: grant.endorsementId || `end-${grant.id}`,
      endorsementCode: grant.endorsementCode || `PERAKUAN-${grant.id.slice(0, 8).toUpperCase()}`,
      grantApplicationId: grant.id,
      mentorId: grant.endorsedByMentorId || 'mentor-1',
      mentorName: grant.endorsedByMentorName || 'Panel Mentor KBelia',
      mentorAgency: 'Hab Usahawan KBelia',
      mentorDesignation: 'Panel Penilai & Pembimbing Mentor',
      menteeId: grant.applicantId,
      menteeName: grant.applicantName,
      menteePhone: grant.applicantPhone,
      businessName: grant.businessName,
      businessCategory: grant.businessCategory,
      district: (grant.district as KelantanDistrict) || 'Kota Bharu',
      recommendedAmount: grant.grantAmount || grant.amount || 'RM3,000',
      grantProgramTitle: grant.programTitle,
      justification: grant.mentorSupportNotes || grant.fundPurpose || 'Permohonan ini telah disemak dan disokong oleh Mentor bertauliah KBelia.',
      businessReadinessRemark: 'Disahkan layak melalui semakan kesediaan operasi Mentor.',
      issuedAt: (grant.mentorEndorsedAt || grant.updatedAt || new Date().toISOString()).split('T')[0],
      status: 'active'
    };
    const html = generateMentorEndorsementOfficialHtml(letterPayload);
    const ok = await downloadHtmlAsPdf(html, `Surat_Sokongan_Mentor_${letterPayload.endorsementCode}`);
    if (ok) {
      showToast('Surat Sokongan Mentor berjaya dimuat turun sebagai PDF.', 'success');
    } else {
      showToast('Gagal menjana PDF Surat Sokongan Mentor.', 'error');
    }
  };

  const handleApproveGrant = async (id: string) => {
    const targetGrant = grantApplications.find((g) => g.id === id);
    if (!targetGrant?.mentorEndorsed) {
      showToast('Sokongan Mentor diperlukan terlebih dahulu sebelum Pentadbir boleh meluluskan geran ini.', 'warning');
      return;
    }
    setActionLoading(id);
    try {
      await onApproveGrant(id, adminNoteInput[id] || 'Bantuan dana geran diluluskan oleh panel penilai Hab Usahawan KBelia.');
    } catch (err: any) {
      if (err?.message === 'MENTOR_ENDORSEMENT_REQUIRED') {
        showToast('Sokongan Mentor wajib diterima dahulu sebelum kelulusan Pentadbir.', 'warning');
      } else {
        showToast('Gagal meluluskan permohonan geran.', 'error');
      }
    } finally {
      setActionLoading(null);
    }
  };

  const handleRejectGrant = async (id: string) => {
    setActionLoading(id);
    try {
      await onRejectGrant(id, adminNoteInput[id] || 'Dokumen sokongan tidak lengkap atau kuota pusingan telah dipenuhi.');
    } finally {
      setActionLoading(null);
    }
  };

  // Confirmation actions for popup modal ("Ya" / "Tidak")
  const handleConfirmReject = async () => {
    if (!rejectModalData) return;
    const target = rejectModalData;
    setRejectModalData(null);

    if (target.type === 'kiosk') {
      await handleRejectBooking(target.id);
    } else {
      await handleRejectGrant(target.id);
    }
  };

  const handleCancelReject = () => {
    setRejectModalData(null);
  };

  const handleDirectBookingStatus = async (booking: CapsuleBooking, nextStatus: BookingStatus) => {
    setActionLoading(booking.id);
    try {
      await updateBookingStatus(
        booking.id,
        nextStatus,
        booking.adminNotes || '',
        booking.slotId,
        booking.businessName,
        booking.applicantId,
        booking
      );
      showToast(`Status permohonan ${booking.businessName} ditukar kepada ${nextStatus}.`, 'success');
      onRefresh?.();
    } catch {
      showToast('Gagal menukar status permohonan kiosk.', 'error');
    } finally {
      setActionLoading(null);
    }
  };

  const handleDeleteBookingRecord = async (booking: CapsuleBooking) => {
    try {
      await deleteCapsuleBooking(booking);
      showToast(`Permohonan ${booking.businessName} telah dipadam.`, 'info');
      onRefresh?.();
    } catch {
      showToast('Gagal memadam permohonan kiosk.', 'error');
    }
  };

  const handleDirectGrantStatus = async (grant: GrantApplication, nextStatus: GrantApplication['status']) => {
    if (nextStatus === 'approved' && !grant.mentorEndorsed) {
      showToast('Permohonan geran ini wajib disokong Mentor terlebih dahulu sebelum diluluskan.', 'warning');
      return;
    }
    setActionLoading(grant.id);
    try {
      await updateGrantApplicationStatus(grant.id, nextStatus, grant.adminNotes || '', grant);
      showToast(`Status permohonan geran ${grant.businessName} dikemas kini.`, 'success');
      onRefresh?.();
    } catch (err: any) {
      if (err?.message === 'MENTOR_ENDORSEMENT_REQUIRED') {
        showToast('Permohonan geran belum mendapat sokongan Mentor.', 'warning');
      } else {
        showToast('Gagal menukar status permohonan geran.', 'error');
      }
    } finally {
      setActionLoading(null);
    }
  };

  const handleDeleteGrantRecord = async (grant: GrantApplication) => {
    try {
      await deleteGrantApplication(grant.id);
      showToast(`Permohonan geran ${grant.businessName} telah dipadam.`, 'info');
      onRefresh?.();
    } catch {
      showToast('Gagal memadam permohonan geran.', 'error');
    }
  };

  const handleDirectTicketStatus = async (ticket: MaintenanceTicket, nextStatus: MaintenanceTicket['status']) => {
    setActionLoading(ticket.id);
    try {
      await updateMaintenanceTicketStatus(ticket.id, nextStatus, ticket.adminNotes, ticket);
      showToast(`Status tiket aduan ${ticket.slotCode} dikemas kini.`, 'success');
      onRefresh?.();
    } catch {
      showToast('Gagal menukar status tiket aduan.', 'error');
    } finally {
      setActionLoading(null);
    }
  };

  const handleDeleteTicketRecord = async (ticket: MaintenanceTicket) => {
    try {
      await deleteMaintenanceTicket(ticket.id);
      showToast(`Tiket aduan ${ticket.slotCode} telah dipadam.`, 'info');
      onRefresh?.();
    } catch {
      showToast('Gagal memadam tiket aduan.', 'error');
    }
  };

  const handleDeleteSlotRecord = async (slot: CapsuleSlot) => {
    try {
      await deleteCapsuleSlot(slot.id);
      showToast(`Slot kiosk ${slot.code} telah dipadam.`, 'info');
      onRefresh?.();
    } catch {
      showToast('Gagal memadam slot kiosk.', 'error');
    }
  };

  // State for Official Approval Report Modal
  const [showOfficialReport, setShowOfficialReport] = useState(false);

  // State for Add Capsule Slot Modal
  const [showAddSlotModal, setShowAddSlotModal] = useState(false);
  const [slotCode, setSlotCode] = useState('');
  const [slotName, setSlotName] = useState('');
  const [slotHub, setSlotHub] = useState('Hab Usahawan Bachok');
  const [slotDistrict, setSlotDistrict] = useState<KelantanDistrict>('Bachok');
  const [slotSize, setSlotSize] = useState('10ft x 10ft Kapsul Standard');
  const [slotMonthlyRate, setSlotMonthlyRate] = useState('150');
  const [slotAmenities, setSlotAmenities] = useState('Palam Elektrik 13A, WiFi 500Mbps, Rak Paparan Bertingkat');
  const [slotImageUrl, setSlotImageUrl] = useState('/assets/generated/kiosk_modular_kbelia.jpg');
  const [savingSlot, setSavingSlot] = useState(false);

  // State for Add Program Modal
  const [showAddProgramModal, setShowAddProgramModal] = useState(false);
  const [progTitle, setProgTitle] = useState('');
  const [progCategory, setProgCategory] = useState<YouthProgram['category']>('Geran & Dana');
  const [progDate, setProgDate] = useState('Sepanjang Bulan');
  const [progLocation, setProgLocation] = useState('Hub Keusahawanan Belia Kelantan');
  const [progAmount, setProgAmount] = useState('RM3,000');
  const [progDesc, setProgDesc] = useState('');
  const [progOrganizer, setProgOrganizer] = useState('Unit Keusahawanan Belia Kelantan');
  const [savingProgram, setSavingProgram] = useState(false);

  const { handleBackdropClick: handleAddSlotBackdropClick } = useModalDismiss(
    showAddSlotModal,
    () => setShowAddSlotModal(false),
    savingSlot
  );
  const { handleBackdropClick: handleAddProgramBackdropClick } = useModalDismiss(
    showAddProgramModal,
    () => setShowAddProgramModal(false),
    savingProgram
  );
  const { handleBackdropClick: handleRejectBackdropClick } = useModalDismiss(
    Boolean(rejectModalData),
    handleCancelReject,
    Boolean(actionLoading)
  );

  // Handle Save New Slot Directly by Admin
  const handleCreateSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!slotCode.trim() || !slotName.trim()) {
      showToast('Sila lengkapkan kod dan nama unit kiosk.', 'error');
      return;
    }
    try {
      setSavingSlot(true);
      const amenitiesList = slotAmenities.split(',').map(s => s.trim()).filter(Boolean);
      await saveCapsuleSlot({
        code: slotCode.toUpperCase(),
        name: slotName,
        hubLocation: slotHub,
        district: slotDistrict,
        size: slotSize,
        monthlyRate: parseFloat(slotMonthlyRate) || 150,
        dailyRate: Math.round((parseFloat(slotMonthlyRate) || 150) / 10),
        status: 'available',
        amenities: amenitiesList,
        imageUrl: slotImageUrl
      });

      emitAdminOrMentorNotification({
        title: `Kiosk Niaga Baharu: ${slotCode.toUpperCase()}`,
        message: `${slotName} di jajahan ${slotDistrict} kini dibuka untuk permohonan usahawan belia Kelantan (RM${slotMonthlyRate} sebulan).`,
        type: 'kiosk',
        senderRole: 'admin',
        sender: 'Pentadbir KBelia'
      });

      setShowAddSlotModal(false);
      setSlotCode('');
      setSlotName('');
      showToast('Kiosk baharu berjaya didaftarkan!', 'success');
      if (onRefresh) onRefresh();
    } catch (err) {
      console.error(err);
      showToast('Gagal menambah kiosk baharu.', 'error');
    } finally {
      setSavingSlot(false);
    }
  };

  // Handle Save New Program Directly by Admin
  const handleCreateProgram = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!progTitle.trim()) {
      showToast('Sila lengkapkan tajuk program atau geran.', 'error');
      return;
    }
    try {
      setSavingProgram(true);
      await saveProgram({
        title: progTitle,
        category: progCategory,
        date: progDate || 'Sepanjang Bulan',
        location: progLocation,
        grantAmount: progAmount,
        description: progDesc,
        organizer: progOrganizer,
        isFeatured: true
      });

      emitAdminOrMentorNotification({
        title: `Pengumuman Geran & Program: ${progTitle}`,
        message: `${progTitle} (${progAmount}) kini dibuka untuk penyertaan usahawan belia Kelantan.`,
        type: 'grant',
        senderRole: 'admin',
        sender: 'Pentadbir KBelia'
      });

      setShowAddProgramModal(false);
      setProgTitle('');
      setProgDesc('');
      showToast('Program & geran baharu berjaya diterbitkan!', 'success');
      if (onRefresh) onRefresh();
    } catch (err) {
      console.error(err);
      showToast('Gagal menambah program geran baharu.', 'error');
    } finally {
      setSavingProgram(false);
    }
  };

  // District Demand Calculation
  const districtDemandCount: { [key: string]: number } = {};
  bookings.forEach(b => {
    const loc = b.hubLocation || 'Lain-lain';
    districtDemandCount[loc] = (districtDemandCount[loc] || 0) + 1;
  });

  return (
    <div className={`rounded-3xl border p-5 md:p-6 shadow-xs overflow-visible animate-dashboard-tab ${adminTheme.surfaceClass}`}>
      {/* Top Header */}
      <div className={`-mx-5 -mt-5 md:-mx-6 md:-mt-6 px-5 pt-5 md:px-6 md:pt-6 pb-4 mb-4 border-b rounded-t-3xl ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
        <h2 className="text-xl sm:text-2xl font-extrabold text-stone-900 dark:text-[#F5F2EC] tracking-tight">
          Pusat Semakan Permohonan &amp; Pengurusan Kiosk
        </h2>
      </div>

      {/* Main Tab Segmented Controls + Quick Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Kategori semakan pentadbir">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'overview'}
            onClick={() => setActiveTab('overview')}
            className={`px-4 py-2 rounded-xl text-sm transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              activeTab === 'overview'
                ? `${adminTheme.segmentedActiveClass} font-bold`
                : `${adminTheme.secondaryButtonClass} font-semibold`
            }`}
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            <TabLabel text="Ringkasan 3-Kolum" />
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'kiosks'}
            onClick={() => setActiveTab('kiosks')}
            className={`px-4 py-2 rounded-xl text-sm transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              activeTab === 'kiosks'
                ? `${adminTheme.segmentedActiveClass} font-bold`
                : `${adminTheme.secondaryButtonClass} font-semibold`
            }`}
          >
            <Store className="w-3.5 h-3.5" />
            <TabLabel text="Kiosk" />
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'grants'}
            onClick={() => setActiveTab('grants')}
            className={`px-4 py-2 rounded-xl text-sm transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              activeTab === 'grants'
                ? `${adminTheme.segmentedActiveClass} font-bold`
                : `${adminTheme.secondaryButtonClass} font-semibold`
            }`}
          >
            <Coins className="w-3.5 h-3.5" />
            <TabLabel text="Geran" />
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'facility'}
            onClick={() => setActiveTab('facility')}
            className={`px-4 py-2 rounded-xl text-sm transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              activeTab === 'facility'
                ? `${adminTheme.segmentedActiveClass} font-bold`
                : `${adminTheme.secondaryButtonClass} font-semibold`
            }`}
          >
            <Wrench className="w-3.5 h-3.5" />
            <TabLabel text="Fasiliti" />
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'audit'}
            onClick={() => setActiveTab('audit')}
            className={`px-4 py-2 rounded-xl text-sm transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              activeTab === 'audit'
                ? `${adminTheme.segmentedActiveClass} font-bold`
                : `${adminTheme.secondaryButtonClass} font-semibold`
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <TabLabel text="Peta Audit" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAddSlotModal(true)}
            className={`px-3.5 py-2 rounded-xl text-sm font-bold flex items-center gap-1.5 transition-all shadow-xs cursor-pointer ${adminTheme.primaryButtonClass}`}
          >
            <Building2 className="w-3.5 h-3.5" />
            <span>Daftar Kiosk Niaga</span>
          </button>

          <button
            type="button"
            onClick={() => setShowAddProgramModal(true)}
            className={`px-3.5 py-2 rounded-xl text-sm font-bold flex items-center gap-1.5 transition-all shadow-xs cursor-pointer ${adminTheme.secondaryButtonClass}`}
          >
            <Award className={`w-3.5 h-3.5 ${adminTheme.accentTextClass}`} />
            <span>Terbit Program</span>
          </button>

          <button
            type="button"
            onClick={() => setShowOfficialReport(true)}
            className={`px-3.5 py-2 rounded-xl text-sm font-bold flex items-center gap-1.5 transition-all shadow-xs cursor-pointer ${adminTheme.secondaryButtonClass}`}
            title="Muat turun ringkasan rasmi kelulusan"
          >
            <Printer className="w-3.5 h-3.5 opacity-80" />
            <span>Laporan PDF</span>
          </button>
        </div>
      </div>

      {/* TAB 0: 3-COLUMN OVERVIEW MATCHING WIREFRAME */}
      {activeTab === 'overview' && (
        <div key="overview" className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-5 mb-2 items-stretch animate-dashboard-tab">
          
          {/* Kolum 1: Permohonan Sewa Kiosk */}
          <div
            style={{ '--stagger': 0 } as React.CSSProperties}
            className={`animate-dashboard-card relative overflow-hidden min-w-0 rounded-2xl border p-4 sm:p-5 shadow-2xs flex flex-col justify-start h-full ${adminTheme.surfaceClass}`}
          >
            <div>
              <div className={`flex items-center gap-2.5 pb-3 mb-2 border-b ${adminTheme.dividerClass}`}>
                <Store className={`w-4.5 h-4.5 shrink-0 ${adminTheme.accentTextClass}`} />
                <h4 className="text-base sm:text-lg font-extrabold text-stone-900 dark:text-[#F5F2EC] tracking-tight">
                  Permohonan Sewa Kiosk
                </h4>
              </div>

              {/* Booking items list */}
              <div className={`divide-y max-h-[500px] overflow-y-auto pr-1 ${adminTheme.dividerClass}`}>
                {bookings.filter(b => b.status === 'pending').length === 0 ? (
                  <div className={`text-center py-10 border border-dashed rounded-xl mt-2 ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
                    <CheckCircle2 className="w-8 h-8 text-stone-400 dark:text-stone-500 mx-auto mb-1" />
                    <p className="text-sm font-bold text-stone-900 dark:text-[#F5F2EC]">Semua Permohonan Selesai Disemak</p>
                    <p className="text-[0.9375rem] text-stone-600 dark:text-stone-300 mt-0.5">Tiada permohonan baru menunggu kelulusan.</p>
                  </div>
                ) : (
                  bookings.filter(b => b.status === 'pending').slice(0, 5).map(b => (
                    <div key={b.id} className="py-3.5 space-y-2 first:pt-2 last:pb-1">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono text-[0.8125rem] font-bold text-stone-900 dark:text-[#F5F2EC]">{b.slotCode}</span>
                            <span className="text-sm text-stone-600 dark:text-stone-300">· {b.hubLocation.split(' ')[0]}</span>
                          </div>
                          <h5 className="text-sm font-bold text-stone-900 dark:text-[#F5F2EC]">{b.businessName}</h5>
                          <p className="text-[0.9375rem] text-stone-600 dark:text-stone-300">{b.applicantName} · {b.businessCategory}</p>
                        </div>
                        <span className="text-[0.8125rem] font-semibold text-amber-700 dark:text-amber-300 shrink-0">Menunggu</span>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setEditingBooking(b)}
                            className={`p-1.5 rounded-xl border cursor-pointer transition-colors ${adminTheme.activeMiniBtnClass}`}
                            title="Sunting"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              confirmDelete({
                                itemName: `${b.businessName} (${b.slotCode})`,
                                itemType: 'Permohonan Kiosk',
                                onConfirm: () => handleDeleteBookingRecord(b)
                              })
                            }
                            className={`p-1.5 rounded-xl ${adminTheme.dangerOutlineButtonClass}`}
                            title="Padam"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setRejectModalData({ type: 'kiosk', id: b.id, name: b.applicantName, business: b.businessName, slotOrProgram: b.slotCode })}
                            className={`px-3 py-1 rounded-xl text-[0.8125rem] font-semibold ${adminTheme.dangerOutlineButtonClass}`}
                          >
                            Tolak
                          </button>
                          <button
                            type="button"
                            onClick={() => handleApproveBooking(b.id)}
                            className={`px-3 py-1 rounded-xl text-sm font-bold flex items-center gap-1 ${adminTheme.primaryButtonClass}`}
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Lulus</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Kolum 2: Permohonan Dana & Geran Belia */}
          <div
            style={{ '--stagger': 1 } as React.CSSProperties}
            className={`animate-dashboard-card relative overflow-hidden min-w-0 rounded-2xl border p-4 sm:p-5 shadow-2xs flex flex-col justify-start h-full ${adminTheme.surfaceClass}`}
          >
            <div>
              <div className={`flex items-center gap-2.5 pb-3 mb-2 border-b ${adminTheme.dividerClass}`}>
                <Coins className={`w-4.5 h-4.5 shrink-0 ${adminTheme.accentStrongTextClass}`} />
                <h4 className="text-base sm:text-lg font-extrabold text-stone-900 dark:text-[#F5F2EC] tracking-tight">
                  Permohonan Geran &amp; Pembiayaan
                </h4>
              </div>

              {/* Grant items list */}
              <div className={`divide-y max-h-[500px] overflow-y-auto pr-1 ${adminTheme.dividerClass}`}>
                {grantApplications.filter(g => g.status === 'pending').length === 0 ? (
                  <div className={`text-center py-10 border border-dashed rounded-xl mt-2 ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
                    <Award className="w-8 h-8 text-stone-400 dark:text-stone-500 mx-auto mb-1" />
                    <p className="text-sm font-bold text-stone-900 dark:text-[#F5F2EC]">Tiada Permohonan Geran Tertangguh</p>
                    <p className="text-[0.9375rem] text-stone-600 dark:text-stone-300 mt-0.5">Semua semakan kelayakan pembiayaan telah diproses.</p>
                  </div>
                ) : (
                  grantApplications.filter(g => g.status === 'pending').slice(0, 5).map(g => (
                    <div key={g.id} className="py-3.5 space-y-2 first:pt-2 last:pb-1">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono text-[0.8125rem] font-bold text-stone-900 dark:text-[#F5F2EC]">{g.grantAmount || 'RM 3,000'}</span>
                            <span className="text-sm text-stone-600 dark:text-stone-300">· {g.district || g.businessCategory || 'Kelantan'}</span>
                          </div>
                          <h5 className="text-sm font-bold text-stone-900 dark:text-[#F5F2EC]">{g.programTitle}</h5>
                          <p className="text-[0.9375rem] text-stone-600 dark:text-stone-300">{g.applicantName} ({g.businessName})</p>
                          <p className={`text-xs font-semibold mt-0.5 ${
                            g.mentorEndorsed
                              ? 'text-emerald-700 dark:text-emerald-300'
                              : 'text-amber-700 dark:text-amber-300'
                          }`}>
                            {g.mentorEndorsed
                              ? `Disokong Mentor: ${g.endorsedByMentorName || 'Panel Mentor'}${g.endorsementCode ? ` (${g.endorsementCode})` : ''}`
                              : 'Menunggu Sokongan Mentor'}
                          </p>
                        </div>
                        <span className="text-[0.8125rem] font-semibold text-amber-700 dark:text-amber-300 shrink-0">
                          {g.mentorEndorsed ? 'Sedia Lulus' : 'Semakan Mentor'}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setEditingGrant(g)}
                            className={`p-1.5 rounded-xl border cursor-pointer transition-colors ${adminTheme.activeMiniBtnClass}`}
                            title="Sunting"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          {g.mentorEndorsed && (
                            <button
                              type="button"
                              onClick={() => void handleDownloadGrantEndorsementPdf(g)}
                              className={`p-1.5 rounded-xl border cursor-pointer transition-colors ${adminTheme.secondaryButtonClass}`}
                              title="Muat Turun Surat Sokongan Mentor (PDF)"
                            >
                              <Download className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() =>
                              confirmDelete({
                                itemName: `${g.businessName} (${g.programTitle})`,
                                itemType: 'Permohonan Geran',
                                onConfirm: () => handleDeleteGrantRecord(g)
                              })
                            }
                            className={`p-1.5 rounded-xl ${adminTheme.dangerOutlineButtonClass}`}
                            title="Padam"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setRejectModalData({ type: 'grant', id: g.id, name: g.applicantName, business: g.businessName, slotOrProgram: g.programTitle })}
                            className={`px-3 py-1 rounded-xl text-[0.8125rem] font-semibold ${adminTheme.dangerOutlineButtonClass}`}
                          >
                            Tolak
                          </button>
                          <button
                            type="button"
                            disabled={!g.mentorEndorsed || actionLoading === g.id}
                            title={g.mentorEndorsed ? 'Luluskan permohonan geran' : 'Wajib disokong Mentor terlebih dahulu'}
                            onClick={() => handleApproveGrant(g.id)}
                            className={`px-3 py-1 rounded-xl text-sm font-bold flex items-center gap-1 cursor-pointer disabled:bg-slate-200 disabled:text-slate-500 dark:disabled:bg-zinc-800 dark:disabled:text-zinc-500 disabled:border disabled:border-slate-300 dark:disabled:border-zinc-700 disabled:opacity-70 disabled:cursor-not-allowed ${adminTheme.primaryButtonClass}`}
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Lulus</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Kolum 3: Kawalan Fasiliti Kiosk & Tindakan Pantas */}
          <div
            style={{ '--stagger': 2 } as React.CSSProperties}
            className={`animate-dashboard-card relative overflow-hidden min-w-0 rounded-2xl border p-4 sm:p-5 shadow-2xs flex flex-col justify-start h-full ${adminTheme.surfaceClass}`}
          >
            <div>
              <div className={`flex items-center gap-2.5 pb-3 mb-3 border-b ${adminTheme.dividerClass}`}>
                <Wrench className={`w-4.5 h-4.5 shrink-0 ${adminTheme.accentTextClass}`} />
                <h4 className="text-base sm:text-lg font-extrabold text-stone-900 dark:text-[#F5F2EC] tracking-tight">
                  Fasiliti &amp; Tindakan Pantas
                </h4>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2 mb-4">
                <button
                  type="button"
                  onClick={() => setShowAddSlotModal(true)}
                  className={`w-full py-2 px-3 rounded-xl text-sm font-bold flex items-center justify-center gap-1.5 transition-all shadow-2xs cursor-pointer ${adminTheme.primaryButtonClass}`}
                >
                  <Building2 className="w-3.5 h-3.5" />
                  <span>Daftar Kiosk</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowAddProgramModal(true)}
                  className={`w-full py-2 px-3 rounded-xl text-sm font-bold flex items-center justify-center gap-1.5 transition-all shadow-2xs cursor-pointer ${adminTheme.secondaryButtonClass}`}
                >
                  <Award className={`w-3.5 h-3.5 ${adminTheme.accentTextClass}`} />
                  <span>Terbit Program</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowOfficialReport(true)}
                  className={`w-full py-2 px-3 rounded-xl text-sm font-bold flex items-center justify-center gap-1.5 transition-all shadow-2xs cursor-pointer ${adminTheme.secondaryButtonClass}`}
                >
                  <Printer className="w-3.5 h-3.5 opacity-80" />
                  <span>Laporan PDF</span>
                </button>
              </div>

              {/* Recent Slots snippet */}
              <div className={`divide-y max-h-[180px] overflow-y-auto pr-1 ${adminTheme.dividerClass}`}>
                <span className="text-[0.8125rem] font-bold text-stone-500 dark:text-stone-400 kbelia-small-caps block pb-1.5">Kiosk Diurus:</span>
                {slots.slice(0, 4).map(slot => (
                  <div key={slot.id} className="flex items-center justify-between text-sm py-2">
                    <span className="font-semibold text-stone-900 dark:text-[#F5F2EC] truncate pr-2">{slot.name} ({slot.code})</span>
                    <span className={`text-[0.8125rem] font-semibold shrink-0 ${slot.status === 'available' ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-300'}`}>
                      {slot.status === 'available' ? 'Kosong' : 'Disewa'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>
      )}

      {/* TAB 1: KIOSK BOOKINGS (Google Workspace Split-Pane) */}
      {activeTab === 'kiosks' && (
        <div key="kiosks" className="space-y-4 animate-dashboard-tab">
          <WorkspaceHeaderCard
            role="admin"
            icon={<Store className="w-5 h-5" />}
            title="Permohonan Kiosk"
            subtitle="Semak cadangan perniagaan, tempoh sewaan, dan catatan kelulusan kiosk."
            rightActions={
              <button
                type="button"
                onClick={() => {
                  setEditingBooking(null);
                  setShowCreateBooking(true);
                }}
                className={`px-3.5 py-2 rounded-xl text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${adminTheme.primaryButtonClass}`}
              >
                <Plus className="w-4 h-4" />
                <span>Tambah</span>
              </button>
            }
            searchValue={searchQuery}
            onSearchChange={setSearchQuery}
            searchPlaceholder="Cari pemohon, syarikat atau kod..."
            filterCount={(statusFilter !== 'all' ? 1 : 0) + (bookingSortPreset !== DEFAULT_SORT_VALUE ? 1 : 0)}
            onResetFilters={() => {
              setStatusFilter('all');
              setBookingSortPreset(DEFAULT_SORT_VALUE);
              setMobileBookingOpen(false);
            }}
            sortOptions={bookingSortOptions}
            sortValue={bookingSortPreset}
            onSortChange={setBookingSortPreset}
            filterContent={
              <div>
                <span className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1.5">
                  Status Permohonan
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  {(
                    [
                      { id: 'all', label: 'Semua' },
                      { id: 'pending', label: 'Menunggu' },
                      { id: 'approved', label: 'Lulus' },
                      { id: 'rejected', label: 'Ditolak' }
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setStatusFilter(opt.id);
                        setMobileBookingOpen(false);
                      }}
                      className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer transition-colors ${
                        statusFilter === opt.id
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
            <div className={`rounded-2xl border py-12 px-6 text-center space-y-2 ${adminTheme.surfaceClass}`}>
              <Store className="w-9 h-9 text-black/30 dark:text-white/30 mx-auto" />
              <p className="text-sm font-bold text-black dark:text-white kbelia-trim">
                Tiada rekod permohonan kiosk sepadan dengan tapisan semasa.
              </p>
              {(searchQuery || statusFilter !== 'all' || bookingSortPreset !== DEFAULT_SORT_VALUE) && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setStatusFilter('all');
                    setBookingSortPreset(DEFAULT_SORT_VALUE);
                  }}
                  className={`mt-1 px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold cursor-pointer ${adminTheme.secondaryButtonClass}`}
                >
                  Set Semula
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
                  <span>{sortedBookings.length} permohonan dipaparkan</span>
                  {(searchQuery || statusFilter !== 'all' || bookingSortPreset !== DEFAULT_SORT_VALUE) && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setStatusFilter('all');
                        setBookingSortPreset(DEFAULT_SORT_VALUE);
                      }}
                      className={`font-bold hover:underline cursor-pointer ${adminTheme.accentTextClass}`}
                    >
                      Set Semula
                    </button>
                  )}
                </div>
              }
              leftContent={bookingsPagination.paginatedItems.map((booking) => {
                const isSelected = selectedBooking?.id === booking.id;
                return (
                  <div
                    key={booking.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      setSelectedBookingId(booking.id);
                      setMobileBookingOpen(true);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedBookingId(booking.id);
                        setMobileBookingOpen(true);
                      }
                    }}
                    className={`px-4 py-3.5 cursor-pointer transition-colors flex items-start gap-3 ${
                      isSelected ? getWorkspaceActiveRowClass('admin') : adminTheme.rowHoverClass
                    }`}
                  >
                    <div className={`w-20 h-20 rounded-xl overflow-hidden border shrink-0 ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
                      <PortalImage
                        src={resolveBookingKioskImage(booking, slots)}
                        alt={`Reka bentuk kiosk ${booking.slotName}`}
                        fallbackType="kiosk"
                        fallbackLabel={booking.slotCode}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-bold text-stone-900 dark:text-[#F5F2EC] leading-snug truncate kbelia-trim">
                          {booking.slotCode} · {booking.businessName}
                        </p>
                        <span
                          className={`text-[11px] font-bold shrink-0 px-2 py-0.5 rounded-lg ${
                            booking.status === 'approved'
                              ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                              : booking.status === 'rejected'
                              ? 'bg-rose-500/12 text-rose-700 dark:text-rose-300'
                              : booking.status === 'cancelled'
                              ? 'bg-stone-500/12 text-stone-600 dark:text-stone-400'
                              : 'bg-amber-500/12 text-amber-700 dark:text-amber-300'
                          }`}
                        >
                          {booking.status === 'approved'
                            ? 'Diluluskan'
                            : booking.status === 'rejected'
                            ? 'Ditolak'
                            : booking.status === 'cancelled'
                            ? 'Dibatalkan'
                            : 'Menunggu'}
                        </span>
                      </div>
                      <p className="text-xs text-stone-500 dark:text-stone-400 truncate">
                        {booking.applicantName} · {booking.hubLocation}
                      </p>
                    </div>
                  </div>
                );
              })}
              leftFooter={
                <PaginationBar
                  currentPage={bookingsPagination.currentPage}
                  totalItems={bookingsPagination.totalItems}
                  itemsPerPage={7}
                  onPageChange={bookingsPagination.setCurrentPage}
                  itemLabel="permohonan kiosk"
                  accent="amber"
                />
              }
              rightContent={
                selectedBooking ? (
                  <div>
                    <SidePreviewHeader
                      role="admin"
                      media={
                        <div className={`w-24 h-24 rounded-xl overflow-hidden border ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
                          <PortalImage
                            src={resolveBookingKioskImage(selectedBooking, slots)}
                            alt={selectedBooking.slotName}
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
                              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                              : selectedBooking.status === 'rejected'
                              ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                              : selectedBooking.status === 'cancelled'
                              ? 'bg-stone-500/15 text-stone-600 dark:text-stone-300'
                              : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                          }`}
                        >
                          {selectedBooking.status === 'approved'
                            ? 'Diluluskan'
                            : selectedBooking.status === 'rejected'
                            ? 'Ditolak'
                            : selectedBooking.status === 'cancelled'
                            ? 'Dibatalkan'
                            : 'Menunggu Semakan'}
                        </span>
                      }
                      subtitle={selectedBooking.applicantName}
                      meta={
                        <>
                          <span>{selectedBooking.businessCategory === 'Makanan & Minuman (F&B)' ? 'Makanan & Minuman' : selectedBooking.businessCategory}</span>
                          <span>·</span>
                          <span>{selectedBooking.hubLocation}</span>
                        </>
                      }
                      actions={
                        <>
                          <button
                            type="button"
                            disabled={actionLoading === selectedBooking.id || selectedBooking.status === 'approved'}
                            onClick={() => handleApproveBooking(selectedBooking.id)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${adminTheme.primaryButtonClass}`}
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Lulus</span>
                          </button>
                          <button
                            type="button"
                            disabled={actionLoading === selectedBooking.id || selectedBooking.status === 'rejected'}
                            onClick={() =>
                              setRejectModalData({
                                type: 'kiosk',
                                id: selectedBooking.id,
                                name: selectedBooking.applicantName,
                                business: selectedBooking.businessName,
                                slotOrProgram: `${selectedBooking.slotCode} (${selectedBooking.hubLocation})`
                              })
                            }
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${adminTheme.dangerOutlineButtonClass}`}
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Tolak</span>
                          </button>
                          {selectedBooking.status !== 'pending' && (
                            <button
                              type="button"
                              disabled={actionLoading === selectedBooking.id}
                              onClick={() => handleDirectBookingStatus(selectedBooking, 'pending')}
                              className={`px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1 cursor-pointer disabled:opacity-45 ${adminTheme.secondaryButtonClass}`}
                            >
                              <Clock className="w-3.5 h-3.5" />
                              <span>Set Menunggu</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setEditingBooking(selectedBooking)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1 cursor-pointer ${adminTheme.secondaryButtonClass}`}
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>Sunting</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              confirmDelete({
                                itemName: `${selectedBooking.businessName} (${selectedBooking.slotCode})`,
                                itemType: 'Permohonan Kiosk',
                                onConfirm: () => handleDeleteBookingRecord(selectedBooking)
                              })
                            }
                            className={`px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1 cursor-pointer ${adminTheme.dangerOutlineButtonClass}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Padam</span>
                          </button>
                        </>
                      }
                    />

                    <div className="p-4 sm:p-5 space-y-4">
                      <SidePreviewMetricsStrip
                        role="admin"
                        columns={3}
                        items={[
                          { label: 'Tempoh Operasi', value: `${selectedBooking.durationMonths} Bulan`, accent: true },
                          { label: 'Tarikh Mula', value: formatDisplayDate(selectedBooking.startDate) },
                          { label: 'Tarikh Akhir', value: calculateOperationEndDate(selectedBooking.startDate, selectedBooking.durationMonths) }
                        ]}
                      />

                      {selectedBooking.pitchNotes && (
                        <div className={`p-3.5 rounded-xl border ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
                          <span className="text-[11px] font-semibold kbelia-small-caps text-stone-500 dark:text-stone-400 block mb-1">
                            Penerangan Perniagaan &amp; Cadangan Jualan
                          </span>
                          <p className="text-sm text-stone-900 dark:text-[#F5F2EC] leading-relaxed kbelia-prose">
                            {selectedBooking.pitchNotes}
                          </p>
                        </div>
                      )}

                      <div className={`p-3.5 rounded-xl border space-y-2.5 ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
                        <label className="text-[11px] font-semibold kbelia-small-caps text-stone-500 dark:text-stone-400 block">
                          Catatan Pegawai
                        </label>
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                          <input
                            type="text"
                            placeholder="Masukkan catatan pegawai"
                            value={adminNoteInput[selectedBooking.id] ?? (selectedBooking.adminNotes || '')}
                            onChange={(e) => setAdminNoteInput({ ...adminNoteInput, [selectedBooking.id]: e.target.value })}
                            className={`flex-1 px-3 py-2 rounded-xl text-sm focus:outline-none ${adminTheme.inputClass}`}
                          />
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              disabled={actionLoading === selectedBooking.id}
                              onClick={() => handleApproveBooking(selectedBooking.id)}
                              className={`py-2 px-3.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1 cursor-pointer ${adminTheme.primaryButtonClass}`}
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Lulus</span>
                            </button>
                            <button
                              type="button"
                              disabled={actionLoading === selectedBooking.id}
                              onClick={() =>
                                setRejectModalData({
                                  type: 'kiosk',
                                  id: selectedBooking.id,
                                  name: selectedBooking.applicantName,
                                  business: selectedBooking.businessName,
                                  slotOrProgram: `${selectedBooking.slotCode} (${selectedBooking.hubLocation})`
                                })
                              }
                              className={`py-2 px-3.5 rounded-xl text-xs sm:text-sm font-bold cursor-pointer ${adminTheme.dangerOutlineButtonClass}`}
                            >
                              Tolak
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <SidePreviewEmptyState
                    icon={<Store className="w-10 h-10" />}
                    title="Tiada Permohonan Dipilih"
                    description="Butiran permohonan sewaan kiosk dan tindakan kelulusan akan dipaparkan di sini."
                  />
                )
              }
            />
          )}
        </div>
      )}

      {/* TAB 2: GRANT APPLICATIONS (Google Workspace Split-Pane) */}
      {activeTab === 'grants' && (
        <div key="grants" className="space-y-4 animate-dashboard-tab">
          <WorkspaceHeaderCard
            role="admin"
            icon={<Coins className="w-5 h-5" />}
            title="Permohonan Geran Belia"
            subtitle="Semak kelayakan pemohon, maklumat akaun bank, dan cadangan penggunaan dana geran."
            rightActions={
              <button
                type="button"
                onClick={() => {
                  setEditingGrant(null);
                  setShowCreateGrant(true);
                }}
                className={`px-3.5 py-2 rounded-xl text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${adminTheme.primaryButtonClass}`}
              >
                <Plus className="w-4 h-4" />
                <span>Tambah</span>
              </button>
            }
            searchValue={searchQuery}
            onSearchChange={setSearchQuery}
            searchPlaceholder="Cari pemohon, syarikat atau geran..."
            filterCount={(statusFilter !== 'all' ? 1 : 0) + (grantSortPreset !== DEFAULT_SORT_VALUE ? 1 : 0)}
            onResetFilters={() => {
              setStatusFilter('all');
              setGrantSortPreset(DEFAULT_SORT_VALUE);
              setMobileGrantOpen(false);
            }}
            sortOptions={grantSortOptions}
            sortValue={grantSortPreset}
            onSortChange={setGrantSortPreset}
            filterContent={
              <div>
                <span className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1.5">
                  Status Permohonan
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  {(
                    [
                      { id: 'all', label: 'Semua' },
                      { id: 'pending', label: 'Menunggu' },
                      { id: 'approved', label: 'Lulus' },
                      { id: 'rejected', label: 'Ditolak' }
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setStatusFilter(opt.id);
                        setMobileGrantOpen(false);
                      }}
                      className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer transition-colors ${
                        statusFilter === opt.id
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

          {sortedGrants.length === 0 ? (
            <div className={`rounded-2xl border py-12 px-6 text-center space-y-2 ${adminTheme.surfaceClass}`}>
              <Coins className="w-9 h-9 text-stone-400 dark:text-stone-500 mx-auto" />
              <p className="text-sm font-bold text-stone-900 dark:text-[#F5F2EC] kbelia-trim">
                Tiada rekod permohonan dana geran sepadan dengan tapisan semasa.
              </p>
              {(searchQuery || statusFilter !== 'all' || grantSortPreset !== DEFAULT_SORT_VALUE) && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setStatusFilter('all');
                    setGrantSortPreset(DEFAULT_SORT_VALUE);
                  }}
                  className={`mt-1 px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold cursor-pointer ${adminTheme.secondaryButtonClass}`}
                >
                  Set Semula
                </button>
              )}
            </div>
          ) : (
            <GoogleWorkspaceSplitPane
              role="admin"
              mobileOpen={mobileGrantOpen && Boolean(selectedGrant)}
              onMobileClose={() => setMobileGrantOpen(false)}
              mobileTitle={selectedGrant?.businessName}
              leftHeader={
                <div className={`px-4 py-2.5 border-b flex items-center justify-between text-xs font-semibold text-stone-600 dark:text-stone-300 ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
                  <span>{sortedGrants.length} permohonan geran dipaparkan</span>
                  {(searchQuery || statusFilter !== 'all' || grantSortPreset !== DEFAULT_SORT_VALUE) && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setStatusFilter('all');
                        setGrantSortPreset(DEFAULT_SORT_VALUE);
                      }}
                      className={`font-bold hover:underline cursor-pointer ${adminTheme.accentTextClass}`}
                    >
                      Set Semula
                    </button>
                  )}
                </div>
              }
              leftContent={grantsPagination.paginatedItems.map((grant) => {
                const isSelected = selectedGrant?.id === grant.id;
                return (
                  <div
                    key={grant.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      setSelectedGrantId(grant.id);
                      setMobileGrantOpen(true);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedGrantId(grant.id);
                        setMobileGrantOpen(true);
                      }
                    }}
                    className={`px-4 py-3.5 cursor-pointer transition-colors flex items-start gap-3 ${
                      isSelected ? getWorkspaceActiveRowClass('admin') : adminTheme.rowHoverClass
                    }`}
                  >
                    <div className={`w-10 h-10 rounded-xl shrink-0 border flex items-center justify-center ${adminTheme.activeMiniBtnClass}`}>
                      <FileText className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-bold text-stone-900 dark:text-[#F5F2EC] leading-snug truncate kbelia-trim">
                          {grant.businessName}
                        </p>
                        <span
                          className={`text-[11px] font-bold shrink-0 px-2 py-0.5 rounded-lg ${
                            grant.status === 'approved'
                              ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                              : grant.status === 'rejected'
                              ? 'bg-rose-500/12 text-rose-700 dark:text-rose-300'
                              : grant.status === 'cancelled'
                              ? 'bg-stone-500/12 text-stone-600 dark:text-stone-400'
                              : 'bg-amber-500/12 text-amber-700 dark:text-amber-300'
                          }`}
                        >
                          {grant.status === 'approved'
                            ? 'Diluluskan'
                            : grant.status === 'rejected'
                            ? 'Ditolak'
                            : grant.status === 'cancelled'
                            ? 'Dibatalkan'
                            : 'Menunggu'}
                        </span>
                      </div>
                      <p className="text-xs text-stone-500 dark:text-stone-400 truncate tabular-nums">
                        {grant.applicantName} · {grant.programTitle} · <strong className="font-mono">{grant.grantAmount}</strong>
                      </p>
                      <p className={`text-[11px] font-semibold truncate ${
                        grant.mentorEndorsed
                          ? 'text-emerald-700 dark:text-emerald-300'
                          : 'text-amber-700 dark:text-amber-300'
                      }`}>
                        {grant.mentorEndorsed
                          ? `Sokongan Mentor Sah (${grant.endorsedByMentorName || 'Mentor'})`
                          : 'Menunggu Sokongan Mentor'}
                      </p>
                    </div>
                  </div>
                );
              })}
              leftFooter={
                <PaginationBar
                  currentPage={grantsPagination.currentPage}
                  totalItems={grantsPagination.totalItems}
                  itemsPerPage={7}
                  onPageChange={grantsPagination.setCurrentPage}
                  itemLabel="permohonan geran"
                  accent="amber"
                />
              }
              rightContent={
                selectedGrant ? (
                  <div>
                    <SidePreviewHeader
                      role="admin"
                      media={
                        <div className={`w-12 h-12 rounded-xl border flex items-center justify-center ${adminTheme.activeMiniBtnClass}`}>
                          <Coins className="w-5 h-5" />
                        </div>
                      }
                      title={selectedGrant.businessName}
                      status={
                        <span
                          className={`px-2.5 py-0.5 rounded-lg text-[11px] font-bold ${
                            selectedGrant.status === 'approved'
                              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                              : selectedGrant.status === 'rejected'
                              ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                              : selectedGrant.status === 'cancelled'
                              ? 'bg-stone-500/15 text-stone-600 dark:text-stone-300'
                              : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                          }`}
                        >
                          {selectedGrant.status === 'approved'
                            ? 'Diluluskan'
                            : selectedGrant.status === 'rejected'
                            ? 'Ditolak'
                            : selectedGrant.status === 'cancelled'
                            ? 'Dibatalkan'
                            : 'Menunggu Semakan'}
                        </span>
                      }
                      subtitle={selectedGrant.programTitle}
                      meta={
                        <>
                          <span>{selectedGrant.applicantName}</span>
                          <span>·</span>
                          <span><AcronymText text={selectedGrant.businessCategory} /></span>
                          <span>·</span>
                          <span>
                            <span className="kbelia-acro">SSM</span>:{' '}
                            {selectedGrant.ssmNumber ? (
                              <MiddleTruncate text={selectedGrant.ssmNumber} startChars={8} endChars={5} />
                            ) : (
                              'Dikecualikan'
                            )}
                          </span>
                        </>
                      }
                      actions={
                        <>
                          <button
                            type="button"
                            disabled={actionLoading === selectedGrant.id || selectedGrant.status === 'approved' || !selectedGrant.mentorEndorsed}
                            title={selectedGrant.mentorEndorsed ? 'Luluskan permohonan geran' : 'Wajib menerima sokongan Mentor dahulu sebelum diluluskan'}
                            onClick={() => handleApproveGrant(selectedGrant.id)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1 cursor-pointer disabled:bg-slate-200 disabled:text-slate-500 dark:disabled:bg-zinc-800 dark:disabled:text-zinc-500 disabled:border disabled:border-slate-300 dark:disabled:border-zinc-700 disabled:opacity-70 disabled:cursor-not-allowed ${adminTheme.primaryButtonClass}`}
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Lulus</span>
                          </button>
                          <button
                            type="button"
                            disabled={actionLoading === selectedGrant.id || selectedGrant.status === 'rejected'}
                            onClick={() =>
                              setRejectModalData({
                                type: 'grant',
                                id: selectedGrant.id,
                                name: selectedGrant.applicantName,
                                business: selectedGrant.businessName,
                                slotOrProgram: `${selectedGrant.programTitle} (${selectedGrant.grantAmount})`
                              })
                            }
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${adminTheme.dangerOutlineButtonClass}`}
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Tolak</span>
                          </button>
                          {selectedGrant.status !== 'pending' && (
                            <button
                              type="button"
                              disabled={actionLoading === selectedGrant.id}
                              onClick={() => handleDirectGrantStatus(selectedGrant, 'pending')}
                              className={`px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1 cursor-pointer disabled:opacity-45 ${adminTheme.secondaryButtonClass}`}
                            >
                              <Clock className="w-3.5 h-3.5" />
                              <span>Set Menunggu</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setEditingGrant(selectedGrant)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1 cursor-pointer ${adminTheme.secondaryButtonClass}`}
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>Sunting</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              confirmDelete({
                                itemName: `${selectedGrant.businessName} (${selectedGrant.programTitle})`,
                                itemType: 'Permohonan Geran',
                                onConfirm: () => handleDeleteGrantRecord(selectedGrant)
                              })
                            }
                            className={`px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1 cursor-pointer ${adminTheme.dangerOutlineButtonClass}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Padam</span>
                          </button>
                        </>
                      }
                    />

                    <div className="p-4 sm:p-5 space-y-4">
                      {/* 2-Step Approval Workflow Status: Mentor Endorsement -> Admin Approval */}
                      <div
                        className={`p-3.5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                          selectedGrant.mentorEndorsed
                            ? 'bg-emerald-50/80 border-emerald-200 dark:bg-emerald-950/35 dark:border-emerald-800/60'
                            : 'bg-amber-50/80 border-amber-200 dark:bg-amber-950/35 dark:border-amber-800/60'
                        }`}
                      >
                        <div className="space-y-1 min-w-0">
                          <div className="flex items-center gap-1.5 text-xs font-bold text-stone-900 dark:text-[#F5F2EC]">
                            {selectedGrant.mentorEndorsed ? (
                              <ShieldCheck className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                            ) : (
                              <AlertCircle className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0" />
                            )}
                            <span>
                              {selectedGrant.mentorEndorsed
                                ? `Disokong Oleh Mentor: ${selectedGrant.endorsedByMentorName || 'Panel Mentor'}`
                                : 'Menunggu Sokongan Mentor (Langkah 1 Wajib)'}
                            </span>
                          </div>
                          {selectedGrant.mentorEndorsed ? (
                            <p className="text-xs text-stone-700 dark:text-stone-300 leading-relaxed">
                              {selectedGrant.endorsementCode ? `Kod Perakuan: ${selectedGrant.endorsementCode} · ` : ''}
                              {selectedGrant.mentorSupportNotes || 'Sokongan Mentor telah disahkan. Pentadbir kini boleh meluluskan geran ini.'}
                            </p>
                          ) : (
                            <p className="text-xs text-stone-700 dark:text-stone-300 leading-relaxed">
                              Butang <strong>Lulus</strong> dinyahaktifkan sementara sehingga pihak Mentor menyemak dan mengeluarkan Surat Sokongan Geran.
                            </p>
                          )}
                        </div>

                        {selectedGrant.mentorEndorsed && (
                          <button
                            type="button"
                            onClick={() => void handleDownloadGrantEndorsementPdf(selectedGrant)}
                            className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 shrink-0 cursor-pointer ${adminTheme.secondaryButtonClass}`}
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Muat Turun Surat Sokongan (PDF)</span>
                          </button>
                        )}
                      </div>

                      <SidePreviewMetricsStrip
                        role="admin"
                        columns={3}
                        items={[
                          { label: 'Nilai Geran Dimohon', value: selectedGrant.grantAmount, accent: true, mono: true },
                          { label: 'Bank Penerima', value: selectedGrant.bankName || '-' },
                          { label: 'Nombor Akaun Bank', value: selectedGrant.bankAccountNumber || '-', mono: true }
                        ]}
                      />

                      {selectedGrant.fundPurpose && (
                        <div className={`p-3.5 rounded-xl border ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
                          <span className="text-[11px] font-semibold kbelia-small-caps text-stone-500 dark:text-stone-400 block mb-1">
                            Cadangan Penggunaan Dana
                          </span>
                          <p className="text-sm text-stone-900 dark:text-[#F5F2EC] leading-relaxed kbelia-prose">
                            {selectedGrant.fundPurpose}
                          </p>
                        </div>
                      )}

                      <div className={`p-3.5 rounded-xl border space-y-2.5 ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
                        <label className="text-[11px] font-semibold kbelia-small-caps text-stone-500 dark:text-stone-400 block">
                          Catatan Pegawai
                        </label>
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                          <input
                            type="text"
                            placeholder="Masukkan catatan pegawai"
                            value={adminNoteInput[selectedGrant.id] ?? (selectedGrant.adminNotes || '')}
                            onChange={(e) => setAdminNoteInput({ ...adminNoteInput, [selectedGrant.id]: e.target.value })}
                            className={`flex-1 px-3 py-2 rounded-xl text-sm border focus:outline-none ${adminTheme.inputClass}`}
                          />
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              disabled={actionLoading === selectedGrant.id || selectedGrant.status === 'approved' || !selectedGrant.mentorEndorsed}
                              title={selectedGrant.mentorEndorsed ? 'Luluskan permohonan geran' : 'Wajib menerima sokongan Mentor dahulu sebelum diluluskan'}
                              onClick={() => handleApproveGrant(selectedGrant.id)}
                              className={`py-2 px-3.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1 cursor-pointer disabled:bg-slate-200 disabled:text-slate-500 dark:disabled:bg-zinc-800 dark:disabled:text-zinc-500 disabled:border disabled:border-slate-300 dark:disabled:border-zinc-700 disabled:opacity-70 disabled:cursor-not-allowed ${adminTheme.primaryButtonClass}`}
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Lulus</span>
                            </button>
                            <button
                              type="button"
                              disabled={actionLoading === selectedGrant.id}
                              onClick={() =>
                                setRejectModalData({
                                  type: 'grant',
                                  id: selectedGrant.id,
                                  name: selectedGrant.applicantName,
                                  business: selectedGrant.businessName,
                                  slotOrProgram: `${selectedGrant.programTitle} (${selectedGrant.grantAmount})`
                                })
                              }
                              className={`py-2 px-3.5 rounded-xl text-xs sm:text-sm font-bold cursor-pointer ${adminTheme.dangerOutlineButtonClass}`}
                            >
                              Tolak
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <SidePreviewEmptyState
                    icon={<Coins className="w-10 h-10" />}
                    title="Tiada Permohonan Dipilih"
                    description="Butiran permohonan geran dan keputusan kelulusan akan dipaparkan di sini."
                  />
                )
              }
            />
          )}
        </div>
      )}

      {/* TAB 3: FACILITY & KIOSK MAINTENANCE CONTROL (Google Workspace Split-Panes) */}
      {activeTab === 'facility' && (
        <div key="facility" className="space-y-6 animate-dashboard-tab">
          {/* Section A: Unit Kiosk */}
          <div className="space-y-4">
            <WorkspaceHeaderCard
              role="admin"
              icon={<Building2 className="w-5 h-5" />}
              title={`Kawalan Fasiliti & Status Unit Kiosk (${slots.length})`}
              subtitle="Kemas kini status ketersediaan, penyelenggaraan dan butiran unit kiosk."
              rightActions={
                <button
                  type="button"
                  onClick={() => setShowAddSlotModal(true)}
                  className={`px-3.5 py-2 rounded-xl text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer ${adminTheme.primaryButtonClass}`}
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambah Unit</span>
                </button>
              }
              searchValue={slotSearch}
              onSearchChange={setSlotSearch}
              searchPlaceholder="Cari kod kiosk, nama atau daerah..."
              filterCount={(slotStatusFilter !== 'all' ? 1 : 0) + (slotSortPreset !== DEFAULT_SORT_VALUE ? 1 : 0)}
              onResetFilters={() => {
                setSlotStatusFilter('all');
                setSlotSortPreset(DEFAULT_SORT_VALUE);
                setMobileSlotOpen(false);
              }}
              sortOptions={slotSortOptions}
              sortValue={slotSortPreset}
              onSortChange={setSlotSortPreset}
              filterContent={
                <div>
                  <span className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1.5">
                    Status Unit
                  </span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(
                      [
                        { id: 'all', label: 'Semua' },
                        { id: 'available', label: 'Tersedia' },
                        { id: 'occupied', label: 'Diduduki' },
                        { id: 'maintenance', label: 'Pembaikan' }
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setSlotStatusFilter(opt.id);
                          setMobileSlotOpen(false);
                        }}
                        className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer transition-colors ${
                          slotStatusFilter === opt.id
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

            {filteredFacilitySlots.length === 0 ? (
              <div className={`rounded-2xl border py-10 px-6 text-center space-y-2 ${adminTheme.surfaceClass}`}>
                <Building2 className="w-9 h-9 text-stone-400 dark:text-stone-500 mx-auto" />
                <p className="text-sm font-bold text-stone-900 dark:text-[#F5F2EC] kbelia-trim">
                  Tiada unit kiosk sepadan dengan carian atau penapis.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSlotSearch('');
                    setSlotStatusFilter('all');
                    setSlotSortPreset(DEFAULT_SORT_VALUE);
                  }}
                  className={`mt-1 px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold border cursor-pointer ${adminTheme.secondaryButtonClass}`}
                >
                  Set Semula
                </button>
              </div>
            ) : (
              <GoogleWorkspaceSplitPane
                role="admin"
                mobileOpen={mobileSlotOpen && Boolean(selectedSlot)}
                onMobileClose={() => setMobileSlotOpen(false)}
                mobileTitle={selectedSlot ? `${selectedSlot.code} · ${selectedSlot.name}` : undefined}
                leftHeader={
                  <div className={`px-4 py-2.5 border-b flex items-center justify-between text-xs font-semibold text-stone-600 dark:text-stone-300 ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
                    <span>{filteredFacilitySlots.length} unit kiosk dipaparkan</span>
                    {(slotSearch || slotStatusFilter !== 'all' || slotSortPreset !== DEFAULT_SORT_VALUE) && (
                      <button
                        type="button"
                        onClick={() => {
                          setSlotSearch('');
                          setSlotStatusFilter('all');
                          setSlotSortPreset(DEFAULT_SORT_VALUE);
                        }}
                        className={`font-bold hover:underline cursor-pointer ${adminTheme.accentTextClass}`}
                      >
                        Set Semula
                      </button>
                    )}
                  </div>
                }
                leftContent={facilitySlotsPagination.paginatedItems.map((slot) => {
                  const isSelected = selectedSlot?.id === slot.id;
                  return (
                    <div
                      key={slot.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => {
                        setSelectedSlotId(slot.id);
                        setMobileSlotOpen(true);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedSlotId(slot.id);
                          setMobileSlotOpen(true);
                        }
                      }}
                      className={`px-4 py-3.5 cursor-pointer transition-colors flex items-start gap-3 ${
                        isSelected ? getWorkspaceActiveRowClass('admin') : adminTheme.rowHoverClass
                      }`}
                    >
                      <div className={`w-20 h-20 rounded-xl overflow-hidden border shrink-0 ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
                        <PortalImage
                          src={resolveSlotImage(slot)}
                          alt={slot.name}
                          fallbackType="kiosk"
                          fallbackLabel={slot.code}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-bold text-stone-900 dark:text-[#F5F2EC] leading-snug truncate kbelia-trim">
                            {slot.code} · {slot.name}
                          </p>
                          <span
                            className={`text-[11px] font-bold shrink-0 px-2 py-0.5 rounded-lg ${
                              slot.status === 'available'
                                ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                                : slot.status === 'maintenance'
                                ? 'bg-amber-500/12 text-amber-700 dark:text-amber-300'
                                : 'bg-stone-500/12 text-stone-600 dark:text-stone-400'
                            }`}
                          >
                            {slot.status === 'available'
                              ? 'Tersedia'
                              : slot.status === 'maintenance'
                              ? 'Pembaikan'
                              : 'Diduduki'}
                          </span>
                        </div>
                        <p className="text-xs text-stone-500 dark:text-stone-400 truncate tabular-nums">
                          {slot.hubLocation} · {slot.district} · RM{slot.monthlyRate} sebulan
                        </p>
                      </div>
                    </div>
                  );
                })}
                leftFooter={
                  <PaginationBar
                    currentPage={facilitySlotsPagination.currentPage}
                    totalItems={facilitySlotsPagination.totalItems}
                    itemsPerPage={7}
                    onPageChange={facilitySlotsPagination.setCurrentPage}
                    itemLabel="unit kiosk"
                    accent="amber"
                  />
                }
                rightContent={
                  selectedSlot ? (
                    <div>
                      <SidePreviewHeader
                        role="admin"
                        title={`${selectedSlot.code} · ${selectedSlot.name}`}
                        status={
                          <span
                            className={`px-2.5 py-0.5 rounded-lg text-[11px] font-bold ${
                              selectedSlot.status === 'available'
                                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                : selectedSlot.status === 'maintenance'
                                ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                                : 'bg-stone-500/15 text-stone-600 dark:text-stone-300'
                            }`}
                          >
                            {selectedSlot.status === 'available'
                              ? 'Tersedia'
                              : selectedSlot.status === 'maintenance'
                              ? 'Dalam Pembaikan'
                              : 'Diduduki'}
                          </span>
                        }
                        subtitle={selectedSlot.hubLocation}
                        meta={
                          <>
                            <span>{selectedSlot.district}</span>
                            <span>·</span>
                            <span>{selectedSlot.size}</span>
                          </>
                        }
                        actions={
                          <>
                            {onUpdateSlotStatus && (
                              <>
                                <button
                                  type="button"
                                  disabled={selectedSlot.status === 'available'}
                                  onClick={() => onUpdateSlotStatus(selectedSlot.id, 'available')}
                                  className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${adminTheme.secondaryButtonClass}`}
                                >
                                  Set Tersedia
                                </button>
                                <button
                                  type="button"
                                  disabled={selectedSlot.status === 'maintenance'}
                                  onClick={() => onUpdateSlotStatus(selectedSlot.id, 'maintenance')}
                                  className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${adminTheme.secondaryButtonClass}`}
                                >
                                  Set Pembaikan
                                </button>
                                <button
                                  type="button"
                                  disabled={selectedSlot.status === 'occupied'}
                                  onClick={() => onUpdateSlotStatus(selectedSlot.id, 'occupied')}
                                  className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${adminTheme.secondaryButtonClass}`}
                                >
                                  Set Diduduki
                                </button>
                              </>
                            )}
                            <button
                              type="button"
                              onClick={() => setEditingSlot(selectedSlot)}
                              className={`px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1 cursor-pointer ${adminTheme.primaryButtonClass}`}
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                              <span>Sunting</span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                confirmDelete({
                                  itemName: `${selectedSlot.code} · ${selectedSlot.name}`,
                                  itemType: 'Slot Kiosk',
                                  onConfirm: () => handleDeleteSlotRecord(selectedSlot)
                                })
                              }
                              className={`px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1 cursor-pointer ${adminTheme.dangerOutlineButtonClass}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Padam</span>
                            </button>
                          </>
                        }
                      />

                      <div className="p-4 sm:p-5 space-y-4">
                        <div className={`w-full h-44 sm:h-52 rounded-xl overflow-hidden border ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
                          <PortalImage
                            src={resolveSlotImage(selectedSlot)}
                            alt={selectedSlot.name}
                            fallbackType="kiosk"
                            fallbackLabel={selectedSlot.code}
                            className="w-full h-full object-cover"
                          />
                        </div>

                        <SidePreviewMetricsStrip
                          role="admin"
                          columns={3}
                          items={[
                            { label: 'Kadar Sewa Bulanan', value: `RM${selectedSlot.monthlyRate} sebulan`, accent: true, mono: true },
                            { label: 'Daerah', value: selectedSlot.district },
                            { label: 'Saiz Kapsul', value: selectedSlot.size }
                          ]}
                        />

                        {selectedSlot.amenities && selectedSlot.amenities.length > 0 && (
                          <div className={`p-3.5 rounded-xl border ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
                            <span className="text-[11px] font-semibold kbelia-small-caps text-stone-500 dark:text-stone-400 block mb-2">
                              Kemudahan Disediakan
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                              {selectedSlot.amenities.map((am, idx) => (
                                <span
                                  key={idx}
                                  className={`px-2.5 py-1 rounded-lg text-xs font-medium border ${adminTheme.surfaceClass} ${adminTheme.dividerClass}`}
                                >
                                  {am}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <SidePreviewEmptyState
                      icon={<Building2 className="w-10 h-10" />}
                      title="Tiada Unit Kiosk Dipilih"
                      description="Gambar kiosk, status semasa dan maklumat kemudahan akan dipaparkan di sini."
                    />
                  )
                }
              />
            )}
          </div>

          {/* Section B: Tiket Aduan Penyelenggaraan Penyewa */}
          <div className="space-y-4 pt-2">
            <WorkspaceHeaderCard
              role="admin"
              icon={<Wrench className="w-5 h-5" />}
              title={`Tiket Aduan Penyelenggaraan Penyewa (${maintenanceTickets.length})`}
              subtitle="Pantau laporan kerosakan daripada penyewa kiosk dan tugaskan kerja baik pulih."
              rightActions={
                <button
                  type="button"
                  onClick={() => {
                    setEditingTicket(null);
                    setShowCreateTicket(true);
                  }}
                  className={`px-3.5 py-2 rounded-xl text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer ${adminTheme.primaryButtonClass}`}
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambah Tiket</span>
                </button>
              }
              searchValue={ticketSearch}
              onSearchChange={setTicketSearch}
              searchPlaceholder="Cari kiosk, pelapor atau aduan..."
              filterCount={(ticketStatusFilter !== 'all' ? 1 : 0) + (ticketSortPreset !== DEFAULT_SORT_VALUE ? 1 : 0)}
              onResetFilters={() => {
                setTicketStatusFilter('all');
                setTicketSortPreset(DEFAULT_SORT_VALUE);
                setMobileTicketOpen(false);
              }}
              sortOptions={ticketSortOptions}
              sortValue={ticketSortPreset}
              onSortChange={setTicketSortPreset}
              filterContent={
                <div>
                  <span className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1.5">
                    Status Tiket
                  </span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(
                      [
                        { id: 'all', label: 'Semua' },
                        { id: 'received', label: 'Diterima' },
                        { id: 'in_progress', label: 'Sedang Dibaiki' },
                        { id: 'resolved', label: 'Selesai' }
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setTicketStatusFilter(opt.id);
                          setMobileTicketOpen(false);
                        }}
                        className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer transition-colors ${
                          ticketStatusFilter === opt.id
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

            {maintenanceTickets.length === 0 ? (
              <div className={`p-8 text-center rounded-2xl border border-dashed text-sm text-stone-600 dark:text-stone-300 ${adminTheme.surfaceClass}`}>
                Tiada aduan kerosakan aktif diterima daripada penyewa buat masa ini.
              </div>
            ) : sortedTickets.length === 0 ? (
              <div className={`rounded-2xl border py-10 px-6 text-center space-y-2 ${adminTheme.surfaceClass}`}>
                <Wrench className="w-8 h-8 text-stone-400 dark:text-stone-500 mx-auto" />
                <p className="text-sm font-bold text-stone-900 dark:text-[#F5F2EC] kbelia-trim">
                  Tiada tiket aduan sepadan dengan carian atau penapis.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setTicketSearch('');
                    setTicketStatusFilter('all');
                    setTicketSortPreset(DEFAULT_SORT_VALUE);
                  }}
                  className={`mt-1 px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold border cursor-pointer ${adminTheme.secondaryButtonClass}`}
                >
                  Set Semula
                </button>
              </div>
            ) : (
              <GoogleWorkspaceSplitPane
                role="admin"
                mobileOpen={mobileTicketOpen && Boolean(selectedTicket)}
                onMobileClose={() => setMobileTicketOpen(false)}
                mobileTitle={selectedTicket ? `${selectedTicket.slotCode} · ${selectedTicket.issueCategory}` : undefined}
                leftHeader={
                  <div className={`px-4 py-2.5 border-b flex items-center justify-between text-xs font-semibold text-stone-600 dark:text-stone-300 ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
                    <span>{sortedTickets.length} tiket aduan dipaparkan</span>
                    {(ticketSearch || ticketStatusFilter !== 'all' || ticketSortPreset !== DEFAULT_SORT_VALUE) && (
                      <button
                        type="button"
                        onClick={() => {
                          setTicketSearch('');
                          setTicketStatusFilter('all');
                          setTicketSortPreset(DEFAULT_SORT_VALUE);
                        }}
                        className={`font-bold hover:underline cursor-pointer ${adminTheme.accentTextClass}`}
                      >
                        Set Semula
                      </button>
                    )}
                  </div>
                }
                leftContent={ticketsPagination.paginatedItems.map((ticket) => {
                  const isSelected = selectedTicket?.id === ticket.id;
                  return (
                    <div
                      key={ticket.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => {
                        setSelectedTicketId(ticket.id);
                        setMobileTicketOpen(true);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedTicketId(ticket.id);
                          setMobileTicketOpen(true);
                        }
                      }}
                      className={`px-4 py-3.5 cursor-pointer transition-colors flex items-start gap-3 ${
                        isSelected ? getWorkspaceActiveRowClass('admin') : adminTheme.rowHoverClass
                      }`}
                    >
                      <div className={`w-10 h-10 rounded-xl shrink-0 border flex items-center justify-center ${adminTheme.activeMiniBtnClass}`}>
                        <Wrench className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-bold text-stone-900 dark:text-[#F5F2EC] leading-snug truncate kbelia-trim">
                            {ticket.slotCode} · {ticket.kioskName}
                          </p>
                          <span
                            className={`text-[11px] font-bold shrink-0 px-2 py-0.5 rounded-lg ${
                              ticket.status === 'resolved'
                                ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                                : ticket.status === 'in_progress'
                                ? 'bg-[#9A5628]/12 text-[#9A5628] dark:text-[#D98A4E]'
                                : 'bg-amber-500/12 text-amber-700 dark:text-amber-300'
                            }`}
                          >
                            {ticket.status === 'resolved'
                              ? 'Selesai'
                              : ticket.status === 'in_progress'
                              ? 'Sedang Dibaiki'
                              : 'Diterima'}
                          </span>
                        </div>
                        <p className="text-xs text-stone-500 dark:text-stone-400 truncate">
                          {ticket.issueCategory} · {ticket.reporterName}
                        </p>
                      </div>
                    </div>
                  );
                })}
                leftFooter={
                  <PaginationBar
                    currentPage={ticketsPagination.currentPage}
                    totalItems={ticketsPagination.totalItems}
                    itemsPerPage={7}
                    onPageChange={ticketsPagination.setCurrentPage}
                    itemLabel="tiket aduan"
                    accent="amber"
                  />
                }
                rightContent={
                  selectedTicket ? (
                    <div>
                      <SidePreviewHeader
                        role="admin"
                        media={
                          <div className={`w-11 h-11 rounded-xl border flex items-center justify-center ${adminTheme.activeMiniBtnClass}`}>
                            <Wrench className="w-5 h-5" />
                          </div>
                        }
                        title={`${selectedTicket.slotCode} · ${selectedTicket.kioskName}`}
                        status={
                          <span
                            className={`px-2.5 py-0.5 rounded-lg text-[11px] font-bold ${
                              selectedTicket.status === 'resolved'
                                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                : selectedTicket.status === 'in_progress'
                                ? 'bg-[#9A5628]/15 text-[#9A5628] dark:text-[#D98A4E]'
                                : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                            }`}
                          >
                            {selectedTicket.status === 'resolved'
                              ? 'Selesai'
                              : selectedTicket.status === 'in_progress'
                              ? 'Sedang Dibaiki'
                              : 'Diterima'}
                          </span>
                        }
                        subtitle={selectedTicket.issueCategory}
                        meta={
                          <>
                            <span>Pelapor: {selectedTicket.reporterName}</span>
                            {selectedTicket.reporterPhone && (
                              <>
                                <span>·</span>
                                <span className="font-mono">{selectedTicket.reporterPhone}</span>
                              </>
                            )}
                          </>
                        }
                        actions={
                          <>
                            {onUpdateTicketStatus && selectedTicket.status === 'received' && (
                              <button
                                type="button"
                                disabled={actionLoading === selectedTicket.id}
                                onClick={() =>
                                  onUpdateTicketStatus(
                                    selectedTicket.id,
                                    'in_progress',
                                    'Juruteknik telah ditugaskan untuk pemeriksaan.'
                                  )
                                }
                                className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${adminTheme.secondaryButtonClass}`}
                              >
                                Tugaskan
                              </button>
                            )}
                            <button
                              type="button"
                              disabled={actionLoading === selectedTicket.id || selectedTicket.status === 'in_progress'}
                              onClick={() => handleDirectTicketStatus(selectedTicket, 'in_progress')}
                              className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${adminTheme.secondaryButtonClass}`}
                            >
                              Set Dibaiki
                            </button>
                            <button
                              type="button"
                              disabled={actionLoading === selectedTicket.id || selectedTicket.status === 'resolved'}
                              onClick={() =>
                                onUpdateTicketStatus
                                  ? onUpdateTicketStatus(
                                      selectedTicket.id,
                                      'resolved',
                                      'Kerja baik pulih selesai dan disahkan.'
                                    )
                                  : handleDirectTicketStatus(selectedTicket, 'resolved')
                              }
                              className={`px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${adminTheme.primaryButtonClass}`}
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Selesai</span>
                            </button>
                            {selectedTicket.status !== 'received' && (
                              <button
                                type="button"
                                disabled={actionLoading === selectedTicket.id}
                                onClick={() => handleDirectTicketStatus(selectedTicket, 'received')}
                                className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer disabled:opacity-45 ${adminTheme.secondaryButtonClass}`}
                              >
                                Set Diterima
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => setEditingTicket(selectedTicket)}
                              className={`px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1 cursor-pointer ${adminTheme.secondaryButtonClass}`}
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                              <span>Sunting</span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                confirmDelete({
                                  itemName: `${selectedTicket.slotCode} · ${selectedTicket.issueCategory}`,
                                  itemType: 'Tiket Aduan Fasiliti',
                                  onConfirm: () => handleDeleteTicketRecord(selectedTicket)
                                })
                              }
                              className={`px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1 cursor-pointer ${adminTheme.dangerOutlineButtonClass}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Padam</span>
                            </button>
                          </>
                        }
                      />

                      <div className="p-4 sm:p-5 space-y-4">
                        <SidePreviewMetricsStrip
                          role="admin"
                          columns={3}
                          items={[
                            { label: 'Kod Kiosk', value: selectedTicket.slotCode, mono: true },
                            { label: 'Kategori Aduan', value: selectedTicket.issueCategory },
                            { label: 'Pelapor', value: `${selectedTicket.reporterName}${selectedTicket.reporterPhone ? ` (${selectedTicket.reporterPhone})` : ''}` }
                          ]}
                        />

                        <div className={`p-4 rounded-xl border ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
                          <span className="text-[11px] font-semibold kbelia-small-caps text-stone-500 dark:text-stone-400 block mb-1.5">
                            Butiran Kerosakan dan Aduan
                          </span>
                          <p className="text-sm text-stone-900 dark:text-[#F5F2EC] leading-relaxed whitespace-pre-line kbelia-prose">
                            {selectedTicket.description}
                          </p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <SidePreviewEmptyState
                      icon={<Wrench className="w-10 h-10" />}
                      title="Tiada Tiket Aduan Dipilih"
                      description="Laporan kerosakan dan status penyelenggaraan akan dipaparkan di sini."
                    />
                  )
                }
              />
            )}
          </div>
        </div>
      )}

      {/* TAB 4: DEMAND HEATMAP & AUDIT TRAIL */}
      {activeTab === 'audit' && (
        <div key="audit" className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 items-stretch animate-dashboard-tab">
          <div
            style={{ '--stagger': 0 } as React.CSSProperties}
            className={`animate-dashboard-card p-5 rounded-2xl border flex flex-col justify-between ${adminTheme.surfaceClass}`}
          >
            <div>
              <span className="text-sm font-bold text-stone-900 dark:text-[#F5F2EC] mb-3 flex items-center gap-1.5">
                <MapPin className={`w-3.5 h-3.5 ${adminTheme.accentTextClass}`} />
                Peta Haba Permintaan Lokasi Kiosk (Berdasarkan Carian &amp; Permohonan Belia)
              </span>
              <div className={`divide-y border-t ${adminTheme.dividerClass}`}>
                {Object.entries(districtDemandCount).map(([location, count]) => (
                  <div key={location} className="flex items-center justify-between text-sm py-2.5">
                    <span className="font-medium text-stone-900 dark:text-[#F5F2EC]">
                      {location}
                    </span>
                    <span className={`font-bold tabular-nums ${adminTheme.accentTextClass}`}>
                      {count} Permohonan
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div
            style={{ '--stagger': 1 } as React.CSSProperties}
            className={`animate-dashboard-card p-5 rounded-2xl border flex flex-col justify-between ${adminTheme.surfaceClass}`}
          >
            <div>
              <span className="text-sm font-bold text-stone-900 dark:text-[#F5F2EC] mb-3 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                Integriti &amp; Garis Panduan Tatakelola Negeri
              </span>
              <p className="text-[0.9375rem] text-stone-700 dark:text-stone-300 leading-relaxed mb-4">
                Setiap kelulusan yang dibuat oleh pegawai direkodkan dengan cap masa antarabangsa, alamat sesi pentadbir, dan terikat dengan Akta Perlindungan Data Peribadi (PDPA 2010).
              </p>
            </div>
            <div className={`p-3.5 rounded-xl border text-sm text-stone-800 dark:text-stone-200 ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
              ✓ Semua permohonan yang diluluskan secara automatik menjana Surat Tawaran Digital rasmi berkod QR untuk semakan pihak berkuasa tempatan (PBT).
            </div>
          </div>
        </div>
      )}

      {/* MODAL 1: OFFICIAL APPROVAL REPORT (PDF & CETAKAN) */}
      <OfficialApprovalReportModal
        isOpen={showOfficialReport}
        onClose={() => setShowOfficialReport(false)}
        bookings={bookings}
        grantApplications={grantApplications}
      />

      {/* MODAL 2: TAMBAH KAPSUL NIAGA OLEH PENTADBIR */}
      {showAddSlotModal && (
        <div
          onClick={handleAddSlotBackdropClick}
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/60 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-lg rounded-3xl shadow-2xl border max-h-[90vh] overflow-y-auto overflow-hidden ${adminTheme.surfaceClass}`}
          >
            <div className={`px-6 py-5 sm:px-7 flex items-center justify-between border-b ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
              <div className="flex items-center gap-2.5">
                <div className={`w-9 h-9 rounded-xl border flex items-center justify-center font-bold ${adminTheme.activeMiniBtnClass}`}>
                  <Store className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-stone-900 dark:text-[#F5F2EC]">Tambah Kiosk Baharu</h3>
                  <p className="text-[0.9375rem] text-stone-600 dark:text-stone-300">Daftarkan kiosk untuk permohonan belia Kelantan</p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Tutup"
                onClick={() => !savingSlot && setShowAddSlotModal(false)}
                className={adminTheme.iconButtonClass}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSlot} className="p-6 sm:p-7 space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-stone-900 dark:text-[#F5F2EC] mb-1">Kod Kiosk <span className="text-rose-600 dark:text-rose-400">*</span></label>
                  <input
                    type="text"
                    required
                    placeholder="Masukkan kod kiosk"
                    value={slotCode}
                    onChange={(e) => setSlotCode(e.target.value)}
                    className={`w-full p-2.5 rounded-xl border font-mono focus:outline-none ${adminTheme.inputClass}`}
                  />
                </div>
                <div>
                  <label className="block font-bold text-stone-900 dark:text-[#F5F2EC] mb-1">Daerah <span className="text-rose-600 dark:text-rose-400">*</span></label>
                  <select
                    value={slotDistrict}
                    onChange={(e) => setSlotDistrict(e.target.value as KelantanDistrict)}
                    className={`w-full p-2.5 rounded-xl border focus:outline-none ${adminTheme.inputClass}`}
                  >
                    {(['Kota Bharu', 'Bachok', 'Pasir Mas', 'Tumpat', 'Tanah Merah', 'Machang', 'Pasir Puteh', 'Kuala Krai', 'Gua Musang', 'Jeli'] as KelantanDistrict[]).map(d => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-stone-900 dark:text-[#F5F2EC] mb-1">Nama Kiosk <span className="text-rose-600 dark:text-rose-400">*</span></label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Kiosk Belia Bachok 02"
                  value={slotName}
                  onChange={(e) => setSlotName(e.target.value)}
                  className={`w-full p-2.5 rounded-xl border focus:outline-none ${adminTheme.inputClass}`}
                />
              </div>

              <div>
                <label className="block font-bold text-stone-900 dark:text-[#F5F2EC] mb-1">Lokasi Hab</label>
                <input
                  type="text"
                  placeholder="Masukkan lokasi hab"
                  value={slotHub}
                  onChange={(e) => setSlotHub(e.target.value)}
                  className={`w-full p-2.5 rounded-xl border focus:outline-none ${adminTheme.inputClass}`}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-stone-900 dark:text-[#F5F2EC] mb-1">Kadar Sewa Bulanan <span className="text-rose-600 dark:text-rose-400">*</span></label>
                  <input
                    type="number"
                    required
                    min="50"
                    placeholder="Masukkan kadar sewa bulanan"
                    value={slotMonthlyRate}
                    onChange={(e) => setSlotMonthlyRate(e.target.value)}
                    className={`w-full p-2.5 rounded-xl border font-mono focus:outline-none ${adminTheme.inputClass}`}
                  />
                </div>
                <div>
                  <label className="block font-bold text-stone-900 dark:text-[#F5F2EC] mb-1">Saiz Kiosk</label>
                  <input
                    type="text"
                    placeholder="Masukkan saiz kiosk"
                    value={slotSize}
                    onChange={(e) => setSlotSize(e.target.value)}
                    className={`w-full p-2.5 rounded-xl border focus:outline-none ${adminTheme.inputClass}`}
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-stone-900 dark:text-[#F5F2EC] mb-1">Kemudahan Disediakan</label>
                <input
                  type="text"
                  placeholder="Masukkan senarai kemudahan"
                  value={slotAmenities}
                  onChange={(e) => setSlotAmenities(e.target.value)}
                  className={`w-full p-2.5 rounded-xl border focus:outline-none ${adminTheme.inputClass}`}
                />
              </div>

              <div>
                <ImageDropzone
                  label="Gambar Kiosk"
                  value={slotImageUrl}
                  onChange={(val) => setSlotImageUrl(val)}
                  aspectRatio="landscape"
                />
              </div>

              <div className="pt-3 flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddSlotModal(false)}
                  className={`w-1/2 py-2.5 rounded-xl border font-bold transition-colors cursor-pointer ${adminTheme.secondaryButtonClass}`}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={savingSlot}
                  className={`w-1/2 py-2.5 rounded-xl font-bold transition-colors cursor-pointer shadow-xs disabled:opacity-50 ${adminTheme.primaryButtonClass}`}
                >
                  {savingSlot ? 'Menyimpan...' : 'Terbit'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: TAMBAH PROGRAM & GERAN OLEH PENTADBIR */}
      {showAddProgramModal && (
        <div
          onClick={handleAddProgramBackdropClick}
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/60 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-lg rounded-3xl shadow-2xl border max-h-[90vh] overflow-y-auto overflow-hidden ${adminTheme.surfaceClass}`}
          >
            <div className={`px-6 py-5 sm:px-7 flex items-center justify-between border-b ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
              <div className="flex items-center gap-2.5">
                <div className={`w-9 h-9 rounded-xl border flex items-center justify-center font-bold ${adminTheme.activeMiniBtnClass}`}>
                  <Coins className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-stone-900 dark:text-[#F5F2EC]">Tambah Program dan Geran Baharu</h3>
                  <p className="text-[0.9375rem] text-stone-600 dark:text-stone-300">Buka permohonan dana dan inisiatif latihan belia</p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Tutup"
                onClick={() => !savingProgram && setShowAddProgramModal(false)}
                className={adminTheme.iconButtonClass}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateProgram} className="p-6 sm:p-7 space-y-4 text-sm">
              <div>
                <label className="block font-bold text-stone-900 dark:text-[#F5F2EC] mb-1">Tajuk Program <span className="text-rose-600 dark:text-rose-400">*</span></label>
                <input
                  type="text"
                  required
                  placeholder="Masukkan tajuk program"
                  value={progTitle}
                  onChange={(e) => setProgTitle(e.target.value)}
                  className={`w-full p-2.5 rounded-xl border focus:outline-none ${adminTheme.inputClass}`}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-stone-900 dark:text-[#F5F2EC] mb-1">Kategori Program</label>
                  <select
                    value={progCategory}
                    onChange={(e) => setProgCategory(e.target.value as YouthProgram['category'])}
                    className={`w-full p-2.5 rounded-xl border focus:outline-none ${adminTheme.inputClass}`}
                  >
                    <option value="Geran & Dana">Geran &amp; Dana</option>
                    <option value="Bengkel & Latihan">Bengkel &amp; Latihan</option>
                    <option value="Inkubator Perniagaan">Inkubator Perniagaan</option>
                    <option value="Bimbingan Mentor">Bimbingan Mentor</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-stone-900 dark:text-[#F5F2EC] mb-1">Peruntukan Dana</label>
                  <input
                    type="text"
                    placeholder="Masukkan peruntukan dana"
                    value={progAmount}
                    onChange={(e) => setProgAmount(e.target.value)}
                    className={`w-full p-2.5 rounded-xl border font-mono focus:outline-none ${adminTheme.inputClass}`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-stone-900 dark:text-[#F5F2EC] mb-1">Tarikh Pelaksanaan</label>
                  <ModernDatePicker
                    value={progDate}
                    onChange={setProgDate}
                    valueFormat="program-date"
                    allowRange
                    allowOngoingPreset
                    accentColor="amber"
                    placeholder="Pilih tarikh atau tempoh"
                  />
                </div>
                <div>
                  <label className="block font-bold text-stone-900 dark:text-[#F5F2EC] mb-1">Penganjur</label>
                  <input
                    type="text"
                    placeholder="Masukkan nama penganjur"
                    value={progOrganizer}
                    onChange={(e) => setProgOrganizer(e.target.value)}
                    className={`w-full p-2.5 rounded-xl border focus:outline-none ${adminTheme.inputClass}`}
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-stone-900 dark:text-[#F5F2EC] mb-1">Lokasi</label>
                <input
                  type="text"
                  placeholder="Masukkan lokasi"
                  value={progLocation}
                  onChange={(e) => setProgLocation(e.target.value)}
                  className={`w-full p-2.5 rounded-xl border focus:outline-none ${adminTheme.inputClass}`}
                />
              </div>

              <div>
                <label className="block font-bold text-stone-900 dark:text-[#F5F2EC] mb-1">Keterangan Program</label>
                <textarea
                  rows={3}
                  placeholder="Masukkan keterangan program"
                  value={progDesc}
                  onChange={(e) => setProgDesc(e.target.value)}
                  className={`w-full p-2.5 rounded-xl border focus:outline-none ${adminTheme.inputClass}`}
                />
              </div>

              <div className="pt-3 flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddProgramModal(false)}
                  className={`w-1/2 py-2.5 rounded-xl border font-bold transition-colors cursor-pointer ${adminTheme.secondaryButtonClass}`}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={savingProgram}
                  className={`w-1/2 py-2.5 rounded-xl font-bold transition-colors cursor-pointer shadow-xs disabled:opacity-50 ${adminTheme.primaryButtonClass}`}
                >
                  {savingProgram ? 'Menyimpan...' : 'Terbit'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* POPUP MODAL PENGESAHAN: "Adakah anda ingin tolak? Ya / Tidak"              */}
      {/* ========================================================================= */}
      {rejectModalData && (
        <div
          onClick={handleRejectBackdropClick}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/60 backdrop-blur-xs animate-in fade-in duration-200"
          role="dialog"
          aria-modal="true"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-md rounded-3xl shadow-2xl border transition-all scale-100 overflow-hidden ${adminTheme.surfaceClass}`}
          >
            {/* Header with warning icon */}
            <div className={`px-6 pt-6 sm:px-7 sm:pt-7 pb-4 border-b flex items-start justify-between gap-3 ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 border border-rose-200 dark:border-rose-800/70 flex items-center justify-center shrink-0">
                  <AlertCircle className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-black text-stone-900 dark:text-[#F5F2EC] leading-tight">
                    Adakah anda ingin tolak?
                  </h3>
                  <p className="text-[0.875rem] text-stone-600 dark:text-stone-300 mt-0.5">
                    Pengesahan Pengurusan Kiosk Pentadbiran Niaga Belia
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Tutup"
                onClick={handleCancelReject}
                className={adminTheme.iconButtonClass}
                title="Tutup & Kembali"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 sm:p-7">
              {/* Target Application Summary Box */}
              <div className={`p-3.5 rounded-2xl border space-y-2 mb-4 text-sm ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
                <div className="flex justify-between items-center">
                  <span className="text-stone-600 dark:text-stone-300">Nama Pemohon:</span>
                  <span className="font-bold text-stone-900 dark:text-[#F5F2EC]">{rejectModalData.name}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-stone-600 dark:text-stone-300">Perniagaan:</span>
                  <span className="font-semibold text-stone-900 dark:text-[#F5F2EC]">{rejectModalData.business}</span>
                </div>
                {rejectModalData.slotOrProgram && (
                  <div className="flex justify-between items-center">
                    <span className="text-stone-600 dark:text-stone-300">Kiosk dan Lokasi:</span>
                    <span className="font-mono text-stone-900 dark:text-[#F5F2EC] font-bold">{rejectModalData.slotOrProgram}</span>
                  </div>
                )}
              </div>

              <p className="text-[0.9375rem] text-stone-700 dark:text-stone-200 leading-relaxed mb-6">
                Adakah anda pasti ingin menolak permohonan ini? Jika anda memilih <strong>Ya</strong>, permohonan ini akan ditolak dan dikeluarkan serta-merta daripada senarai permohonan ini.
              </p>

              {/* "Ya" atau "Tidak" Buttons */}
              <div className="grid grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleCancelReject}
                  className={`w-full py-2.5 px-4 rounded-xl text-sm sm:text-[0.9375rem] font-bold border transition-colors flex items-center justify-center cursor-pointer ${adminTheme.secondaryButtonClass}`}
                >
                  Tidak
                </button>
                <button
                  type="button"
                  onClick={handleConfirmReject}
                  className="w-full py-2.5 px-4 rounded-xl text-sm sm:text-[0.9375rem] font-bold bg-rose-600 hover:bg-rose-700 text-white shadow-md transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>Ya</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ADMIN EDIT / CREATE MODALS FOR APPROVAL QUEUE */}
      <EditBookingModal
        isOpen={Boolean(editingBooking) || showCreateBooking}
        booking={showCreateBooking ? null : editingBooking}
        slots={slots}
        onClose={() => {
          setEditingBooking(null);
          setShowCreateBooking(false);
        }}
        onSaved={() => {
          showToast(showCreateBooking ? 'Permohonan kiosk baharu ditambah!' : 'Permohonan kiosk dikemas kini!', 'success');
          setEditingBooking(null);
          setShowCreateBooking(false);
          onRefresh?.();
        }}
      />

      <EditGrantModal
        isOpen={Boolean(editingGrant) || showCreateGrant}
        grant={showCreateGrant ? null : editingGrant}
        onClose={() => {
          setEditingGrant(null);
          setShowCreateGrant(false);
        }}
        onSaved={() => {
          showToast(showCreateGrant ? 'Permohonan geran baharu ditambah!' : 'Permohonan geran dikemas kini!', 'success');
          setEditingGrant(null);
          setShowCreateGrant(false);
          onRefresh?.();
        }}
      />

      <EditMaintenanceTicketModal
        isOpen={Boolean(editingTicket) || showCreateTicket}
        ticket={showCreateTicket ? null : editingTicket}
        slots={slots}
        onClose={() => {
          setEditingTicket(null);
          setShowCreateTicket(false);
        }}
        onSaved={() => {
          showToast(showCreateTicket ? 'Tiket aduan baharu ditambah!' : 'Tiket aduan dikemas kini!', 'success');
          setEditingTicket(null);
          setShowCreateTicket(false);
          onRefresh?.();
        }}
      />

      <EditSlotModal
        isOpen={Boolean(editingSlot)}
        slot={editingSlot}
        onClose={() => setEditingSlot(null)}
        onSaved={() => {
          showToast('Maklumat slot kiosk berjaya dikemas kini!', 'success');
          setEditingSlot(null);
          onRefresh?.();
        }}
      />
    </div>
  );
};
