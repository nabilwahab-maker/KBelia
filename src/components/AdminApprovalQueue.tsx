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
  Download,
  History,
  ArrowUpRight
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
import {
  BulkActionBar,
  CompactColumn,
  CompactDataTable,
  ListViewModeToggle,
  SideDetailDrawer,
  exportRowsToCsv,
  runBulkChunked,
  useBulkSelection,
  useListViewMode
} from './ScalableListKit';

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
  const [auditLocationFilter, setAuditLocationFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [auditActivityFilter, setAuditActivityFilter] = useState<'all' | 'kiosk' | 'grant' | 'facility'>('all');
  const [auditVisibleCount, setAuditVisibleCount] = useState(12);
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
  const [grantDrawerOpen, setGrantDrawerOpen] = useState(false);

  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [mobileTicketOpen, setMobileTicketOpen] = useState(false);
  const [ticketDrawerOpen, setTicketDrawerOpen] = useState(false);

  const [viewMode, setViewMode] = useListViewMode('admin_approval_queue', 'split');
  const [isBulkProcessing, setIsBulkProcessing] = useState(false);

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

  const grantsPagination = usePagination(
    sortedGrants,
    7,
    [statusFilter, searchQuery, grantSortPreset, sortedGrants.length],
    'admin_grants'
  );
  const ticketsPagination = usePagination(
    sortedTickets,
    7,
    [ticketSearch, ticketStatusFilter, ticketSortPreset, sortedTickets.length],
    'admin_tickets'
  );

  const grantsBulk = useBulkSelection(
    sortedGrants,
    grantsPagination.paginatedItems,
    (g) => g.id,
    [statusFilter, searchQuery, grantSortPreset, activeTab]
  );

  const ticketsBulk = useBulkSelection(
    sortedTickets,
    ticketsPagination.paginatedItems,
    (t) => t.id,
    [ticketSearch, ticketStatusFilter, ticketSortPreset, activeTab]
  );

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

  const selectedGrantIdx = selectedGrant
    ? sortedGrants.findIndex((g) => g.id === selectedGrant.id)
    : -1;
  const selectedTicketIdx = selectedTicket
    ? sortedTickets.findIndex((t) => t.id === selectedTicket.id)
    : -1;

  const navigateGrant = (nextIdx: number) => {
    const target = sortedGrants[nextIdx];
    if (!target) return;
    setSelectedGrantId(target.id);
    const targetPage = Math.floor(nextIdx / grantsPagination.pageSize) + 1;
    if (targetPage !== grantsPagination.currentPage) {
      grantsPagination.setCurrentPage(targetPage);
    }
  };

  const navigateTicket = (nextIdx: number) => {
    const target = sortedTickets[nextIdx];
    if (!target) return;
    setSelectedTicketId(target.id);
    const targetPage = Math.floor(nextIdx / ticketsPagination.pageSize) + 1;
    if (targetPage !== ticketsPagination.currentPage) {
      ticketsPagination.setCurrentPage(targetPage);
    }
  };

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
      mentorName: grant.endorsedByMentorName || 'Panel Mentor K-Belia',
      mentorAgency: 'Hab Usahawan K-Belia',
      mentorDesignation: 'Panel Penilai & Pembimbing Mentor',
      menteeId: grant.applicantId,
      menteeName: grant.applicantName,
      menteePhone: grant.applicantPhone,
      businessName: grant.businessName,
      businessCategory: grant.businessCategory,
      district: (grant.district as KelantanDistrict) || 'Kota Bharu',
      recommendedAmount: grant.grantAmount || grant.amount || 'RM3,000',
      grantProgramTitle: grant.programTitle,
      justification: grant.mentorSupportNotes || grant.fundPurpose || 'Permohonan ini telah disemak dan disokong oleh Mentor bertauliah K-Belia.',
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
      await onApproveGrant(id, adminNoteInput[id] || 'Bantuan dana geran diluluskan oleh panel penilai Hab Usahawan K-Belia.');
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
          sender: isEn ? 'K-Belia Admin' : 'Admin K-Belia',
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

  const handleBulkApproveGrants = async () => {
    const targets = grantsBulk.selectedItems;
    if (targets.length === 0) return;
    const eligible = targets.filter((g) => g.mentorEndorsed && g.status !== 'approved');
    const skippedNotEndorsed = targets.filter((g) => !g.mentorEndorsed).length;
    if (eligible.length === 0) {
      showToast(
        isEn
          ? 'None of the selected grants are ready for approval (Mentor endorsement required first).'
          : 'Tiada permohonan dipilih yang boleh diluluskan (Sokongan Mentor wajib dahulu).',
        'warning'
      );
      return;
    }
    setIsBulkProcessing(true);
    try {
      const { succeeded, failed } = await runBulkChunked(eligible, async (grant) => {
        await onApproveGrant(
          grant.id,
          adminNoteInput[grant.id] || 'Bantuan dana geran diluluskan secara pukal oleh panel penilai Hab Usahawan K-Belia.'
        );
      });
      grantsBulk.clearSelection();
      onRefresh?.();
      const skipMsg =
        skippedNotEndorsed > 0
          ? isEn
            ? ` (${skippedNotEndorsed} skipped: awaiting Mentor endorsement)`
            : ` (${skippedNotEndorsed} dilangkau: tiada sokongan Mentor)`
          : '';
      showToast(
        isEn
          ? `${succeeded} grant(s) approved${failed > 0 ? `, ${failed} failed` : ''}.${skipMsg}`
          : `${succeeded} permohonan geran diluluskan${failed > 0 ? `, ${failed} gagal` : ''}.${skipMsg}`,
        failed > 0 ? 'warning' : 'success'
      );
    } finally {
      setIsBulkProcessing(false);
    }
  };

  const handleBulkSetGrantStatus = async (nextStatus: 'pending' | 'revision_required') => {
    const targets = grantsBulk.selectedItems.filter((g) => g.status !== nextStatus);
    if (targets.length === 0) return;
    setIsBulkProcessing(true);
    try {
      const { succeeded, failed } = await runBulkChunked(targets, async (grant) => {
        await updateGrantApplicationStatus(grant.id, nextStatus, grant.adminNotes || '', grant);
      });
      grantsBulk.clearSelection();
      onRefresh?.();
      showToast(
        isEn
          ? `${succeeded} grant(s) updated${failed > 0 ? `, ${failed} failed` : ''}.`
          : `${succeeded} permohonan geran dikemas kini${failed > 0 ? `, ${failed} gagal` : ''}.`,
        failed > 0 ? 'warning' : 'success'
      );
    } finally {
      setIsBulkProcessing(false);
    }
  };

  const handleBulkExportGrantsCsv = () => {
    const rows = grantsBulk.selectedItems.map((g) => [
      g.businessName,
      g.applicantName,
      g.programTitle,
      g.grantAmount,
      g.district || '',
      g.status,
      g.disbursementStatus || 'pending',
      g.mentorEndorsed ? 'Ya' : 'Tidak',
      g.endorsedByMentorName || '',
      g.bankName || '',
      g.bankAccountNumber || ''
    ]);
    exportRowsToCsv(
      `geran_belia_${new Date().toISOString().slice(0, 10)}.csv`,
      [
        'Perniagaan',
        'Pemohon',
        'Program Geran',
        'Nilai Dimohon',
        'Daerah',
        'Status',
        'Agihan Dana',
        'Sokongan Mentor',
        'Nama Mentor',
        'Bank',
        'No. Akaun'
      ],
      rows
    );
    showToast(
      isEn ? `Exported ${rows.length} grant record(s) to CSV.` : `${rows.length} rekod geran dieksport ke CSV.`,
      'success'
    );
  };

  const handleBulkDeleteGrants = () => {
    const targets = grantsBulk.selectedItems;
    if (targets.length === 0) return;
    confirmDelete({
      itemName: isEn ? `${targets.length} selected grant applications` : `${targets.length} permohonan geran dipilih`,
      itemType: isEn ? 'Grant Applications' : 'Permohonan Geran',
      onConfirm: async () => {
        setIsBulkProcessing(true);
        try {
          const { succeeded, failed } = await runBulkChunked(targets, async (g) => {
            await deleteGrantApplication(g.id);
          });
          grantsBulk.clearSelection();
          onRefresh?.();
          showToast(
            isEn
              ? `${succeeded} grant(s) deleted${failed > 0 ? `, ${failed} failed` : ''}.`
              : `${succeeded} permohonan geran dipadam${failed > 0 ? `, ${failed} gagal` : ''}.`,
            failed > 0 ? 'warning' : 'info'
          );
        } finally {
          setIsBulkProcessing(false);
        }
      }
    });
  };

  const handleBulkTicketStatus = async (nextStatus: MaintenanceTicket['status']) => {
    const targets = ticketsBulk.selectedItems.filter((t) => t.status !== nextStatus);
    if (targets.length === 0) return;
    setIsBulkProcessing(true);
    try {
      const { succeeded, failed } = await runBulkChunked(targets, async (ticket) => {
        if (onUpdateTicketStatus) {
          await onUpdateTicketStatus(
            ticket.id,
            nextStatus,
            nextStatus === 'resolved'
              ? (isEn ? 'Repair work completed and verified.' : 'Kerja baik pulih selesai dan disahkan.')
              : (isEn ? 'Technician assigned for inspection.' : 'Juruteknik telah ditugaskan untuk pemeriksaan.')
          );
        } else {
          await updateMaintenanceTicketStatus(ticket.id, nextStatus, ticket.adminNotes, ticket);
        }
      });
      ticketsBulk.clearSelection();
      onRefresh?.();
      showToast(
        isEn
          ? `${succeeded} ticket(s) updated${failed > 0 ? `, ${failed} failed` : ''}.`
          : `${succeeded} tiket aduan dikemas kini${failed > 0 ? `, ${failed} gagal` : ''}.`,
        failed > 0 ? 'warning' : 'success'
      );
    } finally {
      setIsBulkProcessing(false);
    }
  };

  const handleBulkExportTicketsCsv = () => {
    const rows = ticketsBulk.selectedItems.map((t) => [
      t.slotCode,
      t.kioskName,
      t.issueCategory,
      t.reporterName,
      t.reporterPhone || '',
      localizeTicketStatus(t.status, language),
      t.description || ''
    ]);
    exportRowsToCsv(
      `tiket_fasiliti_${new Date().toISOString().slice(0, 10)}.csv`,
      ['Kod Kiosk', 'Nama Kiosk', 'Kategori', 'Pelapor', 'Telefon', 'Status', 'Butiran'],
      rows
    );
    showToast(
      isEn ? `Exported ${rows.length} ticket(s) to CSV.` : `${rows.length} tiket dieksport ke CSV.`,
      'success'
    );
  };

  const handleBulkDeleteTickets = () => {
    const targets = ticketsBulk.selectedItems;
    if (targets.length === 0) return;
    confirmDelete({
      itemName: isEn ? `${targets.length} selected maintenance tickets` : `${targets.length} tiket aduan dipilih`,
      itemType: isEn ? 'Maintenance Tickets' : 'Tiket Aduan Fasiliti',
      onConfirm: async () => {
        setIsBulkProcessing(true);
        try {
          const { succeeded, failed } = await runBulkChunked(targets, async (t) => {
            await deleteMaintenanceTicket(t.id);
          });
          ticketsBulk.clearSelection();
          onRefresh?.();
          showToast(
            isEn
              ? `${succeeded} ticket(s) deleted${failed > 0 ? `, ${failed} failed` : ''}.`
              : `${succeeded} tiket aduan dipadam${failed > 0 ? `, ${failed} gagal` : ''}.`,
            failed > 0 ? 'warning' : 'info'
          );
        } finally {
          setIsBulkProcessing(false);
        }
      }
    });
  };

  const grantColumns: CompactColumn<GrantApplication>[] = [
    {
      id: 'business',
      header: isEn ? 'Business / Applicant' : 'Perniagaan / Pemohon',
      render: (g) => (
        <div className="min-w-0 max-w-[260px]">
          <p className="font-semibold text-stone-900 dark:text-[#F5F2EC] truncate">{g.businessName}</p>
          <p className="text-[11px] text-stone-500 dark:text-stone-400 truncate">
            {g.applicantName} · {localizeBusinessCategory(g.businessCategory, language)}
          </p>
        </div>
      )
    },
    {
      id: 'program',
      header: isEn ? 'Grant Program' : 'Program Geran',
      hideBelowMd: true,
      render: (g) => (
        <span className="text-stone-700 dark:text-stone-300 truncate block max-w-[200px]">{g.programTitle}</span>
      )
    },
    {
      id: 'amount',
      header: isEn ? 'Amount' : 'Nilai',
      align: 'right',
      render: (g) => (
        <span className="font-mono font-semibold text-stone-900 dark:text-[#F5F2EC] whitespace-nowrap">
          {g.grantAmount}
        </span>
      )
    },
    {
      id: 'endorsement',
      header: isEn ? 'Mentor' : 'Sokongan Mentor',
      hideOnMobile: true,
      render: (g) => (
        <span
          className={`text-xs font-semibold whitespace-nowrap ${
            g.mentorEndorsed
              ? 'text-emerald-700 dark:text-emerald-400'
              : 'text-amber-700 dark:text-amber-300'
          }`}
        >
          {g.mentorEndorsed ? (isEn ? 'Endorsed' : 'Disokong') : (isEn ? 'Awaiting' : 'Belum')}
        </span>
      )
    },
    {
      id: 'status',
      header: isEn ? 'Status' : 'Status',
      align: 'right',
      render: (g) => (
        <span
          className={`text-xs font-semibold whitespace-nowrap ${
            g.disbursementStatus === 'disbursed' || g.status === 'approved'
              ? 'text-emerald-700 dark:text-emerald-400'
              : g.status === 'revision_required' || g.status === 'rejected'
              ? 'text-rose-700 dark:text-rose-400'
              : g.status === 'cancelled'
              ? 'text-stone-500 dark:text-stone-400'
              : 'text-amber-700 dark:text-amber-300'
          }`}
        >
          {g.disbursementStatus === 'disbursed'
            ? (isEn ? 'Disbursed' : 'Dana Disalur')
            : g.status === 'approved'
            ? (isEn ? 'Approved' : 'Diluluskan')
            : g.status === 'revision_required'
            ? (isEn ? 'Needs Revision' : 'Perlu Baiki')
            : g.status === 'rejected'
            ? (isEn ? 'Rejected' : 'Ditolak')
            : g.status === 'cancelled'
            ? (isEn ? 'Cancelled' : 'Dibatalkan')
            : (isEn ? 'Pending' : 'Menunggu')}
        </span>
      )
    }
  ];

  const ticketColumns: CompactColumn<MaintenanceTicket>[] = [
    {
      id: 'slot',
      header: isEn ? 'Kiosk' : 'Kiosk',
      render: (t) => (
        <div className="min-w-0 max-w-[240px]">
          <p className="font-semibold text-stone-900 dark:text-[#F5F2EC] truncate">
            <span className="font-mono">{t.slotCode}</span> · {t.kioskName}
          </p>
          <p className="text-[11px] text-stone-500 dark:text-stone-400 truncate sm:hidden">{t.issueCategory}</p>
        </div>
      )
    },
    {
      id: 'category',
      header: isEn ? 'Category' : 'Kategori',
      hideOnMobile: true,
      render: (t) => (
        <span className="text-stone-700 dark:text-stone-300 truncate block max-w-[180px]">{t.issueCategory}</span>
      )
    },
    {
      id: 'reporter',
      header: isEn ? 'Reporter' : 'Pelapor',
      hideBelowMd: true,
      render: (t) => (
        <span className="text-stone-600 dark:text-stone-400 whitespace-nowrap">
          {t.reporterName}
          {t.reporterPhone ? ` · ${t.reporterPhone}` : ''}
        </span>
      )
    },
    {
      id: 'status',
      header: isEn ? 'Status' : 'Status',
      align: 'right',
      render: (t) => (
        <span
          className={`text-xs font-semibold whitespace-nowrap ${
            t.status === 'resolved'
              ? 'text-emerald-700 dark:text-emerald-400'
              : t.status === 'in_progress'
              ? 'text-[#9A5628] dark:text-[#D98A4E]'
              : 'text-amber-700 dark:text-amber-300'
          }`}
        >
          {localizeTicketStatus(t.status, language)}
        </span>
      )
    }
  ];

  // State for Official Approval Report Modal
  const [showOfficialReport, setShowOfficialReport] = useState(false);

  const { handleBackdropClick: handleRejectBackdropClick } = useModalDismiss(
    Boolean(rejectModalData),
    handleCancelReject,
    Boolean(actionLoading)
  );

  // Location Demand Aggregation (with status breakdown & vacant slot matching)
  const locationDemandRows = useMemo(() => {
    const fallbackLabel = isEn ? 'Others' : 'Lain-lain';
    const map = new Map<
      string,
      {
        location: string;
        total: number;
        approved: number;
        pending: number;
        rejected: number;
        cancelled: number;
      }
    >();

    bookings.forEach(b => {
      const loc = b.hubLocation?.trim() || fallbackLabel;
      const current = map.get(loc) || {
        location: loc,
        total: 0,
        approved: 0,
        pending: 0,
        rejected: 0,
        cancelled: 0
      };
      current.total += 1;
      if (b.status === 'approved') current.approved += 1;
      else if (b.status === 'pending') current.pending += 1;
      else if (b.status === 'rejected') current.rejected += 1;
      else if (b.status === 'cancelled') current.cancelled += 1;
      map.set(loc, current);
    });

    const totalBookingsCount = bookings.length;

    return Array.from(map.values())
      .map(entry => {
        const locLower = entry.location.toLowerCase();
        const matchedSlots = slots.filter(
          s =>
            s.hubLocation?.trim().toLowerCase() === locLower ||
            (s.district && locLower.includes(s.district.toLowerCase()))
        );
        const availableSlots = matchedSlots.filter(s => s.status === 'available').length;
        const barTotal = entry.approved + entry.pending + entry.rejected;
        const decidedCount = entry.approved + entry.rejected;
        const approvalRate = decidedCount > 0 ? Math.round((entry.approved / decidedCount) * 100) : null;
        const sharePercent = totalBookingsCount > 0 ? Math.round((entry.total / totalBookingsCount) * 100) : 0;

        return {
          ...entry,
          barTotal,
          approvalRate,
          sharePercent,
          availableSlots,
          matchedSlotCount: matchedSlots.length
        };
      })
      .sort((a, b) => b.total - a.total || b.pending - a.pending || a.location.localeCompare(b.location));
  }, [bookings, slots, isEn]);

  const filteredLocationRows = useMemo(() => {
    if (auditLocationFilter === 'all') return locationDemandRows;
    return locationDemandRows
      .filter(row => row[auditLocationFilter] > 0)
      .sort((a, b) => b[auditLocationFilter] - a[auditLocationFilter] || b.total - a.total || a.location.localeCompare(b.location));
  }, [locationDemandRows, auditLocationFilter]);

  // Unified Real Activity & Decisions Feed
  const auditActivityItems = useMemo(() => {
    type AuditTone = 'emerald' | 'amber' | 'rose' | 'blue' | 'stone';
    interface AuditActivityItem {
      id: string;
      category: 'kiosk' | 'grant' | 'facility';
      title: string;
      decisionLabel: string;
      tone: AuditTone;
      referenceCode?: string;
      subtitle: string;
      note?: string;
      timestampMs: number;
      formattedTime: string;
      isDecision: boolean;
      targetTab: 'overview' | 'grants' | 'facility';
      targetId?: string;
    }

    const locale = isEn ? 'en-MY' : 'ms-MY';
    const formatter = new Intl.DateTimeFormat(locale, {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit'
    });

    const parseTime = (value?: string): { ms: number; label: string } => {
      if (!value) return { ms: 0, label: isEn ? 'Date unavailable' : 'Tarikh tidak direkodkan' };
      const ms = Date.parse(value);
      if (Number.isNaN(ms)) return { ms: 0, label: value };
      return { ms, label: formatter.format(new Date(ms)) };
    };

    const items: AuditActivityItem[] = [];

    bookings.forEach(b => {
      let decisionLabel = isEn ? 'New Kiosk Application' : 'Permohonan Kiosk Baharu';
      let tone: AuditTone = 'amber';
      let isDecision = false;

      if (b.status === 'approved' && b.paymentStatus === 'paid') {
        decisionLabel = isEn ? 'Kiosk Approved · Paid' : 'Kiosk Lulus · Lunas';
        tone = 'emerald';
        isDecision = true;
      } else if (b.status === 'approved') {
        decisionLabel = isEn ? 'Kiosk Approved' : 'Kiosk Lulus';
        tone = 'emerald';
        isDecision = true;
      } else if (b.status === 'rejected') {
        decisionLabel = isEn ? 'Kiosk Rejected' : 'Kiosk Ditolak';
        tone = 'rose';
        isDecision = true;
      } else if (b.status === 'cancelled') {
        decisionLabel = isEn ? 'Booking Cancelled' : 'Tempahan Dibatalkan';
        tone = 'stone';
        isDecision = true;
      }

      const rawTime = b.status === 'approved' && b.paymentStatus === 'paid' && b.paidAt
        ? b.paidAt
        : (b.updatedAt || b.createdAt);
      const parsed = parseTime(rawTime);

      items.push({
        id: `kiosk-${b.id}`,
        category: 'kiosk',
        title: b.businessName || b.applicantName,
        decisionLabel,
        tone,
        referenceCode: b.slotCode,
        subtitle: `${b.applicantName} · ${b.hubLocation}`,
        note: b.adminNotes?.trim() || undefined,
        timestampMs: parsed.ms,
        formattedTime: parsed.label,
        isDecision,
        targetTab: 'overview',
        targetId: b.id
      });
    });

    grantApplications.forEach(g => {
      let decisionLabel = isEn ? 'New Grant Application' : 'Permohonan Geran Baharu';
      let tone: AuditTone = 'amber';
      let isDecision = false;

      if (g.disbursementStatus === 'disbursed') {
        decisionLabel = isEn ? 'Grant Disbursed' : 'Geran Disalurkan';
        tone = 'emerald';
        isDecision = true;
      } else if (g.status === 'approved') {
        decisionLabel = isEn ? 'Grant Approved' : 'Geran Diluluskan';
        tone = 'emerald';
        isDecision = true;
      } else if (g.status === 'revision_required') {
        decisionLabel = isEn ? 'Revision Required' : 'Perlu Semakan Semula';
        tone = 'amber';
        isDecision = true;
      } else if (g.status === 'rejected') {
        decisionLabel = isEn ? 'Grant Rejected' : 'Geran Ditolak';
        tone = 'rose';
        isDecision = true;
      } else if (g.status === 'cancelled') {
        decisionLabel = isEn ? 'Grant Cancelled' : 'Geran Dibatalkan';
        tone = 'stone';
        isDecision = true;
      }

      const rawTime = g.disbursedAt || g.updatedAt || g.createdAt;
      const parsed = parseTime(rawTime);

      items.push({
        id: `grant-${g.id}`,
        category: 'grant',
        title: g.businessName || g.applicantName,
        decisionLabel,
        tone,
        referenceCode: g.disbursementRef || g.grantAmount || g.amount,
        subtitle: `${g.applicantName} · ${g.programTitle}`,
        note: g.adminNotes?.trim() || undefined,
        timestampMs: parsed.ms,
        formattedTime: parsed.label,
        isDecision,
        targetTab: 'grants',
        targetId: g.id
      });
    });

    grantEndorsements.forEach(e => {
      const parsed = parseTime(e.updatedAt || e.issuedAt);
      const isRevoked = e.status === 'revoked';

      items.push({
        id: `endorse-${e.id}`,
        category: 'grant',
        title: e.businessName || e.menteeName,
        decisionLabel: isRevoked
          ? (isEn ? 'Endorsement Revoked' : 'Perakuan Ditarik Balik')
          : (isEn ? 'Mentor Endorsement Issued' : 'Perakuan Mentor Dikeluarkan'),
        tone: isRevoked ? 'rose' : 'blue',
        referenceCode: e.endorsementCode,
        subtitle: `${isEn ? 'Mentor' : 'Mentor'}: ${e.mentorName} · ${e.recommendedAmount}`,
        note: e.businessReadinessRemark?.trim() || undefined,
        timestampMs: parsed.ms,
        formattedTime: parsed.label,
        isDecision: true,
        targetTab: 'grants',
        targetId: e.grantApplicationId
      });
    });

    maintenanceTickets.forEach(t => {
      let decisionLabel = isEn ? 'Ticket Received' : 'Aduan Diterima';
      let tone: AuditTone = 'stone';
      let isDecision = false;

      if (t.status === 'resolved') {
        decisionLabel = isEn ? 'Ticket Resolved' : 'Tiket Selesai';
        tone = 'emerald';
        isDecision = true;
      } else if (t.status === 'in_progress') {
        decisionLabel = isEn ? 'In Progress' : 'Sedang Dibaiki';
        tone = 'amber';
        isDecision = true;
      }

      const parsed = parseTime(t.updatedAt || t.createdAt);

      items.push({
        id: `ticket-${t.id}`,
        category: 'facility',
        title: t.issueCategory,
        decisionLabel,
        tone,
        referenceCode: t.slotCode,
        subtitle: `${t.kioskName} · ${t.reporterName}`,
        note: t.adminNotes?.trim() || undefined,
        timestampMs: parsed.ms,
        formattedTime: parsed.label,
        isDecision,
        targetTab: 'facility',
        targetId: t.id
      });
    });

    return items.sort((a, b) => b.timestampMs - a.timestampMs);
  }, [bookings, grantApplications, grantEndorsements, maintenanceTickets, isEn]);

  const filteredAuditActivities = useMemo(() => {
    if (auditActivityFilter === 'all') return auditActivityItems;
    return auditActivityItems.filter(item => item.category === auditActivityFilter);
  }, [auditActivityItems, auditActivityFilter]);

  const auditSummary = useMemo(() => {
    const pendingBookings = bookings.filter(b => b.status === 'pending').length;
    const pendingGrants = grantApplications.filter(g => g.status === 'pending').length;
    const openTickets = maintenanceTickets.filter(t => t.status !== 'resolved').length;
    const topLocation = locationDemandRows[0] || null;
    const recordedDecisions = auditActivityItems.filter(item => item.isDecision).length;
    return {
      totalBookings: bookings.length,
      totalPending: pendingBookings + pendingGrants + openTickets,
      pendingBookings,
      pendingGrants,
      openTickets,
      topLocation,
      recordedDecisions,
      totalActivities: auditActivityItems.length
    };
  }, [bookings, grantApplications, maintenanceTickets, locationDemandRows, auditActivityItems]);

  const handleOpenAuditActivity = (targetTab: 'overview' | 'grants' | 'facility', targetId?: string) => {
    setActiveTab(targetTab);
    if (targetTab === 'grants' && targetId) {
      setSelectedGrantId(targetId);
      setMobileGrantOpen(true);
    } else if (targetTab === 'facility' && targetId) {
      setSelectedTicketId(targetId);
      setMobileTicketOpen(true);
    }
  };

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
            {auditSummary.pendingGrants > 0 && (
              <span className="kbelia-motion-badge-ring min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-bold tabular-nums inline-flex items-center justify-center leading-none">
                {auditSummary.pendingGrants}
              </span>
            )}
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
            {auditSummary.openTickets > 0 && (
              <span className="kbelia-motion-badge-ring min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-bold tabular-nums inline-flex items-center justify-center leading-none">
                {auditSummary.openTickets}
              </span>
            )}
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
            <TabLabel text={isEn ? 'Demand Analytics & Admin Audit' : 'Analitik Permintaan & Audit Admin'} />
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
            style={{ '--stagger': 0, '--kbelia-sheen-duration': '12s' } as React.CSSProperties}
            className={`animate-dashboard-card ${auditSummary.pendingBookings > 0 ? 'kbelia-motion-sheen-card' : ''} relative overflow-hidden min-w-0 rounded-2xl border p-4 sm:p-5 shadow-2xs flex flex-col justify-start h-full ${adminTheme.surfaceClass}`}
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
            style={{ '--stagger': 1, '--kbelia-sheen-duration': '13s' } as React.CSSProperties}
            className={`animate-dashboard-card ${auditSummary.pendingGrants > 0 ? 'kbelia-motion-sheen-card' : ''} relative overflow-hidden min-w-0 rounded-2xl border p-4 sm:p-5 shadow-2xs flex flex-col justify-start h-full ${adminTheme.surfaceClass}`}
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
            extraControls={<ListViewModeToggle role="admin" mode={viewMode} onChange={setViewMode} />}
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
                  {isEn ? 'Reset' : 'Reset'}
                </button>
              )}
            </div>
          ) : viewMode === 'compact' ? (
            <div className="space-y-3">
              <BulkActionBar
                role="admin"
                selectedCount={grantsBulk.selectedCount}
                totalFilteredCount={sortedGrants.length}
                allPageSelected={grantsBulk.allPageSelected}
                allFilteredSelected={grantsBulk.allFilteredSelected}
                onSelectAllFiltered={grantsBulk.selectAllFiltered}
                onClearSelection={grantsBulk.clearSelection}
                onExportCsv={handleBulkExportGrantsCsv}
                isProcessing={isBulkProcessing}
                actions={[
                  {
                    label: isEn ? 'Approve Eligible' : 'Luluskan Layak',
                    icon: <CheckCircle2 className="w-3.5 h-3.5" />,
                    tone: 'primary',
                    onClick: handleBulkApproveGrants
                  },
                  {
                    label: isEn ? 'Needs Revision' : 'Perlu Baiki',
                    icon: <Clock className="w-3.5 h-3.5" />,
                    tone: 'secondary',
                    onClick: () => handleBulkSetGrantStatus('revision_required')
                  },
                  {
                    label: isEn ? 'Delete' : 'Padam',
                    icon: <Trash2 className="w-3.5 h-3.5" />,
                    tone: 'danger',
                    onClick: handleBulkDeleteGrants
                  }
                ]}
              />
              <CompactDataTable
                role="admin"
                items={grantsPagination.paginatedItems}
                getId={(g) => g.id}
                columns={grantColumns}
                selectedRowId={grantDrawerOpen ? selectedGrant?.id : null}
                onRowClick={(grant) => {
                  setSelectedGrantId(grant.id);
                  setGrantDrawerOpen(true);
                }}
                selectable
                isChecked={grantsBulk.isSelected}
                onToggleOne={grantsBulk.toggleOne}
                allPageSelected={grantsBulk.allPageSelected}
                somePageSelected={grantsBulk.somePageSelected}
                onTogglePage={grantsBulk.togglePage}
                footer={
                  <PaginationBar
                    currentPage={grantsPagination.currentPage}
                    totalItems={grantsPagination.totalItems}
                    itemsPerPage={grantsPagination.pageSize}
                    onPageChange={grantsPagination.setCurrentPage}
                    onPageSizeChange={grantsPagination.setPageSize}
                    itemLabel={isEn ? 'grant applications' : 'permohonan geran'}
                    accent="amber"
                  />
                }
              />
              <SideDetailDrawer
                role="admin"
                open={grantDrawerOpen && Boolean(selectedGrant)}
                onClose={() => setGrantDrawerOpen(false)}
                title={selectedGrant?.businessName}
                positionIndex={selectedGrantIdx >= 0 ? selectedGrantIdx : undefined}
                totalCount={sortedGrants.length}
                canPrev={selectedGrantIdx > 0}
                canNext={selectedGrantIdx >= 0 && selectedGrantIdx < sortedGrants.length - 1}
                onPrev={() => navigateGrant(selectedGrantIdx - 1)}
                onNext={() => navigateGrant(selectedGrantIdx + 1)}
              >
                {selectedGrant && (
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
                            selectedGrant.disbursementStatus === 'disbursed' || selectedGrant.status === 'approved'
                              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                              : selectedGrant.status === 'revision_required' || selectedGrant.status === 'rejected'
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
                              disabled: actionLoading === selectedGrant.id || selectedGrant.status === 'approved' || !selectedGrant.mentorEndorsed,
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
                            }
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
                      <SidePreviewMetricsStrip
                        role="admin"
                        columns={3}
                        items={[
                          { label: isEn ? 'Requested Grant Amount' : 'Nilai Geran Dimohon', value: selectedGrant.grantAmount, accent: true, mono: true },
                          { label: isEn ? 'Recipient Bank' : 'Bank Penerima', value: selectedGrant.bankName || '-' },
                          { label: isEn ? 'Bank Account No.' : 'Nombor Akaun Bank', value: selectedGrant.bankAccountNumber || '-', mono: true }
                        ]}
                      />
                      {selectedGrant.mentorEndorsed && (
                        <button
                          type="button"
                          onClick={() => void handleDownloadGrantEndorsementPdf(selectedGrant)}
                          className={`w-full px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer ${adminTheme.secondaryButtonClass}`}
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>{isEn ? 'Download Endorsement Letter (PDF)' : 'Muat Turun Surat Sokongan (PDF)'}</span>
                        </button>
                      )}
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
                      <div className={`p-3.5 rounded-xl border space-y-2.5 ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
                        <label className="text-[11px] font-semibold kbelia-small-caps text-stone-500 dark:text-stone-400 block">
                          {isEn ? 'Officer Remarks' : 'Catatan Pegawai'}
                        </label>
                        <input
                          type="text"
                          placeholder={isEn ? 'Enter officer remarks' : 'Masukkan catatan pegawai'}
                          value={adminNoteInput[selectedGrant.id] ?? (selectedGrant.adminNotes || '')}
                          onChange={(e) => setAdminNoteInput({ ...adminNoteInput, [selectedGrant.id]: e.target.value })}
                          className={`w-full px-3 py-2 rounded-xl text-sm border focus:outline-none ${adminTheme.inputClass}`}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </SideDetailDrawer>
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
                      {isEn ? 'Reset' : 'Reset'}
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
                  itemsPerPage={grantsPagination.pageSize}
                  onPageChange={grantsPagination.setCurrentPage}
                  onPageSizeChange={grantsPagination.setPageSize}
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
              extraControls={<ListViewModeToggle role="admin" mode={viewMode} onChange={setViewMode} />}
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
                  {isEn ? 'Reset' : 'Reset'}
                </button>
              </div>
            ) : viewMode === 'compact' ? (
              <div className="space-y-3">
                <BulkActionBar
                  role="admin"
                  selectedCount={ticketsBulk.selectedCount}
                  totalFilteredCount={sortedTickets.length}
                  allPageSelected={ticketsBulk.allPageSelected}
                  allFilteredSelected={ticketsBulk.allFilteredSelected}
                  onSelectAllFiltered={ticketsBulk.selectAllFiltered}
                  onClearSelection={ticketsBulk.clearSelection}
                  onExportCsv={handleBulkExportTicketsCsv}
                  isProcessing={isBulkProcessing}
                  actions={[
                    {
                      label: isEn ? 'Mark In Progress' : 'Sedang Dibaiki',
                      icon: <Wrench className="w-3.5 h-3.5" />,
                      tone: 'secondary',
                      onClick: () => handleBulkTicketStatus('in_progress')
                    },
                    {
                      label: isEn ? 'Mark Resolved' : 'Selesai',
                      icon: <CheckCircle2 className="w-3.5 h-3.5" />,
                      tone: 'primary',
                      onClick: () => handleBulkTicketStatus('resolved')
                    },
                    {
                      label: isEn ? 'Delete' : 'Padam',
                      icon: <Trash2 className="w-3.5 h-3.5" />,
                      tone: 'danger',
                      onClick: handleBulkDeleteTickets
                    }
                  ]}
                />
                <CompactDataTable
                  role="admin"
                  items={ticketsPagination.paginatedItems}
                  getId={(t) => t.id}
                  columns={ticketColumns}
                  selectedRowId={ticketDrawerOpen ? selectedTicket?.id : null}
                  onRowClick={(ticket) => {
                    setSelectedTicketId(ticket.id);
                    setTicketDrawerOpen(true);
                  }}
                  selectable
                  isChecked={ticketsBulk.isSelected}
                  onToggleOne={ticketsBulk.toggleOne}
                  allPageSelected={ticketsBulk.allPageSelected}
                  somePageSelected={ticketsBulk.somePageSelected}
                  onTogglePage={ticketsBulk.togglePage}
                  footer={
                    <PaginationBar
                      currentPage={ticketsPagination.currentPage}
                      totalItems={ticketsPagination.totalItems}
                      itemsPerPage={ticketsPagination.pageSize}
                      onPageChange={ticketsPagination.setCurrentPage}
                      onPageSizeChange={ticketsPagination.setPageSize}
                      itemLabel={isEn ? 'tickets' : 'tiket aduan'}
                      accent="amber"
                    />
                  }
                />
                <SideDetailDrawer
                  role="admin"
                  open={ticketDrawerOpen && Boolean(selectedTicket)}
                  onClose={() => setTicketDrawerOpen(false)}
                  title={selectedTicket ? `${selectedTicket.slotCode} · ${selectedTicket.issueCategory}` : undefined}
                  positionIndex={selectedTicketIdx >= 0 ? selectedTicketIdx : undefined}
                  totalCount={sortedTickets.length}
                  canPrev={selectedTicketIdx > 0}
                  canNext={selectedTicketIdx >= 0 && selectedTicketIdx < sortedTickets.length - 1}
                  onPrev={() => navigateTicket(selectedTicketIdx - 1)}
                  onNext={() => navigateTicket(selectedTicketIdx + 1)}
                >
                  {selectedTicket && (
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
                  )}
                </SideDetailDrawer>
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
                        {isEn ? 'Reset' : 'Reset'}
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
                    itemsPerPage={ticketsPagination.pageSize}
                    onPageChange={ticketsPagination.setCurrentPage}
                    onPageSizeChange={ticketsPagination.setPageSize}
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

      {/* TAB 4: DEMAND ANALYTICS & ADMIN AUDIT */}
      {activeTab === 'audit' && (
        <div key="audit" className="space-y-5 animate-dashboard-tab">
          {/* 4-Metric Hairline Summary Strip */}
          <div className={`rounded-2xl border overflow-hidden ${adminTheme.surfaceClass}`}>
            <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 lg:divide-x ${adminTheme.dividerClass}`}>
              <div className="p-4 sm:p-5 flex flex-col gap-1">
                <span className="text-xs font-semibold text-stone-500 dark:text-stone-400">
                  {isEn ? 'Total Kiosk Applications' : 'Jumlah Permohonan Kiosk'}
                </span>
                <span className="text-2xl font-extrabold text-stone-900 dark:text-[#F5F2EC] tabular-nums leading-tight">
                  {auditSummary.totalBookings}
                </span>
                <span className="text-xs text-stone-500 dark:text-stone-400 leading-snug">
                  {isEn
                    ? `${locationDemandRows.length} active hub locations`
                    : `${locationDemandRows.length} lokasi hab direkodkan`}
                </span>
              </div>

              <div className={`p-4 sm:p-5 flex flex-col gap-1 sm:border-l lg:border-l-0 ${adminTheme.dividerClass}`}>
                <span className="text-xs font-semibold text-stone-500 dark:text-stone-400">
                  {isEn ? 'Pending Review' : 'Menunggu Semakan'}
                </span>
                <span className="text-2xl font-extrabold text-amber-700 dark:text-amber-400 tabular-nums leading-tight">
                  {auditSummary.totalPending}
                </span>
                <span className="text-xs text-stone-500 dark:text-stone-400 tabular-nums leading-snug">
                  {isEn
                    ? `Kiosk ${auditSummary.pendingBookings} · Grant ${auditSummary.pendingGrants} · Issues ${auditSummary.openTickets}`
                    : `Kiosk ${auditSummary.pendingBookings} · Geran ${auditSummary.pendingGrants} · Aduan ${auditSummary.openTickets}`}
                </span>
              </div>

              <div className={`p-4 sm:p-5 flex flex-col gap-1 sm:border-t lg:border-t-0 ${adminTheme.dividerClass}`}>
                <span className="text-xs font-semibold text-stone-500 dark:text-stone-400">
                  {isEn ? 'Highest Demand Location' : 'Lokasi Tertinggi'}
                </span>
                <span className="text-lg sm:text-xl font-extrabold text-stone-900 dark:text-[#F5F2EC] leading-snug break-words">
                  {auditSummary.topLocation ? auditSummary.topLocation.location : '—'}
                </span>
                <span className="text-xs text-stone-500 dark:text-stone-400 tabular-nums leading-snug">
                  {auditSummary.topLocation
                    ? (isEn
                        ? `${auditSummary.topLocation.total} applications (${auditSummary.topLocation.sharePercent}%)`
                        : `${auditSummary.topLocation.total} permohonan (${auditSummary.topLocation.sharePercent}%)`)
                    : (isEn ? 'No applications yet' : 'Tiada permohonan lagi')}
                </span>
              </div>

              <div className={`p-4 sm:p-5 flex flex-col gap-1 sm:border-t sm:border-l lg:border-t-0 lg:border-l-0 ${adminTheme.dividerClass}`}>
                <span className="text-xs font-semibold text-stone-500 dark:text-stone-400">
                  {isEn ? 'Decisions Logged' : 'Keputusan Direkodkan'}
                </span>
                <span className="text-2xl font-extrabold text-stone-900 dark:text-[#F5F2EC] tabular-nums leading-tight">
                  {auditSummary.recordedDecisions}
                </span>
                <span className="text-xs text-stone-500 dark:text-stone-400 tabular-nums leading-snug">
                  {isEn
                    ? `Out of ${auditSummary.totalActivities} total entries`
                    : `Daripada ${auditSummary.totalActivities} keseluruhan rekod`}
                </span>
              </div>
            </div>
          </div>

          {/* Main 2-Column Workspace */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 items-stretch">
            {/* LEFT PANEL: Location Demand Breakdown & Stacked Bars */}
            <div
              style={{ '--stagger': 0 } as React.CSSProperties}
              className={`animate-dashboard-card p-5 sm:p-6 rounded-2xl border flex flex-col min-w-0 ${adminTheme.surfaceClass}`}
            >
              <div className="flex flex-col gap-3 mb-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="space-y-1">
                    <h3 className="text-base font-extrabold text-stone-900 dark:text-[#F5F2EC] flex items-center gap-2 leading-snug">
                      <MapPin className={`w-4 h-4 shrink-0 ${adminTheme.accentTextClass}`} />
                      <span>{isEn ? 'Kiosk Location Demand' : 'Permintaan Lokasi Kiosk'}</span>
                    </h3>
                    <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed">
                      {isEn
                        ? 'Visual comparison of application volume and status split per location.'
                        : 'Perbandingan visual jumlah permohonan dan pecahan status mengikut setiap lokasi.'}
                    </p>
                  </div>
                </div>

                {/* Status Filter Segmented Controls */}
                <div
                  className="flex flex-wrap items-center gap-1.5"
                  role="group"
                  aria-label={isEn ? 'Filter location demand by status' : 'Tapis permintaan lokasi mengikut status'}
                >
                  {(
                    [
                      { key: 'all', label: isEn ? 'All' : 'Semua' },
                      { key: 'pending', label: isEn ? 'Pending' : 'Menunggu' },
                      { key: 'approved', label: isEn ? 'Approved' : 'Lulus' },
                      { key: 'rejected', label: isEn ? 'Rejected' : 'Ditolak' }
                    ] as const
                  ).map(opt => {
                    const active = auditLocationFilter === opt.key;
                    return (
                      <button
                        key={opt.key}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setAuditLocationFilter(opt.key)}
                        className={`px-3 py-1.5 rounded-lg text-xs transition-colors cursor-pointer whitespace-nowrap ${
                          active
                            ? `${adminTheme.segmentedActiveClass} font-bold`
                            : `${adminTheme.secondaryButtonClass} font-medium`
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>

                {/* Legend */}
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-stone-600 dark:text-stone-300 pt-1">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 shrink-0" />
                    {isEn ? 'Approved' : 'Lulus'}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shrink-0" />
                    {isEn ? 'Pending' : 'Menunggu'}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-600 shrink-0" />
                    {isEn ? 'Rejected' : 'Ditolak'}
                  </span>
                </div>
              </div>

              <div className={`divide-y border-t flex-1 ${adminTheme.dividerClass}`}>
                {filteredLocationRows.length === 0 ? (
                  <div className="py-10 text-center space-y-1">
                    <MapPin className="w-7 h-7 text-stone-300 dark:text-stone-600 mx-auto mb-2" />
                    <p className="text-sm font-bold text-stone-800 dark:text-stone-200">
                      {isEn ? 'No Matching Locations' : 'Tiada Lokasi Sepadan'}
                    </p>
                    <p className="text-xs text-stone-500 dark:text-stone-400">
                      {isEn
                        ? 'Try choosing another status filter to view demand across locations.'
                        : 'Sila pilih penapis status lain untuk melihat pecahan permintaan lokasi.'}
                    </p>
                  </div>
                ) : (
                  filteredLocationRows.map(row => {
                    const denom = row.barTotal > 0 ? row.barTotal : 1;
                    const approvedPct = (row.approved / denom) * 100;
                    const pendingPct = (row.pending / denom) * 100;
                    const rejectedPct = (row.rejected / denom) * 100;

                    return (
                      <div key={row.location} className="py-4 space-y-2.5">
                        {/* Location Name & Total */}
                        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                          <span className="text-sm font-bold text-stone-900 dark:text-[#F5F2EC] leading-snug break-words">
                            {row.location}
                          </span>
                          <span className="text-xs font-semibold text-stone-700 dark:text-stone-300 tabular-nums whitespace-nowrap">
                            {isEn
                              ? `${row.total} applications · ${row.sharePercent}% share`
                              : `${row.total} permohonan · ${row.sharePercent}% bahagian`}
                          </span>
                        </div>

                        {/* Stacked Horizontal Proportional Bar */}
                        <div
                          className="h-3 w-full rounded-full bg-stone-100 dark:bg-stone-800 overflow-hidden flex gap-px"
                          role="img"
                          aria-label={
                            isEn
                              ? `${row.location}: ${row.approved} approved, ${row.pending} pending, ${row.rejected} rejected`
                              : `${row.location}: ${row.approved} lulus, ${row.pending} menunggu, ${row.rejected} ditolak`
                          }
                        >
                          {row.approved > 0 && (
                            <div
                              className="h-full bg-emerald-600 dark:bg-emerald-500 transition-all duration-300"
                              style={{
                                width: `${approvedPct}%`,
                                opacity: auditLocationFilter === 'all' || auditLocationFilter === 'approved' ? 1 : 0.25
                              }}
                              title={isEn ? `Approved: ${row.approved}` : `Lulus: ${row.approved}`}
                            />
                          )}
                          {row.pending > 0 && (
                            <div
                              className="h-full bg-amber-500 dark:bg-amber-400 transition-all duration-300"
                              style={{
                                width: `${pendingPct}%`,
                                opacity: auditLocationFilter === 'all' || auditLocationFilter === 'pending' ? 1 : 0.25
                              }}
                              title={isEn ? `Pending: ${row.pending}` : `Menunggu: ${row.pending}`}
                            />
                          )}
                          {row.rejected > 0 && (
                            <div
                              className="h-full bg-rose-600 dark:bg-rose-500 transition-all duration-300"
                              style={{
                                width: `${rejectedPct}%`,
                                opacity: auditLocationFilter === 'all' || auditLocationFilter === 'rejected' ? 1 : 0.25
                              }}
                              title={isEn ? `Rejected: ${row.rejected}` : `Ditolak: ${row.rejected}`}
                            />
                          )}
                        </div>

                        {/* Exact Status Breakdown & Available Units (Unboxed Metadata) */}
                        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 text-xs tabular-nums leading-relaxed">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-stone-600 dark:text-stone-300">
                            <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                              {isEn ? `${row.approved} Approved` : `${row.approved} Lulus`}
                            </span>
                            <span className="text-stone-300 dark:text-stone-600" aria-hidden="true">·</span>
                            <span className="font-semibold text-amber-700 dark:text-amber-400">
                              {isEn ? `${row.pending} Pending` : `${row.pending} Menunggu`}
                            </span>
                            <span className="text-stone-300 dark:text-stone-600" aria-hidden="true">·</span>
                            <span className="font-semibold text-rose-700 dark:text-rose-400">
                              {isEn ? `${row.rejected} Rejected` : `${row.rejected} Ditolak`}
                            </span>
                            {row.cancelled > 0 && (
                              <>
                                <span className="text-stone-300 dark:text-stone-600" aria-hidden="true">·</span>
                                <span className="text-stone-500 dark:text-stone-400">
                                  {isEn ? `${row.cancelled} Cancelled` : `${row.cancelled} Batal`}
                                </span>
                              </>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-stone-500 dark:text-stone-400">
                            {row.approvalRate !== null && (
                              <span>
                                {isEn ? `${row.approvalRate}% approval` : `Kadar lulus ${row.approvalRate}%`}
                              </span>
                            )}
                            {row.approvalRate !== null && row.matchedSlotCount > 0 && (
                              <span className="text-stone-300 dark:text-stone-600" aria-hidden="true">·</span>
                            )}
                            {row.matchedSlotCount > 0 && (
                              <span className={row.availableSlots > 0 ? 'font-medium text-stone-700 dark:text-stone-200' : 'text-rose-600 dark:text-rose-400'}>
                                {isEn
                                  ? `${row.availableSlots} unit${row.availableSlots === 1 ? '' : 's'} available`
                                  : `${row.availableSlots} unit tersedia`}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* RIGHT PANEL: Recent Approval Activity & Decisions Log */}
            <div
              style={{ '--stagger': 1 } as React.CSSProperties}
              className={`animate-dashboard-card p-5 sm:p-6 rounded-2xl border flex flex-col min-w-0 ${adminTheme.surfaceClass}`}
            >
              <div className="flex flex-col gap-3 mb-4">
                <div className="space-y-1">
                  <h3 className="text-base font-extrabold text-stone-900 dark:text-[#F5F2EC] flex items-center gap-2 leading-snug">
                    <History className={`w-4 h-4 shrink-0 ${adminTheme.accentTextClass}`} />
                    <span>
                      {isEn
                        ? 'Recent Approval Activity & Decisions Log'
                        : 'Log Aktiviti Kelulusan & Keputusan Terkini'}
                    </span>
                  </h3>
                  <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed">
                    {isEn
                      ? 'Live chronological feed of kiosk bookings, grants, mentor endorsements, and facility tickets.'
                      : 'Garis masa sebenar bagi tempahan kiosk, permohonan geran, sokongan mentor dan tiket fasiliti.'}
                  </p>
                </div>

                {/* Category Filter Segmented Controls */}
                <div
                  className="flex flex-wrap items-center gap-1.5"
                  role="group"
                  aria-label={isEn ? 'Filter activity log by category' : 'Tapis log aktiviti mengikut kategori'}
                >
                  {(
                    [
                      { key: 'all', label: isEn ? 'All' : 'Semua' },
                      { key: 'kiosk', label: 'Kiosk' },
                      { key: 'grant', label: isEn ? 'Grants' : 'Geran' },
                      { key: 'facility', label: isEn ? 'Facility' : 'Fasiliti' }
                    ] as const
                  ).map(opt => {
                    const active = auditActivityFilter === opt.key;
                    return (
                      <button
                        key={opt.key}
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          setAuditActivityFilter(opt.key);
                          setAuditVisibleCount(12);
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs transition-colors cursor-pointer whitespace-nowrap ${
                          active
                            ? `${adminTheme.segmentedActiveClass} font-bold`
                            : `${adminTheme.secondaryButtonClass} font-medium`
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className={`divide-y border-t flex-1 ${adminTheme.dividerClass}`}>
                {filteredAuditActivities.length === 0 ? (
                  <div className="py-10 text-center space-y-1">
                    <History className="w-7 h-7 text-stone-300 dark:text-stone-600 mx-auto mb-2" />
                    <p className="text-sm font-bold text-stone-800 dark:text-stone-200">
                      {isEn ? 'No Recorded Activity' : 'Tiada Rekod Aktiviti'}
                    </p>
                    <p className="text-xs text-stone-500 dark:text-stone-400">
                      {isEn
                        ? 'Decisions and updates in this category will appear here automatically.'
                        : 'Keputusan dan kemas kini bagi kategori ini akan dipaparkan secara automatik.'}
                    </p>
                  </div>
                ) : (
                  filteredAuditActivities.slice(0, auditVisibleCount).map(item => {
                    const dotColor =
                      item.tone === 'emerald'
                        ? 'bg-emerald-600 dark:bg-emerald-400'
                        : item.tone === 'amber'
                          ? 'bg-amber-500 dark:bg-amber-400'
                          : item.tone === 'rose'
                            ? 'bg-rose-600 dark:bg-rose-400'
                            : item.tone === 'blue'
                              ? 'bg-blue-600 dark:bg-blue-400'
                              : 'bg-stone-400 dark:bg-stone-500';

                    const textColor =
                      item.tone === 'emerald'
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : item.tone === 'amber'
                          ? 'text-amber-700 dark:text-amber-400'
                          : item.tone === 'rose'
                            ? 'text-rose-700 dark:text-rose-400'
                            : item.tone === 'blue'
                              ? 'text-blue-700 dark:text-blue-400'
                              : 'text-stone-600 dark:text-stone-300';

                    return (
                      <div
                        key={item.id}
                        className="py-3.5 flex items-start justify-between gap-3 sm:gap-4"
                      >
                        <div className="flex items-start gap-3 min-w-0 flex-1">
                          <span
                            className={`w-2.5 h-2.5 rounded-full mt-1.5 shrink-0 ${dotColor}`}
                            aria-hidden="true"
                          />
                          <div className="min-w-0 space-y-1">
                            {/* Line 1: Entity · Decision · Ref */}
                            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-sm leading-snug">
                              <span className="font-bold text-stone-900 dark:text-[#F5F2EC] break-words">
                                {item.title}
                              </span>
                              <span className="text-stone-300 dark:text-stone-600" aria-hidden="true">·</span>
                              <span className={`text-xs font-semibold ${textColor}`}>
                                {item.decisionLabel}
                              </span>
                              {item.referenceCode && (
                                <>
                                  <span className="text-stone-300 dark:text-stone-600" aria-hidden="true">·</span>
                                  <span className="text-xs font-mono text-stone-500 dark:text-stone-400 tabular-nums">
                                    {item.referenceCode}
                                  </span>
                                </>
                              )}
                            </div>

                            {/* Line 2: Applicant / Hub / Program */}
                            <p className="text-xs text-stone-600 dark:text-stone-300 leading-relaxed break-words">
                              {item.subtitle}
                            </p>

                            {/* Line 3: Admin Note (if present) */}
                            {item.note && (
                              <p className="text-xs text-stone-500 dark:text-stone-400 italic leading-relaxed line-clamp-2">
                                “{item.note}”
                              </p>
                            )}

                            {/* Line 4: Timestamp */}
                            <p className="text-[11px] text-stone-500 dark:text-stone-400 tabular-nums leading-snug">
                              {item.formattedTime}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleOpenAuditActivity(item.targetTab, item.targetId)}
                          className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${adminTheme.accentTextClass} hover:bg-stone-100 dark:hover:bg-stone-800/70`}
                          aria-label={isEn ? `Open ${item.title}` : `Buka ${item.title}`}
                        >
                          <span>{isEn ? 'Open' : 'Buka'}</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })
                )}
              </div>

              {filteredAuditActivities.length > auditVisibleCount && (
                <div className={`pt-4 mt-2 border-t flex items-center justify-between gap-3 ${adminTheme.dividerClass}`}>
                  <span className="text-xs text-stone-500 dark:text-stone-400 tabular-nums">
                    {isEn
                      ? `Showing ${auditVisibleCount} of ${filteredAuditActivities.length} records`
                      : `Memaparkan ${auditVisibleCount} daripada ${filteredAuditActivities.length} rekod`}
                  </span>
                  <button
                    type="button"
                    onClick={() => setAuditVisibleCount(prev => prev + 12)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${adminTheme.secondaryButtonClass}`}
                  >
                    {isEn ? 'Load More' : 'Muat Lebih'}
                  </button>
                </div>
              )}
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
