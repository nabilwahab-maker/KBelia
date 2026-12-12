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
import {
  CapsuleBooking,
  GrantApplication,
  GrantEndorsement,
  CapsuleSlot,
  KelantanDistrict,
  MaintenanceTicket,
  AdminSubTab
} from '../types';
import { generateMentorEndorsementOfficialHtml } from '../utils/printUtils';
import { downloadHtmlAsPdf } from '../utils/pdfGenerator';
import { OfficialApprovalReportModal } from './OfficialApprovalReportModal';
import {
  deleteCapsuleBooking,
  deleteGrantApplication,
  markGrantDisbursed,
  updateGrantApplicationStatus,
  updateMaintenanceTicketStatus,
  deleteMaintenanceTicket
} from '../services/dataService';
import { emitAdminOrMentorNotification } from '../services/notificationStore';
import { showToast } from './ToastNotification';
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
import { useLanguage } from '../context/LanguageContext';
import { EditBookingModal, EditGrantModal, EditMaintenanceTicketModal } from './AdminEditModals';
import { getRoleTheme } from '../utils/roleTheme';
import { localizeBusinessCategory, localizeTicketStatus } from '../utils/i18nHelpers';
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
import { ActionButtonGroup } from './ReferenceTableKit';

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
  onUpdateTicketStatus?: (ticketId: string, status: MaintenanceTicket['status'], adminNotes?: string) => Promise<void>;
  onNavigateAdminTab?: (subTab: AdminSubTab) => void;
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
  onUpdateTicketStatus,
  onNavigateAdminTab,
  onRefresh
}) => {
  const { confirmDelete } = useConfirmDelete();
  const { language } = useLanguage();
  const isEn = language === 'en';
  const [activeTab, setActiveTab] = useState<'overview' | 'grants' | 'facility' | 'audit'>('overview');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'revision_required' | 'approved' | 'rejected'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [adminNoteInput, setAdminNoteInput] = useState<{ [key: string]: string }>({});
  const [disbursementRefInput, setDisbursementRefInput] = useState<{ [key: string]: string }>({});
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  // Admin Edit / Create Modals
  const [editingBooking, setEditingBooking] = useState<CapsuleBooking | null>(null);
  const [editingGrant, setEditingGrant] = useState<GrantApplication | null>(null);
  const [showCreateGrant, setShowCreateGrant] = useState(false);
  const [editingTicket, setEditingTicket] = useState<MaintenanceTicket | null>(null);
  const [showCreateTicket, setShowCreateTicket] = useState(false);

  // Reject Confirmation Modal State
  const [rejectModalData, setRejectModalData] = useState<{
    type: 'kiosk' | 'grant';
    id: string;
    name: string;
    business: string;
    slotOrProgram?: string;
  } | null>(null);

  // Selection states for Google Workspace Split-Pane previews
  const [selectedGrantId, setSelectedGrantId] = useState<string | null>(null);
  const [mobileGrantOpen, setMobileGrantOpen] = useState(false);

  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [mobileTicketOpen, setMobileTicketOpen] = useState(false);

  const [grantSortPreset, setGrantSortPreset] = useState<string>(DEFAULT_SORT_VALUE);

  const [ticketSearch, setTicketSearch] = useState('');
  const [ticketStatusFilter, setTicketStatusFilter] = useState<'all' | 'received' | 'in_progress' | 'resolved'>('all');
  const [ticketSortPreset, setTicketSortPreset] = useState<string>(DEFAULT_SORT_VALUE);

  const grantSortOptions: ToolbarSortOption[] = buildStandardSortOptions(
    [
      { value: 'status_pending', label: isEn ? 'Status (Pending First)' : 'Status (Menunggu Dahulu)' },
      { value: 'amount_desc', label: isEn ? 'Grant Amount (Highest)' : 'Jumlah Geran (Tertinggi)' },
      { value: 'program_asc', label: isEn ? 'Program Name (A - Z)' : 'Nama Program (A - Z)' }
    ],
    isEn
  );

  const ticketSortOptions: ToolbarSortOption[] = buildStandardSortOptions(
    [
      { value: 'status_received', label: isEn ? 'Status (Received First)' : 'Status (Diterima Dahulu)' },
      { value: 'slot_asc', label: isEn ? 'Kiosk Code (A - Z)' : 'Kod Kiosk (A - Z)' },
      { value: 'category_asc', label: isEn ? 'Issue Category (A - Z)' : 'Kategori Aduan (A - Z)' }
    ],
    isEn
  );

  // Filter Grants directly by statusFilter
  const filteredGrants = grantApplications.filter((g) => {
    const matchStatus = statusFilter === 'all' ? true : g.status === statusFilter;
    const matchSearch =
      (g.applicantName || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (g.businessName || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (g.programTitle || '').toLowerCase().includes(searchQuery.toLowerCase());
    return matchStatus && matchSearch;
  });

  const statusOrder: Record<string, number> = { pending: 0, revision_required: 1, approved: 2, rejected: 3, cancelled: 4 };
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

  const grantsPagination = usePagination(sortedGrants, 7, [
    statusFilter,
    searchQuery,
    grantSortPreset,
    sortedGrants.length
  ]);
  const ticketsPagination = usePagination(sortedTickets, 7, [
    ticketSearch,
    ticketStatusFilter,
    ticketSortPreset,
    sortedTickets.length
  ]);

  const selectedGrant = useMemo(
    () =>
      sortedGrants.find((g) => g.id === selectedGrantId) ||
      grantsPagination.paginatedItems[0] ||
      sortedGrants[0] ||
      null,
    [sortedGrants, selectedGrantId, grantsPagination.paginatedItems]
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
      showToast(
        isEn ? 'Mentor Endorsement Letter downloaded as PDF.' : 'Surat Sokongan Mentor berjaya dimuat turun sebagai PDF.',
        'success'
      );
    } else {
      showToast(
        isEn ? 'Failed to generate Mentor Endorsement Letter PDF.' : 'Gagal menjana PDF Surat Sokongan Mentor.',
        'error'
      );
    }
  };

  const handleApproveGrant = async (id: string) => {
    const targetGrant = grantApplications.find((g) => g.id === id);
    if (!targetGrant?.mentorEndorsed) {
      showToast(
        isEn
          ? 'Mentor endorsement is required first before Admin can approve this grant.'
          : 'Sokongan Mentor diperlukan terlebih dahulu sebelum Pentadbir boleh meluluskan geran ini.',
        'warning'
      );
      return;
    }
    setActionLoading(id);
    try {
      await onApproveGrant(id, adminNoteInput[id] || 'Bantuan dana geran diluluskan oleh panel penilai Hab Usahawan KBelia.');
    } catch (err: any) {
      if (err?.message === 'MENTOR_ENDORSEMENT_REQUIRED') {
        showToast(
          isEn
            ? 'Mentor endorsement must be received first before Admin approval.'
            : 'Sokongan Mentor wajib diterima dahulu sebelum kelulusan Pentadbir.',
          'warning'
        );
      } else {
        showToast(isEn ? 'Failed to approve grant application.' : 'Gagal meluluskan permohonan geran.', 'error');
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

  // Confirmation actions for popup modal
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

  const handleDeleteBookingRecord = async (booking: CapsuleBooking) => {
    try {
      await deleteCapsuleBooking(booking);
      showToast(
        isEn ? `Application for ${booking.businessName} deleted.` : `Permohonan ${booking.businessName} telah dipadam.`,
        'info'
      );
      onRefresh?.();
    } catch {
      showToast(isEn ? 'Failed to delete kiosk application.' : 'Gagal memadam permohonan kiosk.', 'error');
    }
  };

  const handleDirectGrantStatus = async (grant: GrantApplication, nextStatus: GrantApplication['status']) => {
    if (nextStatus === 'approved' && !grant.mentorEndorsed) {
      showToast(
        isEn
          ? 'This grant application must be endorsed by a Mentor before approval.'
          : 'Permohonan geran ini wajib disokong Mentor terlebih dahulu sebelum diluluskan.',
        'warning'
      );
      return;
    }
    setActionLoading(grant.id);
    try {
      await updateGrantApplicationStatus(grant.id, nextStatus, grant.adminNotes || '', grant);
      showToast(
        isEn ? `Grant status for ${grant.businessName} updated.` : `Status permohonan geran ${grant.businessName} dikemas kini.`,
        'success'
      );
      onRefresh?.();
    } catch (err: any) {
      if (err?.message === 'MENTOR_ENDORSEMENT_REQUIRED') {
        showToast(
          isEn ? 'Grant application has not received Mentor endorsement yet.' : 'Permohonan geran belum mendapat sokongan Mentor.',
          'warning'
        );
      } else {
        showToast(isEn ? 'Failed to update grant application status.' : 'Gagal menukar status permohonan geran.', 'error');
      }
    } finally {
      setActionLoading(null);
    }
  };

  const handleMarkGrantDisbursed = async (grant: GrantApplication) => {
    const ref =
      (disbursementRefInput[grant.id] || '').trim() ||
      `EFT-KB-${grant.id.slice(-4).toUpperCase()}`;
    setActionLoading(grant.id);
    try {
      await markGrantDisbursed(grant.id, ref, grant);
      if (grant.applicantId) {
        emitAdminOrMentorNotification({
          title: isEn
            ? `Grant Disbursed: ${grant.grantAmount}`
            : `Dana Geran Disalur: ${grant.grantAmount}`,
          message: isEn
            ? `Disbursement reference: ${ref}`
            : `Rujukan penyaluran: ${ref}`,
          type: 'grant',
          senderRole: 'admin',
          targetRole: 'youth',
          targetUserId: grant.applicantId,
          sender: isEn ? 'KBelia Admin' : 'Admin KBelia',
          actionTab: 'ceed'
        });
      }
      showToast(
        isEn ? `Disbursement confirmed (${ref}).` : `Penyaluran dana disahkan (${ref}).`,
        'success'
      );
      onRefresh?.();
    } catch {
      showToast(
        isEn ? 'Failed to confirm grant disbursement.' : 'Gagal mengesahkan penyaluran dana.',
        'error'
      );
    } finally {
      setActionLoading(null);
    }
  };

  const handleDeleteGrantRecord = async (grant: GrantApplication) => {
    try {
      await deleteGrantApplication(grant.id);
      showToast(
        isEn ? `Grant application for ${grant.businessName} deleted.` : `Permohonan geran ${grant.businessName} telah dipadam.`,
        'info'
      );
      onRefresh?.();
    } catch {
      showToast(isEn ? 'Failed to delete grant application.' : 'Gagal memadam permohonan geran.', 'error');
    }
  };

  const handleDirectTicketStatus = async (ticket: MaintenanceTicket, nextStatus: MaintenanceTicket['status']) => {
    setActionLoading(ticket.id);
    try {
      await updateMaintenanceTicketStatus(ticket.id, nextStatus, ticket.adminNotes, ticket);
      showToast(
        isEn ? `Ticket status for ${ticket.slotCode} updated.` : `Status tiket aduan ${ticket.slotCode} dikemas kini.`,
        'success'
      );
      onRefresh?.();
    } catch {
      showToast(isEn ? 'Failed to update ticket status.' : 'Gagal menukar status tiket aduan.', 'error');
    } finally {
      setActionLoading(null);
    }
  };

  const handleDeleteTicketRecord = async (ticket: MaintenanceTicket) => {
    try {
      await deleteMaintenanceTicket(ticket.id);
      showToast(
        isEn ? `Ticket ${ticket.slotCode} deleted.` : `Tiket aduan ${ticket.slotCode} telah dipadam.`,
        'info'
      );
      onRefresh?.();
    } catch {
      showToast(isEn ? 'Failed to delete maintenance ticket.' : 'Gagal memadam tiket aduan.', 'error');
    }
  };

  // State for Official Approval Report Modal
  const [showOfficialReport, setShowOfficialReport] = useState(false);

  const { handleBackdropClick: handleRejectBackdropClick } = useModalDismiss(
    Boolean(rejectModalData),
    handleCancelReject,
    Boolean(actionLoading)
  );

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
          {isEn ? 'Application Review & Kiosk Management Center' : 'Pusat Semakan Permohonan & Pengurusan Kiosk'}
        </h2>
      </div>

      {/* Main Tab Segmented Controls + Report Action */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-2 overflow-x-auto pb-1" role="tablist" aria-label={isEn ? 'Admin review categories' : 'Kategori semakan pentadbir'}>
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
            <TabLabel text={isEn ? 'Overview' : 'Ringkasan'} />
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
            <TabLabel text={isEn ? 'Grants' : 'Geran'} />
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
            <TabLabel text={isEn ? 'Facility Issues' : 'Aduan Fasiliti'} />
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
            <TabLabel text={isEn ? 'Audit Map' : 'Peta Audit'} />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowOfficialReport(true)}
            className={`px-3.5 py-2 rounded-xl text-sm font-bold flex items-center gap-1.5 transition-all shadow-xs cursor-pointer ${adminTheme.secondaryButtonClass}`}
            title={isEn ? 'Download official approval summary' : 'Muat turun ringkasan rasmi kelulusan'}
          >
            <Printer className="w-3.5 h-3.5 opacity-80" />
            <span>{isEn ? 'PDF Report' : 'Laporan PDF'}</span>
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
                  {isEn ? 'Kiosk Rental Applications' : 'Permohonan Sewa Kiosk'}
                </h4>
              </div>

              {/* Booking items list */}
              <div className={`divide-y max-h-[500px] overflow-y-auto pr-1 ${adminTheme.dividerClass}`}>
                {bookings.filter(b => b.status === 'pending').length === 0 ? (
                  <div className={`text-center py-10 border border-dashed rounded-xl mt-2 ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
                    <CheckCircle2 className="w-8 h-8 text-stone-400 dark:text-stone-500 mx-auto mb-1" />
                    <p className="text-sm font-bold text-stone-900 dark:text-[#F5F2EC]">
                      {isEn ? 'All Applications Reviewed' : 'Semua Permohonan Selesai Disemak'}
                    </p>
                    <p className="text-[0.9375rem] text-stone-600 dark:text-stone-300 mt-0.5">
                      {isEn ? 'No new applications awaiting approval.' : 'Tiada permohonan baru menunggu kelulusan.'}
                    </p>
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
                          <p className="text-[0.9375rem] text-stone-600 dark:text-stone-300">
                            {b.applicantName} · {localizeBusinessCategory(b.businessCategory, language)}
                          </p>
                        </div>
                        <span className="text-[0.8125rem] font-semibold text-amber-700 dark:text-amber-300 shrink-0">
                          {isEn ? 'Pending' : 'Menunggu'}
                        </span>
                      </div>

                      <div className="flex items-center justify-end pt-1">
                        <ActionButtonGroup
                          roleOverride="admin"
                          compact
                          primaryActions={[
                            {
                              label: isEn ? 'Approve' : 'Lulus',
                              icon: <Check className="w-3.5 h-3.5" />,
                              tone: 'primary',
                              disabled: actionLoading === b.id,
                              onClick: () => handleApproveBooking(b.id)
                            },
                            {
                              label: isEn ? 'Reject' : 'Tolak',
                              icon: <XCircle className="w-3.5 h-3.5" />,
                              tone: 'danger',
                              disabled: actionLoading === b.id,
                              onClick: () =>
                                setRejectModalData({
                                  type: 'kiosk',
                                  id: b.id,
                                  name: b.applicantName,
                                  business: b.businessName,
                                  slotOrProgram: b.slotCode
                                })
                            }
                          ]}
                          onEdit={() => setEditingBooking(b)}
                          editLabel={isEn ? 'Edit Record' : 'Sunting Rekod'}
                          onDelete={() =>
                            confirmDelete({
                              itemName: `${b.businessName} (${b.slotCode})`,
                              itemType: isEn ? 'Kiosk Application' : 'Permohonan Kiosk',
                              onConfirm: () => handleDeleteBookingRecord(b)
                            })
                          }
                          deleteLabel={isEn ? 'Delete Record' : 'Padam Rekod'}
                        />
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
                  {isEn ? 'Grant & Funding Applications' : 'Permohonan Geran & Pembiayaan'}
                </h4>
              </div>

              {/* Grant items list */}
              <div className={`divide-y max-h-[500px] overflow-y-auto pr-1 ${adminTheme.dividerClass}`}>
                {grantApplications.filter(g => g.status === 'pending').length === 0 ? (
                  <div className={`text-center py-10 border border-dashed rounded-xl mt-2 ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
                    <Award className="w-8 h-8 text-stone-400 dark:text-stone-500 mx-auto mb-1" />
                    <p className="text-sm font-bold text-stone-900 dark:text-[#F5F2EC]">
                      {isEn ? 'No Pending Grant Applications' : 'Tiada Permohonan Geran Tertangguh'}
                    </p>
                    <p className="text-[0.9375rem] text-stone-600 dark:text-stone-300 mt-0.5">
                      {isEn ? 'All funding eligibility reviews have been processed.' : 'Semua semakan kelayakan pembiayaan telah diproses.'}
                    </p>
                  </div>
                ) : (
                  grantApplications.filter(g => g.status === 'pending').slice(0, 5).map(g => (
                    <div key={g.id} className="py-3.5 space-y-2 first:pt-2 last:pb-1">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono text-[0.8125rem] font-bold text-stone-900 dark:text-[#F5F2EC]">{g.grantAmount || 'RM 3,000'}</span>
                            <span className="text-sm text-stone-600 dark:text-stone-300">· {g.district || localizeBusinessCategory(g.businessCategory, language) || 'Kelantan'}</span>
                          </div>
                          <h5 className="text-sm font-bold text-stone-900 dark:text-[#F5F2EC]">{g.programTitle}</h5>
                          <p className="text-[0.9375rem] text-stone-600 dark:text-stone-300">{g.applicantName} ({g.businessName})</p>
                          <p className={`text-xs font-semibold mt-0.5 ${
                            g.mentorEndorsed
                              ? 'text-emerald-700 dark:text-emerald-300'
                              : 'text-amber-700 dark:text-amber-300'
                          }`}>
                            {g.mentorEndorsed
                              ? isEn
                                ? `Mentor Endorsed: ${g.endorsedByMentorName || 'Mentor Panel'}${g.endorsementCode ? ` (${g.endorsementCode})` : ''}`
                                : `Disokong Mentor: ${g.endorsedByMentorName || 'Panel Mentor'}${g.endorsementCode ? ` (${g.endorsementCode})` : ''}`
                              : isEn
                              ? 'Awaiting Mentor Endorsement'
                              : 'Menunggu Sokongan Mentor'}
                          </p>
                        </div>
                        <span className="text-[0.8125rem] font-semibold text-amber-700 dark:text-amber-300 shrink-0">
                          {g.mentorEndorsed
                            ? isEn ? 'Ready to Approve' : 'Sedia Lulus'
                            : isEn ? 'Mentor Review' : 'Semakan Mentor'}
                        </span>
                      </div>

                      <div className="flex items-center justify-end pt-1">
                        <ActionButtonGroup
                          roleOverride="admin"
                          compact
                          primaryActions={[
                            {
                              label: isEn ? 'Approve' : 'Lulus',
                              icon: <Check className="w-3.5 h-3.5" />,
                              tone: 'primary',
                              title: g.mentorEndorsed
                                ? (isEn ? 'Approve Application' : 'Luluskan Permohonan')
                                : (isEn ? 'Requires Mentor Endorsement first' : 'Perlu Sokongan Mentor terlebih dahulu'),
                              disabled: !g.mentorEndorsed || actionLoading === g.id,
                              onClick: () => handleApproveGrant(g.id)
                            },
                            {
                              label: isEn ? 'Reject' : 'Tolak',
                              icon: <XCircle className="w-3.5 h-3.5" />,
                              tone: 'danger',
                              disabled: actionLoading === g.id,
                              onClick: () =>
                                setRejectModalData({
                                  type: 'grant',
                                  id: g.id,
                                  name: g.applicantName,
                                  business: g.businessName,
                                  slotOrProgram: g.programTitle
                                })
                            },
                            ...(g.mentorEndorsed
                              ? [
                                  {
                                    label: 'PDF',
                                    icon: <Download className="w-3.5 h-3.5" />,
                                    tone: 'secondary' as const,
                                    title: isEn ? 'Download Endorsement Letter (PDF)' : 'Muat Turun Surat Sokongan (PDF)',
                                    onClick: () => void handleDownloadGrantEndorsementPdf(g)
                                  }
                                ]
                              : [])
                          ]}
                          onEdit={() => setEditingGrant(g)}
                          editLabel={isEn ? 'Edit Record' : 'Sunting Rekod'}
                          onDelete={() =>
                            confirmDelete({
                              itemName: `${g.businessName} (${g.programTitle})`,
                              itemType: isEn ? 'Grant Application' : 'Permohonan Geran',
                              onConfirm: () => handleDeleteGrantRecord(g)
                            })
                          }
                          deleteLabel={isEn ? 'Delete Record' : 'Padam Rekod'}
                        />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Kolum 3: Kawalan Fasiliti & Navigasi Pantas */}
          <div
            style={{ '--stagger': 2 } as React.CSSProperties}
            className={`animate-dashboard-card relative overflow-hidden min-w-0 rounded-2xl border p-4 sm:p-5 shadow-2xs flex flex-col justify-between h-full ${adminTheme.surfaceClass}`}
          >
            <div>
              <div className={`flex items-center gap-2.5 pb-3 mb-3 border-b ${adminTheme.dividerClass}`}>
                <Wrench className={`w-4.5 h-4.5 shrink-0 ${adminTheme.accentTextClass}`} />
                <h4 className="text-base sm:text-lg font-extrabold text-stone-900 dark:text-[#F5F2EC] tracking-tight">
                  {isEn ? 'Facilities & Quick Shortcuts' : 'Fasiliti & Pautan Pengurusan'}
                </h4>
              </div>

              {/* Clean Navigation Shortcuts to Dedicated Pages */}
              <div className="space-y-2 mb-4">
                <button
                  type="button"
                  onClick={() => onNavigateAdminTab?.('bookings')}
                  className={`w-full py-2 px-3 rounded-xl text-sm font-bold flex items-center justify-center gap-1.5 transition-all shadow-2xs cursor-pointer ${adminTheme.primaryButtonClass}`}
                >
                  <Store className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Review All Kiosk Applications' : 'Semak Semua Mohon Kiosk'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigateAdminTab?.('slots')}
                  className={`w-full py-2 px-3 rounded-xl text-sm font-bold flex items-center justify-center gap-1.5 transition-all shadow-2xs cursor-pointer ${adminTheme.secondaryButtonClass}`}
                >
                  <Building2 className={`w-3.5 h-3.5 ${adminTheme.accentTextClass}`} />
                  <span>{isEn ? `Manage Kiosk Slots (${slots.length})` : `Urus Slot Kiosk (${slots.length})`}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigateAdminTab?.('programs')}
                  className={`w-full py-2 px-3 rounded-xl text-sm font-bold flex items-center justify-center gap-1.5 transition-all shadow-2xs cursor-pointer ${adminTheme.secondaryButtonClass}`}
                >
                  <Award className={`w-3.5 h-3.5 ${adminTheme.accentTextClass}`} />
                  <span>{isEn ? 'Manage Programs & Grants' : 'Urus Program & Geran'}</span>
                </button>
              </div>

              {/* Recent Slots snippet */}
              <div className={`divide-y max-h-[180px] overflow-y-auto pr-1 ${adminTheme.dividerClass}`}>
                <span className="text-[0.8125rem] font-bold text-stone-500 dark:text-stone-400 kbelia-small-caps block pb-1.5">
                  {isEn
                    ? `Kiosk Units Summary (${slots.filter((s) => s.status === 'available').length} available):`
                    : `Ringkasan Unit Kiosk (${slots.filter((s) => s.status === 'available').length} kosong):`}
                </span>
                {slots.slice(0, 4).map(slot => (
                  <div key={slot.id} className="flex items-center justify-between text-sm py-2">
                    <span className="font-semibold text-stone-900 dark:text-[#F5F2EC] truncate pr-2">{slot.name} ({slot.code})</span>
                    <span className={`text-[0.8125rem] font-semibold shrink-0 ${slot.status === 'available' ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-300'}`}>
                      {slot.status === 'available'
                        ? isEn ? 'Available' : 'Kosong'
                        : slot.status === 'maintenance'
                        ? isEn ? 'Maintenance' : 'Pembaikan'
                        : isEn ? 'Occupied' : 'Disewa'}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {maintenanceTickets.filter((t) => t.status !== 'resolved').length > 0 && (
              <button
                type="button"
                onClick={() => setActiveTab('facility')}
                className={`mt-4 w-full py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-between transition-colors cursor-pointer ${adminTheme.surfaceMutedClass} border ${adminTheme.dividerClass} hover:opacity-90`}
              >
                <span className="flex items-center gap-1.5 text-amber-700 dark:text-amber-300">
                  <Wrench className="w-3.5 h-3.5" />
                  <span>
                    {maintenanceTickets.filter((t) => t.status !== 'resolved').length}{' '}
                    {isEn ? 'Active Facility Tickets' : 'Aduan Fasiliti Aktif'}
                  </span>
                </span>
                <span className={adminTheme.accentTextClass}>{isEn ? 'Review' : 'Semak'} &rarr;</span>
              </button>
            )}
          </div>

        </div>
      )}



      {/* TAB 2: GRANT APPLICATIONS (Google Workspace Split-Pane) */}
      {activeTab === 'grants' && (
        <div key="grants" className="space-y-4 animate-dashboard-tab">
          <WorkspaceHeaderCard
            role="admin"
            icon={<Coins className="w-5 h-5" />}
            title={isEn ? 'Youth Grant Applications' : 'Permohonan Geran Belia'}
            subtitle={isEn ? 'Review applicant eligibility, bank account details, and proposed grant fund usage.' : 'Semak kelayakan pemohon, maklumat akaun bank, dan cadangan penggunaan dana geran.'}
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
                <span>{isEn ? 'Add' : 'Tambah'}</span>
              </button>
            }
            searchValue={searchQuery}
            onSearchChange={setSearchQuery}
            searchPlaceholder={isEn ? 'Search applicant, business, or grant...' : 'Cari pemohon, syarikat atau geran...'}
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
                  {isEn ? 'Application Status' : 'Status Permohonan'}
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  {(
                    [
                      { id: 'all', label: isEn ? 'All' : 'Semua' },
                      { id: 'pending', label: isEn ? 'Pending' : 'Menunggu' },
                      { id: 'revision_required', label: isEn ? 'Revision' : 'Perlu Baiki' },
                      { id: 'approved', label: isEn ? 'Approved' : 'Lulus' },
                      { id: 'rejected', label: isEn ? 'Rejected' : 'Ditolak' }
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
                {isEn ? 'No grant applications match the current filters.' : 'Tiada rekod permohonan dana geran sepadan dengan tapisan semasa.'}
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
                  {isEn ? 'Reset' : 'Set Semula'}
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
                  <span>{isEn ? `${sortedGrants.length} grant applications shown` : `${sortedGrants.length} permohonan geran dipaparkan`}</span>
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
                      {isEn ? 'Reset' : 'Set Semula'}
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
                            grant.disbursementStatus === 'disbursed'
                              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                              : grant.status === 'approved'
                              ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                              : grant.status === 'revision_required'
                              ? 'bg-rose-500/12 text-rose-700 dark:text-rose-300'
                              : grant.status === 'rejected'
                              ? 'bg-rose-500/12 text-rose-700 dark:text-rose-300'
                              : grant.status === 'cancelled'
                              ? 'bg-stone-500/12 text-stone-600 dark:text-stone-400'
                              : 'bg-amber-500/12 text-amber-700 dark:text-amber-300'
                          }`}
                        >
                          {grant.disbursementStatus === 'disbursed'
                            ? (isEn ? 'Disbursed' : 'Dana Disalur')
                            : grant.status === 'approved'
                            ? (isEn ? 'Approved' : 'Diluluskan')
                            : grant.status === 'revision_required'
                            ? (isEn ? 'Needs Revision' : 'Perlu Baiki')
                            : grant.status === 'rejected'
                            ? (isEn ? 'Rejected' : 'Ditolak')
                            : grant.status === 'cancelled'
                            ? (isEn ? 'Cancelled' : 'Dibatalkan')
                            : (isEn ? 'Pending' : 'Menunggu')}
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
                          ? (isEn ? `Valid Mentor Endorsement (${grant.endorsedByMentorName || 'Mentor'})` : `Sokongan Mentor Sah (${grant.endorsedByMentorName || 'Mentor'})`)
                          : (isEn ? 'Awaiting Mentor Endorsement' : 'Menunggu Sokongan Mentor')}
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
                  itemLabel={isEn ? 'grant applications' : 'permohonan geran'}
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
                            selectedGrant.disbursementStatus === 'disbursed'
                              ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                              : selectedGrant.status === 'approved'
                              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                              : selectedGrant.status === 'revision_required'
                              ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                              : selectedGrant.status === 'rejected'
                              ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                              : selectedGrant.status === 'cancelled'
                              ? 'bg-stone-500/15 text-stone-600 dark:text-stone-300'
                              : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                          }`}
                        >
                          {selectedGrant.disbursementStatus === 'disbursed'
                            ? (isEn ? 'Disbursed' : 'Dana Disalur')
                            : selectedGrant.status === 'approved'
                            ? (isEn ? 'Approved' : 'Diluluskan')
                            : selectedGrant.status === 'revision_required'
                            ? (isEn ? 'Needs Revision' : 'Perlu Baiki')
                            : selectedGrant.status === 'rejected'
                            ? (isEn ? 'Rejected' : 'Ditolak')
                            : selectedGrant.status === 'cancelled'
                            ? (isEn ? 'Cancelled' : 'Dibatalkan')
                            : (isEn ? 'Pending Review' : 'Menunggu Semakan')}
                        </span>
                      }
                      subtitle={selectedGrant.programTitle}
                      meta={
                        <>
                          <span>{selectedGrant.applicantName}</span>
                          <span>·</span>
                          <span><AcronymText text={localizeBusinessCategory(selectedGrant.businessCategory, language)} /></span>
                          <span>·</span>
                          <span>
                            <span className="kbelia-acro">SSM</span>:{' '}
                            {selectedGrant.ssmNumber ? (
                              <MiddleTruncate text={selectedGrant.ssmNumber} startChars={8} endChars={5} />
                            ) : (
                              (isEn ? 'Exempted' : 'Dikecualikan')
                            )}
                          </span>
                        </>
                      }
                      actions={
                        <ActionButtonGroup
                          roleOverride="admin"
                          primaryActions={[
                            {
                              label: isEn ? 'Approve' : 'Luluskan',
                              icon: <CheckCircle2 className="w-3.5 h-3.5" />,
                              tone: 'primary',
                              title: selectedGrant.mentorEndorsed
                                ? (isEn ? 'Approve Grant Application' : 'Luluskan Permohonan Geran')
                                : (isEn ? 'Requires Mentor Support first' : 'Perlu Sokongan Mentor dahulu'),
                              disabled:
                                actionLoading === selectedGrant.id ||
                                selectedGrant.status === 'approved' ||
                                !selectedGrant.mentorEndorsed,
                              onClick: () => handleApproveGrant(selectedGrant.id)
                            },
                            {
                              label: isEn ? 'Reject' : 'Tolak',
                              icon: <XCircle className="w-3.5 h-3.5" />,
                              tone: 'danger',
                              disabled: actionLoading === selectedGrant.id || selectedGrant.status === 'rejected',
                              onClick: () =>
                                setRejectModalData({
                                  type: 'grant',
                                  id: selectedGrant.id,
                                  name: selectedGrant.applicantName,
                                  business: selectedGrant.businessName,
                                  slotOrProgram: `${selectedGrant.programTitle} (${selectedGrant.grantAmount})`
                                })
                            },
                            ...(selectedGrant.status !== 'pending'
                              ? [
                                  {
                                    label: isEn ? 'Set Pending' : 'Set Menunggu',
                                    icon: <Clock className="w-3.5 h-3.5" />,
                                    tone: 'secondary' as const,
                                    disabled: actionLoading === selectedGrant.id,
                                    onClick: () => handleDirectGrantStatus(selectedGrant, 'pending')
                                  }
                                ]
                              : [])
                          ]}
                          onEdit={() => setEditingGrant(selectedGrant)}
                          editLabel={isEn ? 'Edit Record' : 'Sunting Rekod'}
                          onDelete={() =>
                            confirmDelete({
                              itemName: `${selectedGrant.businessName} (${selectedGrant.programTitle})`,
                              itemType: isEn ? 'Grant Application' : 'Permohonan Geran',
                              onConfirm: () => handleDeleteGrantRecord(selectedGrant)
                            })
                          }
                          deleteLabel={isEn ? 'Delete Record' : 'Padam Rekod'}
                        />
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
                                ? (isEn
                                    ? `Endorsed by Mentor: ${selectedGrant.endorsedByMentorName || 'Mentor Panel'}`
                                    : `Disokong Oleh Mentor: ${selectedGrant.endorsedByMentorName || 'Panel Mentor'}`)
                                : (isEn ? 'Awaiting Mentor Endorsement (Mandatory Step 1)' : 'Menunggu Sokongan Mentor (Langkah 1 Wajib)')}
                            </span>
                          </div>
                          {selectedGrant.mentorEndorsed ? (
                            <p className="text-xs text-stone-700 dark:text-stone-300 leading-relaxed">
                              {selectedGrant.endorsementCode ? `${isEn ? 'Verification Code' : 'Kod Perakuan'}: ${selectedGrant.endorsementCode} · ` : ''}
                              {selectedGrant.mentorSupportNotes || (isEn ? 'Mentor endorsement verified. Administrator may now approve this grant.' : 'Sokongan Mentor telah disahkan. Pentadbir kini boleh meluluskan geran ini.')}
                            </p>
                          ) : (
                            <p className="text-xs text-stone-700 dark:text-stone-300 leading-relaxed">
                              {isEn ? (
                                <>The <strong>Approve</strong> button is temporarily disabled until a Mentor reviews and issues a Grant Endorsement Letter.</>
                              ) : (
                                <>Butang <strong>Lulus</strong> dinyahaktifkan sementara sehingga pihak Mentor menyemak dan mengeluarkan Surat Sokongan Geran.</>
                              )}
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
                            <span>{isEn ? 'Download Endorsement Letter (PDF)' : 'Muat Turun Surat Sokongan (PDF)'}</span>
                          </button>
                        )}
                      </div>

                      <SidePreviewMetricsStrip
                        role="admin"
                        columns={3}
                        items={[
                          { label: isEn ? 'Requested Grant Amount' : 'Nilai Geran Dimohon', value: selectedGrant.grantAmount, accent: true, mono: true },
                          { label: isEn ? 'Recipient Bank' : 'Bank Penerima', value: selectedGrant.bankName || '-' },
                          { label: isEn ? 'Bank Account No.' : 'Nombor Akaun Bank', value: selectedGrant.bankAccountNumber || '-', mono: true }
                        ]}
                      />

                      {selectedGrant.fundPurpose && (
                        <div className={`p-3.5 rounded-xl border ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
                          <span className="text-[11px] font-semibold kbelia-small-caps text-stone-500 dark:text-stone-400 block mb-1">
                            {isEn ? 'Proposed Fund Usage' : 'Cadangan Penggunaan Dana'}
                          </span>
                          <p className="text-sm text-stone-900 dark:text-[#F5F2EC] leading-relaxed kbelia-prose">
                            {selectedGrant.fundPurpose}
                          </p>
                        </div>
                      )}

                      {selectedGrant.status === 'approved' && (
                        <div className={`p-3.5 rounded-xl border space-y-2 ${
                          selectedGrant.disbursementStatus === 'disbursed'
                            ? 'bg-emerald-50/70 border-emerald-200 dark:bg-emerald-950/30 dark:border-emerald-800/60'
                            : `${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`
                        }`}>
                          <span className="text-[11px] font-semibold kbelia-small-caps text-stone-500 dark:text-stone-400 block">
                            {isEn ? 'Grant Disbursement' : 'Penyaluran Dana'}
                          </span>
                          {selectedGrant.disbursementStatus === 'disbursed' ? (
                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-emerald-800 dark:text-emerald-200">
                              <span>{isEn ? 'Disbursed' : 'Dana Disalur'} · {selectedGrant.disbursementRef || '-'}</span>
                              {selectedGrant.disbursedAt && (
                                <span className="font-mono text-[11px] opacity-80">{selectedGrant.disbursedAt.split('T')[0]}</span>
                              )}
                            </div>
                          ) : (
                            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                              <input
                                type="text"
                                placeholder={isEn ? 'EFT Ref (e.g. EFT-2026-001)' : 'No. Rujukan EFT (cth: EFT-2026-001)'}
                                value={disbursementRefInput[selectedGrant.id] ?? ''}
                                onChange={(e) => setDisbursementRefInput({ ...disbursementRefInput, [selectedGrant.id]: e.target.value })}
                                className={`flex-1 px-3 py-2 rounded-xl text-sm border focus:outline-none ${adminTheme.inputClass}`}
                              />
                              <button
                                type="button"
                                disabled={actionLoading === selectedGrant.id}
                                onClick={() => void handleMarkGrantDisbursed(selectedGrant)}
                                className={`py-2 px-3.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-60 ${adminTheme.primaryButtonClass}`}
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>{isEn ? 'Mark Disbursed' : 'Sahkan Agihan'}</span>
                              </button>
                            </div>
                          )}
                        </div>
                      )}

                      <div className={`p-3.5 rounded-xl border space-y-2.5 ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
                        <label className="text-[11px] font-semibold kbelia-small-caps text-stone-500 dark:text-stone-400 block">
                          {isEn ? 'Officer Remarks' : 'Catatan Pegawai'}
                        </label>
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                          <input
                            type="text"
                            placeholder={isEn ? 'Enter officer remarks' : 'Masukkan catatan pegawai'}
                            value={adminNoteInput[selectedGrant.id] ?? (selectedGrant.adminNotes || '')}
                            onChange={(e) => setAdminNoteInput({ ...adminNoteInput, [selectedGrant.id]: e.target.value })}
                            className={`flex-1 px-3 py-2 rounded-xl text-sm border focus:outline-none ${adminTheme.inputClass}`}
                          />
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              disabled={actionLoading === selectedGrant.id || selectedGrant.status === 'approved' || !selectedGrant.mentorEndorsed}
                              title={selectedGrant.mentorEndorsed ? (isEn ? 'Approve grant application' : 'Luluskan permohonan geran') : (isEn ? 'Mentor endorsement required before approval' : 'Wajib menerima sokongan Mentor dahulu sebelum diluluskan')}
                              onClick={() => handleApproveGrant(selectedGrant.id)}
                              className={`py-2 px-3.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1 cursor-pointer disabled:bg-slate-200 disabled:text-slate-500 dark:disabled:bg-zinc-800 dark:disabled:text-zinc-500 disabled:border disabled:border-slate-300 dark:disabled:border-zinc-700 disabled:opacity-70 disabled:cursor-not-allowed ${adminTheme.primaryButtonClass}`}
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>{isEn ? 'Approve' : 'Lulus'}</span>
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
                              {isEn ? 'Reject' : 'Tolak'}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <SidePreviewEmptyState
                    icon={<Coins className="w-10 h-10" />}
                    title={isEn ? 'No Application Selected' : 'Tiada Permohonan Dipilih'}
                    description={isEn ? 'Grant application details and approval decisions will be displayed here.' : 'Butiran permohonan geran dan keputusan kelulusan akan dipaparkan di sini.'}
                  />
                )
              }
            />
          )}
        </div>
      )}

      {/* TAB 2: FACILITY MAINTENANCE TICKETS (Google Workspace Split-Pane) */}
      {activeTab === 'facility' && (
        <div key="facility" className="space-y-6 animate-dashboard-tab">
          {/* Tiket Aduan Penyelenggaraan Penyewa */}
          <div className="space-y-4">
            <WorkspaceHeaderCard
              role="admin"
              icon={<Wrench className="w-5 h-5" />}
              title={isEn ? `Tenant Maintenance Tickets (${maintenanceTickets.length})` : `Tiket Aduan Penyelenggaraan Penyewa (${maintenanceTickets.length})`}
              subtitle={isEn ? 'Monitor damage reports from kiosk tenants and assign repair tasks.' : 'Pantau laporan kerosakan daripada penyewa kiosk dan tugaskan kerja baik pulih.'}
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
                  <span>{isEn ? 'Add Ticket' : 'Tambah Tiket'}</span>
                </button>
              }
              searchValue={ticketSearch}
              onSearchChange={setTicketSearch}
              searchPlaceholder={isEn ? 'Search kiosk, reporter, or issue...' : 'Cari kiosk, pelapor atau aduan...'}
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
                    {isEn ? 'Ticket Status' : 'Status Tiket'}
                  </span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(
                      [
                        { id: 'all', label: isEn ? 'All' : 'Semua' },
                        { id: 'received', label: isEn ? 'Received' : 'Diterima' },
                        { id: 'in_progress', label: isEn ? 'In Progress' : 'Sedang Dibaiki' },
                        { id: 'resolved', label: isEn ? 'Resolved' : 'Selesai' }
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
                {isEn ? 'No active maintenance tickets received from tenants at this time.' : 'Tiada aduan kerosakan aktif diterima daripada penyewa buat masa ini.'}
              </div>
            ) : sortedTickets.length === 0 ? (
              <div className={`rounded-2xl border py-10 px-6 text-center space-y-2 ${adminTheme.surfaceClass}`}>
                <Wrench className="w-8 h-8 text-stone-400 dark:text-stone-500 mx-auto" />
                <p className="text-sm font-bold text-stone-900 dark:text-[#F5F2EC] kbelia-trim">
                  {isEn ? 'No tickets match your search or filters.' : 'Tiada tiket aduan sepadan dengan carian atau penapis.'}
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
                  {isEn ? 'Reset' : 'Set Semula'}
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
                    <span>{isEn ? `${sortedTickets.length} tickets shown` : `${sortedTickets.length} tiket aduan dipaparkan`}</span>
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
                        {isEn ? 'Reset' : 'Set Semula'}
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
                            {localizeTicketStatus(ticket.status, language)}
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
                    itemLabel={isEn ? 'tickets' : 'tiket aduan'}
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
                            {localizeTicketStatus(selectedTicket.status, language)}
                          </span>
                        }
                        subtitle={selectedTicket.issueCategory}
                        meta={
                          <>
                            <span>{isEn ? 'Reporter' : 'Pelapor'}: {selectedTicket.reporterName}</span>
                            {selectedTicket.reporterPhone && (
                              <>
                                <span>·</span>
                                <span className="font-mono">{selectedTicket.reporterPhone}</span>
                              </>
                            )}
                          </>
                        }
                        actions={
                          <ActionButtonGroup
                            roleOverride="admin"
                            primaryActions={[
                              {
                                label: isEn ? 'Mark Resolved' : 'Selesai',
                                icon: <CheckCircle2 className="w-3.5 h-3.5" />,
                                tone: 'primary',
                                disabled: actionLoading === selectedTicket.id || selectedTicket.status === 'resolved',
                                onClick: () =>
                                  onUpdateTicketStatus
                                    ? onUpdateTicketStatus(
                                        selectedTicket.id,
                                        'resolved',
                                        isEn ? 'Repair work completed and verified.' : 'Kerja baik pulih selesai dan disahkan.'
                                      )
                                    : handleDirectTicketStatus(selectedTicket, 'resolved')
                              },
                              selectedTicket.status === 'received'
                                ? {
                                    label: isEn ? 'Assign Technician' : 'Tugaskan Juruteknik',
                                    icon: <Wrench className="w-3.5 h-3.5" />,
                                    tone: 'secondary',
                                    disabled: actionLoading === selectedTicket.id,
                                    onClick: () =>
                                      onUpdateTicketStatus
                                        ? onUpdateTicketStatus(
                                            selectedTicket.id,
                                            'in_progress',
                                            isEn ? 'A technician has been assigned for inspection.' : 'Juruteknik telah ditugaskan untuk pemeriksaan.'
                                          )
                                        : handleDirectTicketStatus(selectedTicket, 'in_progress')
                                  }
                                : {
                                    label: selectedTicket.status === 'in_progress'
                                      ? (isEn ? 'Set Received' : 'Set Diterima')
                                      : (isEn ? 'Set In Progress' : 'Sedang Dibaiki'),
                                    icon: selectedTicket.status === 'in_progress' ? <Clock className="w-3.5 h-3.5" /> : <Wrench className="w-3.5 h-3.5" />,
                                    tone: 'secondary',
                                    disabled: actionLoading === selectedTicket.id,
                                    onClick: () =>
                                      handleDirectTicketStatus(
                                        selectedTicket,
                                        selectedTicket.status === 'in_progress' ? 'received' : 'in_progress'
                                      )
                                  }
                            ]}
                            onEdit={() => setEditingTicket(selectedTicket)}
                            editLabel={isEn ? 'Edit Ticket' : 'Sunting Tiket'}
                            onDelete={() =>
                              confirmDelete({
                                itemName: `${selectedTicket.slotCode} · ${selectedTicket.issueCategory}`,
                                itemType: isEn ? 'Facility Issue Ticket' : 'Tiket Aduan Fasiliti',
                                onConfirm: () => handleDeleteTicketRecord(selectedTicket)
                              })
                            }
                            deleteLabel={isEn ? 'Delete Ticket' : 'Padam Tiket'}
                          />
                        }
                      />

                      <div className="p-4 sm:p-5 space-y-4">
                        <SidePreviewMetricsStrip
                          role="admin"
                          columns={3}
                          items={[
                            { label: isEn ? 'Kiosk Code' : 'Kod Kiosk', value: selectedTicket.slotCode, mono: true },
                            { label: isEn ? 'Issue Category' : 'Kategori Aduan', value: selectedTicket.issueCategory },
                            { label: isEn ? 'Reporter' : 'Pelapor', value: `${selectedTicket.reporterName}${selectedTicket.reporterPhone ? ` (${selectedTicket.reporterPhone})` : ''}` }
                          ]}
                        />

                        <div className={`p-4 rounded-xl border ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
                          <span className="text-[11px] font-semibold kbelia-small-caps text-stone-500 dark:text-stone-400 block mb-1.5">
                            {isEn ? 'Damage & Complaint Details' : 'Butiran Kerosakan dan Aduan'}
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
                      title={isEn ? 'No Ticket Selected' : 'Tiada Tiket Aduan Dipilih'}
                      description={isEn ? 'Damage reports and maintenance status will be displayed here.' : 'Laporan kerosakan dan status penyelenggaraan akan dipaparkan di sini.'}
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
                {isEn ? 'Kiosk Location Demand Heatmap (Based on Youth Searches & Applications)' : 'Peta Haba Permintaan Lokasi Kiosk (Berdasarkan Carian & Permohonan Belia)'}
              </span>
              <div className={`divide-y border-t ${adminTheme.dividerClass}`}>
                {Object.entries(districtDemandCount).map(([location, count]) => (
                  <div key={location} className="flex items-center justify-between text-sm py-2.5">
                    <span className="font-medium text-stone-900 dark:text-[#F5F2EC]">
                      {location}
                    </span>
                    <span className={`font-bold tabular-nums ${adminTheme.accentTextClass}`}>
                      {isEn ? `${count} Applications` : `${count} Permohonan`}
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
                {isEn ? 'State Integrity & Governance Guidelines' : 'Integriti & Garis Panduan Tatakelola Negeri'}
              </span>
              <p className="text-[0.9375rem] text-stone-700 dark:text-stone-300 leading-relaxed mb-4">
                {isEn
                  ? 'Every approval made by an officer is recorded with an international timestamp, administrator session log, and bound by the Personal Data Protection Act (PDPA 2010).'
                  : 'Setiap kelulusan yang dibuat oleh pegawai direkodkan dengan cap masa antarabangsa, alamat sesi pentadbir, dan terikat dengan Akta Perlindungan Data Peribadi (PDPA 2010).'}
              </p>
            </div>
            <div className={`p-3.5 rounded-xl border text-sm text-stone-800 dark:text-stone-200 ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
              {isEn
                ? '✓ All approved applications automatically generate an official QR-coded Digital Offer Letter for verification by local authorities (PBT).'
                : '✓ Semua permohonan yang diluluskan secara automatik menjana Surat Tawaran Digital rasmi berkod QR untuk semakan pihak berkuasa tempatan (PBT).'}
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
                    {isEn ? 'Reject this application?' : 'Adakah anda ingin tolak?'}
                  </h3>
                  <p className="text-[0.875rem] text-stone-600 dark:text-stone-300 mt-0.5">
                    {isEn ? 'Youth Niaga Kiosk Admin Confirmation' : 'Pengesahan Pengurusan Kiosk Pentadbiran Niaga Belia'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label={isEn ? 'Close' : 'Tutup'}
                onClick={handleCancelReject}
                className={adminTheme.iconButtonClass}
                title={isEn ? 'Close & Return' : 'Tutup & Kembali'}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 sm:p-7">
              {/* Target Application Summary Box */}
              <div className={`p-3.5 rounded-2xl border space-y-2 mb-4 text-sm ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
                <div className="flex justify-between items-center">
                  <span className="text-stone-600 dark:text-stone-300">{isEn ? 'Applicant Name:' : 'Nama Pemohon:'}</span>
                  <span className="font-bold text-stone-900 dark:text-[#F5F2EC]">{rejectModalData.name}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-stone-600 dark:text-stone-300">{isEn ? 'Business:' : 'Perniagaan:'}</span>
                  <span className="font-semibold text-stone-900 dark:text-[#F5F2EC]">{rejectModalData.business}</span>
                </div>
                {rejectModalData.slotOrProgram && (
                  <div className="flex justify-between items-center">
                    <span className="text-stone-600 dark:text-stone-300">{isEn ? 'Kiosk & Location:' : 'Kiosk dan Lokasi:'}</span>
                    <span className="font-mono text-stone-900 dark:text-[#F5F2EC] font-bold">{rejectModalData.slotOrProgram}</span>
                  </div>
                )}
              </div>

              <p className="text-[0.9375rem] text-stone-700 dark:text-stone-200 leading-relaxed mb-6">
                {isEn ? (
                  <>Are you sure you want to reject this application? If you select <strong>Yes</strong>, it will be rejected and removed immediately from this active list.</>
                ) : (
                  <>Adakah anda pasti ingin menolak permohonan ini? Jika anda memilih <strong>Ya</strong>, permohonan ini akan ditolak dan dikeluarkan serta-merta daripada senarai permohonan ini.</>
                )}
              </p>

              {/* "Ya" atau "Tidak" Buttons */}
              <div className="grid grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleCancelReject}
                  className={`w-full py-2.5 px-4 rounded-xl text-sm sm:text-[0.9375rem] font-bold border transition-colors flex items-center justify-center cursor-pointer ${adminTheme.secondaryButtonClass}`}
                >
                  {isEn ? 'No' : 'Tidak'}
                </button>
                <button
                  type="button"
                  onClick={handleConfirmReject}
                  className="w-full py-2.5 px-4 rounded-xl text-sm sm:text-[0.9375rem] font-bold bg-rose-600 hover:bg-rose-700 text-white shadow-md transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>{isEn ? 'Yes' : 'Ya'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ADMIN EDIT / CREATE MODALS FOR APPROVAL QUEUE */}
      <EditBookingModal
        isOpen={Boolean(editingBooking)}
        booking={editingBooking}
        slots={slots}
        onClose={() => setEditingBooking(null)}
        onSaved={() => {
          showToast(isEn ? 'Kiosk application updated!' : 'Permohonan kiosk dikemas kini!', 'success');
          setEditingBooking(null);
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
          showToast(
            showCreateGrant
              ? (isEn ? 'New grant application added!' : 'Permohonan geran baharu ditambah!')
              : (isEn ? 'Grant application updated!' : 'Permohonan geran dikemas kini!'),
            'success'
          );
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
          showToast(
            showCreateTicket
              ? (isEn ? 'New issue ticket added!' : 'Tiket aduan baharu ditambah!')
              : (isEn ? 'Issue ticket updated!' : 'Tiket aduan dikemas kini!'),
            'success'
          );
          setEditingTicket(null);
          setShowCreateTicket(false);
          onRefresh?.();
        }}
      />
    </div>
  );
};
