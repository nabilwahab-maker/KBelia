import React, { useState, useEffect } from 'react';
import { 
  GraduationCap, 
  Users, 
  CheckCircle2, 
  Clock, 
  Calendar, 
  Video, 
  MapPin, 
  MessageSquare, 
  ArrowUpDown, 
  Phone, 
  Mail, 
  Building2, 
  ChevronRight, 
  AlertCircle,
  FileText,
  Sparkles,
  Award,
  Check,
  X,
  Send,
  Edit3,
  Trash2,
  ShieldCheck,
  Printer,
  Download,
  Copy,
  Plus,
  ArrowRight,
  FileCheck,
  BarChart3,
  ClipboardCheck,
  MessageCircle,
  Eye,
  LayoutGrid,
  List,
  FileSpreadsheet,
  QrCode,
  CheckSquare,
  Lock,
  RefreshCw,
  RotateCcw
} from 'lucide-react';
import { 
  MentorProfile, 
  MentorshipRegistration, 
  KelantanDistrict, 
  MentorSubTab, 
  GrantEndorsementLetter, 
  GrantApplication,
  MentoringLogEntry,
  MenteeGrantCheck,
  BusinessListing,
  PublishedMentorSlot,
  normalizeMentorshipMode
} from '../types';
import { ModernDatePicker, ModernTimePicker, toLocalIsoDate } from './ModernDateTimePicker';
import { PortalLinearProgress } from './PortalProgressBar';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import {
  deleteMentoringLogRecord,
  endorseGrantApplicationRecord,
  getDeletedIds,
  isProductionAuthenticated,
  requestGrantRevision,
  saveGrantEndorsementRecord,
  saveMenteeGrantCheckRecord,
  saveMentoringLogRecord,
  saveMentorProfileRecord,
  subscribeMenteeGrantChecks
} from '../services/dataService';
import {
  mergeUniqueById,
  subscribeCrossTabSync,
  subscribeDemoSyncCollection
} from '../services/realtimeSync';
import {
  LIFELIKE_GRANT_ENDORSEMENTS,
  LIFELIKE_MENTORING_LOGS
} from '../data/lifelikeSeedDataset';
import {
  openAndPrintDocument,
  generateMentorEndorsementOfficialHtml,
  generateMentorSummaryReportHtml,
  generateMentorLogbookOfficialHtml
} from '../utils/printUtils';
import { exportMentorReportToExcel } from '../utils/excelExport';
import { downloadHtmlAsPdf } from '../utils/pdfGenerator';
import { useAuth } from '../context/AuthContext';
import { useConfirmDelete } from '../context/ConfirmDeleteContext';
import { useLanguage } from '../context/LanguageContext';
import {
  localizeBusinessCategory,
  localizeDistrict,
  localizeMentorDisplay,
  localizeMentorshipMode,
  localizeMentorshipStatus
} from '../utils/i18nHelpers';
import { MentorProfileEditModal } from './MentorProfileEditModal';
import { MentorScheduleCalendar } from './MentorScheduleCalendar';
import { emitAdminOrMentorNotification } from '../services/notificationStore';
import { showToast as triggerToast } from './ToastNotification';
import { QrCodeGraphic } from './QrCodeGraphic';
import { buildVerificationQrPayload } from '../utils/qrUtils';
import { EditorialMetricStrip } from './EditorialMetricStrip';
import { getRoleTheme } from '../utils/roleTheme';
import { getMentorHeaderParts } from '../utils/portalLabels';
import { RoleDonutCard } from './RoleDonutCard';
import { EmptyStateSvgArtwork, CardHeaderSvgEmblem } from './PortalSvgArtwork';
import { KelantanWeatherOpsWidget } from './DashboardLiveHeaderBar';
import { DashboardHeroBanner } from './DashboardHeroBanner';
import { LivingNumber } from './LivingNumber';
import { AnimatedShimmerBar, AnimatedShimmerBarProps } from './AnimatedShimmerBar';
import { PortalImage } from './PortalImage';
import { PaginationBar, usePagination } from './PaginationBar';
import { ActionButtonGroup, ReferenceTableToolbar, RowActionMenu, RowActionItem } from './ReferenceTableKit';
import {
  GoogleWorkspaceSplitPane,
  SidePreviewEmptyState,
  SidePreviewHeader,
  SidePreviewMetricsStrip,
  WorkspaceHeaderCard,
  getWorkspaceActiveRowClass
} from './GoogleWorkspaceSplitPane';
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
import { getUniqueDemoAvatarUrl, isLegacyAvatarUrl, resolveMenteeVisuals } from '../utils/visualAssets';
import {
  DEFAULT_SORT_VALUE,
  ToolbarSortOption,
  buildStandardSortOptions,
  compareText,
  getModifiedTimestamp,
  getTimestampMs,
  parseNumericAmount,
  sortRecords
} from '../utils/sortUtils';
import { usePrefersReducedMotion } from '../hooks/useMotion';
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
import { AcronymText, MiddleTruncate } from './TypographyPrimitives';
import { useModalDismiss } from '../hooks/useModalDismiss';

const mentorTheme = getRoleTheme('mentor');

const getLogbookQuickTemplates = (
  isEn: boolean
): {
  id: string;
  label: string;
  topic: string;
  minutes: string;
  tasks: string[];
}[] =>
  isEn
    ? [
        {
          id: 'cashflow',
          label: 'Cashflow Review',
          topic: 'Cashflow Audit, Operating Costs & Business Account Separation',
          minutes:
            'Reviewed monthly cash and DuitNow QR sales records with the entrepreneur. Separated business banking from personal expenses and set a minimum 30% net profit margin target.',
          tasks: [
            'Separate daily sales records and raw material costs in the cashflow ledger',
            'Use a dedicated bank account for all business QR payment receipts',
            'Prepare a monthly profit and loss summary for the next coaching review'
          ]
        },
        {
          id: 'marketing',
          label: 'Digital Marketing Strategy',
          topic: 'Digital Marketing Acceleration, WhatsApp Catalog & Short Video Content',
          minutes:
            'Discussed social media rebranding strategy and WhatsApp Business Catalog optimization. Established a weekly content calendar and combo bundle offers to boost repeat purchases.',
          tasks: [
            'Update full product catalog with pricing and photos on WhatsApp Business',
            'Produce 3 short product demo or customer testimonial videos',
            'Add the K-Belia digital business card link to all social media bios'
          ]
        },
        {
          id: 'packaging',
          label: 'Packaging & Labeling',
          topic: 'Packaging Upgrade, Label Compliance & Product Shelf Life',
          minutes:
            'Evaluated current packaging quality for modular kiosk retail and parcel delivery. Advised adding expiry dates, net weight, ingredients, and contact details on product labels.',
          tasks: [
            'Obtain quotations from 2 packaging or sticker label suppliers',
            'Update label artwork with nutritional facts and expiry date',
            'Test parcel packaging durability for out-of-district courier shipping'
          ]
        },
        {
          id: 'grant-prep',
          label: 'K-Belia Grant Preparation',
          topic: 'Document Audit & Youth Entrepreneur Grant Application Readiness',
          minutes:
            'Verified all 4 core grant eligibility criteria including active SSM certificate, 3-month sales statements, equipment fund utilization plan, and production capacity projections.',
          tasks: [
            'Upload latest SSM certificate copy and 3-month bank statements',
            'Finalize official quotations for requested machinery or equipment',
            'Review projected ROI draft before submitting the grant application'
          ]
        }
      ]
    : [
        {
          id: 'cashflow',
          label: 'Semakan Aliran Tunai',
          topic: 'Semakan Aliran Tunai, Kos Operasi & Pemisahan Akaun Perniagaan',
          minutes:
            'Menyemak rekod jualan tunai dan DuitNow QR bulanan bersama usahawan. Mengasingkan akaun bank perniagaan daripada perbelanjaan peribadi serta menetapkan sasaran margin keuntungan bersih sekurang-kurangnya 30%.',
          tasks: [
            'Asingkan rekod jualan harian & kos bahan mentah dalam lejar aliran tunai',
            'Gunakan akaun bank berasingan bagi semua terimaan pembayaran QR',
            'Sediakan ringkasan untung rugi bulanan untuk semakan sesi berikutnya'
          ]
        },
        {
          id: 'marketing',
          label: 'Strategi Pemasaran Digital',
          topic: 'Pecutan Pemasaran Digital, Katalog WhatsApp & Konten Video Pendek',
          minutes:
            'Membincangkan strategi penjenamaan semula di media sosial serta pengoptimuman WhatsApp Business Catalog. Menetapkan jadual kandungan mingguan dan tawaran pakej kombo untuk meningkatkan kadar belian ulang.',
          tasks: [
            'Kemaskini katalog produk lengkap dengan harga & gambar di WhatsApp Business',
            'Hasilkan 3 video pendek demonstrasi produk atau testimoni pelanggan',
            'Aktifkan pautan kad digital K-Belia pada bio semua saluran sosial'
          ]
        },
        {
          id: 'packaging',
          label: 'Pembungkusan & Label',
          topic: 'Penambahbaikan Pembungkusan, Pematuhan Label & Daya Tahan Produk',
          minutes:
            'Menilai kualiti pembungkusan semasa untuk kesesuaian jualan di kiosk modular dan penghantaran pos. Menasihatkan penambahan maklumat tarikh luput, berat bersih, ramuan dan nombor hubungan pada label.',
          tasks: [
            'Dapatkan sebut harga daripada 2 pembekal pembungkusan atau pelekat label',
            'Kemaskini reka bentuk label dengan maklumat pemakanan & tarikh luput',
            'Uji ketahanan pembungkusan untuk penghantaran kurier luar daerah'
          ]
        },
        {
          id: 'grant-prep',
          label: 'Persediaan Geran K-Belia',
          topic: 'Audit Dokumen & Persediaan Permohonan Geran Usahawan Belia',
          minutes:
            'Menyemak kelengkapan 4 syarat asas kelayakan geran termasuk sijil SSM aktif, penyata jualan 3 bulan, pelan penggunaan dana peralatan dan unjuran peningkatan kapasiti pengeluaran.',
          tasks: [
            'Muat naik salinan sijil SSM terkini & penyata bank 3 bulan',
            'Lengkapkan sebut harga rasmi peralatan atau mesin yang dipohon',
            'Semak draf unjuran pulangan pelaburan sebelum permohonan dihantar'
          ]
        }
      ];

const getEndorsementJustificationTemplates = (
  isEn: boolean
): {
  id: string;
  label: string;
  category: string;
  justification: string;
  readiness: string;
}[] =>
  isEn
    ? [
        {
          id: 'fnb',
          label: 'F&B & Retort',
          category: 'Makanan & Minuman (F&B)',
          justification:
            'The entrepreneur demonstrates consistent daily sales performance and strong repeat demand from local customers. Acquiring retort processing and packaging equipment will scale production capacity and extend shelf life for wider market distribution.',
          readiness:
            'Active SSM registration, organized cash & QR sales records, and full compliance with food preparation hygiene standards.'
        },
        {
          id: 'digital',
          label: 'Digital & Software',
          category: 'Teknologi & Servis Digital',
          justification:
            'The entrepreneur provides a practical digital solution validated by local business clients. Grant funding is recommended to upgrade cloud infrastructure, software licensing, and B2B customer acquisition.',
          readiness:
            'Live active prototype with paying customers and a sustainable subscription pricing model.'
        },
        {
          id: 'craft',
          label: 'Batik & Crafts',
          category: 'Fesyen, Batik & Kraf Kelantan',
          justification:
            'Products preserve Kelantan heritage identity with modern styling popular among youth and tourism segments. Capital assistance is needed to source quality raw materials and produce digital promotional content.',
          readiness:
            'Operates a dedicated production workshop with market-ready product samples and recurring order records.'
        },
        {
          id: 'agro',
          label: 'Agriculture & Agro',
          category: 'Pertanian & Agrotek',
          justification:
            'The entrepreneur applies structured farm and harvest management with direct supply capability to local markets. Grant support will fund fertigation system upgrades and fresh produce packaging.',
          readiness:
            'Active project site, complete business registration, and confirmed weekly recurring buyers.'
        }
      ]
    : [
        {
          id: 'fnb',
          label: 'F&B & Retort',
          category: 'Makanan & Minuman (F&B)',
          justification:
            'Usahawan menunjukkan prestasi jualan harian yang konsisten serta permintaan berulang daripada pelanggan setempat. Perolehan peralatan pemprosesan dan pembungkusan retort akan meningkatkan kapasiti pengeluaran serta memanjangkan jangka hayat produk untuk pasaran lebih luas.',
          readiness:
            'SSM aktif, mempunyai rekod jualan tunai & QR yang teratur, serta mematuhi piawaian kebersihan penyediaan makanan.'
        },
        {
          id: 'digital',
          label: 'Digital & Perisian',
          category: 'Teknologi & Servis Digital',
          justification:
            'Usahawan menawarkan penyelesaian digital yang praktikal dan telah diuji oleh pelanggan perniagaan tempatan. Dana geran disyorkan bagi menaik taraf infrastruktur awan, lesen perisian, dan pemasaran pemerolehan pelanggan B2B.',
          readiness:
            'Prototaip aktif beroperasi dengan pelanggan berbayar serta struktur harga langganan yang mampan.'
        },
        {
          id: 'craft',
          label: 'Batik & Kraf',
          category: 'Fesyen, Batik & Kraf Kelantan',
          justification:
            'Produk mengekalkan identiti warisan Kelantan dengan sentuhan rekaan moden yang diminati segmen pelancongan dan belia. Bantuan modal amat diperlukan bagi pembelian bahan mentah berkualiti dan penghasilan kandungan promosi digital.',
          readiness:
            'Mempunyai bengkel operasi tetap, sampel produk siap dipasarkan, dan rekod tempahan berkala.'
        },
        {
          id: 'agro',
          label: 'Pertanian & Agro',
          category: 'Pertanian & Agrotek',
          justification:
            'Usahawan mengamalkan pengurusan ladang dan hasil tani yang tersusun dengan kebolehan pembekalan terus ke pasaran tempatan. Sokongan geran akan digunakan bagi kelengkapan sistem fertigasi dan pembungkusan hasil segar.',
          readiness:
            'Tapak projek beroperasi aktif, pendaftaran perniagaan lengkap, serta mempunyai pembeli tetap mingguan.'
        }
      ];

interface MentorPortalProps {
  mentors: MentorProfile[];
  registrations: MentorshipRegistration[];
  businesses?: BusinessListing[];
  grantApplications?: GrantApplication[];
  onUpdateRegistration: (updated: MentorshipRegistration) => void;
  onUpdateMentor?: (updatedMentor: MentorProfile) => void;
  onRefresh?: () => void;
  activeSubTab?: MentorSubTab;
  onSelectSubTab?: (subTab: MentorSubTab) => void;
  onOpenSettingsTab?: () => void;
}

const INITIAL_ENDORSEMENTS: GrantEndorsementLetter[] = LIFELIKE_GRANT_ENDORSEMENTS;

const INITIAL_LOGS: MentoringLogEntry[] = LIFELIKE_MENTORING_LOGS;

export const MentorPortal: React.FC<MentorPortalProps> = ({
  mentors,
  registrations,
  businesses = [],
  grantApplications = [],
  onUpdateRegistration,
  onUpdateMentor,
  onRefresh,
  activeSubTab = 'overview',
  onSelectSubTab,
  onOpenSettingsTab
}) => {
  const { user, userProfile, firebaseAuthUid, isMentor, isDemoSession, openLoginModal } = useAuth();
  const { confirmDelete } = useConfirmDelete();
  const { language } = useLanguage();
  const isEn = language === 'en';
  const prefersReducedMotion = usePrefersReducedMotion();
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const logbookTemplates = getLogbookQuickTemplates(isEn);
  const endorsementTemplates = getEndorsementJustificationTemplates(isEn);

  // Sub-Tab State synchronized with parent UMKSidebar
  const [currentSubTab, setCurrentSubTab] = useState<MentorSubTab>(activeSubTab);
  const [sessionScheduleMode, setSessionScheduleMode] = useState<'list' | 'calendar'>(
    activeSubTab === 'schedule' ? 'calendar' : 'list'
  );

  useEffect(() => {
    if (activeSubTab) {
      setCurrentSubTab(activeSubTab);
      if (activeSubTab === 'schedule') {
        setSessionScheduleMode('calendar');
      } else if (activeSubTab === 'sessions') {
        setSessionScheduleMode('list');
      }
    }
  }, [activeSubTab]);

  const handleSubTabChange = (tab: MentorSubTab) => {
    setCurrentSubTab(tab);
    if (tab === 'schedule') {
      setSessionScheduleMode('calendar');
    } else if (tab === 'sessions') {
      setSessionScheduleMode('list');
    }
    onSelectSubTab?.(tab);
  };

  // Locked Mentor Identity (bound strictly to userProfile.mentorId)
  const lockedMentorId = userProfile?.mentorId || mentors[0]?.id || 'mentor-1';
  const currentMentor = mentors.find(m => m.id === lockedMentorId) || mentors[0];

  // Endorsements State (Local + Firestore persistent)
  const [endorsements, setEndorsements] = useState<GrantEndorsementLetter[]>(() => {
    try {
      const saved = localStorage.getItem('kbelia_mentor_endorsements_v1') || localStorage.getItem('kbelia_mentor_grant_endorsements');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.error(e);
    }
    return INITIAL_ENDORSEMENTS;
  });

  const saveEndorsements = (updated: GrantEndorsementLetter[]) => {
    setEndorsements(updated);
    try {
      localStorage.setItem('kbelia_mentor_endorsements_v1', JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
  };

  // Logbook State (Local + Firestore persistent)
  const [logEntries, setLogEntries] = useState<MentoringLogEntry[]>(() => {
    try {
      const saved = localStorage.getItem('kbelia_mentor_logs_v1') || localStorage.getItem('kbelia_mentor_action_logbook');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.error(e);
    }
    return INITIAL_LOGS;
  });

  const saveLogEntries = (updated: MentoringLogEntry[]) => {
    setLogEntries(updated);
    try {
      localStorage.setItem('kbelia_mentor_logs_v1', JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
  };

  // Real-time Firestore + DemoSync + Cross-Tab sync scoped strictly to currentMentor.id
  useEffect(() => {
    if (!user || !isMentor || !currentMentor?.id) return;

    const prodAuth = isProductionAuthenticated();
    const readLocalList = <T,>(key: string, fallback: T[]): T[] => {
      try {
        const raw = localStorage.getItem(key);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) return parsed;
        }
      } catch {
        // ignore
      }
      return fallback;
    };

    let prodEndorsements: GrantEndorsementLetter[] = [];
    let demoSyncEndorsements: GrantEndorsementLetter[] = [];
    let demoDeletedEnds: string[] = [];
    let prodLogs: MentoringLogEntry[] = [];
    let demoSyncLogs: MentoringLogEntry[] = [];
    let demoDeletedLogs: string[] = [];

    const recomputeMentorData = () => {
      const baseDeleted = getDeletedIds();
      const localEnds = readLocalList<GrantEndorsementLetter>('kbelia_mentor_endorsements_v1', INITIAL_ENDORSEMENTS);
      const localLogs = readLocalList<MentoringLogEntry>('kbelia_mentor_logs_v1', INITIAL_LOGS);

      const mergedEnds = mergeUniqueById<GrantEndorsementLetter>(
        prodAuth
          ? [prodEndorsements, demoSyncEndorsements, localEnds, INITIAL_ENDORSEMENTS]
          : [demoSyncEndorsements, localEnds, INITIAL_ENDORSEMENTS],
        [...baseDeleted, ...demoDeletedEnds]
      );
      mergedEnds.sort((a, b) => (b.issuedAt || '').localeCompare(a.issuedAt || ''));
      setEndorsements(mergedEnds.filter(e => e.mentorId === currentMentor.id));

      const mergedLogs = mergeUniqueById<MentoringLogEntry>(
        prodAuth
          ? [prodLogs, demoSyncLogs, localLogs, INITIAL_LOGS]
          : [demoSyncLogs, localLogs, INITIAL_LOGS],
        [...baseDeleted, ...demoDeletedLogs]
      );
      mergedLogs.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
      setLogEntries(mergedLogs.filter(l => l.mentorId === currentMentor.id));
    };

    recomputeMentorData();

    const unsubCrossTab = subscribeCrossTabSync((entity) => {
      if (['all', 'endorsement', 'log', 'deleted'].includes(entity)) {
        recomputeMentorData();
      }
    });

    let unsubEndorsements = () => {};
    let unsubLogs = () => {};

    if (prodAuth && auth.currentUser) {
      unsubEndorsements = onSnapshot(
        query(collection(db, 'mentor_endorsements'), where('mentorId', '==', currentMentor.id)),
        (snap) => {
          prodEndorsements = snap.docs.map(d => ({ id: d.id, ...d.data() } as GrantEndorsementLetter));
          recomputeMentorData();
        },
        (err) => console.warn('Mentor endorsements listener notice:', err)
      );

      unsubLogs = onSnapshot(
        query(collection(db, 'mentor_logs'), where('mentorId', '==', currentMentor.id)),
        (snap) => {
          prodLogs = snap.docs.map(d => ({ id: d.id, ...d.data() } as MentoringLogEntry));
          recomputeMentorData();
        },
        (err) => console.warn('Mentor logs listener notice:', err)
      );
    }

    const unsubDemoEnds = subscribeDemoSyncCollection<GrantEndorsementLetter>('endorsement', (items, delIds) => {
      demoSyncEndorsements = items;
      demoDeletedEnds = delIds;
      recomputeMentorData();
    });

    const unsubDemoLogs = subscribeDemoSyncCollection<MentoringLogEntry>('log', (items, delIds) => {
      demoSyncLogs = items;
      demoDeletedLogs = delIds;
      recomputeMentorData();
    });

    const unsubGrantChecks = subscribeMenteeGrantChecks(currentMentor.id, false, (checks) => {
      setGrantChecks(checks);
    });

    return () => {
      unsubCrossTab();
      unsubEndorsements();
      unsubLogs();
      unsubDemoEnds();
      unsubDemoLogs();
      unsubGrantChecks();
    };
  }, [user?.uid, firebaseAuthUid, isDemoSession, isMentor, currentMentor?.id]);

  // Filters & sorting for MentorPortal tables
  const [overviewSearch, setOverviewSearch] = useState('');
  const [overviewStatusFilter, setOverviewStatusFilter] = useState<'all' | 'pending' | 'confirmed' | 'completed'>('all');
  const [overviewDistrictFilter, setOverviewDistrictFilter] = useState<'all' | KelantanDistrict>('all');
  const [overviewSortBy, setOverviewSortBy] = useState<'status' | 'name' | 'district'>('status');
  const [overviewSortDir, setOverviewSortDir] = useState<'asc' | 'desc'>('asc');
  const [overviewSortPreset, setOverviewSortPreset] = useState<string>(DEFAULT_SORT_VALUE);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'confirmed' | 'completed' | 'cancelled'>('all');
  const [modeFilter, setModeFilter] = useState<'all' | 'Bersemuka di Kampus' | 'Google Meet'>('all');
  const [applicationsSortBy, setApplicationsSortBy] = useState<'status' | 'name' | 'date'>('status');
  const [applicationsSortDir, setApplicationsSortDir] = useState<'asc' | 'desc'>('asc');
  const [applicationsSortPreset, setApplicationsSortPreset] = useState<string>(DEFAULT_SORT_VALUE);

  const [endorsementsSearch, setEndorsementsSearch] = useState('');
  const [endorsementsGrantFilter, setEndorsementsGrantFilter] = useState<'all' | 'RM3,000' | 'RM5,000' | 'RM10,000'>('all');
  const [endorsementsSortBy, setEndorsementsSortBy] = useState<'date' | 'name'>('date');
  const [endorsementsSortDir, setEndorsementsSortDir] = useState<'asc' | 'desc'>('desc');
  const [endorsementsSortPreset, setEndorsementsSortPreset] = useState<string>(DEFAULT_SORT_VALUE);

  const [logsSearch, setLogsSearch] = useState('');
  const [logsStatusFilter, setLogsStatusFilter] = useState<'all' | 'done' | 'pending'>('all');
  const [logsSortBy, setLogsSortBy] = useState<'date' | 'name'>('date');
  const [logsSortDir, setLogsSortDir] = useState<'asc' | 'desc'>('desc');
  const [logsSortPreset, setLogsSortPreset] = useState<string>(DEFAULT_SORT_VALUE);

  const overviewSortOptions: ToolbarSortOption[] = buildStandardSortOptions([
    { value: 'status_pending', label: isEn ? 'Status (Pending First)' : 'Status (Menunggu Dahulu)' },
    { value: 'district_asc', label: isEn ? 'District (A - Z)' : 'Daerah (A - Z)' },
    { value: 'topic_asc', label: isEn ? 'Coaching Topic (A - Z)' : 'Topik Bimbingan (A - Z)' }
  ], isEn);

  const applicationsSortOptions: ToolbarSortOption[] = buildStandardSortOptions([
    { value: 'status_pending', label: isEn ? 'Status (Pending First)' : 'Status (Menunggu Dahulu)' },
    { value: 'session_date_asc', label: isEn ? 'Session Date (Earliest)' : 'Tarikh Sesi (Terawal)' },
    { value: 'district_asc', label: isEn ? 'District (A - Z)' : 'Daerah (A - Z)' }
  ], isEn);

  const endorsementsSortOptions: ToolbarSortOption[] = buildStandardSortOptions([
    { value: 'amount_desc', label: isEn ? 'Grant Amount (Highest)' : 'Jumlah Geran (Tertinggi)' },
    { value: 'district_asc', label: isEn ? 'District (A - Z)' : 'Daerah (A - Z)' }
  ], isEn);

  const logsSortOptions: ToolbarSortOption[] = buildStandardSortOptions([
    { value: 'session_desc', label: isEn ? 'Session Date (Newest)' : 'Tarikh Sesi (Terbaru)' },
    { value: 'progress_asc', label: isEn ? 'Pending Tasks First' : 'Tugasan Belum Selesai Dahulu' },
    { value: 'topic_asc', label: isEn ? 'Coaching Topic (A - Z)' : 'Topik Bimbingan (A - Z)' }
  ], isEn);

  // Modals state
  const [selectedMenteeForNotes, setSelectedMenteeForNotes] = useState<MentorshipRegistration | null>(null);
  const [actionPlanInput, setActionPlanInput] = useState('');
  const [mentorNotesInput, setMentorNotesInput] = useState('');
  const [meetLinkInput, setMeetLinkInput] = useState('');
  const [isSuccessToast, setIsSuccessToast] = useState<string | null>(null);

  // New slot modal
  const [isNewSlotModalOpen, setIsNewSlotModalOpen] = useState(false);
  const [newSlotDate, setNewSlotDate] = useState('');
  const [newSlotTime, setNewSlotTime] = useState('10:00 AM - 11:00 AM');
  const [newSlotMode, setNewSlotMode] = useState<'Bersemuka di Kampus' | 'Google Meet'>('Bersemuka di Kampus');

  // New Grant Endorsement Modal
  const [isNewEndorsementModalOpen, setIsNewEndorsementModalOpen] = useState(false);
  const [selectedEndorsementForView, setSelectedEndorsementForView] = useState<GrantEndorsementLetter | null>(null);
  const [activeEndorsementGrantId, setActiveEndorsementGrantId] = useState<string | null>(null);
  const [endorsementSubTab, setEndorsementSubTab] = useState<'pending_endorsement' | 'endorsed'>('pending_endorsement');
  const [selectedPendingGrantId, setSelectedPendingGrantId] = useState<string>('');
  const [grantReviewSearch, setGrantReviewSearch] = useState('');
  const [grantReviewDistrictFilter, setGrantReviewDistrictFilter] = useState<'all' | KelantanDistrict>('all');
  const [grantReviewTierFilter, setGrantReviewTierFilter] = useState<'all' | 'RM3,000' | 'RM5,000' | 'RM10,000'>('all');
  const [grantReviewSortPreset, setGrantReviewSortPreset] = useState<string>(DEFAULT_SORT_VALUE);
  const [showEndorsementTemplates, setShowEndorsementTemplates] = useState(false);
  const [newEndorsementJustification, setNewEndorsementJustification] = useState('');
  const [newEndorsementReadiness, setNewEndorsementReadiness] = useState('');
  const [isEndorsementConfirmed, setIsEndorsementConfirmed] = useState(false);
  const [revisionOpenGrantId, setRevisionOpenGrantId] = useState<string | null>(null);
  const [revisionDraftByGrant, setRevisionDraftByGrant] = useState<Record<string, string>>({});
  const [revisionBusyId, setRevisionBusyId] = useState<string | null>(null);

  const grantReviewSortOptions: ToolbarSortOption[] = buildStandardSortOptions([
    { value: 'amount_desc', label: isEn ? 'Grant Amount (Highest)' : 'Amaun Geran (Tertinggi)' },
    { value: 'district_asc', label: isEn ? 'District (A - Z)' : 'Daerah (A - Z)' }
  ], isEn);

  // Logbook Entry Modal (Create & Edit with dynamic task list)
  const createEmptyTaskDraft = (seedIndex = 0) => ({
    id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 7)}-${seedIndex}`,
    task: '',
    dueDate: '',
    completed: false
  });
  const [isNewLogModalOpen, setIsNewLogModalOpen] = useState(false);
  const [editingLogId, setEditingLogId] = useState<string | null>(null);
  const [newLogMenteeName, setNewLogMenteeName] = useState('');
  const [newLogBusinessName, setNewLogBusinessName] = useState('');
  const [newLogSessionDate, setNewLogSessionDate] = useState(() => toLocalIsoDate(new Date()));
  const [newLogTopic, setNewLogTopic] = useState('');
  const [newLogMinutes, setNewLogMinutes] = useState('');
  const [newLogTasks, setNewLogTasks] = useState<{ id: string; task: string; dueDate: string; completed: boolean }[]>(() => [
    createEmptyTaskDraft(1),
    createEmptyTaskDraft(2)
  ]);

  // Inline task editing & quick-add state in expanded logbook checklist
  const [editingInlineTask, setEditingInlineTask] = useState<{
    logId: string;
    taskId: string;
    task: string;
    dueDate: string;
  } | null>(null);
  const [inlineNewTaskDrafts, setInlineNewTaskDrafts] = useState<
    Record<string, { isOpen: boolean; task: string; dueDate: string }>
  >({});

  const { handleBackdropClick: handleEndorsementFormBackdropClick } = useModalDismiss(
    isNewEndorsementModalOpen,
    () => {
      setIsNewEndorsementModalOpen(false);
      setActiveEndorsementGrantId(null);
    }
  );
  const { handleBackdropClick: handleEndorsementViewBackdropClick } = useModalDismiss(
    Boolean(selectedEndorsementForView),
    () => setSelectedEndorsementForView(null)
  );
  const { handleBackdropClick: handleLogModalBackdropClick } = useModalDismiss(
    isNewLogModalOpen,
    () => {
      setIsNewLogModalOpen(false);
      setEditingLogId(null);
    }
  );
  const { handleBackdropClick: handleNotesBackdropClick } = useModalDismiss(
    Boolean(selectedMenteeForNotes),
    () => setSelectedMenteeForNotes(null)
  );
  const { handleBackdropClick: handleNewSlotBackdropClick } = useModalDismiss(
    isNewSlotModalOpen,
    () => setIsNewSlotModalOpen(false)
  );

  // Split-Pane & Workspace View States across Mentor Portal tabs
  const [selectedSessionId, setSelectedSessionId] = useState<string>('');
  const [mobileSessionOpen, setMobileSessionOpen] = useState(false);
  const [selectedMenteeKey, setSelectedMenteeKey] = useState<string>('');
  const [mobileMenteeOpen, setMobileMenteeOpen] = useState(false);
  const [menteeViewMode, setMenteeViewMode] = useState<'list' | 'cards'>('list');
  const [selectedLogId, setSelectedLogId] = useState<string>('');
  const [mobileLogOpen, setMobileLogOpen] = useState(false);
  const [selectedEndorsementId, setSelectedEndorsementId] = useState<string>('');
  const [mobileEndorsementOpen, setMobileEndorsementOpen] = useState(false);
  const [readinessFilterTab, setReadinessFilterTab] = useState<'all' | 'ready' | 'incomplete' | 'endorsed'>('all');
  const [mentorListViewMode, setMentorListViewMode] = useListViewMode('mentor_portal', 'split');
  const [sessionDrawerOpen, setSessionDrawerOpen] = useState(false);
  const [pendingGrantDrawerOpen, setPendingGrantDrawerOpen] = useState(false);
  const [endorsedDrawerOpen, setEndorsedDrawerOpen] = useState(false);
  const [logDrawerOpen, setLogDrawerOpen] = useState(false);
  const [isMentorBulkProcessing, setIsMentorBulkProcessing] = useState(false);

  // Mentee Directory & Grant Check Filter States
  const [menteeSearch, setMenteeSearch] = useState('');
  const [menteeDistrictFilter, setMenteeDistrictFilter] = useState<'all' | KelantanDistrict>('all');
  const [readinessSearch, setReadinessSearch] = useState('');
  const [selectedCheckMenteeKey, setSelectedCheckMenteeKey] = useState<string>('');
  const [grantChecks, setGrantChecks] = useState<MenteeGrantCheck[]>(() => {
    try {
      const saved = localStorage.getItem('kbelia_mentor_grant_checks_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return [];
  });
  const [draftGrantCheck, setDraftGrantCheck] = useState<{
    hasSsm: boolean;
    hasSalesRecord: boolean;
    attendedSession: boolean;
    productReady: boolean;
    notes: string;
  }>({
    hasSsm: false,
    hasSalesRecord: false,
    attendedSession: false,
    productReady: false,
    notes: ''
  });

  // Strictly scoped registrations, endorsements & logs for the authenticated mentor ONLY
  const mentorRegistrations = registrations.filter(r => r.mentorId === currentMentor.id);
  const mentorEndorsements = endorsements.filter(e => e.mentorId === currentMentor.id);
  const mentorLogs = logEntries.filter(l => l.mentorId === currentMentor.id);

  // Unified simple Mentee Directory combining registrations, businesses, logs, endorsements & grant checks
  const menteeDirectory = React.useMemo(() => {
    const map = new Map<
      string,
      {
        key: string;
        menteeName: string;
        businessName: string;
        category: string;
        district: KelantanDistrict;
        phone: string;
        ssmNumber: string;
        completedSessions: number;
        totalSessions: number;
        totalLogs: number;
        hasEndorsement: boolean;
        latestDate: string;
        latestTopic: string;
      }
    >();

    for (const reg of mentorRegistrations) {
      if (reg.status === 'cancelled') continue;
      const key = (reg.businessName || reg.entrepreneurName || reg.id).trim().toLowerCase();
      const matchedBiz = businesses.find(
        (b) =>
          (reg.applicantId && b.ownerId === reg.applicantId) ||
          b.businessName?.trim().toLowerCase() === reg.businessName?.trim().toLowerCase()
      );
      const existing = map.get(key);
      const isCompleted = reg.status === 'completed';

      if (!existing) {
        const logsCount = mentorLogs.filter(
          (l) => l.businessName?.trim().toLowerCase() === reg.businessName?.trim().toLowerCase()
        ).length;
        const endorsed = mentorEndorsements.some(
          (e) =>
            e.status === 'active' &&
            e.businessName?.trim().toLowerCase() === reg.businessName?.trim().toLowerCase()
        );
        map.set(key, {
          key,
          menteeName: reg.entrepreneurName,
          businessName: reg.businessName,
          category: reg.businessCategory || matchedBiz?.category || 'Umum',
          district: (reg.district || matchedBiz?.district || 'Kota Bharu') as KelantanDistrict,
          phone: reg.entrepreneurPhone || matchedBiz?.whatsapp || matchedBiz?.ownerPhone || '',
          ssmNumber: matchedBiz?.ssmNumber || '',
          completedSessions: isCompleted ? 1 : 0,
          totalSessions: 1,
          totalLogs: logsCount,
          hasEndorsement: endorsed,
          latestDate: reg.preferredDate || '',
          latestTopic: reg.topic || ''
        });
      } else {
        existing.totalSessions += 1;
        if (isCompleted) existing.completedSessions += 1;
        if (!existing.phone && (reg.entrepreneurPhone || matchedBiz?.whatsapp)) {
          existing.phone = reg.entrepreneurPhone || matchedBiz?.whatsapp || '';
        }
        if (!existing.ssmNumber && matchedBiz?.ssmNumber) {
          existing.ssmNumber = matchedBiz.ssmNumber;
        }
        if (reg.preferredDate && (!existing.latestDate || reg.preferredDate > existing.latestDate)) {
          existing.latestDate = reg.preferredDate;
          existing.latestTopic = reg.topic || existing.latestTopic;
        }
      }
    }

    return Array.from(map.values()).sort((a, b) => a.menteeName.localeCompare(b.menteeName));
  }, [mentorRegistrations, businesses, mentorLogs, mentorEndorsements]);

  const activeCheckMentee =
    menteeDirectory.find((m) => m.key === selectedCheckMenteeKey) || menteeDirectory[0] || null;

  useEffect(() => {
    if (!activeCheckMentee) return;
    const saved = grantChecks.find(
      (c) => c.mentorId === currentMentor.id && c.menteeKey === activeCheckMentee.key
    );
    if (saved) {
      setDraftGrantCheck({
        hasSsm: saved.hasSsm,
        hasSalesRecord: saved.hasSalesRecord,
        attendedSession: saved.attendedSession,
        productReady: saved.productReady,
        notes: saved.notes || ''
      });
    } else {
      setDraftGrantCheck({
        hasSsm: Boolean(activeCheckMentee.ssmNumber?.trim()),
        hasSalesRecord: false,
        attendedSession: activeCheckMentee.completedSessions > 0 || activeCheckMentee.totalLogs > 0,
        productReady: Boolean(activeCheckMentee.ssmNumber?.trim() && activeCheckMentee.completedSessions > 0),
        notes: ''
      });
    }
  }, [activeCheckMentee?.key, currentMentor.id, grantChecks]);

  const saveMenteeGrantCheck = (silent = false) => {
    if (!activeCheckMentee) return null;
    const record: MenteeGrantCheck = {
      id: `gchk-${currentMentor.id}-${activeCheckMentee.key.replace(/[^a-z0-9]/g, '-')}`,
      mentorId: currentMentor.id,
      menteeKey: activeCheckMentee.key,
      menteeName: activeCheckMentee.menteeName,
      businessName: activeCheckMentee.businessName,
      district: activeCheckMentee.district,
      hasSsm: draftGrantCheck.hasSsm,
      hasSalesRecord: draftGrantCheck.hasSalesRecord,
      attendedSession: draftGrantCheck.attendedSession,
      productReady: draftGrantCheck.productReady,
      notes: draftGrantCheck.notes.trim(),
      updatedAt: new Date().toISOString()
    };
    const next = [record, ...grantChecks.filter((c) => c.id !== record.id)];
    setGrantChecks(next);
    void saveMenteeGrantCheckRecord(record).catch(console.error);
    if (!silent) {
      triggerToast(
        isEn
          ? `Grant readiness check for ${activeCheckMentee.menteeName} saved.`
          : `Semakan geran untuk ${activeCheckMentee.menteeName} disimpan.`,
        'success'
      );
    }
    return record;
  };

  const statusOrderWeight = (status: MentorshipRegistration['status']) => {
    if (status === 'pending') return 0;
    if (status === 'confirmed') return 1;
    if (status === 'completed') return 2;
    return 3;
  };

  const uniqueMentorDistricts = Array.from(
    new Set(mentorRegistrations.map(r => r.district).filter(Boolean))
  ).sort() as KelantanDistrict[];

  // Overview table: matches search + filter + sort
  const baseOverviewRegistrations = mentorRegistrations.filter(r => {
    if (overviewStatusFilter !== 'all' && r.status !== overviewStatusFilter) return false;
    if (overviewDistrictFilter !== 'all' && r.district !== overviewDistrictFilter) return false;
    const q = overviewSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      r.entrepreneurName.toLowerCase().includes(q) ||
      r.businessName.toLowerCase().includes(q) ||
      r.topic.toLowerCase().includes(q) ||
      r.district.toLowerCase().includes(q)
    );
  });

  const overviewRegistrations =
    overviewSortPreset === 'table_column'
      ? [...baseOverviewRegistrations].sort((a, b) => {
          let cmp = 0;
          if (overviewSortBy === 'name') cmp = a.entrepreneurName.localeCompare(b.entrepreneurName);
          else if (overviewSortBy === 'district') cmp = a.district.localeCompare(b.district);
          else cmp = statusOrderWeight(a.status) - statusOrderWeight(b.status);
          return overviewSortDir === 'asc' ? cmp : -cmp;
        })
      : sortRecords(baseOverviewRegistrations, {
          sortBy: overviewSortPreset,
          getName: (r) => `${r.entrepreneurName || ''} ${r.businessName || ''}`.trim(),
          customCompare: (a, b, mode) => {
            if (mode === 'status_pending') return statusOrderWeight(a.status) - statusOrderWeight(b.status);
            if (mode === 'district_asc') return compareText(a.district, b.district);
            if (mode === 'topic_asc') return compareText(a.topic, b.topic);
            return null;
          }
        });

  // Permohonan Bimbingan: 'all' shows active (pending + confirmed); 'completed' shows completed
  const baseFilteredRegistrations = mentorRegistrations.filter(r => {
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      r.entrepreneurName.toLowerCase().includes(q) ||
      r.businessName.toLowerCase().includes(q) ||
      r.topic.toLowerCase().includes(q) ||
      r.district.toLowerCase().includes(q);

    const matchesStatus =
      statusFilter === 'all'
        ? r.status === 'pending' || r.status === 'confirmed'
        : r.status === statusFilter;
    const matchesMode = modeFilter === 'all' || normalizeMentorshipMode(r.mode) === modeFilter;

    return matchesSearch && matchesStatus && matchesMode;
  });

  const filteredRegistrations =
    applicationsSortPreset === 'table_column'
      ? [...baseFilteredRegistrations].sort((a, b) => {
          let cmp = 0;
          if (applicationsSortBy === 'name') cmp = a.entrepreneurName.localeCompare(b.entrepreneurName);
          else if (applicationsSortBy === 'date') cmp = (a.preferredDate || '').localeCompare(b.preferredDate || '');
          else cmp = statusOrderWeight(a.status) - statusOrderWeight(b.status);
          return applicationsSortDir === 'asc' ? cmp : -cmp;
        })
      : sortRecords(baseFilteredRegistrations, {
          sortBy: applicationsSortPreset,
          getName: (r) => `${r.entrepreneurName || ''} ${r.businessName || ''}`.trim(),
          customCompare: (a, b, mode) => {
            if (mode === 'status_pending') return statusOrderWeight(a.status) - statusOrderWeight(b.status);
            if (mode === 'session_date_asc') return getTimestampMs(a.preferredDate) - getTimestampMs(b.preferredDate);
            if (mode === 'district_asc') return compareText(a.district, b.district);
            return null;
          }
        });

  const baseEndorsements = mentorEndorsements.filter(e => {
    if (endorsementsGrantFilter !== 'all' && e.recommendedAmount !== endorsementsGrantFilter) return false;
    const q = endorsementsSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      e.menteeName.toLowerCase().includes(q) ||
      e.businessName.toLowerCase().includes(q) ||
      e.endorsementCode.toLowerCase().includes(q) ||
      e.district.toLowerCase().includes(q)
    );
  });

  const filteredEndorsements =
    endorsementsSortPreset === 'table_column'
      ? [...baseEndorsements].sort((a, b) => {
          const cmp =
            endorsementsSortBy === 'name'
              ? a.menteeName.localeCompare(b.menteeName)
              : (a.issuedAt || '').localeCompare(b.issuedAt || '');
          return endorsementsSortDir === 'asc' ? cmp : -cmp;
        })
      : sortRecords(baseEndorsements, {
          sortBy: endorsementsSortPreset,
          getName: (e) => `${e.menteeName || ''} ${e.businessName || ''}`.trim(),
          getModified: (e) => getModifiedTimestamp(e) || getTimestampMs(e.issuedAt),
          customCompare: (a, b, mode) => {
            if (mode === 'amount_desc') return parseNumericAmount(b.recommendedAmount) - parseNumericAmount(a.recommendedAmount);
            if (mode === 'district_asc') return compareText(a.district, b.district);
            return null;
          }
        });

  const baseLogs = mentorLogs.filter(l => {
    const totalTasks = l.actionItems?.length || 0;
    const doneTasks = l.actionItems?.filter(a => a.completed).length || 0;
    const allDone = totalTasks > 0 && doneTasks === totalTasks;
    if (logsStatusFilter === 'done' && !allDone) return false;
    if (logsStatusFilter === 'pending' && allDone) return false;
    const q = logsSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      l.menteeName.toLowerCase().includes(q) ||
      l.businessName.toLowerCase().includes(q) ||
      l.topic.toLowerCase().includes(q) ||
      l.sessionDate.toLowerCase().includes(q)
    );
  });

  const filteredLogs =
    logsSortPreset === 'table_column'
      ? [...baseLogs].sort((a, b) => {
          const cmp =
            logsSortBy === 'name'
              ? a.menteeName.localeCompare(b.menteeName)
              : (a.sessionDate || '').localeCompare(b.sessionDate || '');
          return logsSortDir === 'asc' ? cmp : -cmp;
        })
      : sortRecords(baseLogs, {
          sortBy: logsSortPreset,
          getName: (l) => `${l.menteeName || ''} ${l.businessName || ''}`.trim(),
          getModified: (l) => getModifiedTimestamp(l) || getTimestampMs(l.sessionDate),
          customCompare: (a, b, mode) => {
            if (mode === 'session_desc') return getTimestampMs(b.sessionDate) - getTimestampMs(a.sessionDate);
            if (mode === 'progress_asc') {
              const aPending = (a.actionItems?.filter(i => !i.completed).length || 0);
              const bPending = (b.actionItems?.filter(i => !i.completed).length || 0);
              return bPending - aPending;
            }
            if (mode === 'topic_asc') return compareText(a.topic, b.topic);
            return null;
          }
        });

  // Calculate statistics for this mentor
  const totalMentees = mentorRegistrations.length;
  const pendingCount = mentorRegistrations.filter(r => r.status === 'pending').length;
  const confirmedCount = mentorRegistrations.filter(r => r.status === 'confirmed').length;
  const totalEndorsementsCount = mentorEndorsements.length;
  const totalLogbookCount = mentorLogs.length;

  const getGrantTierValue = (g: GrantApplication): 'RM3,000' | 'RM5,000' | 'RM10,000' => {
    const raw = (g.grantAmount || g.amount || 'RM3,000').replace(/\s+/g, '');
    if (raw.includes('10,000') || raw.includes('10000')) return 'RM10,000';
    if (raw.includes('5,000') || raw.includes('5000')) return 'RM5,000';
    return 'RM3,000';
  };

  const activeYouthGrants = grantApplications.filter(g => g.status !== 'cancelled');
  const pendingMentorGrants = activeYouthGrants.filter(
    g => (g.status === 'pending' || g.status === 'revision_required') && !g.mentorEndorsed
  );
  const getGrantEndorsementMatch = (target: {
    applicantId?: string;
    name?: string;
    businessName?: string;
  }) => {
    const targetName = (target.name || '').trim().toLowerCase();
    const targetBiz = (target.businessName || '').trim().toLowerCase();
    const matchesTarget = (g: GrantApplication) =>
      Boolean(target.applicantId && g.applicantId && g.applicantId === target.applicantId) ||
      Boolean(targetBiz && (g.businessName || '').trim().toLowerCase() === targetBiz) ||
      Boolean(targetName && (g.applicantName || '').trim().toLowerCase() === targetName);

    const pendingGrant =
      activeYouthGrants.find(g => g.status === 'pending' && !g.mentorEndorsed && matchesTarget(g)) || null;
    if (pendingGrant) return { state: 'pending' as const, grant: pendingGrant };

    const revisionGrant =
      activeYouthGrants.find(g => g.status === 'revision_required' && !g.mentorEndorsed && matchesTarget(g)) || null;
    if (revisionGrant) return { state: 'revision_required' as const, grant: revisionGrant };

    const endorsedGrant =
      activeYouthGrants.find(g => Boolean(g.mentorEndorsed) && matchesTarget(g)) || null;
    if (endorsedGrant) return { state: 'endorsed' as const, grant: endorsedGrant };

    return { state: 'none' as const, grant: null };
  };
  const uniqueGrantReviewDistricts = Array.from(
    new Set(pendingMentorGrants.map(g => g.district).filter(Boolean))
  ).sort() as KelantanDistrict[];

  const baseYouthGrants = pendingMentorGrants.filter((g) => {
    if (grantReviewDistrictFilter !== 'all' && g.district !== grantReviewDistrictFilter) return false;
    if (grantReviewTierFilter !== 'all' && getGrantTierValue(g) !== grantReviewTierFilter) return false;
    const q = grantReviewSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      (g.applicantName || '').toLowerCase().includes(q) ||
      (g.businessName || '').toLowerCase().includes(q) ||
      (g.programTitle || '').toLowerCase().includes(q) ||
      (g.district || '').toLowerCase().includes(q) ||
      (g.businessCategory || '').toLowerCase().includes(q) ||
      (g.endorsementCode || '').toLowerCase().includes(q) ||
      (g.ssmNumber || '').toLowerCase().includes(q) ||
      (g.fundPurpose || '').toLowerCase().includes(q)
    );
  });

  const filteredYouthGrants = sortRecords(baseYouthGrants, {
    sortBy: grantReviewSortPreset,
    getName: (g) => `${g.applicantName || ''} ${g.businessName || ''}`.trim(),
    getModified: (g) => getModifiedTimestamp(g) || getTimestampMs(g.createdAt || g.updatedAt),
    customCompare: (a, b, mode) => {
      if (mode === 'amount_desc') {
        return parseNumericAmount(b.grantAmount || b.amount) - parseNumericAmount(a.grantAmount || a.amount);
      }
      if (mode === 'district_asc') {
        return compareText(a.district, b.district);
      }
      return null;
    }
  });

  // Unconditional pagination hooks across MentorPortal lists
  const overviewPagination = usePagination(
    overviewRegistrations,
    7,
    [overviewSearch, overviewStatusFilter, overviewDistrictFilter, overviewSortPreset, overviewSortBy, overviewSortDir, currentMentor.id],
    'mentor_overview'
  );
  const applicationsPagination = usePagination(
    filteredRegistrations,
    7,
    [searchQuery, statusFilter, modeFilter, applicationsSortPreset, applicationsSortBy, applicationsSortDir, currentMentor.id],
    'mentor_sessions'
  );
  const endorsementsPagination = usePagination(
    filteredEndorsements,
    7,
    [endorsementsSearch, endorsementsGrantFilter, endorsementsSortPreset, endorsementsSortBy, endorsementsSortDir, currentMentor.id, filteredEndorsements.length],
    'mentor_endorsed'
  );
  const logsPagination = usePagination(
    filteredLogs,
    7,
    [logsSearch, logsStatusFilter, logsSortPreset, logsSortBy, logsSortDir, currentMentor.id, filteredLogs.length],
    'mentor_logs'
  );
  const youthGrantsPagination = usePagination(
    filteredYouthGrants,
    5,
    [grantReviewSearch, grantReviewDistrictFilter, grantReviewTierFilter, grantReviewSortPreset, currentMentor.id, filteredYouthGrants.length],
    'mentor_pending_grants'
  );

  // Unconditional bulk selection hooks across MentorPortal lists
  const sessionsBulk = useBulkSelection(
    filteredRegistrations,
    applicationsPagination.paginatedItems,
    (r) => r.id,
    [searchQuery, statusFilter, modeFilter, applicationsSortPreset, currentSubTab]
  );
  const pendingGrantsBulk = useBulkSelection(
    filteredYouthGrants,
    youthGrantsPagination.paginatedItems,
    (g) => g.id,
    [grantReviewSearch, grantReviewDistrictFilter, grantReviewTierFilter, grantReviewSortPreset, endorsementSubTab, currentSubTab]
  );
  const endorsedBulk = useBulkSelection(
    filteredEndorsements,
    endorsementsPagination.paginatedItems,
    (e) => e.id,
    [endorsementsSearch, endorsementsGrantFilter, endorsementsSortPreset, endorsementSubTab, currentSubTab]
  );
  const logsBulk = useBulkSelection(
    filteredLogs,
    logsPagination.paginatedItems,
    (l) => l.id,
    [logsSearch, logsStatusFilter, logsSortPreset, currentSubTab]
  );

  const showToast = (msg: string) => {
    setIsSuccessToast(msg);
    setTimeout(() => setIsSuccessToast(null), 4000);
  };

  const handleOpenNotesModal = (mentee: MentorshipRegistration) => {
    setSelectedMenteeForNotes(mentee);
    setActionPlanInput(mentee.mentorActionPlan || '');
    setMentorNotesInput(mentee.notes || '');
    setMeetLinkInput(mentee.meetingLink || '');
  };

  const handleSaveNotes = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMenteeForNotes) return;

    const updated: MentorshipRegistration = {
      ...selectedMenteeForNotes,
      mentorActionPlan: actionPlanInput,
      notes: mentorNotesInput,
      meetingLink: meetLinkInput,
      status: selectedMenteeForNotes.status === 'pending' ? 'confirmed' : selectedMenteeForNotes.status
    };

    onUpdateRegistration(updated);
    emitAdminOrMentorNotification({
      title: isEn
        ? `Mentor Coaching Notes: ${selectedMenteeForNotes.entrepreneurName}`
        : `Nota Bimbingan Mentor: ${selectedMenteeForNotes.entrepreneurName}`,
      message: isEn
        ? `${currentMentor.name} has sent new coaching notes & action items (${selectedMenteeForNotes.topic}).`
        : `${currentMentor.name} telah menghantar nota bimbingan & cadangan tindakan baharu (${selectedMenteeForNotes.topic}).`,
      type: 'mentorship',
      senderRole: 'mentor',
      targetRole: 'youth',
      targetUserId: selectedMenteeForNotes.applicantId,
      sender: currentMentor.name,
      actionTab: 'merchant'
    });
    setSelectedMenteeForNotes(null);
    showToast(
      isEn
        ? 'Mentorship notes and action plan sent to the entrepreneur!'
        : 'Nota bimbingan & cadangan tindakan berjaya dihantar kepada usahawan!'
    );
  };

  const handleStatusChange = (mentee: MentorshipRegistration, newStatus: MentorshipRegistration['status']) => {
    const updated: MentorshipRegistration = {
      ...mentee,
      status: newStatus
    };
    onUpdateRegistration(updated);
    emitAdminOrMentorNotification({
      title: isEn
        ? newStatus === 'confirmed'
          ? `Mentor Session Confirmed: ${mentee.entrepreneurName}`
          : `Mentor Session Completed: ${mentee.entrepreneurName}`
        : newStatus === 'confirmed'
        ? `Sesi Mentor Disahkan: ${mentee.entrepreneurName}`
        : `Sesi Mentor Selesai: ${mentee.entrepreneurName}`,
      message: isEn
        ? `${currentMentor.name} updated the coaching session status to ${localizeMentorshipStatus(newStatus, language)}.`
        : `${currentMentor.name} telah mengemas kini status sesi bimbingan kepada ${newStatus === 'confirmed' ? 'Disahkan' : 'Selesai'}.`,
      type: 'mentorship',
      senderRole: 'mentor',
      targetRole: 'youth',
      targetUserId: mentee.applicantId,
      sender: currentMentor.name,
      actionTab: 'merchant'
    });
    showToast(
      isEn
        ? `Session status for ${mentee.entrepreneurName} updated to: ${localizeMentorshipStatus(newStatus, language)}`
        : `Status temujanji ${mentee.entrepreneurName} dikemas kini kepada: ${localizeMentorshipStatus(newStatus, language)}`
    );
  };

  const handleOpenCreateSlotWithPrefill = (prefillDate?: string, prefillTime?: string) => {
    if (prefillDate) setNewSlotDate(prefillDate);
    if (prefillTime) setNewSlotTime(prefillTime);
    setIsNewSlotModalOpen(true);
  };

  const handleDeletePublishedSlot = (slotId: string) => {
    const slotStorageKey = `kbelia_mentor_published_slots_${currentMentor.id}`;
    let existingLocal: PublishedMentorSlot[] = [];
    try {
      const raw = localStorage.getItem(slotStorageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) existingLocal = parsed;
      }
    } catch {
      // ignore
    }
    const merged = [...(currentMentor.publishedSlots || []), ...existingLocal].filter(
      (slot, idx, arr) =>
        slot &&
        slot.id !== slotId &&
        arr.findIndex((s) => s.id === slot.id || (s.date === slot.date && s.time === slot.time)) === idx
    );
    try {
      localStorage.setItem(slotStorageKey, JSON.stringify(merged));
    } catch {
      // ignore
    }
    const updatedMentor: MentorProfile = {
      ...currentMentor,
      publishedSlots: merged
    };
    void saveMentorProfileRecord(updatedMentor).catch(console.error);
    onUpdateMentor?.(updatedMentor);
    showToast(!isEn ? 'Slot bimbingan terbuka berjaya dipadam.' : 'Open mentorship slot removed.');
  };

  const getPlusDaysIso = (offsetDays: number) => {
    const dt = new Date();
    dt.setDate(dt.getDate() + offsetDays);
    return toLocalIsoDate(dt);
  };

  const persistUpdatedLogEntry = (
    logId: string,
    updater: (log: MentoringLogEntry) => MentoringLogEntry,
    toastMessage: string
  ) => {
    let targetUpdatedLog: MentoringLogEntry | null = null;
    const updated = logEntries.map(log => {
      if (log.id !== logId || log.mentorId !== currentMentor.id) return log;
      targetUpdatedLog = updater(log);
      return targetUpdatedLog;
    });
    saveLogEntries(updated);
    if (targetUpdatedLog) {
      void saveMentoringLogRecord(targetUpdatedLog).catch(console.error);
    }
    showToast(toastMessage);
  };

  // Toggle logbook task completion
  const handleToggleLogTask = (logId: string, taskId: string) => {
    persistUpdatedLogEntry(
      logId,
      (log) => ({
        ...log,
        updatedAt: new Date().toISOString(),
        actionItems: (log.actionItems || []).map(task =>
          task.id === taskId ? { ...task, completed: !task.completed } : task
        )
      }),
      isEn ? 'Mentee action item status updated!' : 'Status semakan tugasan usahawan dikemaskini!'
    );
  };

  const handleStartInlineTaskEdit = (
    logId: string,
    task: { id: string; task: string; dueDate: string }
  ) => {
    setEditingInlineTask({
      logId,
      taskId: task.id,
      task: task.task,
      dueDate: task.dueDate || ''
    });
  };

  const handleSaveInlineTaskEdit = () => {
    if (!editingInlineTask) return;
    const trimmedTask = editingInlineTask.task.trim();
    if (!trimmedTask) {
      triggerToast(
        isEn ? 'Please enter a task description before saving.' : 'Sila masukkan penerangan tugasan sebelum menyimpan.',
        'error'
      );
      return;
    }
    const { logId, taskId, dueDate } = editingInlineTask;
    persistUpdatedLogEntry(
      logId,
      (log) => ({
        ...log,
        updatedAt: new Date().toISOString(),
        actionItems: (log.actionItems || []).map(item =>
          item.id === taskId
            ? { ...item, task: trimmedTask, dueDate: dueDate || item.dueDate || getPlusDaysIso(7) }
            : item
        )
      }),
      isEn ? 'Action item updated!' : 'Tugasan berjaya dikemaskini!'
    );
    setEditingInlineTask(null);
  };

  const handleDeleteInlineTask = (logId: string, taskId: string) => {
    if (editingInlineTask?.logId === logId && editingInlineTask?.taskId === taskId) {
      setEditingInlineTask(null);
    }
    persistUpdatedLogEntry(
      logId,
      (log) => ({
        ...log,
        updatedAt: new Date().toISOString(),
        actionItems: (log.actionItems || []).filter(item => item.id !== taskId)
      }),
      isEn ? 'Action item removed.' : 'Tugasan berjaya dipadam.'
    );
  };

  const handleOpenInlineNewTask = (logId: string) => {
    setInlineNewTaskDrafts(prev => ({
      ...prev,
      [logId]: {
        isOpen: true,
        task: prev[logId]?.task || '',
        dueDate: prev[logId]?.dueDate || ''
      }
    }));
  };

  const handleSaveInlineNewTask = (logId: string) => {
    const draft = inlineNewTaskDrafts[logId];
    const trimmedTask = draft?.task.trim() || '';
    if (!trimmedTask) {
      triggerToast(isEn ? 'Please enter a new task description.' : 'Sila masukkan penerangan tugasan baharu.', 'error');
      return;
    }
    const targetLog = logEntries.find(l => l.id === logId && l.mentorId === currentMentor.id);
    if (targetLog && (targetLog.actionItems?.length || 0) >= 30) {
      triggerToast(
        isEn ? 'Maximum of 30 action items per session record reached.' : 'Maksimum 30 tugasan bagi setiap rekod sesi telah dicapai.',
        'warning'
      );
      return;
    }
    const newTaskItem = {
      id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      task: trimmedTask,
      completed: false,
      dueDate: draft?.dueDate || getPlusDaysIso(7)
    };
    persistUpdatedLogEntry(
      logId,
      (log) => ({
        ...log,
        updatedAt: new Date().toISOString(),
        actionItems: [...(log.actionItems || []), newTaskItem]
      }),
      isEn ? 'New action item added!' : 'Tugasan baharu berjaya ditambah!'
    );
    setInlineNewTaskDrafts(prev => ({
      ...prev,
      [logId]: { isOpen: false, task: '', dueDate: '' }
    }));
  };

  const activeEndorsementGrant = React.useMemo(
    () => (activeEndorsementGrantId ? grantApplications.find(g => g.id === activeEndorsementGrantId) || null : null),
    [activeEndorsementGrantId, grantApplications]
  );

  const openEndorseGrantModal = (grant: GrantApplication) => {
    if (!grant || !grant.id) {
      triggerToast(
        isEn
          ? 'Please select a valid youth grant application.'
          : 'Sila pilih permohonan geran belia yang sah.',
        'warning'
      );
      return;
    }
    if (grant.mentorEndorsed) {
      triggerToast(
        isEn
          ? 'This grant application has already been endorsed.'
          : 'Permohonan geran ini sudah pun disokong.',
        'info'
      );
      return;
    }
    if (grant.status === 'revision_required') {
      triggerToast(
        isEn
          ? 'Awaiting youth revision before mentor endorsement can be issued.'
          : 'Menunggu belia mengemas kini permohonan terlebih dahulu sebelum perakuan boleh dibuat.',
        'warning'
      );
      return;
    }
    if (grant.status !== 'pending') {
      triggerToast(
        isEn
          ? 'Only pending grant applications submitted by youth can be endorsed.'
          : 'Hanya permohonan geran belia berstatus Menunggu Semakan boleh disokong.',
        'warning'
      );
      return;
    }

    setActiveEndorsementGrantId(grant.id);
    setNewEndorsementJustification('');
    setNewEndorsementReadiness('');
    setShowEndorsementTemplates(false);
    setIsEndorsementConfirmed(false);
    setIsNewEndorsementModalOpen(true);
  };

  const handleRequestGrantRevision = async (grant: GrantApplication) => {
    const feedback = (revisionDraftByGrant[grant.id] || '').trim();
    if (!feedback) {
      triggerToast(
        isEn
          ? 'Enter a short correction note for the entrepreneur.'
          : 'Masukkan catatan ringkas pembetulan untuk usahawan.',
        'warning'
      );
      return;
    }
    setRevisionBusyId(grant.id);
    try {
      await requestGrantRevision(grant.id, feedback, grant);
      if (grant.applicantId) {
        emitAdminOrMentorNotification({
          title: isEn
            ? `Grant Revision Needed: ${grant.businessName}`
            : `Kemaskini Geran Diperlukan: ${grant.businessName}`,
          message: feedback,
          type: 'grant',
          senderRole: 'mentor',
          targetRole: 'youth',
          targetUserId: grant.applicantId,
          sender: currentMentor.name,
          actionTab: 'ceed'
        });
      }
      setRevisionOpenGrantId(null);
      onRefresh?.();
      showToast(
        isEn
          ? 'Revision request sent to applicant.'
          : 'Permintaan kemaskini dihantar kepada pemohon.'
      );
    } catch {
      triggerToast(
        isEn ? 'Failed to send revision request.' : 'Gagal menghantar permintaan kemaskini.',
        'error'
      );
    } finally {
      setRevisionBusyId(null);
    }
  };

  // Issue Grant Endorsement (strictly linked to a real pending youth grant application)
  const handleCreateGrantEndorsement = async (e: React.FormEvent) => {
    e.preventDefault();
    const linkedGrant = activeEndorsementGrant;
    if (!linkedGrant || !linkedGrant.id) {
      triggerToast(
        isEn
          ? 'Endorsement must be linked to a real grant application submitted by youth.'
          : 'Perakuan wajib dipautkan kepada permohonan geran sebenar yang dihantar oleh belia.',
        'error'
      );
      return;
    }
    if (linkedGrant.mentorEndorsed) {
      triggerToast(
        isEn
          ? 'This grant application has already been endorsed.'
          : 'Permohonan geran ini sudah pun mempunyai perakuan mentor.',
        'warning'
      );
      return;
    }
    if (linkedGrant.status !== 'pending') {
      triggerToast(
        isEn
          ? 'Only pending grant applications can be endorsed.'
          : 'Hanya permohonan geran berstatus Menunggu Semakan boleh diberi perakuan.',
        'warning'
      );
      return;
    }
    if (!newEndorsementJustification.trim()) {
      triggerToast(
        isEn
          ? 'Please enter the endorsement justification.'
          : 'Sila lengkapkan ulasan justifikasi perakuan.',
        'error'
      );
      return;
    }
    if (!isEndorsementConfirmed) {
      triggerToast(
        isEn
          ? 'Please tick the mentor professional integrity declaration box.'
          : 'Sila tandakan kotak perakuan integriti profesional mentor.',
        'warning'
      );
      return;
    }

    const matchedMentee = mentorRegistrations.find(
      r =>
        (linkedGrant.applicantId && r.applicantId === linkedGrant.applicantId) ||
        r.entrepreneurName.toLowerCase() === (linkedGrant.applicantName || '').trim().toLowerCase() ||
        r.businessName.toLowerCase() === (linkedGrant.businessName || '').trim().toLowerCase()
    );

    const currentYear = new Date().getFullYear();
    const uniqueCode = `PERAKUAN-KBELIA-${currentYear}-${Math.floor(1000 + Math.random() * 9000)}`;
    const applicantName = (linkedGrant.applicantName || '').trim();
    const businessName = (linkedGrant.businessName || '').trim();
    const lockedAmount = (linkedGrant.grantAmount || linkedGrant.amount || '').trim();
    const lockedProgramTitle = (linkedGrant.programTitle || '').trim();

    const newEndorsement: GrantEndorsementLetter = {
      id: `end-${Date.now()}`,
      endorsementCode: uniqueCode,
      grantApplicationId: linkedGrant.id,
      mentorId: currentMentor.id,
      mentorName: currentMentor.name,
      mentorAgency: currentMentor.agency,
      mentorDesignation: currentMentor.title,
      menteeId: linkedGrant.applicantId || matchedMentee?.applicantId || '',
      menteeName: applicantName,
      menteePhone: linkedGrant.applicantPhone || matchedMentee?.entrepreneurPhone || '',
      businessName,
      businessCategory: linkedGrant.businessCategory || 'Makanan & Minuman (F&B)',
      district: (linkedGrant.district as KelantanDistrict) || 'Kota Bharu',
      recommendedAmount: lockedAmount,
      grantProgramTitle: lockedProgramTitle,
      justification: newEndorsementJustification.trim(),
      businessReadinessRemark:
        newEndorsementReadiness.trim() ||
        (isEn
          ? 'Professionally assessed during Entrepreneur Hub mentoring session.'
          : 'Telah dinilai secara profesional dalam sesi bimbingan mentor Hab Usahawan.'),
      issuedAt: new Date().toISOString().split('T')[0],
      status: 'active'
    };

    try {
      await saveGrantEndorsementRecord(newEndorsement);
    } catch (err) {
      console.error('Failed to save grant endorsement:', err);
      triggerToast(
        isEn
          ? 'Failed to save endorsement. Verify the grant application is still pending.'
          : 'Gagal menyimpan perakuan. Pastikan permohonan geran masih berstatus Menunggu Semakan.',
        'error'
      );
      return;
    }

    saveEndorsements([newEndorsement, ...endorsements]);

    try {
      await endorseGrantApplicationRecord(
        linkedGrant.id,
        newEndorsement,
        newEndorsement.justification,
        linkedGrant
      );
    } catch (err) {
      console.error('Failed to update grant endorsement status:', err);
    }

    const targetYouthId = linkedGrant.applicantId || matchedMentee?.applicantId;
    if (targetYouthId) {
      emitAdminOrMentorNotification({
        title: isEn
          ? `Mentor Support Approved (${newEndorsement.recommendedAmount})`
          : `Sokongan Mentor Diluluskan (${newEndorsement.recommendedAmount})`,
        message: isEn
          ? `${currentMentor.name} confirmed support & generated an Endorsement Letter (${uniqueCode}) for ${businessName}. Application is now ready for Admin approval.`
          : `${currentMentor.name} telah mengesahkan sokongan & menjana Surat Perakuan (${uniqueCode}) bagi ${businessName}. Permohonan kini sedia untuk kelulusan Pentadbir.`,
        type: 'grant',
        senderRole: 'mentor',
        targetRole: 'youth',
        targetUserId: targetYouthId,
        sender: currentMentor.name,
        actionTab: 'merchant'
      });
    }

    emitAdminOrMentorNotification({
      title: isEn
        ? `Grant Endorsed by Mentor: ${businessName}`
        : `Geran Disokong Mentor: ${businessName}`,
      message: isEn
        ? `${currentMentor.name} endorsed ${newEndorsement.grantProgramTitle} (${uniqueCode}). Ready for final Admin review and approval.`
        : `${currentMentor.name} telah menyokong permohonan ${newEndorsement.grantProgramTitle} (${uniqueCode}). Sedia untuk semakan & kelulusan akhir Pentadbir.`,
      type: 'grant',
      senderRole: 'mentor',
      targetRole: 'admin',
      targetUserId: '',
      sender: currentMentor.name,
      actionTab: 'admin'
    });

    onRefresh?.();
    setIsNewEndorsementModalOpen(false);
    setActiveEndorsementGrantId(null);
    setEndorsementSubTab('endorsed');
    setSelectedEndorsementId(newEndorsement.id);
    setSelectedEndorsementForView(newEndorsement);
    setMobileEndorsementOpen(true);
    showToast(
      isEn
        ? `Mentor Support & Endorsement Letter ${uniqueCode} generated!`
        : `Sokongan Mentor & Surat Perakuan ${uniqueCode} berjaya dijana!`
    );

    // Reset form
    setNewEndorsementJustification('');
    setNewEndorsementReadiness('');
    setIsEndorsementConfirmed(false);
  };

  const openCreateLogFromTemplate = (
    template: ReturnType<typeof getLogbookQuickTemplates>[number],
    menteeName = '',
    businessName = ''
  ) => {
    setEditingLogId(null);
    setNewLogMenteeName(menteeName);
    setNewLogBusinessName(businessName);
    setNewLogSessionDate(toLocalIsoDate(new Date()));
    setNewLogTopic(template.topic);
    setNewLogMinutes(template.minutes);
    setNewLogTasks(
      template.tasks.map((t, idx) => ({
        id: `act-${Date.now()}-${idx + 1}`,
        task: t,
        dueDate: getPlusDaysIso((idx + 1) * 7),
        completed: false
      }))
    );
    setIsNewLogModalOpen(true);
  };

  const openCreateLogModal = () => {
    setEditingLogId(null);
    setNewLogMenteeName('');
    setNewLogBusinessName('');
    setNewLogSessionDate(toLocalIsoDate(new Date()));
    setNewLogTopic('');
    setNewLogMinutes('');
    setNewLogTasks([createEmptyTaskDraft(1), createEmptyTaskDraft(2)]);
    setIsNewLogModalOpen(true);
  };

  const openCreateLogForMentee = (menteeName: string, businessName: string) => {
    setEditingLogId(null);
    setNewLogMenteeName(menteeName);
    setNewLogBusinessName(businessName);
    setNewLogSessionDate(toLocalIsoDate(new Date()));
    setNewLogTopic('');
    setNewLogMinutes('');
    setNewLogTasks([createEmptyTaskDraft(1), createEmptyTaskDraft(2)]);
    handleSubTabChange('logbook');
    setIsNewLogModalOpen(true);
  };

  const openEditLogModal = (log: MentoringLogEntry) => {
    setEditingLogId(log.id);
    setNewLogMenteeName(log.menteeName || '');
    setNewLogBusinessName(log.businessName || '');
    setNewLogSessionDate(log.sessionDate || toLocalIsoDate(new Date()));
    setNewLogTopic(log.topic || '');
    setNewLogMinutes(log.minutes || '');
    setNewLogTasks(
      log.actionItems && log.actionItems.length > 0
        ? log.actionItems.map((item) => ({
            id: item.id,
            task: item.task,
            dueDate: item.dueDate || '',
            completed: Boolean(item.completed)
          }))
        : [createEmptyTaskDraft(1)]
    );
    setIsNewLogModalOpen(true);
  };

  const handleAddModalTaskRow = () => {
    if (newLogTasks.length >= 30) {
      triggerToast(
        isEn ? 'Maximum of 30 action items per session record reached.' : 'Maksimum 30 tugasan bagi setiap rekod sesi telah dicapai.',
        'warning'
      );
      return;
    }
    setNewLogTasks(prev => [...prev, createEmptyTaskDraft(prev.length + 1)]);
  };

  const handleUpdateModalTaskRow = (
    taskId: string,
    patch: Partial<{ task: string; dueDate: string; completed: boolean }>
  ) => {
    setNewLogTasks(prev =>
      prev.map(item => (item.id === taskId ? { ...item, ...patch } : item))
    );
  };

  const handleRemoveModalTaskRow = (taskId: string) => {
    setNewLogTasks(prev => prev.filter(item => item.id !== taskId));
  };

  // Create or Update Logbook Entry
  const handleSaveLogEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLogMenteeName.trim() || !newLogBusinessName.trim() || !newLogTopic.trim() || !newLogMinutes.trim()) {
      triggerToast(
        isEn
          ? 'Please enter youth name, business name, topic, and session minutes.'
          : 'Sila lengkapkan nama usahawan, nama perniagaan, topik dan minit bimbingan.',
        'error'
      );
      return;
    }

    const actions = newLogTasks
      .filter(item => item.task.trim().length > 0)
      .slice(0, 30)
      .map((item, index) => ({
        id: item.id || `act-${Date.now()}-${index + 1}`,
        task: item.task.trim(),
        completed: Boolean(item.completed),
        dueDate: item.dueDate || getPlusDaysIso((index + 1) * 7)
      }));

    if (editingLogId) {
      let updatedEntry: MentoringLogEntry | null = null;
      const updatedList = logEntries.map(log => {
        if (log.id !== editingLogId || log.mentorId !== currentMentor.id) return log;
        updatedEntry = {
          ...log,
          menteeName: newLogMenteeName.trim(),
          businessName: newLogBusinessName.trim(),
          sessionDate: newLogSessionDate || log.sessionDate || toLocalIsoDate(new Date()),
          topic: newLogTopic.trim(),
          minutes: newLogMinutes.trim(),
          actionItems: actions,
          updatedAt: new Date().toISOString()
        };
        return updatedEntry;
      });
      saveLogEntries(updatedList);
      if (updatedEntry) {
        void saveMentoringLogRecord(updatedEntry).catch(console.error);
      }
      setSelectedLogId(editingLogId);
      setIsNewLogModalOpen(false);
      setEditingLogId(null);
      showToast(isEn ? 'Coaching session record & tasks updated!' : 'Rekod sesi bimbingan & tugasan berjaya dikemaskini!');
      return;
    }

    const nowIso = new Date().toISOString();
    const newEntry: MentoringLogEntry = {
      id: `log-${Date.now()}`,
      mentorId: currentMentor.id,
      menteeName: newLogMenteeName.trim(),
      businessName: newLogBusinessName.trim(),
      sessionDate: newLogSessionDate || toLocalIsoDate(new Date()),
      topic: newLogTopic.trim(),
      minutes: newLogMinutes.trim(),
      actionItems: actions,
      createdAt: nowIso,
      updatedAt: nowIso
    };

    saveLogEntries([newEntry, ...logEntries]);
    void saveMentoringLogRecord(newEntry).catch(console.error);
    setSelectedLogId(newEntry.id);
    setIsNewLogModalOpen(false);
    showToast(isEn ? 'Coaching session record saved!' : 'Rekod sesi bimbingan berjaya disimpan!');
  };

  const handleDeleteLogEntry = (log: MentoringLogEntry) => {
    confirmDelete({
      title: isEn ? 'Delete Coaching Session Record?' : 'Padam Rekod Sesi Bimbingan?',
      itemName: `${log.menteeName} - ${log.topic}`,
      itemType: isEn ? 'Mentor Session Record' : 'Rekod Sesi Mentor',
      description: isEn
        ? 'All discussion minutes and follow-up action items under this session record will be permanently deleted.'
        : 'Semua minit perbincangan dan senarai tugasan di bawah rekod sesi ini akan dipadamkan secara kekal.',
      confirmLabel: isEn ? 'Delete Record' : 'Padam Rekod',
      onConfirm: async () => {
        saveLogEntries(logEntries.filter(item => item.id !== log.id));
        if (editingInlineTask?.logId === log.id) {
          setEditingInlineTask(null);
        }
        setInlineNewTaskDrafts(prev => {
          const next = { ...prev };
          delete next[log.id];
          return next;
        });
        await deleteMentoringLogRecord(log.id);
        showToast(isEn ? 'Coaching session record deleted.' : 'Rekod sesi bimbingan berjaya dipadam.');
      }
    });
  };

  const handleBulkSessionStatus = async (nextStatus: 'confirmed' | 'completed') => {
    const targets = sessionsBulk.selectedItems.filter((r) => r.status !== nextStatus);
    if (targets.length === 0) return;
    setIsMentorBulkProcessing(true);
    try {
      const { succeeded, failed } = await runBulkChunked(targets, async (mentee) => {
        handleStatusChange(mentee, nextStatus);
      });
      sessionsBulk.clearSelection();
      showToast(
        isEn
          ? `${succeeded} session(s) updated to ${localizeMentorshipStatus(nextStatus, language)}${failed > 0 ? `, ${failed} failed` : ''}.`
          : `${succeeded} sesi dikemas kini kepada ${localizeMentorshipStatus(nextStatus, language)}${failed > 0 ? `, ${failed} gagal` : ''}.`
      );
    } finally {
      setIsMentorBulkProcessing(false);
    }
  };

  const handleBulkExportSessionsCsv = () => {
    const rows = sessionsBulk.selectedItems.map((r) => [
      r.entrepreneurName,
      r.businessName,
      r.district,
      r.topic,
      r.preferredDate || '',
      r.preferredTime || '',
      r.meetingLink ? 'Google Meet' : r.mode,
      localizeMentorshipStatus(r.status, language)
    ]);
    exportRowsToCsv(
      `sesi_mentor_${new Date().toISOString().slice(0, 10)}.csv`,
      ['Usahawan', 'Perniagaan', 'Daerah', 'Topik', 'Tarikh', 'Masa', 'Mod', 'Status'],
      rows
    );
    showToast(
      isEn ? `Exported ${rows.length} session(s) to CSV.` : `${rows.length} sesi dieksport ke CSV.`
    );
  };

  const handleBulkExportPendingGrantsCsv = () => {
    const rows = pendingGrantsBulk.selectedItems.map((g) => [
      g.businessName,
      g.applicantName,
      g.district || '',
      g.programTitle,
      g.grantAmount || g.amount || '',
      g.status
    ]);
    exportRowsToCsv(
      `geran_perlu_sokongan_${new Date().toISOString().slice(0, 10)}.csv`,
      ['Perniagaan', 'Pemohon', 'Daerah', 'Program', 'Nilai', 'Status'],
      rows
    );
    showToast(
      isEn ? `Exported ${rows.length} grant application(s) to CSV.` : `${rows.length} permohonan geran dieksport ke CSV.`
    );
  };

  const handleBulkExportEndorsedCsv = () => {
    const rows = endorsedBulk.selectedItems.map((e) => [
      e.endorsementCode,
      e.menteeName,
      e.businessName,
      e.district,
      e.recommendedAmount,
      e.issuedAt
    ]);
    exportRowsToCsv(
      `surat_sokongan_mentor_${new Date().toISOString().slice(0, 10)}.csv`,
      ['Kod Perakuan', 'Usahawan', 'Perniagaan', 'Daerah', 'Jumlah Disyorkan', 'Tarikh Keluar'],
      rows
    );
    showToast(
      isEn ? `Exported ${rows.length} endorsement letter(s) to CSV.` : `${rows.length} surat perakuan dieksport ke CSV.`
    );
  };

  const handleBulkExportLogsCsv = () => {
    const rows = logsBulk.selectedItems.map((l) => {
      const total = l.actionItems?.length || 0;
      const done = l.actionItems?.filter((a) => a.completed).length || 0;
      return [l.sessionDate, l.menteeName, l.businessName, l.topic, `${done}/${total}`, l.minutes || ''];
    });
    exportRowsToCsv(
      `rekod_sesi_mentor_${new Date().toISOString().slice(0, 10)}.csv`,
      ['Tarikh', 'Usahawan', 'Perniagaan', 'Topik', 'Tugasan Selesai', 'Ringkasan'],
      rows
    );
    showToast(
      isEn ? `Exported ${rows.length} session log(s) to CSV.` : `${rows.length} rekod sesi dieksport ke CSV.`
    );
  };

  const handleBulkDeleteLogs = () => {
    const targets = logsBulk.selectedItems;
    if (targets.length === 0) return;
    confirmDelete({
      itemName: isEn ? `${targets.length} selected session logs` : `${targets.length} rekod sesi dipilih`,
      itemType: isEn ? 'Session Logs' : 'Rekod Sesi Mentor',
      confirmLabel: isEn ? 'Delete Selected' : 'Padam Dipilih',
      onConfirm: async () => {
        setIsMentorBulkProcessing(true);
        try {
          const deleteIds = new Set(targets.map((t) => t.id));
          saveLogEntries(logEntries.filter((item) => !deleteIds.has(item.id)));
          const { succeeded, failed } = await runBulkChunked(targets, async (l) => {
            await deleteMentoringLogRecord(l.id);
          });
          logsBulk.clearSelection();
          showToast(
            isEn
              ? `${succeeded} session log(s) deleted${failed > 0 ? `, ${failed} failed` : ''}.`
              : `${succeeded} rekod sesi dipadam${failed > 0 ? `, ${failed} gagal` : ''}.`
          );
        } finally {
          setIsMentorBulkProcessing(false);
        }
      }
    });
  };

  // Security Barrier: Strictly Mentor ONLY (Zero Cross-Portal Access)
  if (!isMentor) {
    return (
      <div className="py-8 px-2 sm:px-4 w-full animate-in fade-in duration-300">
        <div className={`rounded-3xl p-6 sm:p-10 border backdrop-blur-xs text-center space-y-6 ${mentorTheme.surfaceClass}`}>
          <div className={`w-16 h-16 rounded-2xl border flex items-center justify-center mx-auto ${mentorTheme.surfaceMutedClass} ${mentorTheme.dividerClass} ${mentorTheme.accentTextClass}`}>
            <GraduationCap className="w-8 h-8" />
          </div>

          <div className="max-w-xl mx-auto space-y-2">
            <p className={`text-xs font-semibold kbelia-small-caps ${mentorTheme.accentTextClass}`}>
              {isEn ? 'Exclusive Mentor Role Access' : 'Akses Eksklusif Peranan Mentor'}
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-[#F1F6FA] tracking-tight">
              {isEn ? 'Mentor Coaching Portal' : 'Portal Bimbingan Mentor'}
            </h2>
            <p className="text-[0.9375rem] text-slate-600 dark:text-slate-300 leading-relaxed">
              {isEn ? (
                <>
                  This workspace is exclusively for <strong>Registered Internal Mentors &amp; Industry Experts</strong> to manage entrepreneur coaching sessions, share follow-up notes, and issue official grant support letters.
                </>
              ) : (
                <>
                  Bahagian ini disediakan untuk <strong>Mentor Dalaman &amp; Pakar Industri Berdaftar</strong> menguruskan sesi bimbingan usahawan, berkongsi nota susulan, serta mengeluarkan surat sokongan rasmi.
                </>
              )}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => openLoginModal('mentor')}
              className={`w-full sm:w-auto px-6 py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer ${mentorTheme.primaryButtonClass}`}
            >
              <GraduationCap className="w-4 h-4" />
              <span>{isEn ? 'Mentor Sign In' : 'Log Masuk Mentor'}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full space-y-3.5 animate-in fade-in duration-300 pb-2">
      
      {/* Toast Notification */}
      {isSuccessToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-emerald-700 text-white px-5 py-3 rounded-2xl shadow-xl flex items-center gap-3 border border-emerald-500 animate-in slide-in-from-bottom-3 duration-200">
          <CheckCircle2 className="w-5 h-5 text-white" />
          <span className="text-sm font-semibold">{isSuccessToast}</span>
          <button onClick={() => setIsSuccessToast(null)} className="text-white/80 hover:text-white ml-2">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 1. MENTOR PORTAL HEADER: KBelia Editorial Hero */}
      {(() => {
        const mentorDisplayName = currentMentor?.name || userProfile?.fullName || 'Prof. Madya Dr. Wan Azhar';
        const currentMentorHeader = getMentorHeaderParts(currentSubTab, !isEn);

        return (
          <DashboardHeroBanner
            role="mentor"
            bannerUrl={userProfile?.bannerUrl || ''}
            kicker={<span>{!isEn ? 'Seluruh Negeri Kelantan' : 'Across Kelantan'}</span>}
            titlePrefix={currentMentorHeader.prefix}
            titleAccent={currentMentorHeader.accent}
            greetingName={mentorDisplayName}
          />
        );
      })()}

      {/* ===================================================================== */}
      {/* TAB 0: RINGKASAN EKSEKUTIF (BENTO SAAS COMMAND CENTER)                */}
      {/* ===================================================================== */}
      {currentSubTab === 'overview' && (() => {
        // District breakdown for Recharts BarChart: combine real mentor data with starter Kelantan baseline
        const STARTER_MENTOR_DISTRICTS: { key: string; short: string; sesi: number; perakuan: number }[] = [
          { key: 'Kota Bharu', short: 'K. Bharu', sesi: 3, perakuan: 2 },
          { key: 'Bachok', short: 'Bachok', sesi: 2, perakuan: 1 },
          { key: 'Pasir Mas', short: 'P. Mas', sesi: 2, perakuan: 1 },
          { key: 'Tumpat', short: 'Tumpat', sesi: 1, perakuan: 1 },
          { key: 'Machang', short: 'Machang', sesi: 1, perakuan: 1 },
          { key: 'Pasir Puteh', short: 'P. Puteh', sesi: 1, perakuan: 0 },
          { key: 'Jeli', short: 'Jeli', sesi: 1, perakuan: 1 },
          { key: 'Tanah Merah', short: 'T. Merah', sesi: 1, perakuan: 0 }
        ];
        const shortDistrictLabel = (d: string) =>
          d === 'Kota Bharu' ? 'K. Bharu'
            : d === 'Tanah Merah' ? 'T. Merah'
            : d === 'Pasir Puteh' ? 'P. Puteh'
            : d === 'Pasir Mas' ? 'P. Mas'
            : d === 'Kuala Krai' ? 'K. Krai'
            : d === 'Gua Musang' ? 'G. Musang'
            : d;

        const districtMap = new Map<string, { district: string; fullName: string; sesi: number; perakuan: number }>();
        mentorRegistrations.forEach(r => {
          const key = r.district || 'Kota Bharu';
          const curr = districtMap.get(key) || { district: shortDistrictLabel(key), fullName: key, sesi: 0, perakuan: 0 };
          curr.sesi += 1;
          districtMap.set(key, curr);
        });
        mentorEndorsements.forEach(e => {
          const key = e.district || 'Kota Bharu';
          const curr = districtMap.get(key) || { district: shortDistrictLabel(key), fullName: key, sesi: 0, perakuan: 0 };
          curr.perakuan += 1;
          districtMap.set(key, curr);
        });
        // Merge starter sample baseline so mentors with sparse/zero personal records still get a rich comparative bar chart
        STARTER_MENTOR_DISTRICTS.forEach(base => {
          const existing = districtMap.get(base.key);
          if (!existing) {
            districtMap.set(base.key, {
              district: base.short,
              fullName: base.key,
              sesi: base.sesi,
              perakuan: base.perakuan
            });
          } else {
            if (existing.sesi === 0) existing.sesi = base.sesi;
            if (existing.perakuan === 0) existing.perakuan = base.perakuan;
          }
        });
        const mentorChartData = Array.from(districtMap.values()).slice(0, 6);

        // Grant endorsement tier breakdown (RM3,000 / RM5,000 / RM10,000) for RoleDonutCard
        const activeEndorsementsList = mentorEndorsements.filter((e) => e.status === 'active');
        const tier3kCount = activeEndorsementsList.filter((e) => e.recommendedAmount === 'RM3,000').length;
        const tier5kCount = activeEndorsementsList.filter((e) => e.recommendedAmount === 'RM5,000').length;
        const tier10kCount = activeEndorsementsList.filter((e) => e.recommendedAmount === 'RM10,000').length;
        const totalEndorsedRm = tier3kCount * 3000 + tier5kCount * 5000 + tier10kCount * 10000;
        const centerEndorsedDisplay =
          totalEndorsedRm >= 1000
            ? `RM${(totalEndorsedRm / 1000).toFixed(totalEndorsedRm % 1000 === 0 ? 0 : 1)}K`
            : `RM${totalEndorsedRm}`;
        const endorsementTierSegments = [
          {
            name: isEn ? 'Starter (RM3,000)' : 'Asas (RM3,000)',
            value: tier3kCount,
            color: mentorTheme.chartPrimary
          },
          {
            name: isEn ? 'Catalyst (RM5,000)' : 'Sederhana (RM5,000)',
            value: tier5kCount,
            color: mentorTheme.chartSecondary
          },
          {
            name: isEn ? 'Growth (RM10,000)' : 'Lanjutan (RM10,000)',
            value: tier10kCount,
            color: '#94A3B8'
          }
        ];

        // Mentor Operational Metrics for Dashboard Overview
        const completedCount = mentorRegistrations.filter(r => r.status === 'completed').length;
        const activeRegistrationsCount = mentorRegistrations.filter(r => r.status !== 'cancelled').length;

        // 4-Week Completed Coaching Sessions & 3-Stage Mentee Achievement Bars
        const completedRegsDated = mentorRegistrations
          .filter(r => r.status === 'completed')
          .map(r => {
            const ms = Date.parse(r.preferredDate || r.createdAt || '');
            return { reg: r, ms: Number.isNaN(ms) ? Date.now() : ms };
          });
        const latestCompletedMs = completedRegsDated.reduce<number>(
          (maxMs, item) => (item.ms > maxMs ? item.ms : maxMs),
          Date.now()
        );
        const dayMs = 86400000;
        const weeklyCompletedSessionBars = Array.from({ length: 4 }, (_, i) => {
          const endMs = latestCompletedMs - (3 - i) * 7 * dayMs;
          const startMs = endMs - 6 * dayMs;
          const count = completedRegsDated.filter(
            item => item.ms >= startMs && item.ms <= endMs + dayMs - 1
          ).length;
          return {
            label: isEn ? `W${i + 1}` : `M${i + 1}`,
            count
          };
        });

        const uniqueCompletedYouth = new Set(
          mentorRegistrations
            .filter(r => r.status === 'completed')
            .map(r => (r.businessName || r.entrepreneurName || r.id).trim().toLowerCase())
            .filter(Boolean)
        );
        const uniqueLoggedYouth = new Set(
          mentorLogs
            .map(l => (l.businessName || l.menteeName || l.id).trim().toLowerCase())
            .filter(Boolean)
        );
        const uniqueEndorsedYouth = new Set(
          activeEndorsementsList
            .map(e => (e.businessName || e.menteeName || e.id).trim().toLowerCase())
            .filter(Boolean)
        );
        const menteeAchievementBars: {
          key: string;
          label: string;
          count: number;
          displayValue: string;
          color: string;
          targetTab: MentorSubTab;
        }[] = [
          {
            key: 'sessions',
            label: isEn ? 'Completed Session' : 'Sesi Selesai',
            count: uniqueCompletedYouth.size,
            displayValue: `${uniqueCompletedYouth.size} ${isEn ? 'youth' : 'belia'}`,
            color: mentorTheme.chartPrimary,
            targetTab: 'sessions'
          },
          {
            key: 'logbook',
            label: isEn ? 'Has Logbook Note' : 'Ada Buku Log',
            count: uniqueLoggedYouth.size,
            displayValue: `${uniqueLoggedYouth.size} ${isEn ? 'youth' : 'belia'}`,
            color: mentorTheme.chartSecondary,
            targetTab: 'logbook'
          },
          {
            key: 'endorsed',
            label: isEn ? 'Grant Endorsed' : 'Disokong Geran',
            count: uniqueEndorsedYouth.size,
            displayValue: `${uniqueEndorsedYouth.size} ${isEn ? 'youth' : 'belia'}`,
            color: '#059669',
            targetTab: 'endorsements'
          }
        ];
        const hasMenteeAchievementData = menteeAchievementBars.some(item => item.count > 0);

        const unfinishedActionTasksCount = mentorLogs.reduce(
          (sum, log) => sum + (log.actionItems?.filter(item => !item.completed).length || 0),
          0
        );

        const pendingSessionsList = [...mentorRegistrations]
          .filter(r => r.status === 'pending')
          .sort((a, b) => (a.preferredDate || '9999-99-99').localeCompare(b.preferredDate || '9999-99-99'));

        const pendingGrantsForMentor = (grantApplications || []).filter(
          g => g.status === 'pending' && !g.mentorEndorsed
        );

        const completedMissingLogs = mentorRegistrations.filter(reg => {
          if (reg.status !== 'completed') return false;
          const regBiz = (reg.businessName || '').trim().toLowerCase();
          const regName = (reg.entrepreneurName || '').trim().toLowerCase();
          return !mentorLogs.some(l => {
            const logBiz = (l.businessName || '').trim().toLowerCase();
            const logName = (l.menteeName || '').trim().toLowerCase();
            return (regBiz && logBiz === regBiz) || (regName && logName === regName);
          });
        });

        const urgentInboxCount =
          pendingSessionsList.length + pendingGrantsForMentor.length + completedMissingLogs.length;

        const activeUpcomingSessions = [...mentorRegistrations]
          .filter(r => r.status === 'confirmed' || r.status === 'pending')
          .sort((a, b) => {
            const aDate = a.preferredDate || '9999-12-31';
            const bDate = b.preferredDate || '9999-12-31';
            if (aDate !== bDate) return aDate.localeCompare(bDate);
            return a.status === 'confirmed' && b.status !== 'confirmed' ? -1 : 1;
          });

        // Weekly & Open Published Slots Summary
        const slotStorageKey = `kbelia_mentor_published_slots_${currentMentor.id}`;
        let localPublishedSlots: PublishedMentorSlot[] = [];
        try {
          const rawSlots = localStorage.getItem(slotStorageKey);
          if (rawSlots) {
            const parsedSlots = JSON.parse(rawSlots);
            if (Array.isArray(parsedSlots)) localPublishedSlots = parsedSlots;
          }
        } catch {
          // ignore
        }
        const mergedOpenSlots = [...(currentMentor.publishedSlots || []), ...localPublishedSlots].filter(
          (slot, idx, arr) =>
            slot &&
            !mentorRegistrations.some(
              r => r.status !== 'cancelled' && r.preferredDate === slot.date && r.preferredTime === slot.time
            ) &&
            arr.findIndex(s => s.id === slot.id || (s.date === slot.date && s.time === slot.time)) === idx
        );
        const todayIso = toLocalIsoDate(new Date());
        const next7DaysIso = getPlusDaysIso(7);
        const weeklyOpenSlots = mergedOpenSlots.filter(
          s => !s.date || (s.date >= todayIso && s.date <= next7DaysIso)
        );
        const displayOpenSlots = weeklyOpenSlots.length > 0 ? weeklyOpenSlots : mergedOpenSlots;
        const onlineSlotsCount = displayOpenSlots.filter(
          s => normalizeMentorshipMode(s.mode) === 'Google Meet'
        ).length;
        const campusSlotsCount = Math.max(0, displayOpenSlots.length - onlineSlotsCount);

        const computeGrantReadinessScore = (grant: GrantApplication) => {
          const matchedBiz = businesses.find(
            b =>
              (grant.applicantId && b.ownerId === grant.applicantId) ||
              b.businessName?.trim().toLowerCase() === grant.businessName?.trim().toLowerCase()
          );
          const hasSsm = Boolean((grant.ssmNumber || matchedBiz?.ssmNumber || '').trim());
          const hasBank = Boolean((matchedBiz?.bankName && matchedBiz?.bankAccountNumber) || grant.applicantPhone);
          const hasPurpose = Boolean((grant.fundPurpose || '').trim().length >= 10);
          const hasCoachingOrLog =
            mentorRegistrations.some(
              r =>
                (r.status === 'completed' || r.status === 'confirmed') &&
                ((grant.applicantId && r.applicantId === grant.applicantId) ||
                  r.businessName?.trim().toLowerCase() === grant.businessName?.trim().toLowerCase())
            ) ||
            mentorLogs.some(
              l => l.businessName?.trim().toLowerCase() === grant.businessName?.trim().toLowerCase()
            );
          const passed = [hasSsm, hasBank, hasPurpose, hasCoachingOrLog].filter(Boolean).length;
          return { passed, total: 4, pct: Math.round((passed / 4) * 100) };
        };

        return (
        <div className="space-y-4 animate-in fade-in duration-200">
          <KelantanWeatherOpsWidget
            role="mentor"
            defaultDistrict={userProfile?.district || mentorRegistrations[0]?.district}
            customOperatingHours={userProfile?.businessHours}
            onOpenSettings={onOpenSettingsTab}
          />
          {/* Open Editorial 4-Column Summary Strip */}
          <EditorialMetricStrip
            role="mentor"
            items={[
              {
                id: 'mentor-mentees',
                label: !isEn ? 'Usahawan Dibimbing' : 'Entrepreneurs Guided',
                value: totalMentees,
                summary:
                  pendingCount > 0
                    ? !isEn
                      ? `${pendingCount} menunggu maklum balas`
                      : `${pendingCount} awaiting response`
                    : undefined,
                highlightTone: 'primary',
                visualKind: 'mentor',
                onClick: () => handleSubTabChange('sessions')
              },
              {
                id: 'mentor-sessions',
                label: !isEn ? 'Sesi Dijadualkan' : 'Scheduled Sessions',
                value: confirmedCount,
                summary:
                  completedCount > 0
                    ? !isEn
                      ? `${completedCount} sesi bimbingan selesai`
                      : `${completedCount} coaching sessions completed`
                    : undefined,
                highlightTone: 'secondary',
                visualKind: 'sessions',
                onClick: () => handleSubTabChange('sessions')
              },
              {
                id: 'mentor-endorsements',
                label: !isEn ? 'Sokongan Disahkan' : 'Verified Support',
                value: totalEndorsementsCount,
                summary:
                  pendingGrantsForMentor.length > 0
                    ? !isEn
                      ? `${pendingGrantsForMentor.length} geran tunggu sokongan`
                      : `${pendingGrantsForMentor.length} grants awaiting review`
                    : undefined,
                highlightTone: 'neutral',
                visualKind: 'grant',
                onClick: () => handleSubTabChange('endorsements')
              },
              {
                id: 'mentor-notes',
                label: !isEn ? 'Catatan Bimbingan' : 'Coaching Notes',
                value: totalLogbookCount,
                summary:
                  unfinishedActionTasksCount > 0
                    ? !isEn
                      ? `${unfinishedActionTasksCount} tugasan susulan aktif`
                      : `${unfinishedActionTasksCount} follow-up tasks open`
                    : undefined,
                highlightTone: 'neutral',
                visualKind: 'notes',
                onClick: () => handleSubTabChange('logbook')
              }
            ]}
          />

          {/* [2] Seksyen Analitik 2:1 — Graf Taburan Negeri (2 Bahagian) + Donat Pecahan Tahap Sokongan (1 Bahagian) */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">
            <div
              style={{ '--stagger': 4 } as React.CSSProperties}
              className={`animate-dashboard-card lg:col-span-2 h-full w-full rounded-2xl backdrop-blur-xs border overflow-hidden transition-all duration-200 min-w-0 flex flex-col justify-between ${mentorTheme.surfaceClass}`}
            >
              <div className={`border-b py-3.5 px-5 flex flex-wrap items-center justify-between gap-2 shrink-0 ${mentorTheme.dividerClass}`}>
                <div className="flex items-center gap-2.5">
                  <CardHeaderSvgEmblem kind="mentorProgress" role="mentor" className="w-8 h-8 shrink-0" />
                  <h3 className="font-display text-base sm:text-[1.0625rem] font-bold text-slate-900 dark:text-[#F1F5F9] tracking-tight">
                    {isEn ? 'Mentoring Progress by District' : 'Perkembangan Bimbingan Mengikut Lokasi'}
                  </h3>
                </div>
                <div className="flex items-center gap-4 text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-xs shrink-0" style={{ backgroundColor: mentorTheme.chartPrimary }} />
                    <span>{isEn ? 'Coaching Sessions' : 'Sesi Bimbingan'}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-xs shrink-0" style={{ backgroundColor: mentorTheme.chartSecondary }} />
                    <span>{isEn ? 'Grant Support' : 'Sokongan Geran'}</span>
                  </span>
                </div>
              </div>

              <div className="p-4 sm:p-5 flex-1 flex flex-col justify-center min-w-0">
                <div className="relative h-[272px] w-full min-w-0 [&_.recharts-cartesian-axis-tick_text]:fill-slate-600 dark:[&_.recharts-cartesian-axis-tick_text]:fill-slate-300">
                  <div className="absolute inset-0">
                  <ResponsiveContainer width="100%" height={272} minWidth={0} initialDimension={{ width: 640, height: 272 }}>
                  <BarChart
                    data={mentorChartData}
                    barCategoryGap="20%"
                    barGap={6}
                    margin={{ top: 18, right: 12, left: -4, bottom: 6 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148, 163, 184, 0.20)" />
                    <XAxis dataKey="district" tick={{ fontSize: 12.5, fontWeight: 600 }} interval={0} axisLine={false} tickLine={false} />
                    <YAxis domain={[0, (dataMax: number) => Math.max(dataMax, 4)]} allowDecimals={false} tick={{ fontSize: 13, fontWeight: 500 }} axisLine={false} tickLine={false} />
                    <Bar
                      dataKey="sesi"
                      name={isEn ? 'Coaching Sessions' : 'Sesi Bimbingan'}
                      fill={mentorTheme.chartPrimary}
                      radius={[6, 6, 0, 0]}
                      maxBarSize={38}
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
                        dataKey="sesi"
                        position="top"
                        formatter={(val: unknown) => (Number(val) > 0 ? String(val) : '')}
                        className="fill-slate-800 dark:fill-slate-100 font-mono"
                        style={{ fontSize: 12, fontWeight: 700 }}
                      />
                    </Bar>
                    <Bar
                      dataKey="perakuan"
                      name={isEn ? 'Grant Support' : 'Sokongan Geran'}
                      fill={mentorTheme.chartSecondary}
                      radius={[6, 6, 0, 0]}
                      maxBarSize={38}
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
                        dataKey="perakuan"
                        position="top"
                        formatter={(val: unknown) => (Number(val) > 0 ? String(val) : '')}
                        className="fill-slate-800 dark:fill-slate-100 font-mono"
                        style={{ fontSize: 12, fontWeight: 700 }}
                      />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
                </div>
                </div>
              </div>
            </div>

            <RoleDonutCard
              className="lg:col-span-1 h-full"
              role="mentor"
              title={isEn ? 'Support Tier Breakdown' : 'Pecahan Tahap Sokongan'}
              icon={Award}
              segments={endorsementTierSegments}
              centerValue={centerEndorsedDisplay}
              centerLabel={isEn ? 'Support Value' : 'Nilai Sokongan'}
              valueUnit={isEn ? 'letters' : 'surat'}
              emptyVariant="support"
              emptyState={{
                title: isEn ? 'No Active Support' : 'Tiada Sokongan Aktif',
                description: isEn
                  ? 'Issue a grant endorsement recommendation to display the starter, catalyst, and growth tier breakdown.'
                  : 'Keluarkan syor sokongan untuk memaparkan pecahan tahap asas, sederhana dan lanjutan.',
                actionLabel: isEn ? 'Open Endorsements' : 'Buka Sokongan',
                onAction: () => handleSubTabChange('endorsements')
              }}
              staggerIndex={5}
            />
          </div>

          {/* [2B] Baris Baharu Dua Lajur Seimbang: Sesi Bimbingan Selesai (4 Minggu) + Pencapaian Belia Bimbingan (3 Bar) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
            {/* Graf Baharu 1 Mentor: Sesi Bimbingan Selesai (4 Minggu Terkini) */}
            <div
              style={{ '--stagger': 5 } as React.CSSProperties}
              className={`animate-dashboard-card min-w-0 rounded-2xl border backdrop-blur-xs overflow-hidden flex flex-col justify-between ${mentorTheme.surfaceClass}`}
            >
              <div className={`px-4 sm:px-5 py-3.5 border-b flex flex-wrap items-center justify-between gap-2 ${mentorTheme.dividerClass}`}>
                <div className="min-w-0">
                  <div className="flex items-center gap-2.5">
                    <CardHeaderSvgEmblem kind="sessionsDone" role="mentor" className="w-8 h-8 shrink-0" />
                    <h3 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-[#F1F5F9] tracking-tight truncate">
                      {isEn ? 'Completed Coaching Sessions' : 'Sesi Bimbingan Selesai'}
                    </h3>
                  </div>
                  <p className="text-[0.8125rem] text-slate-500 dark:text-slate-400 mt-0.5">
                    {isEn ? 'Last 4 weeks' : '4 minggu terkini'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleSubTabChange('sessions')}
                  className={`text-xs font-semibold hover:underline cursor-pointer ${mentorTheme.accentTextClass}`}
                >
                  {isEn ? 'Open Sessions' : 'Buka Sesi'}
                </button>
              </div>

              <div className="p-4 sm:p-5 flex-1 flex flex-col justify-center">
                {completedCount === 0 ? (
                  <div className="min-h-[220px] flex flex-col items-center justify-center py-4 text-center space-y-2.5">
                    <EmptyStateSvgArtwork variant="support" role="mentor" />
                    <p className="text-sm font-bold text-slate-900 dark:text-[#F1F5F9]">
                      {isEn ? 'No Completed Sessions Yet' : 'Belum Ada Sesi Selesai'}
                    </p>
                    <p className="text-[0.8125rem] text-slate-600 dark:text-slate-400 max-w-xs mx-auto">
                      {isEn
                        ? 'Mark completed coaching sessions to view your weekly 4-week cadence.'
                        : 'Tandakan sesi bimbingan selesai untuk melihat rentak aktiviti 4 minggu terkini.'}
                    </p>
                    <button
                      type="button"
                      onClick={() => handleSubTabChange('sessions')}
                      className={`mt-1 px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${mentorTheme.primaryButtonClass}`}
                    >
                      {isEn ? 'Manage Sessions' : 'Urus Sesi'}
                    </button>
                  </div>
                ) : (
                  <div className="relative h-[220px] w-full min-w-0 [&_.recharts-cartesian-axis-tick_text]:fill-slate-600 dark:[&_.recharts-cartesian-axis-tick_text]:fill-slate-300">
                    <ResponsiveContainer width="100%" height={220} minWidth={0} initialDimension={{ width: 460, height: 220 }}>
                      <BarChart
                        data={weeklyCompletedSessionBars}
                        barCategoryGap="24%"
                        margin={{ top: 24, right: 12, left: -8, bottom: 4 }}
                        onClick={() => handleSubTabChange('sessions')}
                      >
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148, 163, 184, 0.2)" />
                        <XAxis
                          dataKey="label"
                          tick={{ fontSize: 12.5, fontWeight: 600 }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <YAxis
                          domain={[0, (dataMax: number) => Math.max(dataMax, 4)]}
                          allowDecimals={false}
                          tick={{ fontSize: 12, fontWeight: 500 }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <Bar
                          dataKey="count"
                          fill={mentorTheme.chartPrimary}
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
                            dataKey="count"
                            position="top"
                            formatter={(val: unknown) => String(Number(val) || 0)}
                            className="fill-slate-800 dark:fill-slate-100 font-mono"
                            style={{ fontSize: 12, fontWeight: 700 }}
                          />
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>
            </div>

            {/* Graf Baharu 2 Mentor: Pencapaian Belia Bimbingan (3 Bar Mendatar) */}
            <div
              style={{ '--stagger': 6 } as React.CSSProperties}
              className={`animate-dashboard-card min-w-0 rounded-2xl border backdrop-blur-xs overflow-hidden flex flex-col justify-between ${mentorTheme.surfaceClass}`}
            >
              <div className={`px-4 sm:px-5 py-3.5 border-b flex flex-wrap items-center justify-between gap-2 ${mentorTheme.dividerClass}`}>
                <div className="min-w-0">
                  <div className="flex items-center gap-2.5">
                    <CardHeaderSvgEmblem kind="youthAchievement" role="mentor" className="w-8 h-8 shrink-0" />
                    <h3 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-[#F1F5F9] tracking-tight truncate">
                      {isEn ? 'Mentored Youth Progress' : 'Pencapaian Belia Bimbingan'}
                    </h3>
                  </div>
                  <p className="text-[0.8125rem] text-slate-500 dark:text-slate-400 mt-0.5">
                    {isEn ? 'Youth milestone summary' : 'Ringkasan status belia'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleSubTabChange('logbook')}
                  className={`text-xs font-semibold hover:underline cursor-pointer ${mentorTheme.accentTextClass}`}
                >
                  {isEn ? 'Open Logbook' : 'Buka Buku Log'}
                </button>
              </div>

              <div className="p-4 sm:p-5 flex-1 flex flex-col justify-center">
                {!hasMenteeAchievementData ? (
                  <div className="min-h-[220px] flex flex-col items-center justify-center py-4 text-center space-y-2.5">
                    <EmptyStateSvgArtwork variant="support" role="mentor" />
                    <p className="text-sm font-bold text-slate-900 dark:text-[#F1F5F9]">
                      {isEn ? 'No Mentored Youth Records Yet' : 'Belum Ada Rekod Belia Bimbingan'}
                    </p>
                    <p className="text-[0.8125rem] text-slate-600 dark:text-slate-400 max-w-xs mx-auto">
                      {isEn
                        ? 'Youth progress appears once sessions, logbooks, or grant endorsements are logged.'
                        : 'Pencapaian belia dipaparkan apabila sesi, buku log atau sokongan geran direkodkan.'}
                    </p>
                  </div>
                ) : (
                  <div className="relative h-[220px] w-full min-w-0 [&_.recharts-cartesian-axis-tick_text]:fill-slate-700 dark:[&_.recharts-cartesian-axis-tick_text]:fill-slate-200">
                    <ResponsiveContainer width="100%" height={220} minWidth={0} initialDimension={{ width: 460, height: 220 }}>
                      <BarChart
                        layout="vertical"
                        data={menteeAchievementBars}
                        margin={{ top: 10, right: 76, left: 4, bottom: 10 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="rgba(148, 163, 184, 0.2)" />
                        <XAxis
                          type="number"
                          hide
                          domain={[0, (dataMax: number) => Math.max(dataMax, 3)]}
                        />
                        <YAxis
                          type="category"
                          dataKey="label"
                          width={126}
                          axisLine={false}
                          tickLine={false}
                          tick={{ fontSize: 12.5, fontWeight: 600 }}
                        />
                        <Bar
                          dataKey="count"
                          barSize={24}
                          radius={[0, 8, 8, 0]}
                          minPointSize={8}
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
                              targetTab?: MentorSubTab;
                              payload?: { targetTab?: MentorSubTab };
                            };
                            const nextTab = payload?.targetTab ?? payload?.payload?.targetTab;
                            if (nextTab) {
                              handleSubTabChange(nextTab);
                            }
                          }}
                        >
                          {menteeAchievementBars.map((item) => (
                            <Cell key={item.key} fill={item.color} />
                          ))}
                          <LabelList
                            dataKey="displayValue"
                            position="right"
                            className="fill-slate-900 dark:fill-[#F1F5F9] font-mono"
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

          {/* [3] Peti Tindakan Segera Mentor + Jadual Sesi Aktif Sebenar */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">

            {/* Lajur Kiri: Peti Tindakan Segera Mentor */}
            <div
              style={{ '--stagger': 5 } as React.CSSProperties}
              className={`animate-dashboard-card min-w-0 rounded-2xl p-4 sm:p-5 border backdrop-blur-xs transition-all duration-200 flex flex-col justify-between ${mentorTheme.surfaceClass}`}
            >
              <div>
                <div className={`flex flex-wrap items-center justify-between gap-2 pb-3 border-b mb-1 ${mentorTheme.dividerClass}`}>
                  <div className="flex items-center gap-2.5 min-w-0">
                    <CardHeaderSvgEmblem kind="inboxAction" role="mentor" className="w-8 h-8 shrink-0" />
                    <h3 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-[#F1F5F9] tracking-tight truncate">
                      {isEn ? 'Mentor Urgent Action Inbox' : 'Peti Tindakan Segera Mentor'}
                    </h3>
                  </div>
                  <span className="font-mono text-xs font-bold tabular-nums text-slate-600 dark:text-slate-300">
                    <LivingNumber value={urgentInboxCount} role="mentor" highlight="secondary" durationMs={480} /> {isEn ? 'pending' : 'perlu tindakan'}
                  </span>
                </div>

                <div className={`divide-y ${mentorTheme.dividerClass}`}>
                  {pendingSessionsList.slice(0, 2).map((reg) => (
                    <div
                      key={`inbox-session-${reg.id}`}
                      className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                    >
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[11px] font-semibold uppercase tracking-wide text-amber-600 dark:text-amber-400">
                            {isEn ? 'Session Approval' : 'Sahkan Sesi'}
                          </span>
                          <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">&middot;</span>
                          <span className="text-sm font-semibold text-slate-900 dark:text-[#F1F6FA] truncate">
                            {reg.entrepreneurName}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300 truncate">
                          {reg.businessName} &middot; {reg.preferredDate || (isEn ? 'Flexible' : 'Fleksibel')} ({localizeMentorshipMode(reg.mode, language)})
                        </p>
                      </div>
                      <div className="shrink-0 flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleStatusChange(reg, 'confirmed')}
                          className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${mentorTheme.primaryButtonClass}`}
                        >
                          {isEn ? 'Confirm' : 'Sahkan'}
                        </button>
                      </div>
                    </div>
                  ))}

                  {pendingGrantsForMentor.slice(0, 2).map((grant) => {
                    const readiness = computeGrantReadinessScore(grant);
                    return (
                      <div
                        key={`inbox-grant-${grant.id}`}
                        className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                      >
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className={`text-[11px] font-semibold uppercase tracking-wide ${mentorTheme.accentStrongTextClass}`}>
                              {isEn ? 'Grant Review' : 'Sokongan Geran'}
                            </span>
                            <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">&middot;</span>
                            <span className="text-sm font-semibold text-slate-900 dark:text-[#F1F6FA] truncate">
                              {grant.businessName}
                            </span>
                            <span className="text-xs font-mono font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
                              {readiness.passed === readiness.total
                                ? isEn
                                  ? 'All criteria met'
                                  : 'Lengkap semua syarat'
                                : isEn
                                  ? `${readiness.passed} criteria met`
                                  : `${readiness.passed} syarat dipenuhi`}
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 dark:text-slate-300 truncate">
                            {grant.applicantName} &middot; {grant.grantAmount}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => openEndorseGrantModal(grant)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-semibold shrink-0 cursor-pointer ${mentorTheme.secondaryButtonClass}`}
                        >
                          {isEn ? 'Review & Endorse' : 'Semak & Sokong'}
                        </button>
                      </div>
                    );
                  })}

                  {completedMissingLogs.slice(0, 2).map((reg) => (
                    <div
                      key={`inbox-log-${reg.id}`}
                      className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                    >
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[11px] font-semibold uppercase tracking-wide text-blue-600 dark:text-blue-400">
                            {isEn ? 'Missing Logbook' : 'Log Sesi Belum Diisi'}
                          </span>
                          <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">&middot;</span>
                          <span className="text-sm font-semibold text-slate-900 dark:text-[#F1F6FA] truncate">
                            {reg.entrepreneurName}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300 truncate">
                          {reg.businessName} &middot; {reg.topic}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => openCreateLogForMentee(reg.entrepreneurName, reg.businessName)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold shrink-0 cursor-pointer ${mentorTheme.secondaryButtonClass}`}
                      >
                        {isEn ? 'Write Log' : 'Tulis Log'}
                      </button>
                    </div>
                  ))}

                  {urgentInboxCount === 0 && (
                    <div className="py-8 text-center space-y-1.5">
                      <CheckCircle2 className="w-6 h-6 mx-auto text-emerald-600 dark:text-emerald-400" />
                      <p className="text-sm font-semibold text-slate-900 dark:text-[#F1F6FA]">
                        {isEn ? 'All Urgent Actions Clear' : 'Semua Tindakan Segera Selesai'}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {isEn
                          ? 'No pending sessions, unendorsed grants, or missing logbooks right now.'
                          : 'Tiada sesi menunggu, permohonan geran belum disokong atau log tertunggak.'}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div className={`mt-3 pt-3 border-t flex flex-wrap items-center justify-between gap-2 text-xs ${mentorTheme.dividerClass}`}>
                <span className="text-slate-600 dark:text-slate-300">
                  {isEn ? 'Open mentee follow-up tasks:' : 'Tugasan susulan usahawan belum selesai:'}{' '}
                  <strong className="font-mono tabular-nums text-slate-900 dark:text-[#F1F6FA]">
                    <LivingNumber value={unfinishedActionTasksCount} role="mentor" highlight="primary" durationMs={480} />
                  </strong>
                </span>
                <button
                  type="button"
                  onClick={() => handleSubTabChange('logbook')}
                  className={`font-semibold inline-flex items-center gap-1 hover:underline cursor-pointer ${mentorTheme.accentTextClass}`}
                >
                  <span>{isEn ? 'Open Logbook' : 'Buka Logbook'}</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Lajur Kanan: Jadual Sesi Aktif Sebenar & Jalur Slot Minggu Ini */}
            <div
              style={{ '--stagger': 6 } as React.CSSProperties}
              className={`animate-dashboard-card min-w-0 rounded-2xl p-4 sm:p-5 border backdrop-blur-xs transition-all duration-200 flex flex-col justify-between ${mentorTheme.surfaceClass}`}
            >
              <div>
                <div className={`flex flex-wrap items-center justify-between gap-2 pb-3 border-b mb-1 ${mentorTheme.dividerClass}`}>
                  <div className="flex items-center gap-2.5">
                    <CardHeaderSvgEmblem kind="eventsCalendar" role="mentor" className="w-8 h-8 shrink-0" />
                    <h3 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-[#F1F5F9] tracking-tight">
                      {isEn ? 'Active Upcoming Sessions' : 'Jadual Sesi Aktif Terdekat'}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSubTabChange('sessions')}
                    className={`text-xs font-semibold inline-flex items-center gap-1 hover:underline cursor-pointer ${mentorTheme.accentTextClass}`}
                  >
                    <span>{isEn ? 'All Sessions' : 'Semua Sesi'}</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className={`divide-y ${mentorTheme.dividerClass}`}>
                  {activeUpcomingSessions.slice(0, 3).map((reg) => {
                    const visuals = resolveMenteeVisuals(
                      {
                        applicantId: reg.applicantId,
                        entrepreneurName: reg.entrepreneurName,
                        businessName: reg.businessName,
                        category: reg.businessCategory
                      },
                      businesses
                    );
                    const statusTone =
                      reg.status === 'confirmed'
                        ? mentorTheme.accentStrongTextClass
                        : 'text-amber-600 dark:text-amber-400';

                    return (
                      <div
                        key={reg.id}
                        className="py-3 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="flex items-start gap-3 min-w-0 flex-1">
                          <div className={`w-14 h-14 rounded-xl overflow-hidden border bg-slate-100 dark:bg-slate-900 shrink-0 mt-0.5 ${mentorTheme.dividerClass}`}>
                            <PortalImage
                              src={visuals.businessUrl}
                              alt={reg.businessName}
                              fallbackType="business"
                              className="w-full h-full object-cover"
                            />
                          </div>

                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-sm font-semibold text-slate-900 dark:text-[#F1F6FA] leading-snug break-words">
                                {reg.entrepreneurName}
                              </span>
                              <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">&middot;</span>
                              <span className={`text-xs font-semibold shrink-0 ${statusTone}`}>
                                {localizeMentorshipStatus(reg.status, language)}
                              </span>
                            </div>
                            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed truncate">
                              {reg.businessName} &middot; {localizeDistrict(reg.district, language)}
                            </p>
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400 pt-0.5">
                              <Clock className="w-3 h-3 shrink-0" />
                              <span>{reg.preferredDate || (isEn ? 'To be scheduled' : 'Akan ditetapkan')} &middot; {reg.preferredTime || '10:00 AM'}</span>
                              <span>&middot;</span>
                              <span>{localizeMentorshipMode(reg.mode, language)}</span>
                            </div>
                          </div>
                        </div>

                        <div className="shrink-0 flex items-center">
                          <ActionButtonGroup
                            roleOverride="mentor"
                            compact
                            primaryActions={[
                              reg.status === 'pending'
                                ? {
                                    label: isEn ? 'Confirm Session' : 'Sahkan Sesi',
                                    icon: <Calendar className="w-3.5 h-3.5" />,
                                    tone: 'primary',
                                    onClick: () => handleStatusChange(reg, 'confirmed')
                                  }
                                : {
                                    label: isEn ? 'Complete & Log' : 'Selesai & Log',
                                    icon: <Check className="w-3.5 h-3.5" />,
                                    tone: 'primary',
                                    onClick: () => {
                                      handleStatusChange(reg, 'completed');
                                      openCreateLogForMentee(reg.entrepreneurName, reg.businessName);
                                    }
                                  },
                              ...(reg.meetingLink
                                ? [
                                    {
                                      label: isEn ? 'Copy Meet' : 'Salin Meet',
                                      icon: <Copy className="w-3.5 h-3.5" />,
                                      tone: 'secondary' as const,
                                      onClick: () => {
                                        if (typeof navigator !== 'undefined' && navigator.clipboard) {
                                          void navigator.clipboard.writeText(reg.meetingLink || '');
                                        }
                                        showToast(isEn ? 'Google Meet link copied!' : 'Pautan Google Meet disalin!');
                                      }
                                    }
                                  ]
                                : [])
                            ]}
                          />
                        </div>
                      </div>
                    );
                  })}

                  {activeUpcomingSessions.length === 0 && (
                    <div className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                      {isEn ? 'No active upcoming appointments at the moment.' : 'Tiada temujanji aktif terdekat buat masa ini.'}
                    </div>
                  )}
                </div>
              </div>

              {/* Jalur Slot Minggu Ini */}
              <div className={`mt-3 pt-3 border-t flex flex-wrap items-center justify-between gap-2 text-xs ${mentorTheme.dividerClass}`}>
                <div className="flex flex-wrap items-center gap-2 text-slate-600 dark:text-slate-300">
                  <span className="font-semibold text-slate-900 dark:text-[#F1F6FA]">
                    {isEn ? 'Weekly Open Slots:' : 'Jalur Slot Terbuka Minggu Ini:'}
                  </span>
                  <span className="font-mono font-bold tabular-nums text-slate-900 dark:text-[#F1F6FA]">
                    <LivingNumber value={displayOpenSlots.length} role="mentor" highlight="secondary" durationMs={480} />
                  </span>
                  <span>
                    ({onlineSlotsCount} {isEn ? 'Online' : 'Dalam Talian'} &middot; {campusSlotsCount} {isEn ? 'Campus' : 'Kampus'})
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleOpenCreateSlotWithPrefill()}
                    className={`font-semibold inline-flex items-center gap-1 hover:underline cursor-pointer ${mentorTheme.accentTextClass}`}
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{isEn ? 'Add Slot' : 'Buka Slot'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSubTabChange('schedule')}
                    className={`font-semibold inline-flex items-center gap-1 hover:underline cursor-pointer ${mentorTheme.accentTextClass}`}
                  >
                    <span>{isEn ? 'Schedule' : 'Jadual'}</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

          </div>

          {/* [4] Senarai Sokongan Terkini (Ringkasan Pantas) */}
          <div
            style={{ '--stagger': 7 } as React.CSSProperties}
            className={`animate-dashboard-card min-w-0 rounded-2xl p-4 sm:p-5 border backdrop-blur-xs transition-all duration-200 flex flex-col justify-start ${mentorTheme.surfaceClass}`}
          >
            <div className={`flex flex-wrap items-center justify-between gap-2 pb-3 border-b mb-1 ${mentorTheme.dividerClass}`}>
              <div className="flex items-center gap-2.5">
                <CardHeaderSvgEmblem kind="grantSupport" role="mentor" className="w-8 h-8 shrink-0" />
                <h3 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-[#F1F5F9] tracking-tight">
                  {isEn ? 'Recent Grant Endorsements' : 'Senarai Sokongan Terkini'}
                </h3>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleSubTabChange('endorsements')}
                  className={`text-xs font-semibold inline-flex items-center gap-1 hover:underline cursor-pointer ${mentorTheme.accentTextClass}`}
                >
                  <span>{isEn ? 'View All' : 'Lihat Semua'}</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className={`grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x ${mentorTheme.dividerClass}`}>
              {mentorEndorsements.slice(0, 3).map((end) => (
                <div
                  key={end.id}
                  className="py-4 md:px-5 first:md:pl-0 last:md:pr-0 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex items-center gap-x-2.5 gap-y-1 flex-wrap">
                      <span className="text-sm font-semibold text-slate-900 dark:text-[#F1F6FA] truncate leading-snug">
                        {end.menteeName}
                      </span>
                      <span className={`text-xs font-mono font-semibold tabular-nums shrink-0 leading-snug ${mentorTheme.accentStrongTextClass}`}>
                        {end.recommendedAmount}
                      </span>
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-300 truncate leading-snug">
                      {end.businessName} &middot; {localizeDistrict(end.district, language)}
                    </p>
                    <p className="text-xs font-mono text-slate-500 dark:text-slate-400 truncate leading-snug">
                      {end.endorsementCode} &middot; {end.issuedAt}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setSelectedEndorsementId(end.id);
                      handleSubTabChange('endorsements');
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold shrink-0 cursor-pointer ${mentorTheme.secondaryButtonClass}`}
                  >
                    {isEn ? 'View' : 'Lihat'}
                  </button>
                </div>
              ))}

              {mentorEndorsements.length === 0 && (
                <div className="col-span-3 py-6 text-center text-sm text-slate-500 dark:text-slate-400">
                  {isEn ? 'No support letters issued yet.' : 'Belum ada rekod sokongan dikeluarkan.'}
                </div>
              )}
            </div>
          </div>

          {/* Senarai Usahawan Dalam Bimbingan (Reference Table) */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <h3 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-[#F1F5F9] tracking-tight">
                {isEn ? 'Entrepreneurs Under Mentorship' : 'Senarai Usahawan Dalam Bimbingan'}
              </h3>
            </div>

            <div className={`rounded-2xl border backdrop-blur-xs overflow-visible ${mentorTheme.surfaceClass}`}>
              <ReferenceTableToolbar
                searchValue={overviewSearch}
                onSearchChange={setOverviewSearch}
                searchPlaceholder={isEn ? 'Search entrepreneur, topic, or district...' : 'Cari usahawan, topik atau daerah...'}
                filterCount={
                  (overviewStatusFilter !== 'all' ? 1 : 0) +
                  (overviewDistrictFilter !== 'all' ? 1 : 0) +
                  (overviewSortPreset !== DEFAULT_SORT_VALUE ? 1 : 0)
                }
                onResetFilters={() => {
                  setOverviewStatusFilter('all');
                  setOverviewDistrictFilter('all');
                  setOverviewSortPreset(DEFAULT_SORT_VALUE);
                }}
                sortOptions={
                  overviewSortPreset === 'table_column'
                    ? [{ value: '', label: isEn ? 'By Table Column' : 'Ikut Lajur Jadual' }, ...overviewSortOptions]
                    : overviewSortOptions
                }
                sortValue={overviewSortPreset === 'table_column' ? '' : overviewSortPreset}
                onSortChange={(val) => {
                  if (val) setOverviewSortPreset(val);
                }}
                filterContent={
                  <>
                    <div>
                      <label className="block text-[0.8125rem] font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                        {isEn ? 'Coaching Status' : 'Status Bimbingan'}
                      </label>
                      <select
                        value={overviewStatusFilter}
                        onChange={(e) => setOverviewStatusFilter(e.target.value as 'all' | 'pending' | 'confirmed' | 'completed')}
                        className="w-full px-3 py-2 rounded-xl text-sm bg-slate-50 dark:bg-[#0E151C] border border-slate-200 dark:border-[#213345] text-slate-900 dark:text-[#F1F6FA] cursor-pointer"
                      >
                        <option value="all">{isEn ? 'All Statuses' : 'Semua Status'}</option>
                        <option value="pending">{isEn ? 'Pending Confirmation' : 'Menunggu Pengesahan'}</option>
                        <option value="confirmed">{isEn ? 'Confirmed' : 'Disahkan'}</option>
                        <option value="completed">{isEn ? 'Completed' : 'Selesai'}</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[0.8125rem] font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                        {isEn ? 'District' : 'Daerah'}
                      </label>
                      <select
                        value={overviewDistrictFilter}
                        onChange={(e) => setOverviewDistrictFilter(e.target.value as 'all' | KelantanDistrict)}
                        className="w-full px-3 py-2 rounded-xl text-sm bg-slate-50 dark:bg-[#0E151C] border border-slate-200 dark:border-[#213345] text-slate-900 dark:text-[#F1F6FA] cursor-pointer"
                      >
                        <option value="all">{isEn ? 'All Districts' : 'Semua Daerah'}</option>
                        {uniqueMentorDistricts.map(d => (
                          <option key={d} value={d}>{d}</option>
                        ))}
                      </select>
                    </div>
                  </>
                }
              />

              {overviewRegistrations.length === 0 ? (
                <div className="py-10 text-center text-[0.9375rem] text-slate-500 dark:text-slate-400">
                  {isEn ? 'No mentees under coaching found.' : 'Tiada rekod usahawan dalam bimbingan dijumpai.'}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className={`${mentorTheme.surfaceMutedClass} border-b ${mentorTheme.dividerClass}`}>
                        <th className="py-3 px-4 text-[0.8125rem] font-semibold text-slate-600 dark:text-slate-400">
                          <button
                            type="button"
                            onClick={() => {
                              setOverviewSortPreset('table_column');
                              if (overviewSortBy === 'name') setOverviewSortDir(p => p === 'asc' ? 'desc' : 'asc');
                              else { setOverviewSortBy('name'); setOverviewSortDir('asc'); }
                            }}
                            className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                          >
                            <span>{isEn ? 'Entrepreneur & Business' : 'Usahawan & Perniagaan'}</span>
                            <ArrowUpDown className="w-3 h-3" />
                          </button>
                        </th>
                        <th className="py-3 px-4 text-[0.8125rem] font-semibold text-slate-600 dark:text-slate-400">
                          <button
                            type="button"
                            onClick={() => {
                              setOverviewSortPreset('table_column');
                              if (overviewSortBy === 'district') setOverviewSortDir(p => p === 'asc' ? 'desc' : 'asc');
                              else { setOverviewSortBy('district'); setOverviewSortDir('asc'); }
                            }}
                            className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                          >
                            <span>{isEn ? 'Location & Topic' : 'Lokasi & Topik'}</span>
                            <ArrowUpDown className="w-3 h-3" />
                          </button>
                        </th>
                        <th className="py-3 px-4 text-[0.8125rem] font-semibold text-slate-600 dark:text-slate-400">
                          {isEn ? 'Endorsement' : 'Sokongan'}
                        </th>
                        <th className="py-3 px-4 text-[0.8125rem] font-semibold text-slate-600 dark:text-slate-400">
                          <button
                            type="button"
                            onClick={() => {
                              setOverviewSortPreset('table_column');
                              if (overviewSortBy === 'status') setOverviewSortDir(p => p === 'asc' ? 'desc' : 'asc');
                              else { setOverviewSortBy('status'); setOverviewSortDir('asc'); }
                            }}
                            className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                          >
                            <span>{isEn ? 'Status' : 'Status'}</span>
                            <ArrowUpDown className="w-3 h-3" />
                          </button>
                        </th>
                        <th className="py-3 px-4 w-14 text-right text-[0.8125rem] font-semibold text-slate-600 dark:text-slate-400">
                          <span className="sr-only">{isEn ? 'Actions' : 'Tindakan'}</span>
                        </th>
                      </tr>
                    </thead>
                    <tbody className={`divide-y ${mentorTheme.dividerClass} text-sm`}>
                      {overviewPagination.paginatedItems.map((mentee) => {
                        const hasEndorsement = mentorEndorsements.some(e => e.menteeName.toLowerCase() === mentee.entrepreneurName.toLowerCase());
                        const grantMatch = getGrantEndorsementMatch({
                          applicantId: mentee.applicantId,
                          name: mentee.entrepreneurName,
                          businessName: mentee.businessName
                        });
                        const menteeBiz = businesses.find(
                          b =>
                            (mentee.applicantId && b.ownerId === mentee.applicantId) ||
                            b.businessName?.trim().toLowerCase() === mentee.businessName?.trim().toLowerCase()
                        );
                        const savedCheck = grantChecks.find(
                          c =>
                            c.mentorId === currentMentor.id &&
                            c.menteeKey === (mentee.businessName || mentee.entrepreneurName || '').trim().toLowerCase()
                        );
                        const readinessPassed = savedCheck
                          ? [savedCheck.hasSsm, savedCheck.hasSalesRecord, savedCheck.attendedSession, savedCheck.productReady].filter(Boolean).length
                          : [
                              Boolean(menteeBiz?.ssmNumber?.trim()),
                              Boolean(menteeBiz?.bankName && menteeBiz?.bankAccountNumber),
                              mentee.status === 'completed' || mentee.status === 'confirmed',
                              mentorLogs.some(l => l.businessName?.trim().toLowerCase() === mentee.businessName?.trim().toLowerCase())
                            ].filter(Boolean).length;
                        const visuals = resolveMenteeVisuals(
                          {
                            applicantId: mentee.applicantId,
                            entrepreneurName: mentee.entrepreneurName,
                            businessName: mentee.businessName,
                            category: mentee.businessCategory
                          },
                          businesses
                        );
                        return (
                          <tr key={mentee.id} className="kbelia-table-row">
                            <td className="py-3.5 px-4 max-w-xs">
                              <div className="flex items-center gap-3 min-w-0">
                                <div className={`w-20 h-20 rounded-xl overflow-hidden border bg-slate-100 dark:bg-slate-800 shrink-0 ${mentorTheme.dividerClass}`}>
                                  <PortalImage
                                    src={visuals.businessUrl}
                                    alt={mentee.businessName}
                                    fallbackType="business"
                                    className="w-full h-full object-cover"
                                  />
                                </div>
                                <div className="min-w-0">
                                  <div className="font-semibold text-slate-900 dark:text-[#F1F6FA] truncate">{mentee.entrepreneurName}</div>
                                  <div className="text-[0.8125rem] text-slate-500 dark:text-slate-400 truncate">{mentee.businessName}</div>
                                </div>
                              </div>
                            </td>
                            <td className="py-3.5 px-4 max-w-xs">
                              <div className="text-slate-800 dark:text-slate-200 font-medium truncate">{localizeDistrict(mentee.district, language)}</div>
                              <div className="text-[0.8125rem] text-slate-500 dark:text-slate-400 truncate">{mentee.topic}</div>
                            </td>
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <div className={`text-[0.8125rem] font-semibold ${
                                hasEndorsement || grantMatch.state === 'endorsed'
                                  ? 'text-emerald-600 dark:text-emerald-400'
                                  : grantMatch.state === 'pending'
                                  ? 'text-amber-600 dark:text-amber-400'
                                  : grantMatch.state === 'revision_required'
                                  ? 'text-rose-600 dark:text-rose-400'
                                  : 'text-slate-500 dark:text-slate-400'
                              }`}>
                                {hasEndorsement || grantMatch.state === 'endorsed'
                                  ? isEn
                                    ? 'Verified Endorsement'
                                    : 'Sokongan Disahkan'
                                  : grantMatch.state === 'pending'
                                  ? isEn
                                    ? 'Grant Pending Review'
                                    : 'Ada Permohonan Geran'
                                  : grantMatch.state === 'revision_required'
                                  ? isEn
                                    ? 'Awaiting Youth Revision'
                                    : 'Menunggu Baiki Belia'
                                  : isEn
                                  ? 'No Grant Application'
                                  : 'Tiada Permohonan Geran'}
                              </div>
                              <div className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 mt-0.5">
                                {readinessPassed === 4
                                  ? isEn
                                    ? 'All core criteria ready'
                                    : 'Semua syarat teras lengkap'
                                  : readinessPassed === 0
                                    ? isEn
                                      ? 'Screening not started'
                                      : 'Belum mula semakan'
                                    : isEn
                                      ? `${readinessPassed} criteria verified`
                                      : `${readinessPassed} syarat disahkan`}
                              </div>
                            </td>
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <span className={`text-[0.8125rem] font-semibold ${
                                mentee.status === 'confirmed'
                                  ? mentorTheme.accentStrongTextClass
                                  : mentee.status === 'completed'
                                  ? 'text-emerald-600 dark:text-emerald-400'
                                  : 'text-amber-600 dark:text-amber-400'
                              }`}>
                                {localizeMentorshipStatus(mentee.status, language)}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-right whitespace-nowrap">
                              <ActionButtonGroup
                                roleOverride="mentor"
                                compact
                                primaryActions={[
                                  {
                                    label: isEn ? 'Open Session' : 'Buka Sesi',
                                    tone: 'primary',
                                    onClick: () => {
                                      setSelectedSessionId(mentee.id);
                                      if (mentee.status === 'completed') setStatusFilter('completed');
                                      else setStatusFilter('all');
                                      handleSubTabChange('sessions');
                                    }
                                  },
                                  ...(grantMatch.state === 'pending' && grantMatch.grant
                                    ? [
                                        {
                                          label: isEn ? 'Review & Endorse' : 'Semak & Sokong',
                                          tone: 'secondary' as const,
                                          onClick: () => openEndorseGrantModal(grantMatch.grant!)
                                        }
                                      ]
                                    : [])
                                ]}
                                onEdit={() => handleOpenNotesModal(mentee)}
                                editLabel={
                                  mentee.mentorActionPlan
                                    ? isEn
                                      ? 'Update Notes'
                                      : 'Kemaskini Nota'
                                    : isEn
                                    ? 'Add Notes'
                                    : 'Tambah Nota'
                                }
                              />
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              {overviewRegistrations.length > 0 && (
                <PaginationBar
                  currentPage={overviewPagination.currentPage}
                  totalItems={overviewPagination.totalItems}
                  itemsPerPage={overviewPagination.pageSize}
                  onPageChange={overviewPagination.setCurrentPage}
                  onPageSizeChange={overviewPagination.setPageSize}
                  itemLabel={isEn ? 'entrepreneurs' : 'usahawan'}
                />
              )}
            </div>
          </div>

        </div>
        );
      })()}

      {/* ===================================================================== */}
      {/* TAB 1: SESI & JADUAL BIMBINGAN (SENARAI SESI + KALENDAR PENUH)       */}
      {/* ===================================================================== */}
      {(currentSubTab === 'sessions' || currentSubTab === 'schedule') && (() => {
        const activeSession =
          filteredRegistrations.find((r) => r.id === selectedSessionId) ||
          filteredRegistrations[0] ||
          null;

        const activeVisuals = activeSession
          ? resolveMenteeVisuals(
              {
                applicantId: activeSession.applicantId,
                entrepreneurName: activeSession.entrepreneurName,
                businessName: activeSession.businessName,
                category: activeSession.businessCategory
              },
              businesses
            )
          : null;
        const activeRawPhone = activeSession
          ? activeSession.entrepreneurPhone || (activeSession as any).phone || ''
          : '';
        const activeCleanPhone =
          typeof activeRawPhone === 'string' ? activeRawPhone.replace(/[^0-9]/g, '') : '';
        const activeMode = activeSession
          ? activeSession.meetingLink
            ? 'Google Meet'
            : normalizeMentorshipMode(activeSession.mode)
          : 'Bersemuka di Kampus';

        return (
          <div key="sessions" className="space-y-4 animate-dashboard-tab">
            <WorkspaceHeaderCard
              role="mentor"
              icon={<CardHeaderSvgEmblem kind="eventsCalendar" role="mentor" className="w-8 h-8" />}
              title={!isEn ? 'Sesi dan Jadual Bimbingan' : 'Sessions and Schedule'}
              subtitle={
                !isEn
                  ? 'Semak permohonan sesi dan urus jadual slot bimbingan anda dalam satu ruang kerja.'
                  : 'Review session requests and manage your advisory schedule in one workspace.'
              }
              rightActions={
                <div className="flex flex-wrap items-center gap-2">
                  <div className={`inline-flex items-center p-1 rounded-xl border ${mentorTheme.surfaceMutedClass} ${mentorTheme.dividerClass}`}>
                    <button
                      type="button"
                      onClick={() => {
                        setSessionScheduleMode('list');
                        if (currentSubTab === 'schedule') handleSubTabChange('sessions');
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                        sessionScheduleMode === 'list'
                          ? mentorTheme.segmentedActiveClass
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      <List className="w-3.5 h-3.5" />
                      <span>{!isEn ? 'Senarai Sesi' : 'Session List'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSessionScheduleMode('calendar')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                        sessionScheduleMode === 'calendar'
                          ? mentorTheme.segmentedActiveClass
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{!isEn ? 'Kalendar dan Slot' : 'Calendar and Slots'}</span>
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsNewSlotModalOpen(true)}
                    className={`px-4 py-2 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 ${mentorTheme.primaryButtonClass}`}
                  >
                    <Plus className="w-4 h-4" />
                    <span>{!isEn ? 'Buka Slot' : 'Create Slot'}</span>
                  </button>
                </div>
              }
              searchValue={searchQuery}
              onSearchChange={setSearchQuery}
              searchPlaceholder={!isEn ? 'Cari usahawan, topik...' : 'Search youth, topic...'}
              filterCount={
                (statusFilter !== 'all' ? 1 : 0) +
                (modeFilter !== 'all' ? 1 : 0) +
                (applicationsSortPreset !== DEFAULT_SORT_VALUE ? 1 : 0)
              }
              onResetFilters={() => {
                setStatusFilter('all');
                setModeFilter('all');
                setApplicationsSortPreset(DEFAULT_SORT_VALUE);
              }}
              sortOptions={applicationsSortOptions}
              sortValue={applicationsSortPreset}
              onSortChange={setApplicationsSortPreset}
              extraControls={
                sessionScheduleMode === 'list' ? (
                  <ListViewModeToggle role="mentor" mode={mentorListViewMode} onChange={setMentorListViewMode} />
                ) : undefined
              }
              filterContent={
                <>
                  <div>
                    <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      {!isEn ? 'Status Sesi' : 'Session Status'}
                    </span>
                    <div className="grid grid-cols-2 gap-1.5">
                      {(
                        [
                          { id: 'all', label: !isEn ? 'Semua Aktif' : 'Active' },
                          { id: 'pending', label: !isEn ? 'Menunggu' : 'Pending' },
                          { id: 'confirmed', label: !isEn ? 'Disahkan' : 'Confirmed' },
                          { id: 'completed', label: !isEn ? 'Selesai' : 'Completed' }
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setStatusFilter(opt.id)}
                          className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer transition-colors ${
                            statusFilter === opt.id
                              ? mentorTheme.activeMiniBtnClass
                              : mentorTheme.secondaryButtonClass
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      {!isEn ? 'Mod Sesi' : 'Session Mode'}
                    </label>
                    <select
                      value={modeFilter}
                      onChange={(e) => setModeFilter(e.target.value as 'all' | 'Bersemuka di Kampus' | 'Google Meet')}
                      className={`w-full px-3 py-2 rounded-xl text-sm font-medium cursor-pointer focus:outline-none ${mentorTheme.inputClass}`}
                    >
                      <option value="all">{!isEn ? 'Semua Mod' : 'All Modes'}</option>
                      <option value="Google Meet">Google Meet</option>
                      <option value="Bersemuka di Kampus">{!isEn ? 'Bersemuka' : 'In-Person'}</option>
                    </select>
                  </div>
                </>
              }
            />

            {sessionScheduleMode === 'calendar' ? (
              <MentorScheduleCalendar
                currentMentor={currentMentor}
                registrations={mentorRegistrations}
                businesses={businesses}
                isEn={isEn}
                onStatusChange={handleStatusChange}
                onOpenNotesModal={handleOpenNotesModal}
                onOpenCreateSlotModal={handleOpenCreateSlotWithPrefill}
                onDeletePublishedSlot={handleDeletePublishedSlot}
              />
            ) : filteredRegistrations.length === 0 ? (
              <div className={`rounded-2xl border backdrop-blur-xs py-12 px-4 text-center space-y-2 ${mentorTheme.surfaceClass}`}>
                <GraduationCap className="w-9 h-9 text-slate-400 dark:text-slate-500 mx-auto opacity-60" />
                <p className="text-sm font-semibold text-slate-900 dark:text-[#F1F5F9]">
                  {!isEn ? 'Tiada rekod sesi ditemui.' : 'No sessions found.'}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {!isEn ? 'Cuba tukar tab status atau kata kunci carian.' : 'Try changing the status tab or search query.'}
                </p>
              </div>
            ) : mentorListViewMode === 'compact' ? (
              (() => {
                const activeSessionIdx = activeSession
                  ? filteredRegistrations.findIndex((r) => r.id === activeSession.id)
                  : -1;
                const navigateSession = (nextIdx: number) => {
                  const target = filteredRegistrations[nextIdx];
                  if (!target) return;
                  setSelectedSessionId(target.id);
                  const targetPage = Math.floor(nextIdx / applicationsPagination.pageSize) + 1;
                  if (targetPage !== applicationsPagination.currentPage) {
                    applicationsPagination.setCurrentPage(targetPage);
                  }
                };
                const sessionColumns: CompactColumn<MentorshipRegistration>[] = [
                  {
                    id: 'mentee',
                    header: isEn ? 'Entrepreneur / Business' : 'Usahawan / Perniagaan',
                    render: (r) => (
                      <div className="min-w-0 max-w-[230px]">
                        <p className="font-semibold text-slate-900 dark:text-[#F1F5F9] truncate">{r.entrepreneurName}</p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {r.businessName} · {localizeDistrict(r.district, language)}
                        </p>
                      </div>
                    )
                  },
                  {
                    id: 'topic',
                    header: isEn ? 'Topic' : 'Topik',
                    hideBelowMd: true,
                    render: (r) => (
                      <span className="text-slate-700 dark:text-slate-300 truncate block max-w-[200px]">{r.topic}</span>
                    )
                  },
                  {
                    id: 'schedule',
                    header: isEn ? 'Schedule' : 'Jadual',
                    hideOnMobile: true,
                    render: (r) => (
                      <span className="text-xs text-slate-600 dark:text-slate-400 tabular-nums whitespace-nowrap">
                        {r.preferredDate || (isEn ? 'Flexible' : 'Fleksibel')} · {r.preferredTime || '10:00 AM'}
                      </span>
                    )
                  },
                  {
                    id: 'mode',
                    header: isEn ? 'Mode' : 'Mod',
                    hideBelowMd: true,
                    render: (r) => (
                      <span className="text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">
                        {localizeMentorshipMode(r.meetingLink ? 'Google Meet' : r.mode, language)}
                      </span>
                    )
                  },
                  {
                    id: 'status',
                    header: isEn ? 'Status' : 'Status',
                    align: 'right',
                    render: (r) => (
                      <span
                        className={`text-xs font-semibold whitespace-nowrap ${
                          r.status === 'completed'
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : r.status === 'confirmed'
                            ? 'text-[#1D4ED8] dark:text-[#60A5FA]'
                            : r.status === 'pending'
                            ? 'text-amber-700 dark:text-amber-300'
                            : 'text-rose-700 dark:text-rose-400'
                        }`}
                      >
                        {localizeMentorshipStatus(r.status, language)}
                      </span>
                    )
                  }
                ];
                return (
                  <div className="space-y-3">
                    <BulkActionBar
                      role="mentor"
                      selectedCount={sessionsBulk.selectedCount}
                      totalFilteredCount={filteredRegistrations.length}
                      allPageSelected={sessionsBulk.allPageSelected}
                      allFilteredSelected={sessionsBulk.allFilteredSelected}
                      onSelectAllFiltered={sessionsBulk.selectAllFiltered}
                      onClearSelection={sessionsBulk.clearSelection}
                      onExportCsv={handleBulkExportSessionsCsv}
                      isProcessing={isMentorBulkProcessing}
                      actions={[
                        {
                          label: isEn ? 'Confirm' : 'Sahkan',
                          icon: <Calendar className="w-3.5 h-3.5" />,
                          tone: 'primary',
                          onClick: () => handleBulkSessionStatus('confirmed')
                        },
                        {
                          label: isEn ? 'Mark Completed' : 'Tanda Selesai',
                          icon: <CheckCircle2 className="w-3.5 h-3.5" />,
                          tone: 'secondary',
                          onClick: () => handleBulkSessionStatus('completed')
                        }
                      ]}
                    />
                    <CompactDataTable
                      role="mentor"
                      items={applicationsPagination.paginatedItems}
                      getId={(r) => r.id}
                      columns={sessionColumns}
                      selectedRowId={sessionDrawerOpen ? activeSession?.id : null}
                      onRowClick={(r) => {
                        setSelectedSessionId(r.id);
                        setSessionDrawerOpen(true);
                      }}
                      selectable
                      isChecked={sessionsBulk.isSelected}
                      onToggleOne={sessionsBulk.toggleOne}
                      allPageSelected={sessionsBulk.allPageSelected}
                      somePageSelected={sessionsBulk.somePageSelected}
                      onTogglePage={sessionsBulk.togglePage}
                      footer={
                        <PaginationBar
                          currentPage={applicationsPagination.currentPage}
                          totalItems={applicationsPagination.totalItems}
                          itemsPerPage={applicationsPagination.pageSize}
                          onPageChange={applicationsPagination.setCurrentPage}
                          onPageSizeChange={applicationsPagination.setPageSize}
                          itemLabel={isEn ? 'sessions' : 'sesi'}
                        />
                      }
                    />
                    <SideDetailDrawer
                      role="mentor"
                      open={sessionDrawerOpen && Boolean(activeSession)}
                      onClose={() => setSessionDrawerOpen(false)}
                      title={activeSession ? `${activeSession.entrepreneurName} · ${activeSession.businessName}` : undefined}
                      positionIndex={activeSessionIdx >= 0 ? activeSessionIdx : undefined}
                      totalCount={filteredRegistrations.length}
                      canPrev={activeSessionIdx > 0}
                      canNext={activeSessionIdx >= 0 && activeSessionIdx < filteredRegistrations.length - 1}
                      onPrev={() => navigateSession(activeSessionIdx - 1)}
                      onNext={() => navigateSession(activeSessionIdx + 1)}
                    >
                      {activeSession && (
                        <div>
                          <SidePreviewHeader
                            role="mentor"
                            media={
                              activeVisuals ? (
                                <div className={`w-14 h-14 rounded-xl overflow-hidden border bg-white dark:bg-slate-900 ${mentorTheme.dividerClass}`}>
                                  <PortalImage
                                    src={activeVisuals.businessUrl}
                                    alt={activeSession.businessName}
                                    fallbackType="business"
                                    className="w-full h-full object-cover"
                                  />
                                </div>
                              ) : undefined
                            }
                            title={activeSession.entrepreneurName}
                            status={
                              <span
                                className={`px-2.5 py-0.5 rounded-lg text-xs font-semibold ${
                                  activeSession.status === 'completed'
                                    ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                                    : activeSession.status === 'confirmed'
                                    ? mentorTheme.activeNavClass
                                    : 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300'
                                }`}
                              >
                                {localizeMentorshipStatus(activeSession.status, language)}
                              </span>
                            }
                            subtitle={activeSession.businessName}
                            meta={
                              <>
                                <span>{localizeDistrict(activeSession.district, language)}</span>
                                <span>&middot;</span>
                                <span>{localizeBusinessCategory(activeSession.businessCategory, language)}</span>
                              </>
                            }
                            actions={
                              <ActionButtonGroup
                                roleOverride="mentor"
                                primaryActions={[
                                  ...(activeSession.status === 'pending'
                                    ? [{ label: isEn ? 'Confirm Session' : 'Sahkan Sesi', icon: <Calendar className="w-3.5 h-3.5" />, tone: 'primary' as const, onClick: () => handleStatusChange(activeSession, 'confirmed') }]
                                    : activeSession.status === 'confirmed'
                                    ? [{ label: isEn ? 'Mark Completed' : 'Tandakan Selesai', icon: <CheckCircle2 className="w-3.5 h-3.5" />, tone: 'primary' as const, onClick: () => handleStatusChange(activeSession, 'completed') }]
                                    : []),
                                  ...(() => {
                                    const sessionGrant = getGrantEndorsementMatch({
                                      applicantId: activeSession.applicantId,
                                      name: activeSession.entrepreneurName,
                                      businessName: activeSession.businessName
                                    });
                                    return sessionGrant.state === 'pending' && sessionGrant.grant
                                      ? [
                                          {
                                            label: isEn ? 'Review & Endorse' : 'Semak & Sokong',
                                            icon: <Award className="w-3.5 h-3.5" />,
                                            tone: 'secondary' as const,
                                            onClick: () => openEndorseGrantModal(sessionGrant.grant!)
                                          }
                                        ]
                                      : [];
                                  })()
                                ]}
                                onEdit={() => handleOpenNotesModal(activeSession)}
                                editLabel={activeSession.mentorActionPlan ? (isEn ? 'Update Notes' : 'Kemaskini Nota') : (isEn ? 'Add Notes' : 'Tambah Nota')}
                              />
                            }
                          />
                          <div className="p-4 sm:p-5 space-y-4">
                            <SidePreviewMetricsStrip
                              role="mentor"
                              items={[
                                { label: isEn ? 'Date' : 'Tarikh', value: activeSession.preferredDate || (isEn ? 'Flexible' : 'Fleksibel'), mono: true },
                                { label: isEn ? 'Time' : 'Masa', value: activeSession.preferredTime || '10:00 AM', mono: true },
                                { label: isEn ? 'Mode' : 'Mod', value: localizeMentorshipMode(activeMode, language) }
                              ]}
                            />
                            <div className={`p-3.5 rounded-xl border space-y-1.5 ${mentorTheme.surfaceMutedClass} ${mentorTheme.dividerClass}`}>
                              <span className="text-[11px] font-semibold kbelia-small-caps text-slate-500 dark:text-slate-400 block">
                                {isEn ? 'Coaching Topic' : 'Topik Bimbingan'}
                              </span>
                              <p className="text-sm font-medium text-slate-900 dark:text-[#F1F5F9]">{activeSession.topic}</p>
                            </div>
                            {(activeSession.mentorActionPlan || activeSession.notes) && (
                              <div className={`p-3.5 rounded-xl border space-y-2 text-sm text-slate-800 dark:text-slate-200 ${mentorTheme.surfaceMutedClass} ${mentorTheme.dividerClass}`}>
                                {activeSession.mentorActionPlan && <p className="whitespace-pre-line leading-relaxed">{activeSession.mentorActionPlan}</p>}
                                {activeSession.notes && (
                                  <p className={`text-xs text-slate-600 dark:text-slate-400 pt-1 border-t ${mentorTheme.dividerClass}`}>
                                    {isEn ? 'Mentor Notes' : 'Catatan Mentor'}: {activeSession.notes}
                                  </p>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </SideDetailDrawer>
                  </div>
                );
              })()
            ) : (
              <GoogleWorkspaceSplitPane
                role="mentor"
                mobileOpen={mobileSessionOpen && Boolean(activeSession)}
                onMobileClose={() => setMobileSessionOpen(false)}
                mobileTitle={activeSession ? `${activeSession.entrepreneurName} · ${activeSession.businessName}` : undefined}
                leftHeader={
                  <div className={`px-4 py-2.5 border-b flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-400 ${mentorTheme.surfaceMutedClass} ${mentorTheme.dividerClass}`}>
                    <span>{filteredRegistrations.length} {isEn ? 'sessions listed' : 'sesi dipaparkan'}</span>
                    {(searchQuery || statusFilter !== 'all' || modeFilter !== 'all' || applicationsSortPreset !== DEFAULT_SORT_VALUE) && (
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery('');
                          setStatusFilter('all');
                          setModeFilter('all');
                          setApplicationsSortPreset(DEFAULT_SORT_VALUE);
                        }}
                        className={`font-bold hover:underline cursor-pointer ${mentorTheme.accentTextClass}`}
                      >
                        {isEn ? 'Reset' : 'Reset'}
                      </button>
                    )}
                  </div>
                }
                leftContent={applicationsPagination.paginatedItems.map((mentee) => {
                  const isSelected = activeSession?.id === mentee.id;
                  const isPending = mentee.status === 'pending';
                  const isConfirmed = mentee.status === 'confirmed';
                  const isCompleted = mentee.status === 'completed';
                  const visuals = resolveMenteeVisuals(
                    {
                      applicantId: mentee.applicantId,
                      entrepreneurName: mentee.entrepreneurName,
                      businessName: mentee.businessName,
                      category: mentee.businessCategory
                    },
                    businesses
                  );

                  return (
                    <button
                      key={mentee.id}
                      type="button"
                      onClick={() => {
                        setSelectedSessionId(mentee.id);
                        setMobileSessionOpen(true);
                      }}
                      className={`w-full text-left p-3.5 sm:px-4 flex items-start gap-3 transition-colors cursor-pointer ${
                        isSelected ? getWorkspaceActiveRowClass('mentor') : mentorTheme.rowHoverClass
                      }`}
                    >
                      <div className={`w-20 h-20 rounded-xl overflow-hidden border shrink-0 bg-slate-100 dark:bg-slate-800 ${mentorTheme.dividerClass}`}>
                        <PortalImage
                          src={visuals.businessUrl}
                          alt={mentee.businessName}
                          fallbackType="business"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className={`text-sm font-bold truncate ${isSelected ? mentorTheme.accentTextClass : 'text-slate-900 dark:text-[#F1F5F9]'}`}>
                            {mentee.entrepreneurName}
                          </span>
                          <span
                            className={`text-[11px] font-semibold shrink-0 px-2 py-0.5 rounded-lg ${
                              isCompleted
                                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                                : isConfirmed
                                ? 'bg-[#1D4ED8]/12 text-[#1D4ED8] dark:bg-[#3B82F6]/20 dark:text-[#93C5FD]'
                                : isPending
                                ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300'
                                : 'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300'
                            }`}
                          >
                            {localizeMentorshipStatus(mentee.status, language)}
                          </span>
                        </div>
                        <p className="text-xs font-medium text-slate-600 dark:text-slate-400 truncate">
                          {mentee.businessName} &middot; {localizeDistrict(mentee.district, language)}
                        </p>
                        <p className="text-xs text-slate-800 dark:text-slate-200 truncate font-medium">
                          {mentee.topic}
                        </p>
                        <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                          <Clock className="w-3 h-3 shrink-0" />
                          <span>{mentee.preferredDate || (isEn ? 'Flexible' : 'Fleksibel')} &middot; {mentee.preferredTime || '10:00 AM'}</span>
                          <span>&middot;</span>
                          <span>{localizeMentorshipMode(mentee.meetingLink ? 'Google Meet' : mentee.mode, language)}</span>
                        </div>
                      </div>
                    </button>
                  );
                })}
                leftFooter={
                  <PaginationBar
                    currentPage={applicationsPagination.currentPage}
                    totalItems={applicationsPagination.totalItems}
                    itemsPerPage={applicationsPagination.pageSize}
                    onPageChange={applicationsPagination.setCurrentPage}
                    onPageSizeChange={applicationsPagination.setPageSize}
                    itemLabel={isEn ? 'sessions' : 'sesi'}
                  />
                }
                rightContent={
                  !activeSession ? (
                    <SidePreviewEmptyState
                      icon={<Calendar className="w-10 h-10 text-slate-400 dark:text-slate-500" />}
                      title={!isEn ? 'Tiada Sesi Dipilih' : 'No Session Selected'}
                      description={!isEn ? 'Butiran usahawan, pautan Google Meet dan nota bimbingan akan dipaparkan di sini.' : 'Session details, Meet link, and coaching notes appear here.'}
                    />
                  ) : (
                    <div>
                      <SidePreviewHeader
                        role="mentor"
                        media={
                          activeVisuals ? (
                            <div className={`w-20 h-20 rounded-2xl overflow-hidden border bg-white dark:bg-slate-900 ${mentorTheme.dividerClass}`}>
                              <PortalImage
                                src={activeVisuals.businessUrl}
                                alt={activeSession.businessName}
                                fallbackType="business"
                                className="w-full h-full object-cover"
                              />
                            </div>
                          ) : undefined
                        }
                        title={activeSession.entrepreneurName}
                        status={
                          <span
                            className={`px-2.5 py-0.5 rounded-lg text-xs font-semibold ${
                              activeSession.status === 'completed'
                                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                                : activeSession.status === 'confirmed'
                                ? mentorTheme.activeNavClass
                                : 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300'
                            }`}
                          >
                            {localizeMentorshipStatus(activeSession.status, language)}
                          </span>
                        }
                        subtitle={activeSession.businessName}
                        meta={
                          <>
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="w-3.5 h-3.5" />
                              <span>{localizeDistrict(activeSession.district, language)}</span>
                            </span>
                            <span>&middot;</span>
                            <span>{localizeBusinessCategory(activeSession.businessCategory, language)}</span>
                          </>
                        }
                        actions={
                          <ActionButtonGroup
                            roleOverride="mentor"
                            primaryActions={[
                              ...(activeSession.status === 'pending'
                                ? [
                                    {
                                      label: isEn ? 'Confirm Session' : 'Sahkan Sesi',
                                      icon: <Calendar className="w-3.5 h-3.5" />,
                                      tone: 'primary' as const,
                                      onClick: () => handleStatusChange(activeSession, 'confirmed')
                                    }
                                  ]
                                : activeSession.status === 'confirmed'
                                ? [
                                    {
                                      label: isEn ? 'Mark Completed' : 'Tandakan Selesai',
                                      icon: <CheckCircle2 className="w-3.5 h-3.5" />,
                                      tone: 'primary' as const,
                                      onClick: () => handleStatusChange(activeSession, 'completed')
                                    }
                                  ]
                                : []),
                              ...(() => {
                                const sessionGrant = getGrantEndorsementMatch({
                                  applicantId: activeSession.applicantId,
                                  name: activeSession.entrepreneurName,
                                  businessName: activeSession.businessName
                                });
                                return sessionGrant.state === 'pending' && sessionGrant.grant
                                  ? [
                                      {
                                        label: isEn ? 'Review & Endorse' : 'Semak & Sokong',
                                        icon: <Award className="w-3.5 h-3.5" />,
                                        tone: 'secondary' as const,
                                        onClick: () => openEndorseGrantModal(sessionGrant.grant!)
                                      }
                                    ]
                                  : [];
                              })()
                            ]}
                            onEdit={() => handleOpenNotesModal(activeSession)}
                            editLabel={
                              activeSession.mentorActionPlan
                                ? isEn
                                  ? 'Update Notes'
                                  : 'Kemaskini Nota'
                                : isEn
                                ? 'Add Notes'
                                : 'Tambah Nota'
                            }
                            overflowAriaLabel={
                              isEn
                                ? `More actions for ${activeSession.entrepreneurName}`
                                : `Tindakan lanjut untuk ${activeSession.entrepreneurName}`
                            }
                            overflowItems={[
                              {
                                label: isEn ? 'Write Session Note' : 'Tulis Rekod Sesi',
                                icon: <FileText className="w-3.5 h-3.5" />,
                                onClick: () =>
                                  openCreateLogForMentee(activeSession.entrepreneurName, activeSession.businessName)
                              },
                              ...(activeSession.meetingLink
                                ? [
                                    {
                                      label: isEn ? 'Open Google Meet' : 'Buka Google Meet',
                                      icon: <Video className="w-3.5 h-3.5" />,
                                      dividerBefore: true,
                                      onClick: () => {
                                        if (typeof window !== 'undefined') {
                                          window.open(activeSession.meetingLink, '_blank', 'noopener,noreferrer');
                                        }
                                      }
                                    },
                                    {
                                      label: isEn ? 'Copy Meet Link' : 'Salin Pautan Meet',
                                      icon: <Copy className="w-3.5 h-3.5" />,
                                      onClick: () => {
                                        navigator.clipboard?.writeText(activeSession.meetingLink || '');
                                        showToast(isEn ? 'Google Meet link copied.' : 'Pautan Google Meet disalin.');
                                      }
                                    }
                                  ]
                                : []),
                              ...(activeCleanPhone
                                ? [
                                    {
                                      label: isEn ? 'WhatsApp Entrepreneur' : 'WhatsApp Usahawan',
                                      icon: <MessageCircle className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />,
                                      dividerBefore: !activeSession.meetingLink,
                                      onClick: () => {
                                        const url = `https://wa.me/${activeCleanPhone}?text=${encodeURIComponent(
                                          isEn
                                            ? `Hi ${activeSession.entrepreneurName}, I am your mentor from K-Belia Entrepreneur Hub.`
                                            : `Salam ${activeSession.entrepreneurName}, saya mentor anda dari Hab Usahawan K-Belia.`
                                        )}`;
                                        if (typeof window !== 'undefined') {
                                          window.open(url, '_blank', 'noopener,noreferrer');
                                        }
                                      }
                                    }
                                  ]
                                : [])
                            ] as RowActionItem[]}
                          />
                        }
                      />

                      <div className="p-4 sm:p-5 space-y-4">
                        <SidePreviewMetricsStrip
                          role="mentor"
                          columns={3}
                          items={[
                            { label: isEn ? 'Main Topic' : 'Topik Utama', value: activeSession.topic },
                            {
                              label: isEn ? 'Date & Time' : 'Tarikh & Masa',
                              value: `${activeSession.preferredDate || (isEn ? 'Flexible' : 'Fleksibel')} · ${activeSession.preferredTime || '10:00 AM'}`
                            },
                            {
                              label: isEn ? 'Session Mode' : 'Mod Bimbingan',
                              value: (
                                <span className="inline-flex items-center gap-1.5">
                                  {activeMode === 'Google Meet' ? <Video className="w-3.5 h-3.5" /> : <Building2 className="w-3.5 h-3.5" />}
                                  <span>{localizeMentorshipMode(activeMode, language)}</span>
                                </span>
                              ),
                              accent: true
                            }
                          ]}
                        />

                        {activeSession.meetingLink && (
                          <div className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 ${mentorTheme.surfaceMutedClass} ${mentorTheme.dividerClass}`}>
                            <div className="min-w-0 flex-1">
                              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 block">
                                {isEn ? 'Google Meet Video Call Link' : 'Pautan Panggilan Video Google Meet'}
                              </span>
                              <span className={`text-xs font-mono truncate block ${mentorTheme.accentTextClass}`}>
                                {activeSession.meetingLink}
                              </span>
                            </div>
                            <ActionButtonGroup
                              roleOverride="mentor"
                              compact
                              primaryActions={[
                                {
                                  label: isEn ? 'Open Meet' : 'Buka Meet',
                                  icon: <Video className="w-3.5 h-3.5" />,
                                  tone: 'primary',
                                  onClick: () => {
                                    if (typeof window !== 'undefined') {
                                      window.open(activeSession.meetingLink, '_blank', 'noopener,noreferrer');
                                    }
                                  }
                                },
                                {
                                  label: isEn ? 'Copy Link' : 'Salin Pautan',
                                  icon: <Copy className="w-3.5 h-3.5" />,
                                  tone: 'secondary',
                                  onClick: () => {
                                    navigator.clipboard?.writeText(activeSession.meetingLink || '');
                                    showToast(isEn ? 'Google Meet link copied.' : 'Pautan Google Meet disalin.');
                                  }
                                }
                              ]}
                            />
                          </div>
                        )}

                        <div className="space-y-1.5">
                          <h5 className="text-xs font-semibold kbelia-small-caps text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                            <MessageSquare className={`w-3.5 h-3.5 ${mentorTheme.accentTextClass}`} />
                            <span>{isEn ? 'Entrepreneur Request & Challenges' : 'Mesej Permohonan & Cabaran Usahawan'}</span>
                          </h5>
                          <div className={`p-3.5 rounded-xl border text-sm text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-line kbelia-prose ${mentorTheme.surfaceMutedClass} ${mentorTheme.dividerClass}`}>
                            {activeSession.challenges
                              ? `“${activeSession.challenges}”`
                              : isEn
                              ? 'Entrepreneur requested a dedicated coaching session covering marketing strategy, operating cost management, and youth grant application preparation.'
                              : 'Usahawan memohon sesi bimbingan khusus bagi strategi pemasaran, pengurusan kos operasi, dan persediaan dokumentasi permohonan geran belia.'}
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <h5 className="text-xs font-semibold kbelia-small-caps text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                              <FileText className={`w-3.5 h-3.5 ${mentorTheme.accentTextClass}`} />
                              <span>{isEn ? 'Coaching Notes & Action Plan' : 'Nota Bimbingan & Pelan Tindakan'}</span>
                            </h5>
                            <button
                              type="button"
                              onClick={() => handleOpenNotesModal(activeSession)}
                              className={`text-xs font-semibold hover:underline cursor-pointer ${mentorTheme.accentTextClass}`}
                            >
                              {activeSession.mentorActionPlan
                                ? isEn
                                  ? 'Update Notes'
                                  : 'Kemaskini Nota'
                                : isEn
                                ? '+ Add Notes'
                                : '+ Tambah Nota'}
                            </button>
                          </div>
                          {activeSession.mentorActionPlan || activeSession.notes ? (
                            <div className={`p-3.5 rounded-xl border space-y-2 text-sm text-slate-800 dark:text-slate-200 ${mentorTheme.surfaceMutedClass} ${mentorTheme.dividerClass}`}>
                              {activeSession.mentorActionPlan && (
                                <p className="whitespace-pre-line leading-relaxed">{activeSession.mentorActionPlan}</p>
                              )}
                              {activeSession.notes && (
                                <p className={`text-xs text-slate-600 dark:text-slate-400 pt-1 border-t ${mentorTheme.dividerClass}`}>
                                  {isEn ? 'Mentor Notes' : 'Catatan Mentor'}: {activeSession.notes}
                                </p>
                              )}
                            </div>
                          ) : (
                            <p className="text-xs text-slate-500 dark:text-slate-400 italic">
                              {isEn ? 'No action plan notes recorded for this session yet.' : 'Belum ada nota pelan tindakan direkodkan bagi sesi ini.'}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  )
                }
              />
            )}
          </div>
        );
      })()}

      {/* ===================================================================== */}
      {/* ===================================================================== */}
      {/* TAB 1A: SENARAI MENTEE (GOOGLE CONTACTS VIEW TOGGLE + SIDE PROFILE)   */}
      {/* ===================================================================== */}
      {currentSubTab === 'mentees' && (() => {
        const filteredMentees = menteeDirectory.filter((m) => {
          if (menteeDistrictFilter !== 'all' && m.district !== menteeDistrictFilter) return false;
          const q = menteeSearch.trim().toLowerCase();
          if (!q) return true;
          return (
            m.menteeName.toLowerCase().includes(q) ||
            m.businessName.toLowerCase().includes(q) ||
            m.district.toLowerCase().includes(q) ||
            m.category.toLowerCase().includes(q)
          );
        });

        const activeMentee =
          filteredMentees.find((m) => m.key === selectedMenteeKey) || filteredMentees[0] || null;

        const getCheckScore = (menteeKey: string) => {
          const savedCheck = grantChecks.find(
            (c) => c.mentorId === currentMentor.id && c.menteeKey === menteeKey
          );
          return savedCheck
            ? [savedCheck.hasSsm, savedCheck.hasSalesRecord, savedCheck.attendedSession, savedCheck.productReady].filter(Boolean).length
            : null;
        };

        const activeMenteeScore = activeMentee ? getCheckScore(activeMentee.key) : null;
        const activeMenteeLogs = activeMentee
          ? mentorLogs.filter(
              (l) =>
                l.businessName.trim().toLowerCase() === activeMentee.businessName.trim().toLowerCase() ||
                l.menteeName.trim().toLowerCase() === activeMentee.menteeName.trim().toLowerCase()
            )
          : [];
        const activeMenteeCleanPhone = activeMentee ? (activeMentee.phone || '').replace(/\D/g, '') : '';
        const activeMenteeVisuals = activeMentee
          ? resolveMenteeVisuals(
              {
                entrepreneurName: activeMentee.menteeName,
                businessName: activeMentee.businessName,
                category: activeMentee.category
              },
              businesses
            )
          : null;

        return (
          <div key="mentees" className="space-y-4 animate-dashboard-tab">
            <WorkspaceHeaderCard
              role="mentor"
              icon={<CardHeaderSvgEmblem kind="mentorDirectory" role="mentor" className="w-8 h-8" />}
              title={`${!isEn ? 'Usahawan Bimbingan' : 'Assigned Entrepreneurs'} (${filteredMentees.length})`}
              subtitle={
                !isEn
                  ? 'Pilih usahawan untuk memaparkan profil perniagaan, skor kelayakan geran dan sejarah catatan sesi.'
                  : 'Select an entrepreneur to view business profile, grant eligibility, and session records.'
              }
              rightActions={
                <div className={`inline-flex items-center p-1 rounded-xl border ${mentorTheme.surfaceMutedClass} ${mentorTheme.dividerClass}`}>
                  <button
                    type="button"
                    onClick={() => setMenteeViewMode('list')}
                    aria-label={isEn ? 'List View' : 'Paparan Senarai'}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                      menteeViewMode === 'list'
                        ? mentorTheme.segmentedActiveClass
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <List className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">{isEn ? 'List' : 'Senarai'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMenteeViewMode('cards')}
                    aria-label={isEn ? 'Card View' : 'Paparan Kad'}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                      menteeViewMode === 'cards'
                        ? mentorTheme.segmentedActiveClass
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <LayoutGrid className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">{isEn ? 'Cards' : 'Kad'}</span>
                  </button>
                </div>
              }
              searchValue={menteeSearch}
              onSearchChange={setMenteeSearch}
              searchPlaceholder={!isEn ? 'Cari nama atau perniagaan...' : 'Search name or business...'}
              filterCount={menteeDistrictFilter !== 'all' ? 1 : 0}
              onResetFilters={() => setMenteeDistrictFilter('all')}
              filterContent={
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    {!isEn ? 'Daerah' : 'District'}
                  </label>
                  <select
                    value={menteeDistrictFilter}
                    onChange={(e) => setMenteeDistrictFilter(e.target.value as 'all' | KelantanDistrict)}
                    className={`w-full px-3 py-2 rounded-xl text-sm font-medium cursor-pointer focus:outline-none ${mentorTheme.inputClass}`}
                  >
                    <option value="all">{!isEn ? 'Semua Daerah' : 'All Districts'}</option>
                    {uniqueMentorDistricts.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
              }
            />

            {/* Google Workspace Split-Pane: Left Mentee Directory (45%) | Right Side Profile Panel (55%) */}
            {filteredMentees.length === 0 ? (
              <div className={`rounded-2xl border backdrop-blur-xs py-12 px-4 text-center space-y-3 ${mentorTheme.surfaceClass}`}>
                <Users className="w-9 h-9 text-slate-400 dark:text-slate-500 mx-auto opacity-60" />
                <p className="text-sm font-semibold text-slate-900 dark:text-[#F1F5F9]">
                  {!isEn ? 'Tiada belia sepadan dengan carian anda.' : 'No youth match your search.'}
                </p>
                {(menteeSearch || menteeDistrictFilter !== 'all') && (
                  <button
                    type="button"
                    onClick={() => {
                      setMenteeSearch('');
                      setMenteeDistrictFilter('all');
                    }}
                    className={`px-4 py-2 text-sm font-semibold cursor-pointer ${mentorTheme.secondaryButtonClass}`}
                  >
                    {!isEn ? 'Reset' : 'Reset'}
                  </button>
                )}
              </div>
            ) : (
              <GoogleWorkspaceSplitPane
                role="mentor"
                mobileOpen={mobileMenteeOpen && Boolean(activeMentee)}
                onMobileClose={() => setMobileMenteeOpen(false)}
                mobileTitle={activeMentee ? `${activeMentee.menteeName} · ${activeMentee.businessName}` : undefined}
                leftHeader={
                  <div className={`px-4 py-2.5 border-b flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-400 ${mentorTheme.surfaceMutedClass} ${mentorTheme.dividerClass}`}>
                    <span>{filteredMentees.length} {isEn ? 'entrepreneurs' : 'usahawan bimbingan'}</span>
                    {(menteeSearch || menteeDistrictFilter !== 'all') && (
                      <button
                        type="button"
                        onClick={() => {
                          setMenteeSearch('');
                          setMenteeDistrictFilter('all');
                        }}
                        className={`font-bold hover:underline cursor-pointer ${mentorTheme.accentTextClass}`}
                      >
                        {isEn ? 'Reset' : 'Reset'}
                      </button>
                    )}
                  </div>
                }
                leftContent={
                  menteeViewMode === 'list' ? (
                    filteredMentees.map((m) => {
                      const isSelected = activeMentee?.key === m.key;
                      const checkScore = getCheckScore(m.key);
                      const visuals = resolveMenteeVisuals(
                        {
                          entrepreneurName: m.menteeName,
                          businessName: m.businessName,
                          category: m.category
                        },
                        businesses
                      );
                      const journeyStages = [
                        { label: !isEn ? 'Sesi' : 'Session', done: m.completedSessions > 0 },
                        { label: !isEn ? 'Catatan' : 'Notes', done: m.totalLogs > 0 },
                        { label: !isEn ? 'Geran' : 'Grant', done: checkScore === 4 },
                        { label: !isEn ? 'Sokongan' : 'Endorsed', done: m.hasEndorsement }
                      ];

                      return (
                        <button
                          key={m.key}
                          type="button"
                          onClick={() => {
                            setSelectedMenteeKey(m.key);
                            setMobileMenteeOpen(true);
                          }}
                          className={`w-full text-left p-4 sm:px-5 flex items-start gap-3.5 transition-colors cursor-pointer ${
                            isSelected ? getWorkspaceActiveRowClass('mentor') : mentorTheme.rowHoverClass
                          }`}
                        >
                          <div className={`w-12 h-12 rounded-xl overflow-hidden border shrink-0 bg-slate-100 dark:bg-slate-800 ${mentorTheme.dividerClass}`}>
                            <PortalImage
                              src={visuals.businessUrl}
                              alt={m.businessName}
                              fallbackType="business"
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="min-w-0 flex-1 space-y-1.5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="min-w-0">
                                <span className={`text-sm font-bold truncate block ${isSelected ? mentorTheme.accentTextClass : 'text-slate-900 dark:text-[#F1F5F9]'}`}>
                                  {m.menteeName}
                                </span>
                                <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 truncate block">
                                  {m.businessName} &middot; {localizeDistrict(m.district, language)}
                                </span>
                              </div>
                              {m.hasEndorsement ? (
                                <span className="px-2.5 py-0.5 rounded-lg text-[11px] font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 shrink-0">
                                  {isEn ? 'Endorsed' : 'Disokong'}
                                </span>
                              ) : checkScore === 4 ? (
                                <span className={`px-2.5 py-0.5 rounded-lg text-[11px] font-semibold shrink-0 border ${mentorTheme.activeNavClass}`}>
                                  {isEn ? 'Fully Eligible' : 'Layak Penuh'}
                                </span>
                              ) : (
                                <span className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                                  {m.completedSessions > 0
                                    ? `${m.completedSessions} ${isEn ? 'Sessions' : 'Sesi'}`
                                    : isEn
                                    ? 'Not Started'
                                    : 'Belum Bermula'}
                                </span>
                              )}
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5">
                              {journeyStages.map((stage) => (
                                <span
                                  key={stage.label}
                                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-semibold ${
                                    stage.done
                                      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                                      : 'bg-slate-100 text-slate-600 dark:bg-slate-800/80 dark:text-slate-400'
                                  }`}
                                >
                                  {stage.done && <CheckCircle2 className="w-3 h-3 shrink-0" />}
                                  <span>{stage.label}</span>
                                </span>
                              ))}
                            </div>
                          </div>
                        </button>
                      );
                    })
                  ) : (
                    <div className="p-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {filteredMentees.map((m) => {
                        const isSelected = activeMentee?.key === m.key;
                        const checkScore = getCheckScore(m.key);
                        const visuals = resolveMenteeVisuals(
                          {
                            entrepreneurName: m.menteeName,
                            businessName: m.businessName,
                            category: m.category
                          },
                          businesses
                        );
                        const completedStages = [
                          m.completedSessions > 0,
                          m.totalLogs > 0,
                          checkScore === 4,
                          m.hasEndorsement
                        ].filter(Boolean).length;

                        return (
                          <button
                            key={m.key}
                            type="button"
                            onClick={() => {
                              setSelectedMenteeKey(m.key);
                              setMobileMenteeOpen(true);
                            }}
                            className={`text-left rounded-2xl border backdrop-blur-xs p-4 space-y-3 transition-all cursor-pointer ${
                              isSelected
                                ? 'bg-[#1D4ED8]/10 dark:bg-[#3B82F6]/18 border-[#1D4ED8]/45 dark:border-[#60A5FA]/50'
                                : `${mentorTheme.surfaceClass} ${mentorTheme.rowHoverClass}`
                            }`}
                          >
                            <div className="flex items-start gap-3">
                              <div className={`w-12 h-12 rounded-xl overflow-hidden border shrink-0 bg-slate-100 dark:bg-slate-800 ${mentorTheme.dividerClass}`}>
                                <PortalImage
                                  src={visuals.businessUrl}
                                  alt={m.businessName}
                                  fallbackType="business"
                                  className="w-full h-full object-cover"
                                />
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="text-sm font-bold text-slate-900 dark:text-[#F1F5F9] truncate">
                                  {m.menteeName}
                                </p>
                                <p className={`text-xs font-semibold truncate ${mentorTheme.accentTextClass}`}>
                                  {m.businessName}
                                </p>
                                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                                  {localizeDistrict(m.district, language)} &middot; {localizeBusinessCategory(m.category, language)}
                                </p>
                              </div>
                            </div>

                            <div className="space-y-1">
                              <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                                <span>{isEn ? 'Coaching Progress' : 'Kemajuan Bimbingan'}</span>
                                <span className="tabular-nums">
                                  {completedStages > 0
                                    ? isEn
                                      ? `${completedStages} Stages Done`
                                      : `${completedStages} Tahap Selesai`
                                    : isEn
                                    ? 'Not Started'
                                    : 'Belum Bermula'}
                                </span>
                              </div>
                              <PortalLinearProgress
                                value={Math.round((completedStages / 4) * 100)}
                                role="mentor"
                                variant="compact"
                                ariaLabel={isEn ? 'Coaching progress' : 'Kemajuan bimbingan'}
                              />
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )
                }
                rightContent={
                  !activeMentee ? (
                    <SidePreviewEmptyState
                      icon={<Users className="w-10 h-10 text-slate-400 dark:text-slate-500" />}
                      title={isEn ? 'No youth selected' : 'Tiada belia dipilih'}
                      description={isEn ? 'Select an entrepreneur from the list to inspect their progress and coaching logs.' : 'Pilih usahawan daripada senarai untuk menyemak kemajuan dan rekod sesi.'}
                    />
                  ) : (
                    <div>
                      <SidePreviewHeader
                        role="mentor"
                        media={
                          activeMenteeVisuals ? (
                            <div className={`w-14 h-14 rounded-2xl overflow-hidden border bg-white dark:bg-slate-900 ${mentorTheme.dividerClass}`}>
                              <PortalImage
                                src={activeMenteeVisuals.businessUrl}
                                alt={activeMentee.businessName}
                                fallbackType="business"
                                className="w-full h-full object-cover"
                              />
                            </div>
                          ) : undefined
                        }
                        title={activeMentee.menteeName}
                        subtitle={activeMentee.businessName}
                        meta={
                          <>
                            <span>{localizeDistrict(activeMentee.district, language)}</span>
                            <span>&middot;</span>
                            <span>
                              {activeMentee.ssmNumber ? (
                                <>
                                  <span className="kbelia-acro">SSM</span>:{' '}
                                  <MiddleTruncate text={activeMentee.ssmNumber} startChars={9} endChars={5} />
                                </>
                              ) : (
                                <>
                                  {isEn ? 'No' : 'Tiada'} <span className="kbelia-acro">SSM</span>
                                </>
                              )}
                            </span>
                          </>
                        }
                      />

                      <div className="p-4 sm:p-5 space-y-4">
                        <SidePreviewMetricsStrip
                          role="mentor"
                          columns={2}
                          items={[
                            {
                              label: isEn ? 'Sessions Completed' : 'Sesi Selesai',
                              value:
                                activeMentee.completedSessions > 0
                                  ? `${activeMentee.completedSessions} ${isEn ? 'Sessions' : 'Sesi'}`
                                  : isEn
                                  ? 'No Sessions Yet'
                                  : 'Belum Ada Sesi'
                            },
                            {
                              label: isEn ? 'Grant Eligibility Score' : 'Skor Kelayakan Geran',
                              value:
                                activeMenteeScore !== null
                                  ? activeMenteeScore === 4
                                    ? isEn
                                      ? 'Fully Eligible'
                                      : 'Layak Penuh'
                                    : `${activeMenteeScore} ${isEn ? 'Criteria' : 'Kriteria'}`
                                  : isEn
                                  ? 'Not Checked'
                                  : 'Belum Disemak',
                              accent: activeMenteeScore === 4
                            }
                          ]}
                        />

                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold kbelia-small-caps text-slate-500 dark:text-slate-400">
                              {isEn ? `Recent Session Logs (${activeMenteeLogs.length})` : `Rekod Sesi Terkini (${activeMenteeLogs.length})`}
                            </span>
                            <button
                              type="button"
                              onClick={() => openCreateLogForMentee(activeMentee.menteeName, activeMentee.businessName)}
                              className={`text-xs font-semibold hover:underline cursor-pointer ${mentorTheme.accentTextClass}`}
                            >
                              {isEn ? '+ Add Record' : '+ Tambah Rekod'}
                            </button>
                          </div>

                          {activeMenteeLogs.length === 0 ? (
                            <div className={`p-3.5 rounded-xl border text-xs text-slate-500 dark:text-slate-400 ${mentorTheme.surfaceMutedClass} ${mentorTheme.dividerClass}`}>
                              {isEn ? 'No session log minutes recorded for this entrepreneur yet.' : 'Belum ada minit rekod sesi bagi usahawan ini.'}
                            </div>
                          ) : (
                            <div className={`divide-y rounded-xl border overflow-hidden ${mentorTheme.dividerClass}`}>
                              {activeMenteeLogs.slice(0, 4).map((log) => (
                                <button
                                  key={log.id}
                                  type="button"
                                  onClick={() => {
                                    setSelectedLogId(log.id);
                                    handleSubTabChange('logbook');
                                  }}
                                  className={`w-full text-left px-3.5 py-2.5 flex items-center justify-between gap-2 transition-colors cursor-pointer ${mentorTheme.rowHoverClass}`}
                                >
                                  <div className="min-w-0">
                                    <p className="text-xs font-semibold text-slate-900 dark:text-[#F1F5F9] truncate">
                                      {log.topic}
                                    </p>
                                    <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                                      {log.sessionDate}
                                    </p>
                                  </div>
                                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                </button>
                              ))}
                            </div>
                          )}
                        </div>

                        <div className={`pt-3 border-t flex flex-wrap items-center gap-2 ${mentorTheme.dividerClass}`}>
                          {activeMenteeCleanPhone && (
                            <a
                              href={`https://wa.me/${activeMenteeCleanPhone}?text=${encodeURIComponent(
                                isEn
                                  ? `Hi ${activeMentee.menteeName}, I am your mentor from K-Belia.`
                                  : `Salam ${activeMentee.menteeName}, saya mentor anda dari K-Belia.`
                              )}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={`px-3.5 py-2 text-xs font-semibold inline-flex items-center gap-1.5 ${mentorTheme.secondaryButtonClass}`}
                            >
                              <MessageCircle className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                              <span>WhatsApp</span>
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => openCreateLogForMentee(activeMentee.menteeName, activeMentee.businessName)}
                            className={`px-3.5 py-2 text-xs font-semibold inline-flex items-center gap-1.5 ${mentorTheme.secondaryButtonClass}`}
                          >
                            <FileText className="w-3.5 h-3.5" />
                            <span>{isEn ? 'Session Log' : 'Rekod Sesi'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedCheckMenteeKey(activeMentee.key);
                              handleSubTabChange('readiness');
                            }}
                            className={`px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5 ml-auto ${mentorTheme.primaryButtonClass}`}
                          >
                            <ClipboardCheck className="w-3.5 h-3.5" />
                            <span>{isEn ? 'Grant Check' : 'Semak Geran'}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  )
                }
              />
            )}
          </div>
        );
      })()}

      {/* ===================================================================== */}
      {/* TAB 1C: SEMAK GERAN (DONUT RINGKASAN + GMAIL TABS + SPLIT PANE)       */}
      {/* ===================================================================== */}
      {currentSubTab === 'readiness' && (() => {
        const getMenteeReadinessStatus = (m: (typeof menteeDirectory)[number]) => {
          const saved = grantChecks.find(
            (c) => c.mentorId === currentMentor.id && c.menteeKey === m.key
          );
          const score = saved
            ? [saved.hasSsm, saved.hasSalesRecord, saved.attendedSession, saved.productReady].filter(Boolean).length
            : null;
          return {
            score,
            isEndorsed: m.hasEndorsement,
            isReady: !m.hasEndorsement && score === 4,
            isIncomplete: !m.hasEndorsement && score !== 4
          };
        };

        const readinessStats = menteeDirectory.reduce(
          (acc, m) => {
            const st = getMenteeReadinessStatus(m);
            if (st.isEndorsed) acc.endorsed += 1;
            else if (st.score === 4) acc.ready += 1;
            else if (st.score !== null) acc.inProgress += 1;
            else acc.unreviewed += 1;
            return acc;
          },
          { ready: 0, inProgress: 0, endorsed: 0, unreviewed: 0 }
        );

        const filteredCheckList = menteeDirectory.filter((m) => {
          const st = getMenteeReadinessStatus(m);
          if (readinessFilterTab === 'ready' && !st.isReady) return false;
          if (readinessFilterTab === 'incomplete' && !st.isIncomplete) return false;
          if (readinessFilterTab === 'endorsed' && !st.isEndorsed) return false;
          const q = readinessSearch.trim().toLowerCase();
          if (!q) return true;
          return (
            m.menteeName.toLowerCase().includes(q) ||
            m.businessName.toLowerCase().includes(q)
          );
        });

        const checklistItems: {
          key: 'hasSsm' | 'hasSalesRecord' | 'attendedSession' | 'productReady';
          title: string;
          hint: string;
        }[] = [
          {
            key: 'hasSsm',
            title: isEn ? '1. Valid SSM registration' : '1. Ada pendaftaran SSM',
            hint: activeCheckMentee?.ssmNumber
              ? (isEn ? `Recorded SSM No.: ${activeCheckMentee.ssmNumber}` : `No. SSM direkod: ${activeCheckMentee.ssmNumber}`)
              : (isEn ? 'Active and valid SSM business registration certificate.' : 'Sijil pendaftaran perniagaan SSM aktif dan sah.')
          },
          {
            key: 'hasSalesRecord',
            title: isEn ? '2. Daily sales records' : '2. Ada rekod jualan harian',
            hint: isEn ? 'Cash book, bank statement, or 1–3 months cashflow ledger.' : 'Buku tunai, penyata bank atau lejar aliran tunai 1–3 bulan.'
          },
          {
            key: 'attendedSession',
            title: isEn ? '3. Attended mentoring session' : '3. Pernah hadir sesi bimbingan',
            hint: activeCheckMentee
              ? `${activeCheckMentee.completedSessions > 0 ? (isEn ? `${activeCheckMentee.completedSessions} sessions done` : `${activeCheckMentee.completedSessions} sesi selesai`) : (isEn ? 'No sessions yet' : 'Belum ada sesi')} · ${activeCheckMentee.totalLogs > 0 ? (isEn ? `${activeCheckMentee.totalLogs} logs` : `${activeCheckMentee.totalLogs} catatan`) : (isEn ? 'No logs' : 'Tiada catatan')}`
              : (isEn ? 'At least 1 mentoring session completed.' : 'Sekurang-kurangnya 1 sesi bimbingan disempurnakan.')
          },
          {
            key: 'productReady',
            title: isEn ? '4. Market-ready product or service' : '4. Produk atau servis siap dijual',
            hint: isEn ? 'Basic packaging, clear pricing, and ready for sale.' : 'Pembungkusan asas, harga jualan jelas dan sedia untuk pasaran.'
          }
        ];

        const readyCount = [
          draftGrantCheck.hasSsm,
          draftGrantCheck.hasSalesRecord,
          draftGrantCheck.attendedSession,
          draftGrantCheck.productReady
        ].filter(Boolean).length;

        const isFullyReady = readyCount === 4;
        const readinessPercent = Math.round((readyCount / 4) * 100);

        const readinessSegments = [
          { name: isEn ? 'Fully Eligible' : 'Layak Penuh', value: readinessStats.ready, color: mentorTheme.chartPrimary, secondaryLabel: readinessStats.ready > 0 ? `${readinessStats.ready} ${isEn ? 'youth' : 'belia'}` : (isEn ? 'None' : 'Tiada') },
          { name: isEn ? 'Under Review' : 'Dalam Semakan', value: readinessStats.inProgress, color: '#D97706', secondaryLabel: readinessStats.inProgress > 0 ? `${readinessStats.inProgress} ${isEn ? 'youth' : 'belia'}` : (isEn ? 'None' : 'Tiada') },
          { name: isEn ? 'Endorsed' : 'Sudah Disokong', value: readinessStats.endorsed, color: mentorTheme.chartSecondary, secondaryLabel: readinessStats.endorsed > 0 ? `${readinessStats.endorsed} ${isEn ? 'youth' : 'belia'}` : (isEn ? 'None' : 'Tiada') },
          { name: isEn ? 'Unreviewed' : 'Belum Disemak', value: readinessStats.unreviewed, color: '#94A3B8', secondaryLabel: readinessStats.unreviewed > 0 ? `${readinessStats.unreviewed} ${isEn ? 'youth' : 'belia'}` : (isEn ? 'None' : 'Tiada') }
        ];

        return (
          <div key="readiness" className="space-y-4 animate-dashboard-tab">
            {/* Gabungan Semak Kelayakan Asas Geran & Senarai Belia (Kiri) + Graf Donat & Borang 4 Syarat (Kanan) */}
            <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,52fr)_minmax(0,48fr)] gap-4 items-start">
              {/* Lajur Kiri: 1 Kad Bersepadu (Semak Kelayakan Asas Geran + 4 Metrik + Carian & Senarai Belia) */}
              <div className={`rounded-2xl border backdrop-blur-xs overflow-visible flex flex-col ${mentorTheme.surfaceClass}`}>
                <div className={`p-5 space-y-4 border-b rounded-t-2xl ${mentorTheme.dividerClass}`}>
                  <div className="flex items-center gap-2.5">
                    <ClipboardCheck className={`w-5 h-5 shrink-0 ${mentorTheme.accentTextClass}`} />
                    <div>
                      <h3 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-[#F1F5F9] tracking-tight">
                        {isEn ? 'Basic Grant Eligibility Check' : 'Semak Kelayakan Asas Geran'}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                        {isEn
                          ? 'Evaluation of 4 core criteria before issuing the K-Belia Grant Endorsement Letter.'
                          : 'Penilaian 4 syarat teras sebelum pengeluaran Surat Sokongan Geran K-Belia.'}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setReadinessFilterTab('all')}
                      className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                        readinessFilterTab === 'all'
                          ? mentorTheme.activeMiniBtnClass
                          : `${mentorTheme.surfaceMutedClass} ${mentorTheme.dividerClass} hover:border-slate-300 dark:hover:border-slate-600`
                      }`}
                    >
                      <span className="text-xs font-medium text-slate-600 dark:text-slate-400 block">
                        {isEn ? 'Total Youth' : 'Jumlah Belia'}
                      </span>
                      <span className="font-display text-2xl font-bold text-slate-900 dark:text-[#F1F5F9] tabular-nums mt-0.5 block">
                        {menteeDirectory.length}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setReadinessFilterTab('ready')}
                      className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                        readinessFilterTab === 'ready'
                          ? mentorTheme.activeMiniBtnClass
                          : `${mentorTheme.surfaceMutedClass} ${mentorTheme.dividerClass} hover:border-slate-300 dark:hover:border-slate-600`
                      }`}
                    >
                      <span className="text-xs font-medium text-slate-600 dark:text-slate-400 block">
                        {isEn ? 'Fully Eligible' : 'Layak Penuh'}
                      </span>
                      <span className={`font-display text-2xl font-bold tabular-nums mt-0.5 block ${mentorTheme.accentTextClass}`}>
                        {readinessStats.ready}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setReadinessFilterTab('incomplete')}
                      className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                        readinessFilterTab === 'incomplete'
                          ? mentorTheme.activeMiniBtnClass
                          : `${mentorTheme.surfaceMutedClass} ${mentorTheme.dividerClass} hover:border-slate-300 dark:hover:border-slate-600`
                      }`}
                    >
                      <span className="text-xs font-medium text-slate-600 dark:text-slate-400 block">
                        {isEn ? 'Incomplete' : 'Belum Lengkap'}
                      </span>
                      <span className="font-display text-2xl font-bold text-amber-700 dark:text-amber-400 tabular-nums mt-0.5 block">
                        {readinessStats.inProgress + readinessStats.unreviewed}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setReadinessFilterTab('endorsed')}
                      className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                        readinessFilterTab === 'endorsed'
                          ? mentorTheme.activeMiniBtnClass
                          : `${mentorTheme.surfaceMutedClass} ${mentorTheme.dividerClass} hover:border-slate-300 dark:hover:border-slate-600`
                      }`}
                    >
                      <span className="text-xs font-medium text-slate-600 dark:text-slate-400 block">
                        {isEn ? 'Endorsed' : 'Sudah Disokong'}
                      </span>
                      <span className="font-display text-2xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums mt-0.5 block">
                        {readinessStats.endorsed}
                      </span>
                    </button>
                  </div>
                </div>

                {menteeDirectory.length === 0 ? (
                  <div className="p-8 text-center space-y-3">
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      {isEn ? 'No youth records to review yet.' : 'Belum ada rekod belia untuk disemak.'}
                    </p>
                    <button
                      type="button"
                      onClick={() => handleSubTabChange('sessions')}
                      className={`px-4 py-2 text-sm font-semibold cursor-pointer ${mentorTheme.primaryButtonClass}`}
                    >
                      {isEn ? 'View Sessions' : 'Lihat Sesi'}
                    </button>
                  </div>
                ) : (
                  <>
                    <ReferenceTableToolbar
                      accent="blue"
                      searchValue={readinessSearch}
                      onSearchChange={setReadinessSearch}
                      searchPlaceholder={isEn ? 'Search name or business...' : 'Cari nama atau perniagaan...'}
                      filterCount={readinessFilterTab !== 'all' ? 1 : 0}
                      onResetFilters={() => setReadinessFilterTab('all')}
                      filterContent={
                        <div>
                          <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                            {isEn ? 'Readiness Status' : 'Status Kesediaan'}
                          </span>
                          <div className="grid grid-cols-2 gap-1.5">
                            {(
                              [
                                { id: 'all', label: isEn ? 'All' : 'Semua' },
                                { id: 'ready', label: isEn ? 'Fully Eligible' : 'Layak Penuh' },
                                { id: 'incomplete', label: isEn ? 'Incomplete' : 'Belum Lengkap' },
                                { id: 'endorsed', label: isEn ? 'Endorsed' : 'Sudah Disokong' }
                              ] as const
                            ).map((opt) => (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() => setReadinessFilterTab(opt.id)}
                                className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer transition-colors ${
                                  readinessFilterTab === opt.id
                                    ? mentorTheme.activeMiniBtnClass
                                    : mentorTheme.secondaryButtonClass
                                }`}
                              >
                                {opt.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      }
                    />
                    <div className={`divide-y max-h-[560px] overflow-y-auto rounded-b-2xl ${mentorTheme.dividerClass}`}>
                      {filteredCheckList.length === 0 ? (
                        <div className="py-8 px-4 text-center text-xs text-slate-600 dark:text-slate-400">
                          {isEn ? 'No youth in this category.' : 'Tiada belia dalam kategori ini.'}
                        </div>
                      ) : (
                        filteredCheckList.map((m) => {
                          const isSelected = activeCheckMentee?.key === m.key;
                          const saved = grantChecks.find(
                            (c) => c.mentorId === currentMentor.id && c.menteeKey === m.key
                          );
                          const score = saved
                            ? [saved.hasSsm, saved.hasSalesRecord, saved.attendedSession, saved.productReady].filter(Boolean).length
                            : null;
                          return (
                            <button
                              key={m.key}
                              type="button"
                              onClick={() => setSelectedCheckMenteeKey(m.key)}
                              className={`w-full text-left px-4 py-3 flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                                isSelected
                                  ? 'bg-[#1D4ED8]/10 dark:bg-[#3B82F6]/15 font-semibold'
                                  : mentorTheme.rowHoverClass
                              }`}
                            >
                              <div className="min-w-0">
                                <p className={`text-sm font-semibold truncate ${isSelected ? mentorTheme.accentStrongTextClass : 'text-slate-900 dark:text-[#F1F5F9]'}`}>
                                  {m.menteeName}
                                </p>
                                <p className="text-xs text-slate-600 dark:text-slate-400 truncate">
                                  {m.businessName}
                                </p>
                              </div>
                              <span className={`text-xs font-semibold shrink-0 tabular-nums ${
                                m.hasEndorsement
                                  ? 'text-emerald-700 dark:text-emerald-400'
                                  : score === 4
                                  ? mentorTheme.accentTextClass
                                  : score !== null
                                  ? 'text-amber-700 dark:text-amber-400'
                                  : 'text-slate-500 dark:text-slate-400'
                              }`}>
                                {m.hasEndorsement
                                  ? (isEn ? 'Endorsed' : 'Disokong')
                                  : score !== null
                                  ? score === 4
                                    ? (isEn ? 'Fully Eligible' : 'Layak Penuh')
                                    : `${score} ${isEn ? 'Criteria' : 'Kriteria'}`
                                  : (isEn ? 'New' : 'Baru')}
                              </span>
                            </button>
                          );
                        })
                      )}
                    </div>
                  </>
                )}
              </div>

              {/* Lajur Kanan: Graf Donat Status Kesiapsiagaan (Atas) + Borang 4 Syarat Teras (Bawah) */}
              <div className="flex flex-col gap-4 min-w-0">
                <RoleDonutCard
                  role="mentor"
                  title={isEn ? 'Readiness Status' : 'Status Kesiapsiagaan'}
                  icon={Award}
                  segments={readinessSegments}
                  centerValue={menteeDirectory.length}
                  centerLabel={isEn ? 'Youth' : 'Belia'}
                  valueUnit={isEn ? 'youth' : 'orang'}
                  emptyState={{
                    title: isEn ? 'No Youth Yet' : 'Belum Ada Belia',
                    description: isEn ? 'Eligibility list will appear once youth sessions are recorded.' : 'Senarai kelayakan akan dipaparkan apabila sesi belia direkodkan.'
                  }}
                />

                {menteeDirectory.length > 0 && activeCheckMentee && (
                  <div className={`rounded-2xl border backdrop-blur-xs overflow-hidden ${mentorTheme.surfaceClass}`}>
                    <div className={`p-4 sm:p-5 border-b space-y-3 ${mentorTheme.surfaceMutedClass} ${mentorTheme.dividerClass}`}>
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <h4 className="font-display text-base font-bold text-slate-900 dark:text-[#F1F5F9]">
                            {activeCheckMentee.menteeName}
                          </h4>
                          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                            {activeCheckMentee.businessName} &middot; {localizeDistrict(activeCheckMentee.district, language)}
                          </p>
                        </div>
                        <span className={`text-sm font-bold tabular-nums ${
                          isFullyReady
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-amber-700 dark:text-amber-400'
                        }`}>
                          {isFullyReady
                            ? isEn
                              ? 'All criteria met'
                              : 'Semua syarat dipenuhi'
                            : isEn
                              ? `${4 - readyCount} criteria left`
                              : `Baki ${4 - readyCount} syarat lagi`}{' '}
                          &middot;{' '}
                          {isFullyReady
                            ? (isEn ? 'Eligible for Endorsement' : 'Layak Disokong')
                            : (isEn ? 'Incomplete' : 'Belum Lengkap')}
                        </span>
                      </div>

                      {/* Linear Progress Bar */}
                      <div className="space-y-2">
                        <PortalLinearProgress
                          value={readinessPercent}
                          role="mentor"
                          tone={isFullyReady ? 'success' : 'role'}
                          variant="detailed"
                          showMilestones
                          ariaLabel={isEn ? 'Grant readiness progress' : 'Kemajuan kelayakan geran'}
                        />
                        <div
                          className={`px-3 py-2 rounded-xl border text-xs font-medium flex items-center gap-2 ${
                            isFullyReady
                              ? 'bg-emerald-50/80 border-emerald-200 text-emerald-800 dark:bg-emerald-950/40 dark:border-emerald-800/60 dark:text-emerald-300'
                              : 'bg-amber-50/80 border-amber-200 text-amber-800 dark:bg-amber-950/40 dark:border-amber-800/60 dark:text-amber-300'
                          }`}
                        >
                          {isFullyReady ? (
                            <CheckCircle2 className="w-4 h-4 shrink-0" />
                          ) : (
                            <AlertCircle className="w-4 h-4 shrink-0" />
                          )}
                          <span>
                            {isFullyReady
                              ? (isEn
                                ? 'All 4 core criteria met. Entrepreneur is ready to receive the Official Grant Endorsement Letter.'
                                : 'Semua 4 kriteria asas telah dipenuhi. Usahawan ini sedia untuk menerima Surat Sokongan Geran Rasmi.')
                              : (isEn
                                ? `Complete ${4 - readyCount} remaining core criteria before recommending a full grant endorsement letter.`
                                : `Lengkapkan baki ${4 - readyCount} kriteria asas lagi sebelum mengesyorkan surat sokongan geran penuh.`)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className={`divide-y ${mentorTheme.dividerClass}`}>
                      {checklistItems.map((item) => {
                        const checked = draftGrantCheck[item.key];
                        return (
                          <div
                            key={item.key}
                            className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                          >
                            <div className="min-w-0 space-y-1">
                              <p className="text-sm font-semibold text-slate-900 dark:text-[#F1F5F9]">
                                {item.title}
                              </p>
                              <p className="text-xs text-slate-600 dark:text-slate-400">
                                {item.hint}
                              </p>
                            </div>
                            <div className={`inline-flex items-center p-1 rounded-xl border shrink-0 self-start sm:self-center ${mentorTheme.surfaceMutedClass} ${mentorTheme.dividerClass}`}>
                              <button
                                type="button"
                                onClick={() =>
                                  setDraftGrantCheck((prev) => ({ ...prev, [item.key]: true }))
                                }
                                className={`px-3.5 py-1 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap transition-colors ${
                                  checked
                                    ? mentorTheme.segmentedActiveClass
                                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-[#F1F5F9]'
                                }`}
                              >
                                {isEn ? 'Yes' : 'Ya'}
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setDraftGrantCheck((prev) => ({ ...prev, [item.key]: false }))
                                }
                                className={`px-3.5 py-1 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap transition-colors ${
                                  !checked
                                    ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 shadow-2xs'
                                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-[#F1F5F9]'
                                }`}
                              >
                                {isEn ? 'Not Yet' : 'Belum'}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className={`p-4 sm:p-5 border-t space-y-4 ${mentorTheme.dividerClass}`}>
                      <div>
                        <label className="block text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1.5">
                          {isEn ? 'Brief Notes (Optional)' : 'Catatan Ringkas (Pilihan)'}
                        </label>
                        <input
                          type="text"
                          value={draftGrantCheck.notes}
                          onChange={(e) =>
                            setDraftGrantCheck((prev) => ({ ...prev, notes: e.target.value }))
                          }
                          placeholder={isEn ? 'Example: SSM documents complete, ready to apply for RM3,000 grant.' : 'Contoh: Dokumen SSM lengkap, sedia mohon geran RM3,000.'}
                          className={`w-full px-3.5 py-2 rounded-xl text-sm ${mentorTheme.inputClass}`}
                        />
                      </div>

                      <div className="flex flex-wrap items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => saveMenteeGrantCheck(false)}
                          className={`px-4 py-2 text-sm font-semibold cursor-pointer ${mentorTheme.secondaryButtonClass}`}
                        >
                          {isEn ? 'Save Check' : 'Simpan Semakan'}
                        </button>
                        {(() => {
                          const checkGrantMatch = getGrantEndorsementMatch({
                            name: activeCheckMentee.menteeName,
                            businessName: activeCheckMentee.businessName
                          });
                          if (checkGrantMatch.state === 'pending' && checkGrantMatch.grant) {
                            return (
                              <button
                                type="button"
                                onClick={() => {
                                  saveMenteeGrantCheck(true);
                                  const summaryText = isEn
                                    ? `Mentor Review (${readyCount === 4 ? 'All criteria met' : `${readyCount} criteria met`}): ${
                                        draftGrantCheck.hasSsm ? 'Valid SSM' : 'SSM incomplete'
                                      }, ${
                                        draftGrantCheck.hasSalesRecord ? 'sales records available' : 'sales records incomplete'
                                      }, ${
                                        draftGrantCheck.attendedSession ? 'attended coaching session' : 'session not attended yet'
                                      }, ${
                                        draftGrantCheck.productReady ? 'market-ready product' : 'product in preparation'
                                      }.${draftGrantCheck.notes ? ` Notes: ${draftGrantCheck.notes}` : ''}`
                                    : `Semakan Mentor (${readyCount === 4 ? 'Semua syarat lengkap' : `${readyCount} syarat dipenuhi`}): ${
                                        draftGrantCheck.hasSsm ? 'Ada SSM' : 'SSM belum lengkap'
                                      }, ${
                                        draftGrantCheck.hasSalesRecord ? 'ada rekod jualan' : 'rekod jualan belum lengkap'
                                      }, ${
                                        draftGrantCheck.attendedSession ? 'hadir sesi bimbingan' : 'belum hadir sesi'
                                      }, ${
                                        draftGrantCheck.productReady ? 'produk siap dijual' : 'produk dalam penyediaan'
                                      }.${draftGrantCheck.notes ? ` Catatan: ${draftGrantCheck.notes}` : ''}`;

                                  openEndorseGrantModal(checkGrantMatch.grant!);
                                  setNewEndorsementReadiness(summaryText);
                                  setEndorsementSubTab('pending_endorsement');
                                  setSelectedPendingGrantId(checkGrantMatch.grant!.id);
                                  handleSubTabChange('endorsements');
                                }}
                                className={`px-4 py-2 text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer ${mentorTheme.primaryButtonClass}`}
                              >
                                <Award className="w-4 h-4" />
                                <span>{isEn ? 'Review & Endorse' : 'Semak & Sokong'}</span>
                              </button>
                            );
                          }
                          if (checkGrantMatch.state === 'revision_required') {
                            return (
                              <span className="px-3 py-2 rounded-xl text-xs font-semibold border border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800/60 dark:bg-rose-950/30 dark:text-rose-300 inline-flex items-center gap-1.5">
                                <Clock className="w-3.5 h-3.5" />
                                <span>{isEn ? 'Awaiting Youth Revision' : 'Menunggu Kemaskini Belia'}</span>
                              </span>
                            );
                          }
                          if (checkGrantMatch.state === 'endorsed') {
                            return (
                              <span className="px-3 py-2 rounded-xl text-xs font-semibold border border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/30 dark:text-emerald-300 inline-flex items-center gap-1.5">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>{isEn ? 'Already Endorsed' : 'Sudah Disokong'}</span>
                              </span>
                            );
                          }
                          return (
                            <span className={`px-3 py-2 rounded-xl text-xs font-medium border text-slate-500 dark:text-slate-400 inline-flex items-center gap-1.5 ${mentorTheme.surfaceMutedClass} ${mentorTheme.dividerClass}`}>
                              <Lock className="w-3.5 h-3.5" />
                              <span>
                                {isEn
                                  ? 'No pending youth grant application'
                                  : 'Tiada permohonan geran menunggu semakan'}
                              </span>
                            </span>
                          );
                        })()}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })()}

      {/* ===================================================================== */}
      {/* TAB 2: SOKONGAN RASMI USAHAWAN BELIA (SPLIT-PANE LIVE LETTER PREVIEW) */}
      {/* ===================================================================== */}
      {currentSubTab === 'endorsements' && (() => {
        const activeEndorsements = mentorEndorsements.filter((e) => e.status === 'active');
        const totalRecommendedValue = activeEndorsements.reduce(
          (sum, e) => sum + parseNumericAmount(e.recommendedAmount),
          0
        );
        const count5k10k = activeEndorsements.filter(
          (e) => e.recommendedAmount === 'RM5,000' || e.recommendedAmount === 'RM10,000'
        ).length;

        const activePendingGrant =
          filteredYouthGrants.find((g) => g.id === selectedPendingGrantId) ||
          youthGrantsPagination.paginatedItems[0] ||
          filteredYouthGrants[0] ||
          null;

        const activeEndorsement =
          filteredEndorsements.find((e) => e.id === selectedEndorsementId) ||
          endorsementsPagination.paginatedItems[0] ||
          filteredEndorsements[0] ||
          null;

        const hasActivePendingFilters =
          Boolean(grantReviewSearch.trim()) ||
          grantReviewDistrictFilter !== 'all' ||
          grantReviewTierFilter !== 'all' ||
          grantReviewSortPreset !== DEFAULT_SORT_VALUE;

        const hasActiveEndorsedFilters =
          Boolean(endorsementsSearch.trim()) ||
          endorsementsGrantFilter !== 'all' ||
          endorsementsSortPreset !== DEFAULT_SORT_VALUE;

        const resetActiveEndorsementTabFilters = () => {
          if (endorsementSubTab === 'pending_endorsement') {
            setGrantReviewSearch('');
            setGrantReviewDistrictFilter('all');
            setGrantReviewTierFilter('all');
            setGrantReviewSortPreset(DEFAULT_SORT_VALUE);
          } else {
            setEndorsementsSearch('');
            setEndorsementsGrantFilter('all');
            setEndorsementsSortPreset(DEFAULT_SORT_VALUE);
          }
          setMobileEndorsementOpen(false);
        };

        const activeFilterCount =
          endorsementSubTab === 'pending_endorsement'
            ? (grantReviewDistrictFilter !== 'all' ? 1 : 0) +
              (grantReviewTierFilter !== 'all' ? 1 : 0) +
              (grantReviewSortPreset !== DEFAULT_SORT_VALUE ? 1 : 0)
            : (endorsementsGrantFilter !== 'all' ? 1 : 0) +
              (endorsementsSortPreset !== DEFAULT_SORT_VALUE ? 1 : 0);

        const activePendingMenteeCheck = activePendingGrant
          ? grantChecks.find(
              (c) =>
                c.mentorId === currentMentor.id &&
                (c.businessName?.trim().toLowerCase() === activePendingGrant.businessName?.trim().toLowerCase() ||
                  c.menteeName?.trim().toLowerCase() === activePendingGrant.applicantName?.trim().toLowerCase())
            ) || null
          : null;

        const activePendingCheckScore = activePendingMenteeCheck
          ? [
              activePendingMenteeCheck.hasSsm,
              activePendingMenteeCheck.hasSalesRecord,
              activePendingMenteeCheck.attendedSession,
              activePendingMenteeCheck.productReady
            ].filter(Boolean).length
          : null;

        return (
          <div key="endorsements" className="space-y-4 animate-dashboard-tab">
            {/* Tier Summary KPI Strip */}
            <div className={`grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x rounded-2xl border backdrop-blur-xs ${mentorTheme.surfaceClass} ${mentorTheme.dividerClass}`}>
              <div className="p-4 sm:p-5">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 block">
                  {isEn ? 'Pending Support' : 'Perlu Sokongan'}
                </span>
                <span className="font-display text-2xl font-bold mt-1 tabular-nums block">
                  <LivingNumber value={pendingMentorGrants.length} role="mentor" highlight="primary" durationMs={480} />
                </span>
              </div>
              <div className="p-4 sm:p-5">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 block">
                  {isEn ? 'Active Endorsement Letters' : 'Surat Perakuan Aktif'}
                </span>
                <span className="font-display text-2xl font-bold mt-1 tabular-nums block">
                  <LivingNumber value={activeEndorsements.length} role="mentor" durationMs={480} />
                </span>
              </div>
              <div className="p-4 sm:p-5">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 block">
                  {isEn ? 'Total Recommended Value' : 'Jumlah Nilai Disyor'}
                </span>
                <span className="font-display text-2xl font-bold mt-1 tabular-nums block">
                  <LivingNumber value={`RM ${totalRecommendedValue.toLocaleString(isEn ? 'en-MY' : 'ms-MY')}`} role="mentor" highlight="primary" durationMs={560} />
                </span>
              </div>
              <div className="p-4 sm:p-5">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 block">
                  {isEn ? 'Catalyst & Scale-Up' : 'Pemangkin & Skala'}
                </span>
                <span className="font-display text-2xl font-bold mt-1 tabular-nums block">
                  <LivingNumber value={count5k10k} role="mentor" highlight="secondary" durationMs={480} />
                </span>
              </div>
            </div>

            <WorkspaceHeaderCard
              role="mentor"
              icon={<CardHeaderSvgEmblem kind="grantSupport" role="mentor" className="w-8 h-8" />}
              title={isEn ? 'Grant Support' : 'Sokongan Geran'}
              subtitle={
                endorsementSubTab === 'pending_endorsement'
                  ? isEn
                    ? 'Review pending youth grant applications on the left and issue your official endorsement letter on the right.'
                    : 'Semak permohonan geran belia di kiri dan sahkan sokongan serta jana surat perakuan di kanan.'
                  : isEn
                    ? 'Select an endorsement letter on the left to review the verified official document live on the right.'
                    : 'Pilih surat perakuan di kiri untuk menyemak dokumen rasmi berkod pengesahan secara langsung di kanan.'
              }
              tabs={[
                {
                  id: 'pending_endorsement',
                  label: isEn ? 'Needs Support' : 'Perlu Sokongan',
                  count: pendingMentorGrants.length
                },
                {
                  id: 'endorsed',
                  label: isEn ? 'Endorsed Letters' : 'Surat Disokong',
                  count: activeEndorsements.length
                }
              ]}
              activeTab={endorsementSubTab}
              onTabChange={(id) => {
                setEndorsementSubTab(id as 'pending_endorsement' | 'endorsed');
                setMobileEndorsementOpen(false);
              }}
              searchValue={endorsementSubTab === 'pending_endorsement' ? grantReviewSearch : endorsementsSearch}
              onSearchChange={(val) => {
                if (endorsementSubTab === 'pending_endorsement') setGrantReviewSearch(val);
                else setEndorsementsSearch(val);
              }}
              searchPlaceholder={
                endorsementSubTab === 'pending_endorsement'
                  ? isEn
                    ? 'Search applicant, business or program...'
                    : 'Cari pemohon, perniagaan atau program...'
                  : isEn
                  ? 'Search entrepreneur, code or district...'
                  : 'Cari usahawan, kod atau daerah...'
              }
              filterCount={activeFilterCount}
              onResetFilters={resetActiveEndorsementTabFilters}
              sortOptions={endorsementSubTab === 'pending_endorsement' ? grantReviewSortOptions : endorsementsSortOptions}
              sortValue={endorsementSubTab === 'pending_endorsement' ? grantReviewSortPreset : endorsementsSortPreset}
              onSortChange={(val) => {
                if (endorsementSubTab === 'pending_endorsement') setGrantReviewSortPreset(val);
                else setEndorsementsSortPreset(val);
              }}
              extraControls={
                <div className="flex items-center gap-2 shrink-0">
                  <ListViewModeToggle role="mentor" mode={mentorListViewMode} onChange={setMentorListViewMode} />
                  <RowActionMenu
                    ariaLabel={isEn ? 'Status filter and list actions' : 'Menu tapis status dan tindakan senarai'}
                    menuWidthClass="w-60"
                    buttonClassName={mentorTheme.iconButtonClass}
                    items={[
                      {
                        label: isEn ? `Filter: Needs Support (${pendingMentorGrants.length})` : `Filter: Perlu Sokongan (${pendingMentorGrants.length})`,
                        icon: <Clock className="w-3.5 h-3.5" />,
                        tone: endorsementSubTab === 'pending_endorsement' ? 'accent' : 'default',
                        onClick: () => {
                          setEndorsementSubTab('pending_endorsement');
                          setMobileEndorsementOpen(false);
                        }
                      },
                      {
                        label: isEn ? `Filter: Endorsed Letters (${activeEndorsements.length})` : `Filter: Surat Disokong (${activeEndorsements.length})`,
                        icon: <CheckCircle2 className="w-3.5 h-3.5" />,
                        tone: endorsementSubTab === 'endorsed' ? 'accent' : 'default',
                        onClick: () => {
                          setEndorsementSubTab('endorsed');
                          setMobileEndorsementOpen(false);
                        }
                      },
                      {
                        label: isEn ? 'Refresh List' : 'Muat Semula Senarai',
                        icon: <RefreshCw className="w-3.5 h-3.5" />,
                        dividerBefore: true,
                        onClick: () => {
                          onRefresh?.();
                          triggerToast(
                            isEn ? 'Grant support list refreshed.' : 'Senarai sokongan geran dikemas kini.',
                            'info'
                          );
                        }
                      },
                      {
                        label: isEn ? 'Reset Filters' : 'Reset Filter',
                        icon: <RotateCcw className="w-3.5 h-3.5" />,
                        disabled:
                          endorsementSubTab === 'pending_endorsement'
                            ? !hasActivePendingFilters
                            : !hasActiveEndorsedFilters,
                        onClick: resetActiveEndorsementTabFilters
                      }
                    ]}
                  />
                </div>
              }
              filterContent={
                endorsementSubTab === 'pending_endorsement' ? (
                  <>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                        {isEn ? 'District' : 'Daerah'}
                      </label>
                      <select
                        value={grantReviewDistrictFilter}
                        onChange={(e) => setGrantReviewDistrictFilter(e.target.value as 'all' | KelantanDistrict)}
                        className={`w-full px-3 py-2 rounded-xl text-sm font-medium cursor-pointer focus:outline-none ${mentorTheme.inputClass}`}
                      >
                        <option value="all">{isEn ? 'All Districts' : 'Semua Daerah'}</option>
                        {uniqueGrantReviewDistricts.map((d) => (
                          <option key={d} value={d}>
                            {localizeDistrict(d, language)}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                        {isEn ? 'Grant Scheme' : 'Skim Geran'}
                      </span>
                      <div className="grid grid-cols-2 gap-1.5">
                        {(
                          [
                            { id: 'all', label: isEn ? 'All Tiers' : 'Semua Skim' },
                            { id: 'RM3,000', label: 'RM3,000' },
                            { id: 'RM5,000', label: 'RM5,000' },
                            { id: 'RM10,000', label: 'RM10,000' }
                          ] as const
                        ).map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setGrantReviewTierFilter(opt.id)}
                            className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer transition-colors ${
                              grantReviewTierFilter === opt.id
                                ? mentorTheme.activeMiniBtnClass
                                : mentorTheme.secondaryButtonClass
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </>
                ) : (
                  <div>
                    <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      {isEn ? 'Grant Tier' : 'Tahap Geran'}
                    </span>
                    <div className="grid grid-cols-2 gap-1.5">
                      {(
                        [
                          { id: 'all', label: isEn ? 'All Tiers' : 'Semua Tahap' },
                          { id: 'RM3,000', label: 'RM3,000' },
                          { id: 'RM5,000', label: 'RM5,000' },
                          { id: 'RM10,000', label: 'RM10,000' }
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setEndorsementsGrantFilter(opt.id)}
                          className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer transition-colors ${
                            endorsementsGrantFilter === opt.id
                              ? mentorTheme.activeMiniBtnClass
                              : mentorTheme.secondaryButtonClass
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )
              }
            />

            <div className="px-4 py-3 rounded-2xl border border-blue-200/80 bg-blue-50/75 dark:border-blue-800/60 dark:bg-blue-950/30 flex items-start gap-2.5 text-xs sm:text-[0.8125rem] text-blue-900 dark:text-blue-200 leading-relaxed">
              <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-[#1D4ED8] dark:text-blue-300" />
              <span>
                {isEn
                  ? 'Official Workflow: Only Admins publish grant programs. Youth apply first, Mentors can only endorse pending applications submitted by youth, and Admins approve after Mentor endorsement.'
                  : 'Aliran Rasmi: Hanya Pentadbir membuka program geran. Belia memohon dahulu, Mentor hanya boleh memberi perakuan ke atas permohonan belia berstatus Menunggu Semakan, dan Pentadbir meluluskan selepas perakuan Mentor.'}
              </span>
            </div>

            {endorsementSubTab === 'pending_endorsement' ? (
              filteredYouthGrants.length === 0 ? (
                <div className={`rounded-2xl border backdrop-blur-xs py-12 px-6 text-center space-y-2.5 ${mentorTheme.surfaceClass}`}>
                  <FileCheck className="w-9 h-9 text-slate-400 dark:text-slate-500 mx-auto opacity-60" />
                  <p className="text-sm font-semibold text-slate-900 dark:text-[#F1F5F9]">
                    {hasActivePendingFilters
                      ? isEn
                        ? 'No grant applications match your search or filter.'
                        : 'Tiada permohonan geran sepadan dengan carian atau tapisan.'
                      : isEn
                      ? 'No pending youth grant applications awaiting mentor endorsement.'
                      : 'Tiada permohonan geran belia baharu yang menunggu sokongan mentor.'}
                  </p>
                  {hasActivePendingFilters && (
                    <button
                      type="button"
                      onClick={resetActiveEndorsementTabFilters}
                      className={`px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${mentorTheme.secondaryButtonClass}`}
                    >
                      {isEn ? 'Reset Filters' : 'Reset Filter'}
                    </button>
                  )}
                </div>
              ) : mentorListViewMode === 'compact' ? (
                (() => {
                  const activePendingIdx = activePendingGrant
                    ? filteredYouthGrants.findIndex((g) => g.id === activePendingGrant.id)
                    : -1;
                  const navigatePendingGrant = (nextIdx: number) => {
                    const target = filteredYouthGrants[nextIdx];
                    if (!target) return;
                    setSelectedPendingGrantId(target.id);
                    const targetPage = Math.floor(nextIdx / youthGrantsPagination.pageSize) + 1;
                    if (targetPage !== youthGrantsPagination.currentPage) {
                      youthGrantsPagination.setCurrentPage(targetPage);
                    }
                  };
                  const pendingGrantColumns: CompactColumn<GrantApplication>[] = [
                    {
                      id: 'business',
                      header: isEn ? 'Business / Applicant' : 'Perniagaan / Pemohon',
                      render: (g) => (
                        <div className="min-w-0 max-w-[240px]">
                          <p className="font-semibold text-slate-900 dark:text-[#F1F5F9] truncate">{g.businessName}</p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                            {g.applicantName} · {localizeDistrict(g.district || 'Kelantan', language)}
                          </p>
                        </div>
                      )
                    },
                    {
                      id: 'program',
                      header: isEn ? 'Program' : 'Program',
                      hideBelowMd: true,
                      render: (g) => (
                        <span className="text-slate-700 dark:text-slate-300 truncate block max-w-[200px]">{g.programTitle}</span>
                      )
                    },
                    {
                      id: 'amount',
                      header: isEn ? 'Amount' : 'Nilai',
                      align: 'right',
                      render: (g) => (
                        <span className="font-mono font-semibold text-slate-900 dark:text-[#F1F5F9] whitespace-nowrap">
                          {g.grantAmount || g.amount || 'RM3,000'}
                        </span>
                      )
                    },
                    {
                      id: 'status',
                      header: isEn ? 'Status' : 'Status',
                      align: 'right',
                      render: (g) => (
                        <span className={`text-xs font-semibold whitespace-nowrap ${g.status === 'revision_required' ? 'text-rose-700 dark:text-rose-400' : 'text-amber-700 dark:text-amber-300'}`}>
                          {g.status === 'revision_required' ? (isEn ? 'Revision' : 'Menunggu Baiki') : (isEn ? 'Needs Support' : 'Perlu Sokongan')}
                        </span>
                      )
                    }
                  ];
                  return (
                    <div className="space-y-3">
                      <BulkActionBar
                        role="mentor"
                        selectedCount={pendingGrantsBulk.selectedCount}
                        totalFilteredCount={filteredYouthGrants.length}
                        allPageSelected={pendingGrantsBulk.allPageSelected}
                        allFilteredSelected={pendingGrantsBulk.allFilteredSelected}
                        onSelectAllFiltered={pendingGrantsBulk.selectAllFiltered}
                        onClearSelection={pendingGrantsBulk.clearSelection}
                        onExportCsv={handleBulkExportPendingGrantsCsv}
                        actions={[]}
                      />
                      <CompactDataTable
                        role="mentor"
                        items={youthGrantsPagination.paginatedItems}
                        getId={(g) => g.id}
                        columns={pendingGrantColumns}
                        selectedRowId={pendingGrantDrawerOpen ? activePendingGrant?.id : null}
                        onRowClick={(g) => {
                          setSelectedPendingGrantId(g.id);
                          setPendingGrantDrawerOpen(true);
                        }}
                        selectable
                        isChecked={pendingGrantsBulk.isSelected}
                        onToggleOne={pendingGrantsBulk.toggleOne}
                        allPageSelected={pendingGrantsBulk.allPageSelected}
                        somePageSelected={pendingGrantsBulk.somePageSelected}
                        onTogglePage={pendingGrantsBulk.togglePage}
                        footer={
                          <PaginationBar
                            currentPage={youthGrantsPagination.currentPage}
                            totalItems={youthGrantsPagination.totalItems}
                            itemsPerPage={youthGrantsPagination.pageSize}
                            onPageChange={youthGrantsPagination.setCurrentPage}
                            onPageSizeChange={youthGrantsPagination.setPageSize}
                            itemLabel={isEn ? 'grant applications' : 'permohonan geran'}
                          />
                        }
                      />
                      <SideDetailDrawer
                        role="mentor"
                        open={pendingGrantDrawerOpen && Boolean(activePendingGrant)}
                        onClose={() => setPendingGrantDrawerOpen(false)}
                        title={activePendingGrant?.businessName}
                        positionIndex={activePendingIdx >= 0 ? activePendingIdx : undefined}
                        totalCount={filteredYouthGrants.length}
                        canPrev={activePendingIdx > 0}
                        canNext={activePendingIdx >= 0 && activePendingIdx < filteredYouthGrants.length - 1}
                        onPrev={() => navigatePendingGrant(activePendingIdx - 1)}
                        onNext={() => navigatePendingGrant(activePendingIdx + 1)}
                      >
                        {activePendingGrant && (
                          <div>
                            <SidePreviewHeader
                              role="mentor"
                              media={
                                <div className={`w-12 h-12 rounded-xl border flex items-center justify-center ${mentorTheme.activeMiniBtnClass}`}>
                                  <Award className="w-5 h-5" />
                                </div>
                              }
                              title={activePendingGrant.businessName}
                              subtitle={activePendingGrant.programTitle}
                              meta={
                                <>
                                  <span>{activePendingGrant.applicantName}</span>
                                  <span>&middot;</span>
                                  <span>{localizeDistrict(activePendingGrant.district || 'Kelantan', language)}</span>
                                </>
                              }
                              actions={
                                activePendingGrant.status === 'revision_required' ? (
                                  <span className="px-3 py-1.5 rounded-xl text-xs font-semibold border border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800/60 dark:bg-rose-950/30 dark:text-rose-300 inline-flex items-center gap-1.5">
                                    <Clock className="w-3.5 h-3.5" />
                                    <span>{isEn ? 'Awaiting Revision' : 'Menunggu Baiki Belia'}</span>
                                  </span>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => openEndorseGrantModal(activePendingGrant)}
                                    className={`px-3.5 py-2 text-xs font-semibold inline-flex items-center gap-1.5 ${mentorTheme.primaryButtonClass}`}
                                  >
                                    <Award className="w-3.5 h-3.5" />
                                    <span>{isEn ? 'Confirm Support' : 'Sahkan Sokongan'}</span>
                                  </button>
                                )
                              }
                            />
                            <div className="p-4 sm:p-5 space-y-4">
                              <SidePreviewMetricsStrip
                                role="mentor"
                                columns={3}
                                items={[
                                  { label: isEn ? 'Grant Tier' : 'Nilai Geran', value: activePendingGrant.grantAmount || activePendingGrant.amount || 'RM3,000', accent: true, mono: true },
                                  { label: isEn ? 'Recipient Bank' : 'Bank Penerima', value: activePendingGrant.bankName || '-' },
                                  { label: isEn ? 'Bank Account' : 'No. Akaun', value: activePendingGrant.bankAccountNumber || '-', mono: true }
                                ]}
                              />
                              {activePendingGrant.fundPurpose && (
                                <div className={`p-3.5 rounded-xl border ${mentorTheme.surfaceMutedClass} ${mentorTheme.dividerClass}`}>
                                  <span className="text-[11px] font-semibold kbelia-small-caps text-slate-500 dark:text-slate-400 block mb-1">
                                    {isEn ? 'Proposed Fund Usage' : 'Cadangan Penggunaan Dana'}
                                  </span>
                                  <p className="text-sm text-slate-900 dark:text-[#F1F5F9] leading-relaxed">{activePendingGrant.fundPurpose}</p>
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </SideDetailDrawer>
                    </div>
                  );
                })()
              ) : (
                <GoogleWorkspaceSplitPane
                  role="mentor"
                  mobileOpen={mobileEndorsementOpen && Boolean(activePendingGrant)}
                  onMobileClose={() => setMobileEndorsementOpen(false)}
                  mobileTitle={activePendingGrant ? `${activePendingGrant.businessName} · ${activePendingGrant.grantAmount || activePendingGrant.amount || 'RM3,000'}` : undefined}
                  leftHeader={
                    <div className={`px-4 py-2.5 border-b flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-400 ${mentorTheme.surfaceMutedClass} ${mentorTheme.dividerClass}`}>
                      <span>{filteredYouthGrants.length} {isEn ? 'applications awaiting support' : 'permohonan menunggu sokongan'}</span>
                      {hasActivePendingFilters && (
                        <button
                          type="button"
                          onClick={resetActiveEndorsementTabFilters}
                          className={`font-bold hover:underline cursor-pointer ${mentorTheme.accentTextClass}`}
                        >
                          {isEn ? 'Reset' : 'Reset'}
                        </button>
                      )}
                    </div>
                  }
                  leftContent={youthGrantsPagination.paginatedItems.map((grant) => {
                    const isSelected = activePendingGrant?.id === grant.id;
                    return (
                      <button
                        key={grant.id}
                        type="button"
                        onClick={() => {
                          setSelectedPendingGrantId(grant.id);
                          setMobileEndorsementOpen(true);
                        }}
                        className={`w-full text-left p-3.5 sm:px-4 flex items-start gap-3 transition-colors cursor-pointer ${
                          isSelected ? getWorkspaceActiveRowClass('mentor') : mentorTheme.rowHoverClass
                        }`}
                      >
                        <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${mentorTheme.activeMiniBtnClass}`}>
                          <Award className="w-5 h-5" />
                        </div>
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className={`text-sm font-bold truncate ${isSelected ? mentorTheme.accentTextClass : 'text-slate-900 dark:text-[#F1F5F9]'}`}>
                              {grant.businessName}
                            </span>
                            <span className={`px-2 py-0.5 rounded-lg text-[11px] font-bold font-mono tabular-nums shrink-0 ${mentorTheme.activeNavClass}`}>
                              {grant.grantAmount || grant.amount || 'RM3,000'}
                            </span>
                          </div>
                          <p className="text-xs font-medium text-slate-600 dark:text-slate-400 truncate">
                            {grant.applicantName} &middot; {localizeDistrict(grant.district || 'Kelantan', language)}
                          </p>
                          <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                            <span className="truncate">{grant.programTitle}</span>
                            <span className={`font-semibold shrink-0 ${grant.status === 'revision_required' ? 'text-rose-700 dark:text-rose-300' : 'text-amber-700 dark:text-amber-300'}`}>
                              {grant.status === 'revision_required'
                                ? (isEn ? 'Awaiting Revision' : 'Menunggu Baiki')
                                : (isEn ? 'Needs Support' : 'Perlu Sokongan')}
                            </span>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                  leftFooter={
                    <PaginationBar
                      currentPage={youthGrantsPagination.currentPage}
                      totalItems={youthGrantsPagination.totalItems}
                      itemsPerPage={youthGrantsPagination.pageSize}
                      onPageChange={youthGrantsPagination.setCurrentPage}
                      onPageSizeChange={youthGrantsPagination.setPageSize}
                      itemLabel={isEn ? 'grant applications' : 'permohonan geran'}
                    />
                  }
                  rightContent={
                    !activePendingGrant ? (
                      <SidePreviewEmptyState
                        icon={<Award className="w-10 h-10 text-slate-400 dark:text-slate-500" />}
                        title={isEn ? 'No Grant Application Selected' : 'Tiada Permohonan Geran Dipilih'}
                        description={isEn ? 'Select a pending grant application to review applicant details and issue an endorsement letter.' : 'Pilih permohonan geran di kiri untuk menyemak butiran pemohon dan mengeluarkan surat sokongan.'}
                      />
                    ) : (
                      <div>
                        <SidePreviewHeader
                          role="mentor"
                          media={
                            <div className={`w-12 h-12 rounded-xl border flex items-center justify-center ${mentorTheme.activeMiniBtnClass}`}>
                              <Award className="w-5 h-5" />
                            </div>
                          }
                          title={activePendingGrant.businessName}
                          status={
                            <span className={`px-2.5 py-0.5 rounded-lg text-xs font-semibold ${
                              activePendingGrant.status === 'revision_required'
                                ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300'
                                : 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300'
                            }`}>
                              {activePendingGrant.status === 'revision_required'
                                ? (isEn ? 'Awaiting Revision' : 'Menunggu Baiki Belia')
                                : (isEn ? 'Needs Mentor Endorsement' : 'Perlu Sokongan Mentor')}
                            </span>
                          }
                          subtitle={activePendingGrant.programTitle}
                          meta={
                            <>
                              <span>{activePendingGrant.applicantName}</span>
                              <span>&middot;</span>
                              <span>{localizeDistrict(activePendingGrant.district || 'Kelantan', language)}</span>
                              <span>&middot;</span>
                              <span>{localizeBusinessCategory(activePendingGrant.businessCategory, language)}</span>
                              <span>&middot;</span>
                              <span>
                                <span className="kbelia-acro">SSM</span>:{' '}
                                {activePendingGrant.ssmNumber ? (
                                  <MiddleTruncate text={activePendingGrant.ssmNumber} startChars={8} endChars={5} />
                                ) : (
                                  isEn ? 'Exempt' : 'Dikecualikan'
                                )}
                              </span>
                            </>
                          }
                          actions={
                            activePendingGrant.status === 'revision_required' ? (
                              <span className="px-3 py-1.5 rounded-xl text-xs font-semibold border border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800/60 dark:bg-rose-950/30 dark:text-rose-300 inline-flex items-center gap-1.5">
                                <Clock className="w-3.5 h-3.5" />
                                <span>{isEn ? 'Awaiting Revision' : 'Menunggu Baiki Belia'}</span>
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => openEndorseGrantModal(activePendingGrant)}
                                className={`px-3.5 py-2 text-xs font-semibold inline-flex items-center gap-1.5 ${mentorTheme.primaryButtonClass}`}
                              >
                                <Award className="w-3.5 h-3.5" />
                                <span>{isEn ? 'Confirm Support' : 'Sahkan Sokongan'}</span>
                              </button>
                            )
                          }
                        />

                        <div className="p-4 sm:p-5 space-y-4">
                          <SidePreviewMetricsStrip
                            role="mentor"
                            columns={3}
                            items={[
                              {
                                label: isEn ? 'Grant Tier Requested' : 'Nilai Geran Dimohon',
                                value: activePendingGrant.grantAmount || activePendingGrant.amount || 'RM3,000',
                                accent: true,
                                mono: true
                              },
                              {
                                label: isEn ? 'Recipient Bank' : 'Bank Penerima',
                                value: activePendingGrant.bankName || '-'
                              },
                              {
                                label: isEn ? 'Bank Account No.' : 'No. Akaun Bank',
                                value: activePendingGrant.bankAccountNumber || '-',
                                mono: true
                              }
                            ]}
                          />

                          {activePendingGrant.fundPurpose && (
                            <div className={`p-3.5 rounded-xl border ${mentorTheme.surfaceMutedClass} ${mentorTheme.dividerClass}`}>
                              <span className="text-[11px] font-semibold kbelia-small-caps text-slate-500 dark:text-slate-400 block mb-1">
                                {isEn ? 'Proposed Fund Usage' : 'Cadangan Penggunaan Dana'}
                              </span>
                              <p className="text-sm text-slate-900 dark:text-[#F1F5F9] leading-relaxed kbelia-prose">
                                {activePendingGrant.fundPurpose}
                              </p>
                            </div>
                          )}

                          <div className={`p-3.5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${mentorTheme.surfaceMutedClass} ${mentorTheme.dividerClass}`}>
                            <div className="space-y-1 min-w-0">
                              <span className="text-[11px] font-semibold kbelia-small-caps text-slate-500 dark:text-slate-400 block">
                                {isEn ? '4-Criteria Readiness Pre-Check' : 'Semakan Awal 4 Syarat Kelayakan'}
                              </span>
                              <p className="text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200">
                                {activePendingCheckScore !== null
                                  ? activePendingCheckScore === 4
                                    ? isEn
                                      ? 'All core eligibility criteria verified complete.'
                                      : 'Semua syarat kelayakan asas telah disahkan lengkap.'
                                    : isEn
                                    ? `${activePendingCheckScore} criteria verified (${4 - activePendingCheckScore} remaining).`
                                    : `${activePendingCheckScore} syarat telah disemak (baki ${4 - activePendingCheckScore} lagi).`
                                  : isEn
                                  ? 'No 4-criteria pre-check saved for this business yet.'
                                  : 'Belum ada semakan 4 syarat asas disimpan bagi perniagaan ini.'}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                const matched = menteeDirectory.find(
                                  (m) =>
                                    m.businessName.trim().toLowerCase() === activePendingGrant.businessName?.trim().toLowerCase() ||
                                    m.menteeName.trim().toLowerCase() === activePendingGrant.applicantName?.trim().toLowerCase()
                                );
                                if (matched) setSelectedCheckMenteeKey(matched.key);
                                handleSubTabChange('readiness');
                              }}
                              className={`px-3 py-1.5 text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 ${mentorTheme.secondaryButtonClass}`}
                            >
                              <ClipboardCheck className="w-3.5 h-3.5" />
                              <span>{isEn ? 'Check 4 Criteria' : 'Semak 4 Syarat'}</span>
                            </button>
                          </div>

                          {activePendingGrant.status === 'revision_required' && activePendingGrant.mentorFeedback && (
                            <div className="p-3 rounded-xl border border-rose-200 dark:border-rose-800/60 bg-rose-50/70 dark:bg-rose-950/30 text-xs text-rose-800 dark:text-rose-200">
                              <span className="font-semibold">{isEn ? 'Sent note:' : 'Catatan dihantar:'}</span>{' '}
                              {activePendingGrant.mentorFeedback}
                            </div>
                          )}

                          {revisionOpenGrantId === activePendingGrant.id && (
                            <div className={`p-3 rounded-xl border flex flex-col sm:flex-row items-stretch sm:items-center gap-2 ${mentorTheme.surfaceMutedClass} ${mentorTheme.dividerClass}`}>
                              <input
                                type="text"
                                value={revisionDraftByGrant[activePendingGrant.id] ?? ''}
                                onChange={(e) =>
                                  setRevisionDraftByGrant((prev) => ({
                                    ...prev,
                                    [activePendingGrant.id]: e.target.value
                                  }))
                                }
                                placeholder={isEn ? 'State missing SSM or item to fix...' : 'Nyatakan no. SSM atau butiran perlu baiki...'}
                                className={`flex-1 px-3 py-1.5 rounded-xl text-xs border focus:outline-none ${mentorTheme.inputClass}`}
                              />
                              <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => setRevisionOpenGrantId(null)}
                                  className={`px-2.5 py-1.5 text-xs font-semibold cursor-pointer ${mentorTheme.secondaryButtonClass}`}
                                >
                                  {isEn ? 'Cancel' : 'Batal'}
                                </button>
                                <button
                                  type="button"
                                  disabled={revisionBusyId === activePendingGrant.id}
                                  onClick={() => void handleRequestGrantRevision(activePendingGrant)}
                                  className={`px-3 py-1.5 text-xs font-semibold cursor-pointer disabled:opacity-60 ${mentorTheme.primaryButtonClass}`}
                                >
                                  {revisionBusyId === activePendingGrant.id
                                    ? (isEn ? 'Sending...' : 'Menghantar...')
                                    : (isEn ? 'Send Note' : 'Hantar')}
                                </button>
                              </div>
                            </div>
                          )}

                          <div className={`pt-3 border-t flex flex-wrap items-center justify-end gap-2 ${mentorTheme.dividerClass}`}>
                            <button
                              type="button"
                              onClick={() =>
                                setRevisionOpenGrantId((prev) =>
                                  prev === activePendingGrant.id ? null : activePendingGrant.id
                                )
                              }
                              className={`px-3.5 py-2 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer ${mentorTheme.secondaryButtonClass}`}
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                              <span>{isEn ? 'Request Revision' : 'Minta Baiki'}</span>
                            </button>
                            {activePendingGrant.status === 'revision_required' ? (
                              <span className="px-3.5 py-2 rounded-xl text-xs font-semibold border border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800/60 dark:bg-rose-950/30 dark:text-rose-300 inline-flex items-center gap-1.5">
                                <Clock className="w-3.5 h-3.5" />
                                <span>
                                  {isEn
                                    ? 'Waiting for youth to resubmit revision before endorsing'
                                    : 'Menunggu belia hantar semula pembetulan sebelum boleh disokong'}
                                </span>
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => openEndorseGrantModal(activePendingGrant)}
                                className={`px-4 py-2 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 ${mentorTheme.primaryButtonClass}`}
                              >
                                <Award className="w-4 h-4" />
                                <span>{isEn ? 'Confirm Endorsement & Generate Letter' : 'Sahkan Sokongan & Jana Surat'}</span>
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    )
                  }
                />
              )
            ) : filteredEndorsements.length === 0 ? (
              <div className={`rounded-2xl border backdrop-blur-xs py-12 px-6 text-center space-y-2.5 ${mentorTheme.surfaceClass}`}>
                <FileCheck className="w-9 h-9 text-slate-400 dark:text-slate-500 mx-auto opacity-60" />
                <p className="text-sm font-semibold text-slate-900 dark:text-[#F1F5F9]">
                  {isEn ? 'No endorsement letters found.' : 'Tiada surat perakuan ditemui.'}
                </p>
                {hasActiveEndorsedFilters && (
                  <button
                    type="button"
                    onClick={resetActiveEndorsementTabFilters}
                    className={`px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${mentorTheme.secondaryButtonClass}`}
                  >
                    {isEn ? 'Reset Filters' : 'Reset Filter'}
                  </button>
                )}
              </div>
            ) : mentorListViewMode === 'compact' ? (
              (() => {
                const activeEndorsedIdx = activeEndorsement
                  ? filteredEndorsements.findIndex((e) => e.id === activeEndorsement.id)
                  : -1;
                const navigateEndorsed = (nextIdx: number) => {
                  const target = filteredEndorsements[nextIdx];
                  if (!target) return;
                  setSelectedEndorsementId(target.id);
                  const targetPage = Math.floor(nextIdx / endorsementsPagination.pageSize) + 1;
                  if (targetPage !== endorsementsPagination.currentPage) {
                    endorsementsPagination.setCurrentPage(targetPage);
                  }
                };
                const endorsedColumns: CompactColumn<GrantEndorsementLetter>[] = [
                  {
                    id: 'mentee',
                    header: isEn ? 'Entrepreneur / Business' : 'Usahawan / Perniagaan',
                    render: (e) => (
                      <div className="min-w-0 max-w-[230px]">
                        <p className="font-semibold text-slate-900 dark:text-[#F1F5F9] truncate">{e.menteeName}</p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {e.businessName} · {localizeDistrict(e.district, language)}
                        </p>
                      </div>
                    )
                  },
                  {
                    id: 'code',
                    header: isEn ? 'Code' : 'Kod Perakuan',
                    hideBelowMd: true,
                    render: (e) => (
                      <MiddleTruncate text={e.endorsementCode} startChars={11} endChars={5} className="font-mono text-xs text-slate-600 dark:text-slate-400" />
                    )
                  },
                  {
                    id: 'amount',
                    header: isEn ? 'Amount' : 'Nilai',
                    align: 'right',
                    render: (e) => (
                      <span className="font-mono font-semibold text-slate-900 dark:text-[#F1F5F9] whitespace-nowrap">
                        {e.recommendedAmount}
                      </span>
                    )
                  },
                  {
                    id: 'date',
                    header: isEn ? 'Issued' : 'Tarikh',
                    align: 'right',
                    hideOnMobile: true,
                    render: (e) => (
                      <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
                        {e.issuedAt}
                      </span>
                    )
                  }
                ];
                return (
                  <div className="space-y-3">
                    <BulkActionBar
                      role="mentor"
                      selectedCount={endorsedBulk.selectedCount}
                      totalFilteredCount={filteredEndorsements.length}
                      allPageSelected={endorsedBulk.allPageSelected}
                      allFilteredSelected={endorsedBulk.allFilteredSelected}
                      onSelectAllFiltered={endorsedBulk.selectAllFiltered}
                      onClearSelection={endorsedBulk.clearSelection}
                      onExportCsv={handleBulkExportEndorsedCsv}
                      actions={[]}
                    />
                    <CompactDataTable
                      role="mentor"
                      items={endorsementsPagination.paginatedItems}
                      getId={(e) => e.id}
                      columns={endorsedColumns}
                      selectedRowId={endorsedDrawerOpen ? activeEndorsement?.id : null}
                      onRowClick={(e) => {
                        setSelectedEndorsementId(e.id);
                        setEndorsedDrawerOpen(true);
                      }}
                      selectable
                      isChecked={endorsedBulk.isSelected}
                      onToggleOne={endorsedBulk.toggleOne}
                      allPageSelected={endorsedBulk.allPageSelected}
                      somePageSelected={endorsedBulk.somePageSelected}
                      onTogglePage={endorsedBulk.togglePage}
                      footer={
                        <PaginationBar
                          currentPage={endorsementsPagination.currentPage}
                          totalItems={endorsementsPagination.totalItems}
                          itemsPerPage={endorsementsPagination.pageSize}
                          onPageChange={endorsementsPagination.setCurrentPage}
                          onPageSizeChange={endorsementsPagination.setPageSize}
                          itemLabel={isEn ? 'endorsements' : 'perakuan'}
                        />
                      }
                    />
                    <SideDetailDrawer
                      role="mentor"
                      open={endorsedDrawerOpen && Boolean(activeEndorsement)}
                      onClose={() => setEndorsedDrawerOpen(false)}
                      title={activeEndorsement ? `${activeEndorsement.menteeName} · ${activeEndorsement.endorsementCode}` : undefined}
                      positionIndex={activeEndorsedIdx >= 0 ? activeEndorsedIdx : undefined}
                      totalCount={filteredEndorsements.length}
                      canPrev={activeEndorsedIdx > 0}
                      canNext={activeEndorsedIdx >= 0 && activeEndorsedIdx < filteredEndorsements.length - 1}
                      onPrev={() => navigateEndorsed(activeEndorsedIdx - 1)}
                      onNext={() => navigateEndorsed(activeEndorsedIdx + 1)}
                    >
                      {activeEndorsement && (
                        <div>
                          <SidePreviewHeader
                            role="mentor"
                            media={
                              <div className={`w-12 h-12 rounded-xl border flex items-center justify-center ${mentorTheme.activeMiniBtnClass}`}>
                                <FileText className="w-5 h-5" />
                              </div>
                            }
                            title={activeEndorsement.menteeName}
                            subtitle={activeEndorsement.businessName}
                            meta={
                              <>
                                <span className="font-mono">{activeEndorsement.endorsementCode}</span>
                                <span>&middot;</span>
                                <span>{activeEndorsement.issuedAt}</span>
                              </>
                            }
                            actions={
                              <div className="flex flex-wrap items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    const html = generateMentorEndorsementOfficialHtml(activeEndorsement);
                                    void openAndPrintDocument(html, `Perakuan_Geran_${activeEndorsement.endorsementCode}`);
                                  }}
                                  className={`px-3 py-1.5 text-xs font-semibold inline-flex items-center gap-1.5 ${mentorTheme.secondaryButtonClass}`}
                                >
                                  <Printer className="w-3.5 h-3.5" />
                                  <span>{isEn ? 'Print' : 'Cetak'}</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={async () => {
                                    const html = generateMentorEndorsementOfficialHtml(activeEndorsement);
                                    const ok = await downloadHtmlAsPdf(html, `Perakuan_Geran_${activeEndorsement.endorsementCode}`);
                                    if (ok) triggerToast(isEn ? 'Official endorsement letter downloaded as PDF.' : 'Surat perakuan rasmi dimuat turun sebagai PDF.', 'success');
                                  }}
                                  className={`px-3 py-1.5 text-xs font-semibold inline-flex items-center gap-1.5 ${mentorTheme.primaryButtonClass}`}
                                >
                                  <Download className="w-3.5 h-3.5" />
                                  <span>PDF</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setSelectedEndorsementForView(activeEndorsement)}
                                  className={`px-3 py-1.5 text-xs font-semibold inline-flex items-center gap-1.5 ${mentorTheme.secondaryButtonClass}`}
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                  <span>{isEn ? 'Fullscreen' : 'Skrin Penuh'}</span>
                                </button>
                              </div>
                            }
                          />
                          <div className="p-4 sm:p-5 space-y-4">
                            <SidePreviewMetricsStrip
                              role="mentor"
                              items={[
                                { label: isEn ? 'Recommended Amount' : 'Jumlah Disyorkan', value: activeEndorsement.recommendedAmount, accent: true, mono: true },
                                { label: isEn ? 'District' : 'Daerah', value: localizeDistrict(activeEndorsement.district, language) },
                                { label: isEn ? 'Issued Date' : 'Tarikh Keluar', value: activeEndorsement.issuedAt, mono: true }
                              ]}
                            />
                            <div className={`p-3.5 rounded-xl border space-y-1.5 ${mentorTheme.surfaceMutedClass} ${mentorTheme.dividerClass}`}>
                              <span className="text-[11px] font-semibold kbelia-small-caps text-slate-500 dark:text-slate-400 block">
                                {isEn ? 'Justification' : 'Justifikasi Sokongan'}
                              </span>
                              <p className="text-sm text-slate-900 dark:text-[#F1F5F9] leading-relaxed">{activeEndorsement.justification}</p>
                            </div>
                          </div>
                        </div>
                      )}
                    </SideDetailDrawer>
                  </div>
                );
              })()
            ) : (
              <GoogleWorkspaceSplitPane
                role="mentor"
                mobileOpen={mobileEndorsementOpen && Boolean(activeEndorsement)}
                onMobileClose={() => setMobileEndorsementOpen(false)}
                mobileTitle={activeEndorsement ? `${activeEndorsement.menteeName} · ${activeEndorsement.endorsementCode}` : undefined}
                leftHeader={
                  <div className={`px-4 py-2.5 border-b flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-400 ${mentorTheme.surfaceMutedClass} ${mentorTheme.dividerClass}`}>
                    <span>{filteredEndorsements.length} {isEn ? 'endorsement letters' : 'surat sokongan'}</span>
                    {hasActiveEndorsedFilters && (
                      <button
                        type="button"
                        onClick={resetActiveEndorsementTabFilters}
                        className={`font-bold hover:underline cursor-pointer ${mentorTheme.accentTextClass}`}
                      >
                        {isEn ? 'Reset' : 'Reset'}
                      </button>
                    )}
                  </div>
                }
                leftContent={endorsementsPagination.paginatedItems.map((item) => {
                  const isSelected = activeEndorsement?.id === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setSelectedEndorsementId(item.id);
                        setMobileEndorsementOpen(true);
                      }}
                      className={`w-full text-left p-3.5 sm:px-4 flex items-start gap-3 transition-colors cursor-pointer ${
                        isSelected ? getWorkspaceActiveRowClass('mentor') : mentorTheme.rowHoverClass
                      }`}
                    >
                      <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${mentorTheme.surfaceMutedClass} ${mentorTheme.dividerClass} ${mentorTheme.accentTextClass}`}>
                        <FileText className="w-5 h-5" />
                      </div>
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className={`text-sm font-bold truncate ${isSelected ? mentorTheme.accentStrongTextClass : 'text-slate-900 dark:text-[#F1F5F9]'}`}>
                            {item.menteeName}
                          </span>
                          <span className={`px-2 py-0.5 rounded-lg text-[11px] font-bold tabular-nums shrink-0 ${mentorTheme.activeNavClass}`}>
                            {item.recommendedAmount}
                          </span>
                        </div>
                        <p className="text-xs font-medium text-slate-600 dark:text-slate-400 truncate">
                          {item.businessName} &middot; {localizeDistrict(item.district, language)}
                        </p>
                        <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                          <MiddleTruncate text={item.endorsementCode} startChars={11} endChars={5} className="truncate" />
                          <span className="tabular-nums shrink-0">{item.issuedAt}</span>
                        </div>
                      </div>
                    </button>
                  );
                })}
                leftFooter={
                  <PaginationBar
                    currentPage={endorsementsPagination.currentPage}
                    totalItems={endorsementsPagination.totalItems}
                    itemsPerPage={endorsementsPagination.pageSize}
                    onPageChange={endorsementsPagination.setCurrentPage}
                    onPageSizeChange={endorsementsPagination.setPageSize}
                    itemLabel={isEn ? 'endorsements' : 'perakuan'}
                  />
                }
                rightContent={
                  !activeEndorsement ? (
                    <SidePreviewEmptyState
                      icon={<Award className="w-10 h-10 text-slate-400 dark:text-slate-500" />}
                      title={isEn ? 'No Endorsement Letter Selected' : 'Tiada Surat Perakuan Dipilih'}
                      description={isEn ? 'Select a letter from the list to inspect the verified document.' : 'Pilih surat perakuan daripada senarai untuk memaparkan dokumen rasmi.'}
                    />
                  ) : (
                    <div>
                      <div className={`p-3.5 sm:px-5 border-b flex flex-wrap items-center justify-between gap-2 ${mentorTheme.surfaceMutedClass} ${mentorTheme.dividerClass}`}>
                        <MiddleTruncate
                          text={activeEndorsement.endorsementCode}
                          startChars={11}
                          endChars={5}
                          className="text-xs font-mono font-semibold text-slate-600 dark:text-slate-400 truncate"
                        />
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard?.writeText(activeEndorsement.endorsementCode);
                              showToast(
                                isEn
                                  ? `Code ${activeEndorsement.endorsementCode} copied.`
                                  : `Kod ${activeEndorsement.endorsementCode} disalin.`
                              );
                            }}
                            className={`px-3 py-1.5 text-xs font-semibold inline-flex items-center gap-1.5 ${mentorTheme.secondaryButtonClass}`}
                          >
                            <Copy className="w-3.5 h-3.5" />
                            <span>{isEn ? 'Copy Code' : 'Salin Kod'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const html = generateMentorEndorsementOfficialHtml(activeEndorsement);
                              void openAndPrintDocument(html, `Perakuan_Geran_${activeEndorsement.endorsementCode}`);
                            }}
                            className={`px-3 py-1.5 text-xs font-semibold inline-flex items-center gap-1.5 ${mentorTheme.secondaryButtonClass}`}
                          >
                            <Printer className="w-3.5 h-3.5" />
                            <span>{isEn ? 'Print' : 'Cetak'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              const html = generateMentorEndorsementOfficialHtml(activeEndorsement);
                              const ok = await downloadHtmlAsPdf(html, `Perakuan_Geran_${activeEndorsement.endorsementCode}`);
                              if (ok) {
                                triggerToast(
                                  isEn
                                    ? 'Official endorsement letter downloaded as PDF.'
                                    : 'Surat perakuan rasmi berjaya dimuat turun sebagai PDF.',
                                  'success'
                                );
                              } else {
                                triggerToast(
                                  isEn
                                    ? 'Failed to generate endorsement letter PDF.'
                                    : 'Gagal menjana PDF surat perakuan.',
                                  'error'
                                );
                              }
                            }}
                            className={`px-3.5 py-1.5 text-xs font-semibold inline-flex items-center gap-1.5 ${mentorTheme.primaryButtonClass}`}
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>PDF</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setSelectedEndorsementForView(activeEndorsement)}
                            className={`px-3 py-1.5 text-xs font-semibold inline-flex items-center gap-1.5 ${mentorTheme.secondaryButtonClass}`}
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>{isEn ? 'Fullscreen' : 'Skrin Penuh'}</span>
                          </button>
                        </div>
                      </div>

                      <div className={`p-4 sm:p-5 ${mentorTheme.surfaceMutedClass}`}>
                        <div className="max-w-xl mx-auto bg-white text-slate-900 rounded-xl border border-slate-200 p-5 sm:p-6 space-y-4 shadow-2xs">
                          <div className="text-center pb-3 border-b-2 border-slate-900 space-y-1">
                            <p className="text-[11px] font-bold kbelia-small-caps text-[#1D4ED8]">
                              {isEn ? 'Kelantan Youth Entrepreneur Development Hub' : 'Hab Pembangunan Usahawan Belia Kelantan'} (<span className="kbelia-acro">K-Belia</span>)
                            </p>
                            <h4 className="font-display text-sm sm:text-base font-black kbelia-small-caps tracking-tight text-slate-900">
                              {isEn ? 'Mentor Grant Endorsement Letter' : 'Surat Perakuan Sokongan Mentor'}
                            </h4>
                            <p className="text-xs text-slate-600">
                              {isEn ? 'Kelantan State Mentoring & Entrepreneurship Panel' : 'Panel Bimbingan Mentor & Keusahawanan Negeri Kelantan'}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-700">
                            <span>{isEn ? 'Ref:' : 'Ruj:'} <MiddleTruncate text={activeEndorsement.endorsementCode} startChars={11} endChars={5} className="font-bold text-slate-900" /></span>
                            <span>{isEn ? 'Date:' : 'Tarikh:'} <strong className="text-slate-900">{activeEndorsement.issuedAt}</strong></span>
                          </div>

                          <div className="p-3 rounded-lg bg-[#EFF6FF] border border-[#1D4ED8]/20 text-center">
                            <p className="text-xs font-bold kbelia-small-caps text-[#1D4ED8]">
                              {activeEndorsement.grantProgramTitle}
                            </p>
                            <p className="font-display text-base font-black text-slate-900 mt-0.5 tabular-nums">
                              {activeEndorsement.recommendedAmount}
                            </p>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs">
                            <div>
                              <span className="text-slate-500 block">{isEn ? 'Entrepreneur Name' : 'Nama Usahawan'}</span>
                              <strong className="text-slate-900">{activeEndorsement.menteeName}</strong>
                            </div>
                            <div>
                              <span className="text-slate-500 block">{isEn ? 'Business Name' : 'Nama Perniagaan'}</span>
                              <strong className="text-slate-900">{activeEndorsement.businessName}</strong>
                            </div>
                            <div>
                              <span className="text-slate-500 block">{isEn ? 'Sector Category' : 'Kategori Sektor'}</span>
                              <strong className="text-slate-900">{localizeBusinessCategory(activeEndorsement.businessCategory, language)}</strong>
                            </div>
                            <div>
                              <span className="text-slate-500 block">{isEn ? 'Operating District' : 'Daerah Operasi'}</span>
                              <strong className="text-slate-900">{localizeDistrict(activeEndorsement.district, language)}</strong>
                            </div>
                          </div>

                          <div className="space-y-1 text-xs sm:text-sm">
                            <span className="font-bold text-slate-900 block">
                              {isEn ? 'Mentor Justification Remarks:' : 'Ulasan Justifikasi Mentor:'}
                            </span>
                            <p className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-slate-700 italic leading-relaxed kbelia-prose">
                              &ldquo;<AcronymText text={activeEndorsement.justification} />&rdquo;
                            </p>
                          </div>

                          <div className="space-y-1 text-xs sm:text-sm">
                            <span className="font-bold text-slate-900 block">
                              {isEn ? 'Operational Readiness Level:' : 'Tahap Kesediaan Operasi:'}
                            </span>
                            <p className="text-slate-700 leading-relaxed kbelia-prose">
                              <AcronymText text={activeEndorsement.businessReadinessRemark} />
                            </p>
                          </div>

                          <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row sm:items-end justify-between gap-4 text-xs">
                            <div>
                              <div className="font-serif italic text-sm font-bold text-slate-900 border-b border-slate-400 pb-1 mb-1 inline-block min-w-28">
                                {activeEndorsement.mentorName
                                  .replace(/^(Prof\.|Madya|Dr\.|Ts\.|En\.|Puan|Hj\.|Hjh\.)\s*/gi, '')
                                  .trim()
                                  .split(/\s+/)
                                  .slice(0, 2)
                                  .join(' ') || activeEndorsement.mentorName}
                              </div>
                              <strong className="block text-slate-900">{activeEndorsement.mentorName}</strong>
                              <span className="text-slate-600 block">{activeEndorsement.mentorDesignation || 'Mentor'}</span>
                              <span className="text-slate-500 block">{activeEndorsement.mentorAgency}</span>
                            </div>

                            <div className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900">
                              <QrCodeGraphic
                                value={buildVerificationQrPayload(activeEndorsement.endorsementCode)}
                                size={74}
                              />
                              <div>
                                <span className="font-bold kbelia-small-caps block text-[11px] text-[#1E3A8A]">
                                  {isEn ? 'Verified Endorsement' : 'Sah Diperakukan'}
                                </span>
                                <MiddleTruncate
                                  text={activeEndorsement.endorsementCode}
                                  startChars={11}
                                  endChars={5}
                                  className="font-mono text-[10.5px] block font-semibold"
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                }
              />
            )}
          </div>
        );
      })()}

      {/* ===================================================================== */}
      {/* TAB 3: REKOD SESI & TUGASAN (SPLIT-PANE + TEMPLAT PANTAS)             */}
      {/* ===================================================================== */}
      {currentSubTab === 'logbook' && (() => {
        const allLogTasks = mentorLogs.flatMap((l) => l.actionItems || []);
        const doneLogTasks = allLogTasks.filter((t) => t.completed).length;
        const pendingLogTasks = allLogTasks.length - doneLogTasks;
        const taskCompletionPct =
          allLogTasks.length > 0 ? Math.round((doneLogTasks / allLogTasks.length) * 100) : 0;

        const activeLog =
          filteredLogs.find((l) => l.id === selectedLogId) || filteredLogs[0] || null;

        return (
          <div key="logbook" className="space-y-4 animate-dashboard-tab">
            {/* 4-Metric KPI Strip */}
            <div className={`grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x rounded-2xl border backdrop-blur-xs ${mentorTheme.surfaceClass} ${mentorTheme.dividerClass}`}>
              <div className="p-4">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 block">
                  {isEn ? 'Total Session Logs' : 'Jumlah Rekod Sesi'}
                </span>
                <p className="font-display text-2xl font-bold text-slate-900 dark:text-[#F1F5F9] mt-1 tabular-nums">
                  {mentorLogs.length}
                </p>
              </div>
              <div className="p-4">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 block">
                  {isEn ? 'Tasks Completed' : 'Tugasan Selesai'}
                </span>
                <p className="font-display text-2xl font-bold text-emerald-700 dark:text-emerald-400 mt-1 tabular-nums">
                  {doneLogTasks}
                </p>
              </div>
              <div className="p-4">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 block">
                  {isEn ? 'Pending Tasks' : 'Tugasan Tertunda'}
                </span>
                <p className="font-display text-2xl font-bold text-amber-700 dark:text-amber-400 mt-1 tabular-nums">
                  {pendingLogTasks}
                </p>
              </div>
              <div className="p-4">
                <div className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 leading-snug">
                    {isEn ? 'Completion Progress' : 'Kemajuan Tugasan'}
                  </span>
                  <span className={`font-display text-sm font-bold tabular-nums leading-snug ${mentorTheme.accentStrongTextClass}`}>
                    {allLogTasks.length === 0
                      ? isEn
                        ? 'No tasks yet'
                        : 'Tiada tugasan'
                      : doneLogTasks === allLogTasks.length
                        ? isEn
                          ? 'All tasks completed'
                          : 'Semua selesai'
                        : isEn
                          ? `${doneLogTasks} done · ${allLogTasks.length - doneLogTasks} left`
                          : `${doneLogTasks} selesai · ${allLogTasks.length - doneLogTasks} baki`}
                  </span>
                </div>
                <div className="mt-1.5">
                  <PortalLinearProgress
                    value={taskCompletionPct}
                    role="mentor"
                    tone={taskCompletionPct === 100 ? 'success' : 'role'}
                    variant="detailed"
                    ariaLabel={isEn ? 'Task completion progress' : 'Kemajuan tugasan'}
                  />
                </div>
              </div>
            </div>

            <WorkspaceHeaderCard
              role="mentor"
              icon={<CardHeaderSvgEmblem kind="mentorProgress" role="mentor" className="w-8 h-8" />}
              title={isEn ? 'Session Records & Tasks' : 'Rekod Sesi & Tugasan'}
              subtitle={
                isEn
                  ? 'Select a coaching log on the left to review minutes and manage follow-up tasks on the right.'
                  : 'Pilih rekod sesi di kiri untuk menyemak minit perbincangan dan tugasan susulan di kanan.'
              }
              rightActions={
                <button
                  type="button"
                  onClick={openCreateLogModal}
                  className={`interactive-press px-4 py-2 font-semibold text-sm flex items-center justify-center gap-1.5 shrink-0 cursor-pointer whitespace-nowrap ${mentorTheme.primaryButtonClass}`}
                >
                  <Plus className="w-4 h-4" />
                  <span>{isEn ? 'Add Record' : 'Tambah Rekod'}</span>
                </button>
              }
              searchValue={logsSearch}
              onSearchChange={setLogsSearch}
              searchPlaceholder={isEn ? 'Search entrepreneur, topic...' : 'Cari usahawan, topik...'}
              filterCount={
                (logsStatusFilter !== 'all' ? 1 : 0) +
                (logsSortPreset !== DEFAULT_SORT_VALUE ? 1 : 0)
              }
              onResetFilters={() => {
                setLogsStatusFilter('all');
                setLogsSortPreset(DEFAULT_SORT_VALUE);
              }}
              sortOptions={logsSortOptions}
              sortValue={logsSortPreset}
              onSortChange={setLogsSortPreset}
              extraControls={<ListViewModeToggle role="mentor" mode={mentorListViewMode} onChange={setMentorListViewMode} />}
              filterContent={
                <div>
                  <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    {isEn ? 'Record Status' : 'Status Rekod'}
                  </span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { id: 'all', label: isEn ? 'All' : 'Semua' },
                        { id: 'pending', label: isEn ? 'In Progress' : 'Berjalan' },
                        { id: 'done', label: isEn ? 'Done' : 'Selesai' }
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setLogsStatusFilter(opt.id)}
                        className={`px-2 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer transition-colors ${
                          logsStatusFilter === opt.id
                            ? mentorTheme.activeMiniBtnClass
                            : mentorTheme.secondaryButtonClass
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              }
            />

            {/* Quick Template Chips Bar */}
            <div className={`p-3.5 sm:px-5 rounded-2xl border backdrop-blur-xs flex flex-wrap items-center gap-2 ${mentorTheme.surfaceClass}`}>
              <span className="text-xs font-semibold kbelia-small-caps text-slate-500 dark:text-slate-400 mr-1">
                {isEn ? 'Quick Templates:' : 'Templat Pantas:'}
              </span>
              {logbookTemplates.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => openCreateLogFromTemplate(tpl)}
                  className={`px-3 py-1.5 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${mentorTheme.secondaryButtonClass}`}
                >
                  <Sparkles className={`w-3.5 h-3.5 ${mentorTheme.accentTextClass}`} />
                  <span>{tpl.label}</span>
                </button>
              ))}
            </div>

            {filteredLogs.length === 0 ? (
              <div className={`rounded-2xl border backdrop-blur-xs py-12 px-6 text-center space-y-2.5 ${mentorTheme.surfaceClass}`}>
                <FileText className="w-9 h-9 text-slate-400 dark:text-slate-500 mx-auto opacity-60" />
                <p className="text-sm font-semibold text-slate-900 dark:text-[#F1F5F9]">
                  {isEn ? 'No coaching session logs match this filter.' : 'Tiada rekod sesi bimbingan untuk tapisan ini.'}
                </p>
                {(logsSearch || logsStatusFilter !== 'all' || logsSortPreset !== DEFAULT_SORT_VALUE) && (
                  <button
                    type="button"
                    onClick={() => {
                      setLogsSearch('');
                      setLogsStatusFilter('all');
                      setLogsSortPreset(DEFAULT_SORT_VALUE);
                    }}
                    className={`px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${mentorTheme.secondaryButtonClass}`}
                  >
                    {isEn ? 'Reset Filters' : 'Reset Filter'}
                  </button>
                )}
              </div>
            ) : mentorListViewMode === 'compact' ? (
              (() => {
                const activeLogIdx = activeLog
                  ? filteredLogs.findIndex((l) => l.id === activeLog.id)
                  : -1;
                const navigateLog = (nextIdx: number) => {
                  const target = filteredLogs[nextIdx];
                  if (!target) return;
                  setSelectedLogId(target.id);
                  const targetPage = Math.floor(nextIdx / logsPagination.pageSize) + 1;
                  if (targetPage !== logsPagination.currentPage) {
                    logsPagination.setCurrentPage(targetPage);
                  }
                };
                const logColumns: CompactColumn<MentoringLogEntry>[] = [
                  {
                    id: 'mentee',
                    header: isEn ? 'Entrepreneur / Business' : 'Usahawan / Perniagaan',
                    render: (l) => (
                      <div className="min-w-0 max-w-[220px]">
                        <p className="font-semibold text-slate-900 dark:text-[#F1F5F9] truncate">{l.menteeName}</p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{l.businessName}</p>
                      </div>
                    )
                  },
                  {
                    id: 'topic',
                    header: isEn ? 'Topic' : 'Topik',
                    hideBelowMd: true,
                    render: (l) => (
                      <span className="text-slate-700 dark:text-slate-300 truncate block max-w-[220px]">{l.topic}</span>
                    )
                  },
                  {
                    id: 'tasks',
                    header: isEn ? 'Tasks' : 'Tugasan',
                    align: 'right',
                    hideOnMobile: true,
                    render: (l) => {
                      const total = l.actionItems?.length || 0;
                      const done = l.actionItems?.filter((a) => a.completed).length || 0;
                      return (
                        <span className={`text-xs font-semibold tabular-nums whitespace-nowrap ${total > 0 && done === total ? 'text-emerald-600 dark:text-emerald-400' : mentorTheme.accentStrongTextClass}`}>
                          {total > 0 ? `${done}/${total}` : (isEn ? 'Recorded' : 'Direkod')}
                        </span>
                      );
                    }
                  },
                  {
                    id: 'date',
                    header: isEn ? 'Date' : 'Tarikh',
                    align: 'right',
                    render: (l) => (
                      <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
                        {l.sessionDate}
                      </span>
                    )
                  }
                ];
                return (
                  <div className="space-y-3">
                    <BulkActionBar
                      role="mentor"
                      selectedCount={logsBulk.selectedCount}
                      totalFilteredCount={filteredLogs.length}
                      allPageSelected={logsBulk.allPageSelected}
                      allFilteredSelected={logsBulk.allFilteredSelected}
                      onSelectAllFiltered={logsBulk.selectAllFiltered}
                      onClearSelection={logsBulk.clearSelection}
                      onExportCsv={handleBulkExportLogsCsv}
                      isProcessing={isMentorBulkProcessing}
                      actions={[
                        {
                          label: isEn ? 'Delete' : 'Padam',
                          icon: <Trash2 className="w-3.5 h-3.5" />,
                          tone: 'danger',
                          onClick: handleBulkDeleteLogs
                        }
                      ]}
                    />
                    <CompactDataTable
                      role="mentor"
                      items={logsPagination.paginatedItems}
                      getId={(l) => l.id}
                      columns={logColumns}
                      selectedRowId={logDrawerOpen ? activeLog?.id : null}
                      onRowClick={(l) => {
                        setSelectedLogId(l.id);
                        setLogDrawerOpen(true);
                      }}
                      selectable
                      isChecked={logsBulk.isSelected}
                      onToggleOne={logsBulk.toggleOne}
                      allPageSelected={logsBulk.allPageSelected}
                      somePageSelected={logsBulk.somePageSelected}
                      onTogglePage={logsBulk.togglePage}
                      footer={
                        <PaginationBar
                          currentPage={logsPagination.currentPage}
                          totalItems={logsPagination.totalItems}
                          itemsPerPage={logsPagination.pageSize}
                          onPageChange={logsPagination.setCurrentPage}
                          onPageSizeChange={logsPagination.setPageSize}
                          itemLabel={isEn ? 'session logs' : 'rekod sesi'}
                        />
                      }
                    />
                    <SideDetailDrawer
                      role="mentor"
                      open={logDrawerOpen && Boolean(activeLog)}
                      onClose={() => setLogDrawerOpen(false)}
                      title={activeLog ? `${activeLog.menteeName} · ${activeLog.sessionDate}` : undefined}
                      positionIndex={activeLogIdx >= 0 ? activeLogIdx : undefined}
                      totalCount={filteredLogs.length}
                      canPrev={activeLogIdx > 0}
                      canNext={activeLogIdx >= 0 && activeLogIdx < filteredLogs.length - 1}
                      onPrev={() => navigateLog(activeLogIdx - 1)}
                      onNext={() => navigateLog(activeLogIdx + 1)}
                    >
                      {activeLog && (
                        <div>
                          <SidePreviewHeader
                            role="mentor"
                            media={
                              <div className={`w-12 h-12 rounded-xl border flex items-center justify-center ${mentorTheme.activeMiniBtnClass}`}>
                                <FileText className="w-5 h-5" />
                              </div>
                            }
                            title={activeLog.menteeName}
                            subtitle={activeLog.topic}
                            meta={
                              <>
                                <span>{activeLog.businessName}</span>
                                <span>&middot;</span>
                                <span className="font-mono tabular-nums">{activeLog.sessionDate}</span>
                              </>
                            }
                            actions={
                              <ActionButtonGroup
                                roleOverride="mentor"
                                primaryActions={[
                                  {
                                    label: 'PDF',
                                    icon: <Download className="w-3.5 h-3.5" />,
                                    tone: 'primary',
                                    onClick: async () => {
                                      const html = generateMentorLogbookOfficialHtml({
                                        log: activeLog,
                                        mentorName: currentMentor.name,
                                        mentorAgency: currentMentor.agency,
                                        mentorDesignation: currentMentor.title
                                      });
                                      const ok = await downloadHtmlAsPdf(html, `Rekod_Sesi_${activeLog.menteeName.replace(/\s+/g, '_')}`);
                                      if (ok) triggerToast(isEn ? 'Coaching session log downloaded as PDF.' : 'Rekod sesi dimuat turun sebagai PDF.', 'success');
                                    }
                                  }
                                ]}
                                onEdit={() => openEditLogModal(activeLog)}
                                editLabel={isEn ? 'Edit Record' : 'Sunting Rekod'}
                                onDelete={() => handleDeleteLogEntry(activeLog)}
                                deleteLabel={isEn ? 'Delete Record' : 'Padam Rekod'}
                              />
                            }
                          />
                          <div className="p-4 sm:p-5 space-y-4">
                            <div className="space-y-1.5">
                              <span className="text-xs font-semibold kbelia-small-caps text-slate-500 dark:text-slate-400 block">
                                {isEn ? 'Session Discussion Summary' : 'Ringkasan Perbincangan Sesi'}
                              </span>
                              <p className="text-sm text-slate-900 dark:text-[#F1F5F9] leading-relaxed whitespace-pre-line">{activeLog.minutes}</p>
                            </div>
                            {activeLog.actionItems && activeLog.actionItems.length > 0 && (
                              <div className={`divide-y border-t border-b ${mentorTheme.dividerClass}`}>
                                {activeLog.actionItems.map((task) => (
                                  <div key={task.id} className="py-2.5 flex items-center justify-between gap-2 text-sm">
                                    <span className={task.completed ? 'line-through text-slate-400 dark:text-slate-500' : 'text-slate-900 dark:text-[#F1F5F9]'}>
                                      {task.task}
                                    </span>
                                    <span className="text-xs font-mono text-slate-500 dark:text-slate-400 shrink-0">{task.dueDate}</span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </SideDetailDrawer>
                  </div>
                );
              })()
            ) : (
              <GoogleWorkspaceSplitPane
                role="mentor"
                mobileOpen={mobileLogOpen && Boolean(activeLog)}
                onMobileClose={() => setMobileLogOpen(false)}
                mobileTitle={activeLog ? `${activeLog.menteeName} · ${activeLog.sessionDate}` : undefined}
                leftHeader={
                  <div className={`px-4 py-2.5 border-b flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-400 ${mentorTheme.surfaceMutedClass} ${mentorTheme.dividerClass}`}>
                    <span>{filteredLogs.length} {isEn ? 'session logs' : 'rekod sesi'}</span>
                    {(logsSearch || logsStatusFilter !== 'all' || logsSortPreset !== DEFAULT_SORT_VALUE) && (
                      <button
                        type="button"
                        onClick={() => {
                          setLogsSearch('');
                          setLogsStatusFilter('all');
                          setLogsSortPreset(DEFAULT_SORT_VALUE);
                        }}
                        className={`font-bold hover:underline cursor-pointer ${mentorTheme.accentTextClass}`}
                      >
                        {isEn ? 'Reset' : 'Reset'}
                      </button>
                    )}
                  </div>
                }
                leftContent={logsPagination.paginatedItems.map((log) => {
                  const isSelected = activeLog?.id === log.id;
                  const totalTasks = log.actionItems?.length || 0;
                  const doneTasks = log.actionItems?.filter((a) => a.completed).length || 0;
                  const visuals = resolveMenteeVisuals(
                    { entrepreneurName: log.menteeName, businessName: log.businessName },
                    businesses
                  );
                  return (
                    <button
                      key={log.id}
                      type="button"
                      onClick={() => {
                        setSelectedLogId(log.id);
                        setMobileLogOpen(true);
                      }}
                      className={`w-full text-left p-3.5 flex items-start gap-3 transition-colors cursor-pointer ${
                        isSelected ? getWorkspaceActiveRowClass('mentor') : mentorTheme.rowHoverClass
                      }`}
                    >
                      <div className={`w-10 h-10 rounded-xl overflow-hidden border bg-slate-100 dark:bg-slate-800 shrink-0 ${mentorTheme.dividerClass}`}>
                        <PortalImage
                          src={visuals.businessUrl}
                          alt={log.businessName}
                          fallbackType="business"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-slate-900 dark:text-[#F1F5F9] truncate">
                            {log.menteeName}
                          </span>
                          <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                            {log.sessionDate}
                          </span>
                        </div>
                        <p className="text-xs font-medium text-slate-600 dark:text-slate-400 line-clamp-2 leading-snug">
                          {log.topic}
                        </p>
                        <div className="flex items-center justify-between gap-2 pt-0.5">
                          <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                            {log.businessName}
                          </span>
                          <span
                            className={`text-[11px] font-semibold tabular-nums whitespace-nowrap shrink-0 ${
                              totalTasks > 0 && doneTasks === totalTasks
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : mentorTheme.accentStrongTextClass
                            }`}
                          >
                            {totalTasks > 0
                              ? doneTasks === totalTasks
                                ? (isEn ? `${totalTasks} Tasks Done` : `${totalTasks} Tugasan Selesai`)
                                : doneTasks > 0
                                ? (isEn ? `${doneTasks} Done · ${totalTasks - doneTasks} Left` : `${doneTasks} Selesai · ${totalTasks - doneTasks} Baki`)
                                : `${totalTasks} ${isEn ? 'Tasks' : 'Tugasan'}`
                              : (isEn ? 'Recorded' : 'Direkodkan')}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
                leftFooter={
                  <PaginationBar
                    currentPage={logsPagination.currentPage}
                    totalItems={logsPagination.totalItems}
                    itemsPerPage={logsPagination.pageSize}
                    onPageChange={logsPagination.setCurrentPage}
                    onPageSizeChange={logsPagination.setPageSize}
                    itemLabel={isEn ? 'session logs' : 'rekod sesi'}
                  />
                }
                rightContent={
                  !activeLog ? (
                    <SidePreviewEmptyState
                      icon={<FileText className="w-10 h-10 text-slate-400 dark:text-slate-500" />}
                      title={isEn ? 'No Session Record Selected' : 'Tiada Rekod Sesi Dipilih'}
                      description={isEn ? 'Select a log entry or add a new record above.' : 'Pilih rekod sesi atau tambah rekod baharu di atas.'}
                    />
                  ) : (() => {
                    const totalTasks = activeLog.actionItems?.length || 0;
                    const doneTasks = activeLog.actionItems?.filter((a) => a.completed).length || 0;
                    const visuals = resolveMenteeVisuals(
                      { entrepreneurName: activeLog.menteeName, businessName: activeLog.businessName },
                      businesses
                    );
                    return (
                      <div>
                        <SidePreviewHeader
                          role="mentor"
                          media={
                            <div className={`w-12 h-12 rounded-xl overflow-hidden border bg-slate-100 dark:bg-slate-800 ${mentorTheme.dividerClass}`}>
                              <PortalImage
                                src={visuals.businessUrl}
                                alt={activeLog.businessName}
                                fallbackType="business"
                                className="w-full h-full object-cover"
                              />
                            </div>
                          }
                          title={activeLog.menteeName}
                          subtitle={activeLog.topic}
                          meta={
                            <>
                              <span>{activeLog.businessName}</span>
                              <span>&middot;</span>
                              <span className="font-mono tabular-nums">{activeLog.sessionDate}</span>
                            </>
                          }
                          actions={
                            <ActionButtonGroup
                              roleOverride="mentor"
                              primaryActions={[
                                {
                                  label: isEn ? 'Print' : 'Cetak',
                                  icon: <Printer className="w-3.5 h-3.5" />,
                                  tone: 'secondary',
                                  onClick: () => {
                                    const html = generateMentorLogbookOfficialHtml({
                                      log: activeLog,
                                      mentorName: currentMentor.name,
                                      mentorAgency: currentMentor.agency,
                                      mentorDesignation: currentMentor.title
                                    });
                                    void openAndPrintDocument(
                                      html,
                                      `Rekod_Sesi_${activeLog.menteeName.replace(/\s+/g, '_')}`
                                    );
                                  }
                                },
                                {
                                  label: 'PDF',
                                  icon: <Download className="w-3.5 h-3.5" />,
                                  tone: 'primary',
                                  title: isEn ? 'Download PDF' : 'Muat Turun PDF',
                                  onClick: async () => {
                                    const html = generateMentorLogbookOfficialHtml({
                                      log: activeLog,
                                      mentorName: currentMentor.name,
                                      mentorAgency: currentMentor.agency,
                                      mentorDesignation: currentMentor.title
                                    });
                                    const ok = await downloadHtmlAsPdf(
                                      html,
                                      `Rekod_Sesi_${activeLog.menteeName.replace(/\s+/g, '_')}`
                                    );
                                    if (ok) {
                                      triggerToast(
                                        isEn
                                          ? 'Coaching session log downloaded as PDF.'
                                          : 'Rekod sesi bimbingan berjaya dimuat turun sebagai PDF.',
                                        'success'
                                      );
                                    } else {
                                      triggerToast(
                                        isEn
                                          ? 'Failed to generate session log PDF.'
                                          : 'Gagal menjana PDF rekod sesi.',
                                        'error'
                                      );
                                    }
                                  }
                                }
                              ]}
                              onEdit={() => openEditLogModal(activeLog)}
                              editLabel={isEn ? 'Edit Record' : 'Sunting Rekod'}
                              onDelete={() => handleDeleteLogEntry(activeLog)}
                              deleteLabel={isEn ? 'Delete Record' : 'Padam Rekod'}
                            />
                          }
                        />

                      {/* Discussion Minutes */}
                      <div className="p-4 sm:p-5 space-y-5">
                        <div className="space-y-1.5">
                          <span className="text-xs font-semibold kbelia-small-caps text-slate-500 dark:text-slate-400 block">
                            {isEn ? 'Session Discussion Summary' : 'Ringkasan Perbincangan Sesi'}
                          </span>
                          <p className="text-[0.9375rem] text-slate-900 dark:text-[#F1F5F9] leading-relaxed font-sans whitespace-pre-line kbelia-prose">
                            {activeLog.minutes}
                          </p>
                        </div>

                        {/* Interactive Follow-up Checklist */}
                        <div className={`pt-4 border-t space-y-3 ${mentorTheme.dividerClass}`}>
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <div className="flex items-center gap-2">
                              <CheckSquare className={`w-4 h-4 ${mentorTheme.accentTextClass}`} />
                              <span className="text-sm font-bold text-slate-900 dark:text-[#F1F5F9]">
                                {isEn ? 'Follow-up Action Checklist' : 'Senarai Semak Tugasan Susulan'}
                              </span>
                              <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                                {totalTasks === 0
                                  ? (isEn ? '(No tasks)' : '(Tiada tugasan)')
                                  : doneTasks === 0
                                  ? (isEn ? '(Pending)' : '(Belum selesai)')
                                  : (isEn ? `(${doneTasks} done)` : `(${doneTasks} selesai)`)}
                              </span>
                            </div>

                            {!inlineNewTaskDrafts[activeLog.id]?.isOpen && (
                              <button
                                type="button"
                                onClick={() => handleOpenInlineNewTask(activeLog.id)}
                                className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap ${mentorTheme.primaryButtonClass}`}
                              >
                                <Plus className="w-3.5 h-3.5" />
                                <span>{isEn ? 'Add Task' : 'Tambah Tugasan'}</span>
                              </button>
                            )}
                          </div>

                          {(!activeLog.actionItems || activeLog.actionItems.length === 0) ? (
                            <div className={`py-3 text-[0.8125rem] text-slate-600 dark:text-slate-400 flex items-center justify-between gap-2 flex-wrap border-t ${mentorTheme.dividerClass}`}>
                              <span>{isEn ? 'No tasks recorded for this session yet.' : 'Belum ada tugasan direkodkan untuk sesi ini.'}</span>
                              {!inlineNewTaskDrafts[activeLog.id]?.isOpen && (
                                <button
                                  type="button"
                                  onClick={() => handleOpenInlineNewTask(activeLog.id)}
                                  className={`font-bold hover:underline cursor-pointer ${mentorTheme.accentTextClass}`}
                                >
                                  {isEn ? '+ Add first task' : '+ Tambah tugasan pertama'}
                                </button>
                              )}
                            </div>
                          ) : (
                            <div className={`divide-y ${mentorTheme.dividerClass}`}>
                              {activeLog.actionItems.map((task) => {
                                const isEditingThis =
                                  editingInlineTask?.logId === activeLog.id &&
                                  editingInlineTask?.taskId === task.id;

                                if (isEditingThis && editingInlineTask) {
                                  return (
                                    <form
                                      key={task.id}
                                      onSubmit={(e) => {
                                        e.preventDefault();
                                        handleSaveInlineTaskEdit();
                                      }}
                                      className="py-3 space-y-2.5"
                                    >
                                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
                                        <input
                                          type="text"
                                          value={editingInlineTask.task}
                                          onChange={(e) =>
                                            setEditingInlineTask((prev) =>
                                              prev ? { ...prev, task: e.target.value } : prev
                                            )
                                          }
                                          onKeyDown={(e) => {
                                            if (e.key === 'Escape') {
                                              setEditingInlineTask(null);
                                            }
                                          }}
                                          placeholder={isEn ? 'Enter task description' : 'Masukkan penerangan tugasan'}
                                          autoFocus
                                          className={`sm:col-span-2 px-3 py-2 rounded-xl text-sm ${mentorTheme.inputClass}`}
                                        />
                                        <ModernDatePicker
                                          value={editingInlineTask.dueDate}
                                          onChange={(val) =>
                                            setEditingInlineTask((prev) =>
                                              prev ? { ...prev, dueDate: val } : prev
                                            )
                                          }
                                          valueFormat="iso"
                                          accentColor="blue"
                                          placeholder={isEn ? 'Target date' : 'Tarikh sasaran'}
                                        />
                                      </div>
                                      <div className="flex items-center justify-end gap-2">
                                        <button
                                          type="button"
                                          onClick={() => setEditingInlineTask(null)}
                                          className={`px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${mentorTheme.secondaryButtonClass}`}
                                        >
                                          {isEn ? 'Cancel' : 'Batal'}
                                        </button>
                                        <button
                                          type="submit"
                                          className={`px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${mentorTheme.primaryButtonClass}`}
                                        >
                                          {isEn ? 'Save' : 'Simpan'}
                                        </button>
                                      </div>
                                    </form>
                                  );
                                }

                                return (
                                  <div
                                    key={task.id}
                                    className={`py-2.5 transition-colors flex flex-wrap items-center justify-between gap-3 ${
                                      task.completed
                                        ? 'text-slate-500 dark:text-slate-400'
                                        : 'text-slate-900 dark:text-[#F1F5F9]'
                                    }`}
                                  >
                                    <button
                                      type="button"
                                      onClick={() => handleToggleLogTask(activeLog.id, task.id)}
                                      className="flex items-center gap-2.5 min-w-0 flex-1 text-left cursor-pointer"
                                    >
                                      <div
                                        className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${
                                          task.completed
                                            ? 'bg-[#1D4ED8] border-[#1D4ED8] dark:bg-[#3B82F6] dark:border-[#3B82F6] text-white'
                                            : `border-slate-300 dark:border-slate-600 ${mentorTheme.surfaceClass}`
                                        }`}
                                      >
                                        {task.completed && <Check className="w-3.5 h-3.5" />}
                                      </div>
                                      <span className={`text-sm font-medium break-words ${task.completed ? 'line-through' : ''}`}>
                                        {task.task}
                                      </span>
                                    </button>

                                    <div className="flex items-center gap-2 shrink-0">
                                      <span
                                        className={`text-xs font-mono tabular-nums ${
                                          task.completed
                                            ? 'text-emerald-600 dark:text-emerald-400'
                                            : 'text-slate-500 dark:text-slate-400'
                                        }`}
                                      >
                                        {isEn ? 'Due:' : 'Sasaran:'} {task.dueDate}
                                      </span>
                                      <ActionButtonGroup
                                        roleOverride="mentor"
                                        compact
                                        onEdit={() => handleStartInlineTaskEdit(activeLog.id, task)}
                                        editLabel={isEn ? 'Edit Task' : 'Sunting Tugasan'}
                                        onDelete={() => handleDeleteInlineTask(activeLog.id, task.id)}
                                        deleteLabel={isEn ? 'Delete Task' : 'Padam Tugasan'}
                                      />
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          )}

                          {inlineNewTaskDrafts[activeLog.id]?.isOpen && (
                            <form
                              onSubmit={(e) => {
                                e.preventDefault();
                                handleSaveInlineNewTask(activeLog.id);
                              }}
                              className={`pt-3 border-t space-y-2.5 ${mentorTheme.dividerClass}`}
                            >
                              <div className="text-xs font-bold text-slate-900 dark:text-[#F1F5F9]">
                                {isEn ? 'Add New Task' : 'Tambah Tugasan Baharu'}
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
                                <input
                                  type="text"
                                  value={inlineNewTaskDrafts[activeLog.id]?.task || ''}
                                  onChange={(e) =>
                                    setInlineNewTaskDrafts((prev) => ({
                                      ...prev,
                                      [activeLog.id]: {
                                        ...(prev[activeLog.id] || { isOpen: true, dueDate: '' }),
                                        task: e.target.value
                                      }
                                    }))
                                  }
                                  onKeyDown={(e) => {
                                    if (e.key === 'Escape') {
                                      setInlineNewTaskDrafts((prev) => ({
                                        ...prev,
                                        [activeLog.id]: { isOpen: false, task: '', dueDate: '' }
                                      }));
                                    }
                                  }}
                                  placeholder={isEn ? 'Enter new task for entrepreneur' : 'Masukkan tugasan baharu untuk usahawan'}
                                  autoFocus
                                  className={`sm:col-span-2 px-3 py-2 rounded-xl text-sm ${mentorTheme.inputClass}`}
                                />
                                <ModernDatePicker
                                  value={inlineNewTaskDrafts[activeLog.id]?.dueDate || ''}
                                  onChange={(val) =>
                                    setInlineNewTaskDrafts((prev) => ({
                                      ...prev,
                                      [activeLog.id]: {
                                        ...(prev[activeLog.id] || { isOpen: true, dueDate: '' }),
                                        dueDate: val
                                      }
                                    }))
                                  }
                                  valueFormat="iso"
                                  minDate={toLocalIsoDate(new Date())}
                                  accentColor="blue"
                                  placeholder={isEn ? 'Target date' : 'Tarikh sasaran'}
                                />
                              </div>
                              <div className="flex items-center justify-end gap-2">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setInlineNewTaskDrafts((prev) => ({
                                      ...prev,
                                      [activeLog.id]: { isOpen: false, task: '', dueDate: '' }
                                    }))
                                  }
                                  className={`px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${mentorTheme.secondaryButtonClass}`}
                                >
                                  {isEn ? 'Cancel' : 'Batal'}
                                </button>
                                <button
                                  type="submit"
                                  className={`px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${mentorTheme.primaryButtonClass}`}
                                >
                                  {isEn ? 'Add' : 'Tambah'}
                                </button>
                              </div>
                            </form>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })()
                }
              />
            )}
          </div>
        );
      })()}

      {/* ===================================================================== */}
      {/* TAB 3B: LAPORAN RINGKAS MENTOR (DUAL CHARTS + EXCEL/PDF EXPORT)       */}
      {/* ===================================================================== */}
      {currentSubTab === 'impact' && (() => {
        const completedSessionsCount = mentorRegistrations.filter((r) => r.status === 'completed').length;
        const activeEndorsementCount = mentorEndorsements.filter((e) => e.status === 'active').length;

        const districtMap = new Map<string, { district: string; mentees: number; sessions: number; endorsements: number }>();
        for (const m of menteeDirectory) {
          const d = m.district || 'Kota Bharu';
          const row = districtMap.get(d) || { district: d, mentees: 0, sessions: 0, endorsements: 0 };
          row.mentees += 1;
          row.sessions += m.completedSessions;
          if (m.hasEndorsement) row.endorsements += 1;
          districtMap.set(d, row);
        }
        const districtRows = Array.from(districtMap.values()).sort((a, b) => b.mentees - a.mentees);

        const sectorMap = new Map<string, number>();
        for (const m of menteeDirectory) {
          const sec = m.category || 'Umum';
          sectorMap.set(sec, (sectorMap.get(sec) || 0) + 1);
        }
        const sectorRows = Array.from(sectorMap.entries())
          .map(([sector, count]) => ({ sector, count }))
          .sort((a, b) => b.count - a.count);

        const SECTOR_PALETTE = ['#2563EB', '#0D9488', '#D97706', '#4F46E5', '#64748B'];
        const sectorSegments = sectorRows.slice(0, 5).map((row, idx) => ({
          name: localizeBusinessCategory(row.sector, language),
          value: row.count,
          color: SECTOR_PALETTE[idx % SECTOR_PALETTE.length],
          secondaryLabel: `${row.count} ${isEn ? 'youth' : 'belia'}`
        }));

        const chartDistrictData = districtRows.slice(0, 8).map((row) => ({
          district:
            row.district === 'Kota Bharu'
              ? 'K. Bharu'
              : row.district === 'Tanah Merah'
              ? 'T. Merah'
              : row.district === 'Pasir Puteh'
              ? 'P. Puteh'
              : row.district === 'Pasir Mas'
              ? 'P. Mas'
              : row.district === 'Kuala Krai'
              ? 'K. Krai'
              : row.district === 'Gua Musang'
              ? 'G. Musang'
              : row.district,
          fullName: localizeDistrict(row.district, language),
          mentees: row.mentees,
          sessions: row.sessions,
          endorsements: row.endorsements
        }));

        const buildSummaryReportHtml = () => {
          const todayLabel = new Date().toLocaleDateString(isEn ? 'en-MY' : 'ms-MY', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
          });
          return generateMentorSummaryReportHtml({
            mentorName: currentMentor.name,
            mentorAgency: currentMentor.agency,
            mentorDesignation: currentMentor.title,
            totalMentees: menteeDirectory.length,
            completedSessions: completedSessionsCount,
            totalLogs: mentorLogs.length,
            totalEndorsements: activeEndorsementCount,
            districtRows,
            sectorRows,
            generatedDate: todayLabel,
            refCode: `LAP-${currentMentor.id.toUpperCase()}-${new Date().getFullYear()}`
          });
        };

        const maxDistrictMentees = Math.max(1, ...districtRows.map((r) => r.mentees));
        const maxSectorCount = Math.max(1, ...sectorRows.map((r) => r.count));

        return (
          <div key="impact" className="space-y-4 animate-dashboard-tab">
            {/* Header & Export Bar */}
            <div className={`p-4 sm:p-5 rounded-2xl border backdrop-blur-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${mentorTheme.surfaceClass}`}>
              <div className="flex items-center gap-3">
                <CardHeaderSvgEmblem kind="roleReport" role="mentor" className="w-9 h-9 shrink-0" />
                <div>
                  <h3 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-[#F1F5F9] tracking-tight">
                    {isEn ? 'Advisory Report' : 'Laporan Bimbingan'}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
                    {isEn
                      ? 'Summary of advised entrepreneurs, completed sessions, district & sector breakdown, and report exports.'
                      : 'Ringkasan bilangan usahawan bimbingan, sesi selesai, pecahan jajahan, sektor dan eksport laporan.'}
                  </p>
                </div>
              </div>

              <div className="flex items-center shrink-0">
                <ActionButtonGroup
                  roleOverride="mentor"
                  primaryActions={[
                    {
                      label: 'Excel (.xlsx)',
                      icon: <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />,
                      tone: 'secondary',
                      title: isEn ? 'Export Excel (.xlsx)' : 'Export Excel (.xlsx)',
                      onClick: () => {
                        try {
                          exportMentorReportToExcel({
                            mentorName: currentMentor.name,
                            mentorAgency: currentMentor.agency,
                            totalMentees: menteeDirectory.length,
                            completedSessions: completedSessionsCount,
                            totalLogs: mentorLogs.length,
                            totalEndorsements: activeEndorsementCount,
                            districtRows,
                            sectorRows
                          });
                          triggerToast(
                            isEn ? 'Excel report (.xlsx) downloaded.' : 'Laporan Excel (.xlsx) berjaya dimuat turun.',
                            'success'
                          );
                        } catch {
                          triggerToast(
                            isEn ? 'Failed to generate Excel report.' : 'Gagal menjana fail Excel laporan.',
                            'error'
                          );
                        }
                      }
                    },
                    {
                      label: isEn ? 'Print' : 'Cetak',
                      icon: <Printer className="w-3.5 h-3.5" />,
                      tone: 'secondary',
                      title: isEn ? 'Print Report' : 'Cetak Laporan',
                      onClick: () =>
                        openAndPrintDocument(
                          buildSummaryReportHtml(),
                          isEn ? 'K-Belia Mentor Summary Report' : 'Laporan Ringkas Mentor K-Belia'
                        )
                    },
                    {
                      label: 'PDF',
                      icon: <Download className="w-3.5 h-3.5" />,
                      tone: 'primary',
                      title: isEn ? 'Download PDF' : 'Muat Turun PDF',
                      onClick: async () => {
                        try {
                          await downloadHtmlAsPdf(
                            buildSummaryReportHtml(),
                            `Laporan_Mentor_${currentMentor.name.replace(/\s+/g, '_')}`
                          );
                          triggerToast(
                            isEn ? 'PDF report downloaded.' : 'Laporan PDF berjaya dimuat turun.',
                            'success'
                          );
                        } catch {
                          triggerToast(
                            isEn ? 'Failed to generate PDF report.' : 'Gagal menjana PDF laporan.',
                            'error'
                          );
                        }
                      }
                    }
                  ]}
                />
              </div>
            </div>

            {/* 4 Angka Ringkas */}
            <div className={`grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x rounded-2xl border backdrop-blur-xs ${mentorTheme.surfaceClass} ${mentorTheme.dividerClass}`}>
              <div className="p-4 sm:p-5">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 block">
                  {isEn ? 'Total Youth' : 'Jumlah Belia'}
                </span>
                <p className="font-display text-2xl font-bold mt-1 tabular-nums">
                  <LivingNumber value={menteeDirectory.length} role="mentor" highlight="primary" durationMs={500} />
                </p>
              </div>
              <div className="p-4 sm:p-5">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 block">
                  {isEn ? 'Sessions Completed' : 'Sesi Selesai'}
                </span>
                <p className="font-display text-2xl font-bold mt-1 tabular-nums">
                  <LivingNumber value={completedSessionsCount} role="mentor" durationMs={500} />
                </p>
              </div>
              <div className="p-4 sm:p-5">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 block">
                  {isEn ? 'Session Notes' : 'Nota Sesi'}
                </span>
                <p className="font-display text-2xl font-bold mt-1 tabular-nums">
                  <LivingNumber value={mentorLogs.length} role="mentor" durationMs={500} />
                </p>
              </div>
              <div className="p-4 sm:p-5">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 block">
                  {isEn ? 'Endorsement Letters' : 'Surat Sokongan'}
                </span>
                <p className="font-display text-2xl font-bold mt-1 tabular-nums">
                  <LivingNumber value={activeEndorsementCount} role="mentor" highlight="secondary" durationMs={500} />
                </p>
              </div>
            </div>

            {/* Dual Visual Charts: District Bar Chart & Sector Composition Donut */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
              <div className={`lg:col-span-7 rounded-2xl border backdrop-blur-xs p-4 sm:p-5 flex flex-col min-w-0 ${mentorTheme.surfaceClass}`}>
                <div className={`flex flex-wrap items-center justify-between gap-2 pb-3 border-b mb-3 shrink-0 ${mentorTheme.dividerClass}`}>
                  <div className="flex items-center gap-2.5 min-w-0">
                    <CardHeaderSvgEmblem kind="mentorProgress" role="mentor" className="w-7 h-7 shrink-0" />
                    <h4 className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-[#F1F5F9]">
                      {isEn ? 'District Performance (Youth, Sessions & Endorsements)' : 'Prestasi Daerah (Belia, Sesi & Sokongan)'}
                    </h4>
                  </div>
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    <LivingNumber value={districtRows.length} role="mentor" durationMs={440} /> {isEn ? 'active districts' : 'daerah aktif'}
                  </span>
                </div>

                {chartDistrictData.length === 0 ? (
                  <div className="h-[272px] flex flex-col items-center justify-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                    <EmptyStateSvgArtwork variant="support" role="mentor" />
                    <span>{isEn ? 'No district data to display.' : 'Tiada data daerah untuk dipaparkan.'}</span>
                  </div>
                ) : (
                  <div className="relative h-[272px] w-full min-w-0 [&_.recharts-cartesian-axis-tick_text]:fill-slate-600 dark:[&_.recharts-cartesian-axis-tick_text]:fill-slate-300">
                    <div className="absolute inset-0">
                    <ResponsiveContainer width="100%" height={272} minWidth={0} initialDimension={{ width: 600, height: 272 }}>
                      <BarChart
                        data={chartDistrictData}
                        barCategoryGap="18%"
                        barGap={3}
                        margin={{ top: 18, right: 8, left: -8, bottom: 4 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148, 163, 184, 0.22)" />
                        <XAxis dataKey="district" tick={{ fontSize: 12, fontWeight: 600 }} interval={0} axisLine={false} tickLine={false} />
                        <YAxis allowDecimals={false} tick={{ fontSize: 12, fontWeight: 500 }} axisLine={false} tickLine={false} />
                        <Bar
                          dataKey="mentees"
                          name={isEn ? 'Youth' : 'Belia'}
                          fill="#2563EB"
                          radius={[5, 5, 0, 0]}
                          maxBarSize={24}
                          isAnimationActive={!prefersReducedMotion}
                          animationDuration={650}
                          animationEasing="ease-out"
                          shape={(barProps: unknown) => (
                            <AnimatedShimmerBar
                              {...(barProps as AnimatedShimmerBarProps)}
                              radius={5}
                              reducedMotion={prefersReducedMotion}
                            />
                          )}
                        >
                          <LabelList
                            dataKey="mentees"
                            position="top"
                            formatter={(val: unknown) => (Number(val) > 0 ? String(val) : '')}
                            className="fill-slate-800 dark:fill-slate-100 font-mono"
                            style={{ fontSize: 11, fontWeight: 700 }}
                          />
                        </Bar>
                        <Bar
                          dataKey="sessions"
                          name={isEn ? 'Sessions' : 'Sesi'}
                          fill="#0D9488"
                          radius={[5, 5, 0, 0]}
                          maxBarSize={24}
                          isAnimationActive={!prefersReducedMotion}
                          animationDuration={650}
                          animationEasing="ease-out"
                          shape={(barProps: unknown) => (
                            <AnimatedShimmerBar
                              {...(barProps as AnimatedShimmerBarProps)}
                              radius={5}
                              reducedMotion={prefersReducedMotion}
                            />
                          )}
                        >
                          <LabelList
                            dataKey="sessions"
                            position="top"
                            formatter={(val: unknown) => (Number(val) > 0 ? String(val) : '')}
                            className="fill-slate-800 dark:fill-slate-100 font-mono"
                            style={{ fontSize: 11, fontWeight: 700 }}
                          />
                        </Bar>
                        <Bar
                          dataKey="endorsements"
                          name={isEn ? 'Endorsements' : 'Sokongan'}
                          fill="#D97706"
                          radius={[5, 5, 0, 0]}
                          maxBarSize={24}
                          isAnimationActive={!prefersReducedMotion}
                          animationDuration={650}
                          animationEasing="ease-out"
                          shape={(barProps: unknown) => (
                            <AnimatedShimmerBar
                              {...(barProps as AnimatedShimmerBarProps)}
                              radius={5}
                              reducedMotion={prefersReducedMotion}
                            />
                          )}
                        >
                          <LabelList
                            dataKey="endorsements"
                            position="top"
                            formatter={(val: unknown) => (Number(val) > 0 ? String(val) : '')}
                            className="fill-slate-800 dark:fill-slate-100 font-mono"
                            style={{ fontSize: 11, fontWeight: 700 }}
                          />
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                    </div>
                  </div>
                )}
                <div className={`mt-3 pt-2.5 border-t flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-700 dark:text-slate-300 ${mentorTheme.dividerClass}`}>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-xs bg-[#2563EB]" />
                    <span>{isEn ? 'Youth' : 'Belia'}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-xs bg-[#0D9488]" />
                    <span>{isEn ? 'Sessions' : 'Sesi'}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-xs bg-[#D97706]" />
                    <span>{isEn ? 'Endorsements' : 'Sokongan'}</span>
                  </span>
                </div>
              </div>

              <RoleDonutCard
                className="lg:col-span-5 h-full"
                role="mentor"
                title={isEn ? 'Business Sector Composition' : 'Komposisi Sektor Perniagaan'}
                icon={Sparkles}
                segments={sectorSegments}
                centerValue={menteeDirectory.length}
                centerLabel={isEn ? 'Youth' : 'Belia'}
                valueUnit={isEn ? 'entrepreneurs' : 'usahawan'}
                emptyState={{
                  title: isEn ? 'No Sector Data' : 'Tiada Data Sektor',
                  description: isEn ? 'Sector composition will appear when youth entrepreneurs are registered.' : 'Komposisi sektor akan dipaparkan apabila belia didaftarkan.'
                }}
              />
            </div>

            {/* Pecahan Daerah & Sektor Terperinci */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
              <div className={`rounded-2xl border backdrop-blur-xs overflow-hidden flex flex-col ${mentorTheme.surfaceClass}`}>
                <div className={`px-4 py-3 border-b ${mentorTheme.surfaceMutedClass} ${mentorTheme.dividerClass}`}>
                  <h4 className="font-display text-sm font-bold text-slate-900 dark:text-[#F1F5F9]">
                    {isEn ? 'Breakdown by District' : 'Pecahan Mengikut Daerah'}
                  </h4>
                </div>
                {districtRows.length === 0 ? (
                  <p className="p-6 text-sm text-slate-600 dark:text-slate-400 text-center">
                    {isEn ? 'No district records yet.' : 'Tiada rekod daerah lagi.'}
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className={`border-b text-xs font-semibold text-slate-600 dark:text-slate-400 ${mentorTheme.dividerClass}`}>
                          <th className="py-2.5 px-4">{isEn ? 'District' : 'Daerah'}</th>
                          <th className="py-2.5 px-3 text-right">{isEn ? 'Youth' : 'Belia'}</th>
                          <th className="py-2.5 px-3 text-right">{isEn ? 'Sessions' : 'Sesi'}</th>
                          <th className="py-2.5 px-4 text-right">{isEn ? 'Endorsements' : 'Sokongan'}</th>
                        </tr>
                      </thead>
                      <tbody className={`divide-y text-sm ${mentorTheme.dividerClass}`}>
                        {districtRows.map((row) => (
                          <tr key={row.district} className={mentorTheme.rowHoverClass}>
                            <td className="py-2.5 px-4 font-semibold text-slate-900 dark:text-[#F1F5F9]">
                              <div>{localizeDistrict(row.district, language)}</div>
                              <div className="w-24 mt-1">
                                <PortalLinearProgress
                                  value={Math.round((row.mentees / maxDistrictMentees) * 100)}
                                  role="mentor"
                                  variant="compact"
                                  ariaLabel={localizeDistrict(row.district, language)}
                                />
                              </div>
                            </td>
                            <td className="py-2.5 px-3 text-right tabular-nums text-slate-600 dark:text-slate-300">
                              {row.mentees}
                            </td>
                            <td className="py-2.5 px-3 text-right tabular-nums text-slate-600 dark:text-slate-300">
                              {row.sessions}
                            </td>
                            <td className={`py-2.5 px-4 text-right tabular-nums font-semibold ${mentorTheme.accentTextClass}`}>
                              {row.endorsements}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div className={`rounded-2xl border backdrop-blur-xs overflow-hidden flex flex-col ${mentorTheme.surfaceClass}`}>
                <div className={`px-4 py-3 border-b ${mentorTheme.surfaceMutedClass} ${mentorTheme.dividerClass}`}>
                  <h4 className="font-display text-sm font-bold text-slate-900 dark:text-[#F1F5F9]">
                    {isEn ? 'Breakdown by Sector' : 'Pecahan Mengikut Sektor'}
                  </h4>
                </div>
                {sectorRows.length === 0 ? (
                  <p className="p-6 text-sm text-slate-600 dark:text-slate-400 text-center">
                    {isEn ? 'No sector records yet.' : 'Tiada rekod sektor lagi.'}
                  </p>
                ) : (
                  <div className={`divide-y ${mentorTheme.dividerClass}`}>
                    {sectorRows.map((row) => (
                      <div key={row.sector} className="px-4 py-2.5 space-y-1.5">
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-sm font-medium text-slate-900 dark:text-[#F1F5F9] truncate">
                            {localizeBusinessCategory(row.sector, language)}
                          </span>
                          <span className="text-sm font-bold tabular-nums text-slate-900 dark:text-[#F1F5F9] shrink-0">
                            {row.count} {isEn ? 'youth' : 'belia'}
                          </span>
                        </div>
                        <PortalLinearProgress
                          value={Math.round((row.count / maxSectorCount) * 100)}
                          role="mentor"
                          variant="compact"
                          ariaLabel={localizeBusinessCategory(row.sector, language)}
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })()}

      {/* ===================================================================== */}
      {/* TAB 4: PROFIL MENTOR (2-COLUMN EDITORIAL + LIVE MENTEE PREVIEW)       */}
      {/* ===================================================================== */}
      {currentSubTab === 'profile' && (() => {
        const localizedMentor = localizeMentorDisplay(currentMentor, language);
        const profileChecklist = [
          { label: isEn ? 'Full Name' : 'Nama Penuh', done: Boolean(currentMentor.name?.trim()) },
          { label: isEn ? 'Role & Agency' : 'Jawatan & Agensi', done: Boolean(currentMentor.title?.trim() && currentMentor.agency?.trim()) },
          { label: isEn ? 'Phone & Email' : 'Telefon & Emel', done: Boolean(currentMentor.phone?.trim() && currentMentor.email?.trim()) },
          { label: isEn ? 'Areas of Expertise' : 'Bidang Kepakaran', done: Boolean(currentMentor.expertise && currentMentor.expertise.length > 0) },
          { label: isEn ? 'Profile Summary' : 'Ringkasan Profil', done: Boolean(currentMentor.bio?.trim() && currentMentor.bio.trim().length >= 20) }
        ];
        const completedChecklistCount = profileChecklist.filter((c) => c.done).length;
        const profilePct = Math.round((completedChecklistCount / profileChecklist.length) * 100);

        return (
          <div key="profile" className="grid grid-cols-1 lg:grid-cols-[minmax(0,55fr)_minmax(0,45fr)] gap-4 items-stretch animate-dashboard-tab">
            {/* Left Column: Editorial Profile & Completeness */}
            <div className={`rounded-2xl border backdrop-blur-xs p-5 sm:p-6 space-y-5 ${mentorTheme.surfaceClass}`}>
              <div className={`pb-4 border-b flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${mentorTheme.dividerClass}`}>
                <div>
                  <h3 className="font-display text-lg font-bold text-slate-900 dark:text-[#F1F5F9]">
                    {isEn ? 'Mentor Profile & Details' : 'Profil & Maklumat Mentor'}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
                    {isEn
                      ? 'Official details displayed to youth entrepreneurs for session bookings.'
                      : 'Maklumat rasmi yang dipaparkan kepada usahawan belia untuk tempahan sesi.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsEditProfileOpen(true)}
                  className={`interactive-press px-4 py-2 font-semibold text-sm flex items-center gap-2 shrink-0 self-start sm:self-auto cursor-pointer whitespace-nowrap ${mentorTheme.primaryButtonClass}`}
                >
                  <Edit3 className="w-4 h-4" />
                  <span>{isEn ? 'Edit Profile' : 'Sunting Profil'}</span>
                </button>
              </div>

              {/* Profile Completeness Bar */}
              <div className={`p-4 rounded-xl border space-y-3 ${mentorTheme.surfaceMutedClass} ${mentorTheme.dividerClass}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-bold text-slate-900 dark:text-[#F1F5F9]">
                    {isEn ? 'Profile Completeness' : 'Tahap Kelengkapan Profil'}
                  </span>
                  <span className={`font-display text-sm font-bold tabular-nums ${profilePct === 100 ? 'text-emerald-600 dark:text-emerald-400' : mentorTheme.accentStrongTextClass}`}>
                    {completedChecklistCount === profileChecklist.length
                      ? isEn
                        ? 'Profile complete'
                        : 'Profil telah lengkap'
                      : isEn
                        ? `${profileChecklist.length - completedChecklistCount} items remaining`
                        : `Baki ${profileChecklist.length - completedChecklistCount} butiran lagi`}
                  </span>
                </div>
                <PortalLinearProgress
                  value={profilePct}
                  role="mentor"
                  tone={profilePct === 100 ? 'success' : 'role'}
                  variant="detailed"
                  showMilestones
                  ariaLabel={isEn ? 'Mentor profile completeness' : 'Tahap kelengkapan profil mentor'}
                />
                <div className="flex flex-wrap gap-x-4 gap-y-1.5 pt-0.5">
                  {profileChecklist.map((item) => (
                    <span
                      key={item.label}
                      className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                        item.done
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      <span>{item.label}</span>
                    </span>
                  ))}
                </div>
              </div>

              {/* Structured Profile Fields */}
              <div className={`divide-y ${mentorTheme.dividerClass}`}>
                <div className="py-3 first:pt-0 grid grid-cols-1 sm:grid-cols-[148px_1fr] gap-1 sm:gap-4 items-baseline">
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                    {isEn ? 'Full Name' : 'Nama Penuh'}
                  </span>
                  <p className="text-sm font-bold text-slate-900 dark:text-[#F1F5F9]">
                    {localizedMentor.name}
                  </p>
                </div>

                <div className="py-3 grid grid-cols-1 sm:grid-cols-[148px_1fr] gap-1 sm:gap-4 items-baseline">
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                    {isEn ? 'Role & Agency' : 'Jawatan & Agensi'}
                  </span>
                  <p className="text-sm font-medium text-slate-900 dark:text-[#F1F5F9]">
                    {localizedMentor.title} &middot;{' '}
                    <span className={`font-semibold ${mentorTheme.accentTextClass}`}>{localizedMentor.agency}</span>
                  </p>
                </div>

                <div className="py-3 grid grid-cols-1 sm:grid-cols-[148px_1fr] gap-1 sm:gap-4 items-baseline">
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                    {isEn ? 'Contact Channels' : 'Saluran Perhubungan'}
                  </span>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-sm text-slate-900 dark:text-[#F1F5F9]">
                      <Phone className={`w-4 h-4 shrink-0 ${mentorTheme.accentTextClass}`} />
                      <span className="font-mono tabular-nums">+{localizedMentor.phone}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-slate-900 dark:text-[#F1F5F9]">
                      <Mail className={`w-4 h-4 shrink-0 ${mentorTheme.accentTextClass}`} />
                      <span>{localizedMentor.email}</span>
                    </div>
                  </div>
                </div>

                <div className="py-3 grid grid-cols-1 sm:grid-cols-[148px_1fr] gap-1 sm:gap-4 items-baseline">
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                    {isEn ? 'Areas of Expertise' : 'Bidang Kepakaran'}
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {localizedMentor.expertise.map((exp, idx) => (
                      <span
                        key={idx}
                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${mentorTheme.activeNavClass}`}
                      >
                        {exp}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="py-3 last:pb-0 grid grid-cols-1 sm:grid-cols-[148px_1fr] gap-1 sm:gap-4 items-baseline">
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                    {isEn ? 'Profile Summary' : 'Ringkasan Profil'}
                  </span>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-sans">
                    {localizedMentor.bio}
                  </p>
                </div>
              </div>
            </div>

            {/* Right Column: Live Public Mentee-View Card Preview */}
            <div className={`rounded-2xl border backdrop-blur-xs p-5 space-y-4 ${mentorTheme.surfaceClass}`}>
              <div className={`pb-3 border-b flex items-center justify-between gap-2 ${mentorTheme.dividerClass}`}>
                <div className="flex items-center gap-2">
                  <Eye className={`w-4 h-4 shrink-0 ${mentorTheme.accentTextClass}`} />
                  <h4 className="font-display text-sm font-bold text-slate-900 dark:text-[#F1F5F9]">
                    {isEn ? 'Entrepreneur Card Preview' : 'Pratonton Kad Pandangan Usahawan'}
                  </h4>
                </div>
                <span className="text-[11px] font-semibold kbelia-small-caps text-slate-500 dark:text-slate-400">
                  {isEn ? 'Public View' : 'Paparan Awam'}
                </span>
              </div>

              <div className={`p-5 rounded-2xl border space-y-4 ${mentorTheme.surfaceMutedClass} ${mentorTheme.dividerClass}`}>
                <div className="flex items-start gap-3.5">
                  <div className={`w-14 h-14 rounded-full overflow-hidden border shrink-0 bg-white dark:bg-slate-900 ${mentorTheme.dividerClass}`}>
                    <PortalImage
                      src={
                        localizedMentor.avatarUrl && !isLegacyAvatarUrl(localizedMentor.avatarUrl)
                          ? localizedMentor.avatarUrl
                          : getUniqueDemoAvatarUrl({
                              id: localizedMentor.id,
                              fullName: localizedMentor.name,
                              role: 'mentor'
                            })
                      }
                      alt={localizedMentor.name}
                      fallbackType="avatar"
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <span className={`inline-block px-2.5 py-0.5 rounded-lg text-[11px] font-semibold ${mentorTheme.activeNavClass}`}>
                      {isEn ? 'Actively Mentoring' : 'Aktif Membimbing'}
                    </span>
                    <div className="font-display text-base font-bold text-slate-900 dark:text-[#F1F5F9]">
                      {localizedMentor.name}
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-400">
                      {localizedMentor.title} &bull;{' '}
                      <span className={`font-semibold ${mentorTheme.accentTextClass}`}>{localizedMentor.agency}</span>
                    </div>
                  </div>
                </div>

                <p className="text-sm text-slate-900 dark:text-[#F1F5F9] leading-relaxed">
                  {localizedMentor.bio}
                </p>

                <div className="flex flex-wrap gap-1.5">
                  {localizedMentor.expertise.map((exp, idx) => (
                    <span
                      key={idx}
                      className={`px-2.5 py-1 rounded-lg border text-xs font-medium bg-white dark:bg-slate-900 text-slate-900 dark:text-[#F1F5F9] ${mentorTheme.dividerClass}`}
                    >
                      {exp}
                    </span>
                  ))}
                </div>

                <div className={`pt-3 border-t flex flex-wrap items-center justify-end gap-2 text-xs text-slate-500 dark:text-slate-400 ${mentorTheme.dividerClass}`}>
                  <span className={`font-semibold ${mentorTheme.accentTextClass}`}>
                    {menteeDirectory.length > 0
                      ? isEn
                        ? `${menteeDirectory.length} active youth`
                        : `${menteeDirectory.length} belia aktif`
                      : isEn
                        ? 'No active youth yet'
                        : 'Belum ada belia aktif'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* ===================================================================== */}
      {/* MODAL 1: BORANG KELUARKAN PERAKUAN GERAN BAHARU (MENTOR-ONLY)         */}
      {/* ===================================================================== */}
      {isNewEndorsementModalOpen && (
        <div
          onClick={handleEndorsementFormBackdropClick}
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-xl rounded-3xl shadow-2xl border backdrop-blur-md max-h-[92vh] overflow-y-auto overflow-hidden ${mentorTheme.surfaceClass}`}
          >
            <div className={`px-6 sm:px-7 pt-5 pb-4 flex items-start justify-between gap-4 border-b ${mentorTheme.surfaceMutedClass} ${mentorTheme.dividerClass}`}>
              <div className="flex items-center gap-2.5">
                <div className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${mentorTheme.surfaceClass} ${mentorTheme.dividerClass} ${mentorTheme.accentStrongTextClass}`}>
                  <Award className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-base text-slate-900 dark:text-[#F1F6FA]">
                    {isEn ? 'Youth Grant Endorsement Form' : 'Borang Perakuan Geran Belia'}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {isEn ? 'K-Belia · Mentor Panel' : 'K-Belia · Panel Mentor'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label={isEn ? 'Close' : 'Tutup'}
                onClick={() => {
                  setIsNewEndorsementModalOpen(false);
                  setActiveEndorsementGrantId(null);
                  setShowEndorsementTemplates(false);
                }}
                className={`p-1.5 rounded-xl text-slate-500 dark:text-slate-400 transition-colors cursor-pointer ${mentorTheme.rowHoverClass}`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {!activeEndorsementGrant || activeEndorsementGrant.status !== 'pending' || activeEndorsementGrant.mentorEndorsed ? (
              <div className="px-6 sm:px-7 py-8 text-center space-y-3">
                <Lock className="w-8 h-8 text-slate-400 dark:text-slate-500 mx-auto" />
                <p className="text-sm font-semibold text-slate-900 dark:text-[#F1F6FA]">
                  {isEn
                    ? 'A valid pending grant application is required.'
                    : 'Permohonan geran belia berstatus Menunggu Semakan diperlukan.'}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                  {isEn
                    ? 'Mentors cannot issue standalone grants or endorsements. Select a pending application submitted by a youth entrepreneur under an Admin grant program.'
                    : 'Mentor tidak boleh mengeluarkan geran atau perakuan secara berasingan. Sila pilih permohonan sebenar yang dihantar belia di bawah program geran Pentadbir.'}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setIsNewEndorsementModalOpen(false);
                    setActiveEndorsementGrantId(null);
                  }}
                  className={`px-4 py-2 text-sm font-semibold cursor-pointer ${mentorTheme.secondaryButtonClass}`}
                >
                  {isEn ? 'Close' : 'Tutup'}
                </button>
              </div>
            ) : (
              <form onSubmit={handleCreateGrantEndorsement} className="px-6 sm:px-7 pb-6 pt-4 space-y-3.5">
                <div className="p-3.5 rounded-2xl border border-blue-200 bg-blue-50/75 dark:border-blue-800/60 dark:bg-blue-950/35 space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#1D4ED8] dark:text-blue-300">
                      <Lock className="w-3.5 h-3.5 shrink-0" />
                      <span>{isEn ? 'Youth Grant Application (Locked by System)' : 'Permohonan Geran Belia (Dikunci Sistem)'}</span>
                    </span>
                    <span className="font-mono font-bold tabular-nums text-[#1D4ED8] dark:text-blue-300">
                      {activeEndorsementGrant.grantAmount || activeEndorsementGrant.amount || '-'}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-slate-900 dark:text-[#F1F6FA]">
                    {activeEndorsementGrant.programTitle}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-blue-200/70 dark:border-blue-800/50 text-xs">
                    <div>
                      <span className="text-slate-500 dark:text-slate-400 block">{isEn ? 'Applicant' : 'Pemohon'}</span>
                      <span className="font-semibold text-slate-900 dark:text-[#F1F6FA]">{activeEndorsementGrant.applicantName}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 dark:text-slate-400 block">{isEn ? 'Business' : 'Perniagaan'}</span>
                      <span className="font-semibold text-slate-900 dark:text-[#F1F6FA]">{activeEndorsementGrant.businessName}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 dark:text-slate-400 block">{isEn ? 'Category' : 'Kategori'}</span>
                      <span className="font-medium text-slate-800 dark:text-slate-200">
                        {localizeBusinessCategory(activeEndorsementGrant.businessCategory || 'Makanan & Minuman (F&B)', language)}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 dark:text-slate-400 block">{isEn ? 'District' : 'Daerah'}</span>
                      <span className="font-medium text-slate-800 dark:text-slate-200">
                        {localizeDistrict(activeEndorsementGrant.district || 'Kota Bharu', language)}
                      </span>
                    </div>
                  </div>
                  {activeEndorsementGrant.fundPurpose && (
                    <p className="text-xs text-slate-700 dark:text-slate-300 pt-1.5 border-t border-blue-200/70 dark:border-blue-800/50">
                      <span className="font-semibold">{isEn ? 'Applicant purpose:' : 'Tujuan dana:'}</span>{' '}
                      {activeEndorsementGrant.fundPurpose}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label className="block text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200">
                      {isEn ? 'Endorsement Justification *' : 'Justifikasi Sokongan *'}
                    </label>
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => setShowEndorsementTemplates((prev) => !prev)}
                        className={`text-xs font-semibold hover:underline cursor-pointer ${mentorTheme.accentTextClass}`}
                      >
                        {showEndorsementTemplates
                          ? (isEn ? 'Hide templates' : 'Tutup templat')
                          : (isEn ? 'Quick templates' : 'Isi pantas')}
                      </button>
                      <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                        {newEndorsementJustification.length} {isEn ? 'chars' : 'aksara'}
                      </span>
                    </div>
                  </div>
                  {showEndorsementTemplates && (
                    <div className="flex flex-wrap items-center gap-1.5 pb-1">
                      {endorsementTemplates.map((tpl) => (
                        <button
                          key={tpl.id}
                          type="button"
                          onClick={() => {
                            setNewEndorsementJustification(tpl.justification);
                            setNewEndorsementReadiness(tpl.readiness);
                            setShowEndorsementTemplates(false);
                          }}
                          className={`px-2.5 py-1 text-xs font-semibold cursor-pointer whitespace-nowrap ${mentorTheme.secondaryButtonClass}`}
                        >
                          {tpl.label}
                        </button>
                      ))}
                    </div>
                  )}
                  <textarea
                    required
                    rows={3}
                    value={newEndorsementJustification}
                    onChange={(e) => setNewEndorsementJustification(e.target.value)}
                    placeholder={isEn ? 'Write a brief, clear endorsement justification...' : 'Tulis ulasan sokongan ringkas dan tepat...'}
                    className={`w-full p-2.5 rounded-xl text-sm leading-relaxed font-sans ${mentorTheme.inputClass}`}
                  />
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1">
                    {isEn ? 'Readiness Remarks (Optional)' : 'Catatan Kesediaan (Pilihan)'}
                  </label>
                  <input
                    type="text"
                    value={newEndorsementReadiness}
                    onChange={(e) => setNewEndorsementReadiness(e.target.value)}
                    placeholder={isEn ? 'e.g. Active operations & orderly sales ledger' : 'cth. Operasi aktif & rekod jualan teratur'}
                    className={`w-full px-3 py-2 rounded-xl text-sm ${mentorTheme.inputClass}`}
                  />
                </div>

                <div className={`p-3 rounded-xl border ${mentorTheme.surfaceMutedClass} ${mentorTheme.dividerClass}`}>
                  <label className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isEndorsementConfirmed}
                      onChange={(e) => setIsEndorsementConfirmed(e.target.checked)}
                      className="mt-0.5 rounded w-4 h-4 accent-[#1D4ED8] dark:accent-[#3B82F6] cursor-pointer shrink-0"
                    />
                    <span className="leading-snug">
                      {isEn
                        ? 'I confirm the business documents have been reviewed and this endorsement is issued with integrity.'
                        : 'Saya mengesahkan semakan dokumen telah dibuat dan sokongan ini dikeluarkan dengan penuh integriti.'}
                    </span>
                  </label>
                </div>

                <div className={`pt-3 border-t flex items-center justify-end gap-2 ${mentorTheme.dividerClass}`}>
                  <button
                    type="button"
                    onClick={() => {
                      setIsNewEndorsementModalOpen(false);
                      setActiveEndorsementGrantId(null);
                      setShowEndorsementTemplates(false);
                    }}
                    className={`px-4 py-2 text-sm font-semibold cursor-pointer ${mentorTheme.secondaryButtonClass}`}
                  >
                    {isEn ? 'Cancel' : 'Batal'}
                  </button>
                  <button
                    type="submit"
                    className={`px-5 py-2.5 text-sm font-bold shadow-xs flex items-center gap-1.5 cursor-pointer ${mentorTheme.primaryButtonClass}`}
                  >
                    <Award className="w-4 h-4" />
                    <span>{isEn ? 'Confirm Endorsement' : 'Sahkan Perakuan'}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL 2: PAPARAN SURAT PERAKUAN RASMI MENTOR (OFFICIAL LETTER VIEW)   */}
      {/* ===================================================================== */}
      {selectedEndorsementForView && (
        <div
          onClick={handleEndorsementViewBackdropClick}
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl bg-white text-black rounded-3xl p-6 sm:p-8 shadow-2xl border border-slate-300 max-h-[94vh] overflow-y-auto space-y-6"
          >
            
            {/* Action Bar */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-300">
              <span className="text-[0.8125rem] font-bold text-black kbelia-small-caps flex items-center gap-1.5">
                <Award className="w-4 h-4 text-black" />
                {isEn ? 'Official Youth Grant Endorsement Document' : 'Dokumen Rasmi Sokongan Geran Belia'}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const html = generateMentorEndorsementOfficialHtml(selectedEndorsementForView);
                    void openAndPrintDocument(html, `Perakuan_Geran_${selectedEndorsementForView.endorsementCode}`);
                  }}
                  className="px-3.5 py-2 bg-slate-50 hover:bg-slate-100 text-black border border-slate-300 text-sm font-semibold rounded-xl flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Print' : 'Cetak'}</span>
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    const html = generateMentorEndorsementOfficialHtml(selectedEndorsementForView);
                    const ok = await downloadHtmlAsPdf(html, `Perakuan_Geran_${selectedEndorsementForView.endorsementCode}`);
                    if (ok) {
                      triggerToast(
                        isEn
                          ? 'Official endorsement letter downloaded as PDF.'
                          : 'Surat perakuan rasmi berjaya dimuat turun sebagai PDF.',
                        'success'
                      );
                    } else {
                      triggerToast(
                        isEn
                          ? 'Failed to generate endorsement letter PDF.'
                          : 'Gagal menjana PDF surat perakuan.',
                        'error'
                      );
                    }
                  }}
                  className={`px-3.5 py-2 text-sm font-semibold rounded-xl flex items-center gap-1.5 ${mentorTheme.primaryButtonClass}`}
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Download PDF' : 'Muat Turun PDF'}</span>
                </button>
                <button
                  type="button"
                  aria-label={isEn ? 'Close' : 'Tutup'}
                  onClick={() => setSelectedEndorsementForView(null)}
                  className="p-1.5 rounded-xl text-black/70 hover:text-black hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Letterhead */}
            <div className="text-center space-y-1 pb-4 border-b-2 border-slate-900">
              <div className="flex items-center justify-center gap-3">
                <div className="px-2.5 h-10 rounded-xl bg-emerald-800 text-white flex items-center justify-center font-black text-[0.8125rem] shrink-0">
                  <span className="kbelia-acro">K-Belia</span>
                </div>
                <div className="text-left">
                  <h3 className="font-black text-base tracking-tight text-black kbelia-small-caps">
                    {isEn ? 'Kelantan Youth Entrepreneur Development Hub' : 'Hab Pembangunan Usahawan Belia Kelantan'}
                  </h3>
                  <p className="text-[0.875rem] font-semibold text-black kbelia-small-caps">
                    {isEn ? 'Mentor Coaching & Entrepreneurship Panel' : 'Panel Bimbingan Mentor & Keusahawanan'} &bull;{' '}
                    {isEn ? 'Portal' : 'Portal'} <span className="kbelia-acro">K-Belia</span>
                  </p>
                </div>
              </div>
              <p className="text-[0.875rem] text-black/70 pt-1">
                {isEn
                  ? 'Kelantan Youth Entrepreneur Hub Operations Centre, 15000 Kota Bharu, Kelantan • Tel: +609-771 7000'
                  : 'Pusat Operasi Hab Usahawan Belia Kelantan, 15000 Kota Bharu, Kelantan • Tel: +609-771 7000'}
              </p>
            </div>

            {/* Reference Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between text-[0.8125rem] gap-2 pt-1 font-mono">
              <div>
                <span className="text-black/70 font-sans">{isEn ? 'Reference No.: ' : 'Nombor Rujukan: '}</span>
                <MiddleTruncate text={selectedEndorsementForView.endorsementCode} startChars={11} endChars={5} className="font-bold text-black" />
              </div>
              <div>
                <span className="text-black/70 font-sans">{isEn ? 'Endorsement Date: ' : 'Tarikh Perakuan: '}</span>
                <strong>{selectedEndorsementForView.issuedAt}</strong>
              </div>
            </div>

            {/* Recipient */}
            <div className="text-sm space-y-1">
              <p className="font-semibold text-black">{isEn ? 'To:' : 'Kepada:'}</p>
              <p className="font-bold text-black">
                {isEn
                  ? 'Secretariat of the Kelantan Youth Entrepreneur Grant Evaluation Committee'
                  : 'Urus Setia Jawatankuasa Penilaian Geran Usahawan Belia Kelantan'}
              </p>
              <p className="text-black">
                {isEn
                  ? 'Youth Entrepreneur Development Centre & State Economic Action Council'
                  : 'Pusat Pembangunan Usahawan Belia & Majlis Tindakan Ekonomi Negeri'}
              </p>
            </div>

            {/* Title */}
            <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-center">
              <h4 className="font-bold text-sm text-black kbelia-small-caps">
                {isEn ? 'Mentor Grant Endorsement Letter' : 'Surat Perakuan Sokongan Mentor'}
              </h4>
              <p className="text-[0.9375rem] font-semibold text-black mt-0.5">
                {selectedEndorsementForView.grantProgramTitle} ({selectedEndorsementForView.recommendedAmount})
              </p>
            </div>

            {/* Letter Body */}
            <div className="text-sm text-black space-y-3 leading-relaxed font-serif">
              <p>
                {isEn ? (
                  <>
                    Please be informed that I, <strong>{selectedEndorsementForView.mentorName}</strong>, serving as a Mentor under{' '}
                    <strong>{selectedEndorsementForView.mentorAgency}</strong>, have coached and assessed the business potential of the applicant below:
                  </>
                ) : (
                  <>
                    Dengan segala hormatnya dimaklumkan bahawa saya, <strong>{selectedEndorsementForView.mentorName}</strong>,
                    selaku Mentor di bawah <strong>{selectedEndorsementForView.mentorAgency}</strong> telah membimbing dan
                    menilai potensi perniagaan penama di bawah:
                  </>
                )}
              </p>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-300 font-sans space-y-1 text-sm">
                <div><strong>{isEn ? 'Youth Entrepreneur Name:' : 'Nama Usahawan Belia:'}</strong> {selectedEndorsementForView.menteeName}</div>
                <div><strong>{isEn ? 'Company / Brand Name:' : 'Nama Syarikat / Jenama:'}</strong> {selectedEndorsementForView.businessName}</div>
                <div><strong>{isEn ? 'Business Category:' : 'Kategori Perniagaan:'}</strong> {localizeBusinessCategory(selectedEndorsementForView.businessCategory, language)}</div>
                <div><strong>{isEn ? 'Operating District:' : 'Jajahan Operasi:'}</strong> {localizeDistrict(selectedEndorsementForView.district, language)}</div>
                <div><strong>{isEn ? 'Recommended Grant Amount:' : 'Nilai Bantuan Diperakukan:'}</strong> <span className="font-bold text-black">{selectedEndorsementForView.recommendedAmount}</span></div>
              </div>

              <div className="space-y-1 font-sans">
                <strong className="text-black">{isEn ? 'Mentor Justification Remarks:' : 'Ulasan Justifikasi Mentor:'}</strong>
                <p className="p-3 bg-amber-50/50 rounded-xl border border-amber-200/60 italic text-black leading-relaxed kbelia-prose">
                  &ldquo;<AcronymText text={selectedEndorsementForView.justification} />&rdquo;
                </p>
              </div>

              <div className="space-y-1 font-sans">
                <strong className="text-black">{isEn ? 'Operational Readiness Assessment:' : 'Penilaian Tahap Kesediaan Operasi:'}</strong>
                <p className="text-black kbelia-prose">
                  <AcronymText text={selectedEndorsementForView.businessReadinessRemark} />
                </p>
              </div>

              <p className="font-sans text-black">
                {isEn
                  ? 'Accordingly, we fully endorse this application for grant funding approval consideration by the committee secretariat.'
                  : 'Sehubungan itu, pihak kami memperakui penuh permohonan ini untuk pertimbangan kelulusan dana geran oleh pihak urus setia.'}
              </p>
            </div>

            {/* Signature & Seal Block */}
            <div className="pt-6 border-t border-slate-300 flex flex-col sm:flex-row sm:items-end justify-between gap-4 font-sans text-sm">
              <div className="space-y-2">
                <div className="min-w-24 h-12 border-b-2 border-slate-800 flex items-end pb-1">
                  <span className="font-serif italic text-black font-bold text-sm">
                    {selectedEndorsementForView.mentorName
                      .replace(/^(Prof\.|Madya|Dr\.|Ts\.|En\.|Puan|Hj\.|Hjh\.)\s*/gi, '')
                      .trim()
                      .split(/\s+/)
                      .slice(0, 2)
                      .join(' ') || selectedEndorsementForView.mentorName}
                  </span>
                </div>
                <div>
                  <strong className="block text-black">{selectedEndorsementForView.mentorName}</strong>
                  <span className="text-black block">{selectedEndorsementForView.mentorDesignation || 'Mentor'}</span>
                  <span className="text-black/70 block">{selectedEndorsementForView.mentorAgency}</span>
                </div>
              </div>

              <div className="text-center sm:text-right">
                <QrCodeGraphic
                  value={buildVerificationQrPayload(selectedEndorsementForView.endorsementCode)}
                  size={96}
                  caption={isEn ? 'VERIFIED ENDORSEMENT' : 'SAH DIPERAKUKAN'}
                  subcaption={selectedEndorsementForView.endorsementCode}
                  showDownloadButton
                  downloadFileName={`QR_Perakuan_${selectedEndorsementForView.endorsementCode}.png`}
                />
              </div>
            </div>

          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL 3: TAMBAH / SUNTING MINIT LOG JURNAL & TUGASAN MENTEE           */}
      {/* ===================================================================== */}
      {isNewLogModalOpen && (
        <div
          onClick={handleLogModalBackdropClick}
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-2xl rounded-3xl shadow-2xl border backdrop-blur-md max-h-[92vh] overflow-y-auto overflow-hidden ${mentorTheme.surfaceClass}`}
          >
            
            <div className={`px-6 sm:px-7 pt-6 pb-4 flex items-start justify-between gap-4 border-b ${mentorTheme.surfaceMutedClass} ${mentorTheme.dividerClass}`}>
              <div className="flex items-center gap-2.5">
                <div className={`w-9 h-9 rounded-xl border flex items-center justify-center ${mentorTheme.surfaceClass} ${mentorTheme.dividerClass} ${mentorTheme.accentTextClass}`}>
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-base text-slate-900 dark:text-[#F1F6FA]">
                    {editingLogId
                      ? isEn
                        ? 'Edit Coaching Session Record'
                        : 'Sunting Rekod Sesi Bimbingan'
                      : isEn
                        ? 'Add Coaching Session Record'
                        : 'Tambah Rekod Sesi Bimbingan'}
                  </h3>
                  <p className="text-[0.875rem] text-slate-600 dark:text-slate-300">
                    {editingLogId
                      ? isEn
                        ? 'Update discussion minutes and entrepreneur task list'
                        : 'Kemas kini minit perbincangan dan senarai tugasan usahawan'
                      : isEn
                        ? 'Save discussion notes and entrepreneur action items'
                        : 'Simpan nota perbincangan dan senarai tugasan usahawan'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label={isEn ? 'Close' : 'Tutup'}
                onClick={() => {
                  setIsNewLogModalOpen(false);
                  setEditingLogId(null);
                }}
                className={`p-1.5 rounded-xl text-slate-500 dark:text-slate-400 transition-colors cursor-pointer ${mentorTheme.rowHoverClass}`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveLogEntry} className="px-6 sm:px-7 pb-6 sm:pb-7 pt-4 space-y-3.5">
              {!editingLogId && (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 mr-1">
                      {isEn ? 'Templates:' : 'Templat:'}
                    </span>
                    {logbookTemplates.map((tpl) => (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => {
                          setNewLogTopic(tpl.topic);
                          setNewLogMinutes(tpl.minutes);
                          setNewLogTasks(
                            tpl.tasks.map((t, idx) => ({
                              id: `act-${Date.now()}-${idx + 1}`,
                              task: t,
                              dueDate: getPlusDaysIso((idx + 1) * 7),
                              completed: false
                            }))
                          );
                        }}
                        className={`px-2.5 py-1 text-xs font-semibold cursor-pointer whitespace-nowrap ${mentorTheme.secondaryButtonClass}`}
                      >
                        {tpl.label}
                      </button>
                    ))}
                  </div>

                  {menteeDirectory.length > 0 && (
                    <div>
                      <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1">
                        {isEn ? 'Select Existing Youth (Quick Fill)' : 'Pilih Belia Sedia Ada (Isi Pantas)'}
                      </label>
                      <select
                        defaultValue=""
                        onChange={(e) => {
                          const picked = menteeDirectory.find((m) => m.key === e.target.value);
                          if (!picked) return;
                          setNewLogMenteeName(picked.menteeName);
                          setNewLogBusinessName(picked.businessName);
                        }}
                        className={`w-full px-3 py-2 rounded-xl text-sm cursor-pointer ${mentorTheme.inputClass}`}
                      >
                        <option value="">{isEn ? '-- Select a mentee or type below --' : '-- Pilih belia seliaan atau taip di bawah --'}</option>
                        {menteeDirectory.map((m) => (
                          <option key={m.key} value={m.key}>
                            {m.menteeName} — {m.businessName}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1">
                    {isEn ? 'Entrepreneur Name *' : 'Nama Usahawan *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={newLogMenteeName}
                    onChange={(e) => setNewLogMenteeName(e.target.value)}
                    placeholder={isEn ? 'Enter entrepreneur name' : 'Masukkan nama usahawan'}
                    className={`w-full px-3 py-2 rounded-xl text-sm ${mentorTheme.inputClass}`}
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1">
                    {isEn ? 'Business Name *' : 'Nama Perniagaan *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={newLogBusinessName}
                    onChange={(e) => setNewLogBusinessName(e.target.value)}
                    placeholder={isEn ? 'Enter business name' : 'Masukkan nama perniagaan'}
                    className={`w-full px-3 py-2 rounded-xl text-sm ${mentorTheme.inputClass}`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1">
                    {isEn ? 'Coaching Topic *' : 'Topik Bimbingan *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={newLogTopic}
                    onChange={(e) => setNewLogTopic(e.target.value)}
                    placeholder={isEn ? 'Enter coaching topic' : 'Masukkan topik bimbingan'}
                    className={`w-full px-3 py-2 rounded-xl text-sm ${mentorTheme.inputClass}`}
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1">
                    {isEn ? 'Session Date' : 'Tarikh Sesi'}
                  </label>
                  <ModernDatePicker
                    value={newLogSessionDate}
                    onChange={setNewLogSessionDate}
                    valueFormat="iso"
                    accentColor="blue"
                    placeholder={isEn ? 'Session date' : 'Tarikh sesi'}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1">
                  {isEn ? 'Discussion Summary *' : 'Ringkasan Perbincangan *'}
                </label>
                <textarea
                  required
                  rows={3}
                  value={newLogMinutes}
                  onChange={(e) => setNewLogMinutes(e.target.value)}
                  placeholder={isEn ? 'Enter discussion summary' : 'Masukkan ringkasan perbincangan'}
                  className={`w-full p-2.5 rounded-xl text-sm font-sans leading-relaxed ${mentorTheme.inputClass}`}
                />
              </div>

              <div className={`space-y-2.5 pt-3 border-t ${mentorTheme.dividerClass}`}>
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <label className="block text-sm font-bold text-slate-900 dark:text-[#F1F6FA]">
                    {isEn ? `Action Items (${newLogTasks.length})` : `Senarai Tugasan (${newLogTasks.length})`}
                  </label>
                  <button
                    type="button"
                    onClick={handleAddModalTaskRow}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[0.8125rem] font-semibold shadow-2xs transition-colors cursor-pointer whitespace-nowrap ${mentorTheme.primaryButtonClass}`}
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{isEn ? 'Add Task' : 'Tambah Tugasan'}</span>
                  </button>
                </div>

                {newLogTasks.length === 0 ? (
                  <div className={`p-3.5 rounded-xl border border-dashed text-[0.8125rem] text-slate-600 dark:text-slate-300 flex flex-wrap items-center justify-between gap-2 ${mentorTheme.surfaceMutedClass} ${mentorTheme.dividerClass}`}>
                    <span>
                      {isEn
                        ? 'No tasks added yet. Click Add Task if there are follow-up actions.'
                        : 'Tiada tugasan ditambah. Tekan Tambah Tugasan jika ada tindakan susulan.'}
                    </span>
                    <button
                      type="button"
                      onClick={handleAddModalTaskRow}
                      className={`font-bold hover:underline shrink-0 cursor-pointer ${mentorTheme.accentTextClass}`}
                    >
                      {isEn ? '+ Add Row' : '+ Tambah Baris'}
                    </button>
                  </div>
                ) : (
                  <div className={`divide-y ${mentorTheme.dividerClass}`}>
                    {newLogTasks.map((taskRow, idx) => (
                      <div
                        key={taskRow.id}
                        className="py-2.5 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            {editingLogId && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleUpdateModalTaskRow(taskRow.id, { completed: !taskRow.completed })
                                }
                                title={
                                  taskRow.completed
                                    ? isEn ? 'Mark as pending' : 'Tandakan belum selesai'
                                    : isEn ? 'Mark as completed' : 'Tandakan selesai'
                                }
                                className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                                  taskRow.completed
                                    ? 'bg-[#1D4ED8] border-[#1D4ED8] dark:bg-[#3B82F6] dark:border-[#3B82F6] text-white'
                                    : `border-slate-300 dark:border-slate-600 ${mentorTheme.surfaceClass}`
                                }`}
                              >
                                {taskRow.completed && <Check className="w-3.5 h-3.5" />}
                              </button>
                            )}
                            <span className="text-[0.8125rem] font-semibold text-slate-600 dark:text-slate-300">
                              {isEn ? `Task #${idx + 1}` : `Tugasan #${idx + 1}`}
                              {taskRow.completed ? (isEn ? ' (Completed)' : ' (Selesai)') : ''}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveModalTaskRow(taskRow.id)}
                            aria-label={isEn ? `Delete task ${idx + 1}` : `Padam tugasan ${idx + 1}`}
                            title={isEn ? 'Delete task row' : 'Padam baris tugasan'}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-xl text-[0.8125rem] font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>{isEn ? 'Delete' : 'Padam'}</span>
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
                          <input
                            type="text"
                            value={taskRow.task}
                            onChange={(e) =>
                              handleUpdateModalTaskRow(taskRow.id, { task: e.target.value })
                            }
                            placeholder={isEn ? `Enter task #${idx + 1}` : `Masukkan tugasan ke-${idx + 1}`}
                            className={`sm:col-span-2 px-3 py-2 rounded-xl text-sm ${mentorTheme.inputClass}`}
                          />
                          <ModernDatePicker
                            value={taskRow.dueDate}
                            onChange={(val) =>
                              handleUpdateModalTaskRow(taskRow.id, { dueDate: val })
                            }
                            valueFormat="iso"
                            minDate={editingLogId ? undefined : toLocalIsoDate(new Date())}
                            accentColor="blue"
                            placeholder={isEn ? 'Target date' : 'Tarikh sasaran'}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className={`pt-3 border-t flex items-center justify-end gap-2 ${mentorTheme.dividerClass}`}>
                <button
                  type="button"
                  onClick={() => {
                    setIsNewLogModalOpen(false);
                    setEditingLogId(null);
                  }}
                  className={`px-4 py-2 text-sm font-semibold cursor-pointer ${mentorTheme.secondaryButtonClass}`}
                >
                  {isEn ? 'Cancel' : 'Batal'}
                </button>
                <button
                  type="submit"
                  className={`px-5 py-2 text-sm font-bold shadow-xs cursor-pointer ${mentorTheme.primaryButtonClass}`}
                >
                  {isEn ? 'Save' : 'Simpan'}
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL 4: NOTA BIMBINGAN & PELAN TINDAKAN MENTEE DARI KOLUM 1          */}
      {/* ===================================================================== */}
      {selectedMenteeForNotes && (
        <div
          onClick={handleNotesBackdropClick}
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-lg rounded-3xl shadow-2xl border backdrop-blur-md max-h-[92vh] overflow-y-auto overflow-hidden ${mentorTheme.surfaceClass}`}
          >
            
            <div className={`px-6 sm:px-7 pt-6 pb-4 flex items-start justify-between gap-4 border-b ${mentorTheme.surfaceMutedClass} ${mentorTheme.dividerClass}`}>
              <div className="flex items-center gap-2.5">
                <div className={`w-9 h-9 rounded-xl border flex items-center justify-center ${mentorTheme.surfaceClass} ${mentorTheme.dividerClass} ${mentorTheme.accentTextClass}`}>
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-base text-slate-900 dark:text-[#F1F6FA]">
                    {isEn ? 'Advisory Notes & Entrepreneur Action Plan' : 'Nota Nasihat & Tindakan Usahawan'}
                  </h3>
                  <p className="text-[0.875rem] text-slate-600 dark:text-slate-300">
                    {isEn ? 'For:' : 'Untuk:'} <span className="font-bold text-slate-900 dark:text-[#F1F6FA]">{selectedMenteeForNotes.entrepreneurName}</span> ({selectedMenteeForNotes.businessName})
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label={isEn ? 'Close' : 'Tutup'}
                onClick={() => setSelectedMenteeForNotes(null)}
                className={`p-1.5 rounded-xl text-slate-500 dark:text-slate-400 transition-colors cursor-pointer ${mentorTheme.rowHoverClass}`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveNotes} className="px-6 sm:px-7 pb-6 sm:pb-7 pt-4 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1">
                  {isEn ? 'Action Plan' : 'Pelan Tindakan'}
                </label>
                <textarea
                  rows={4}
                  value={actionPlanInput}
                  onChange={(e) => setActionPlanInput(e.target.value)}
                  placeholder={isEn ? 'Enter action plan' : 'Masukkan pelan tindakan'}
                  className={`w-full p-3 rounded-xl text-sm leading-relaxed font-sans ${mentorTheme.inputClass}`}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1">
                  {isEn ? 'Mentor Notes' : 'Catatan Mentor'}
                </label>
                <textarea
                  rows={2}
                  value={mentorNotesInput}
                  onChange={(e) => setMentorNotesInput(e.target.value)}
                  placeholder={isEn ? 'Enter mentor notes' : 'Masukkan catatan mentor'}
                  className={`w-full p-2.5 rounded-xl text-sm ${mentorTheme.inputClass}`}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1">
                  {isEn ? 'Google Meet Link' : 'Pautan Google Meet'}
                </label>
                <input
                  type="url"
                  value={meetLinkInput}
                  onChange={(e) => setMeetLinkInput(e.target.value)}
                  placeholder="https://meet.google.com/..."
                  className={`w-full px-3 py-2 rounded-xl text-sm ${mentorTheme.inputClass}`}
                />
              </div>

              <div className={`pt-3 border-t flex items-center justify-end gap-2 ${mentorTheme.dividerClass}`}>
                <button
                  type="button"
                  onClick={() => setSelectedMenteeForNotes(null)}
                  className={`px-4 py-2 text-sm font-semibold cursor-pointer ${mentorTheme.secondaryButtonClass}`}
                >
                  {isEn ? 'Cancel' : 'Batal'}
                </button>
                <button
                  type="submit"
                  className={`px-5 py-2 text-sm font-bold shadow-xs flex items-center gap-1.5 cursor-pointer ${mentorTheme.primaryButtonClass}`}
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Save' : 'Simpan'}</span>
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL 5: BUKA SLOT KONSULTASI BAHARU                                  */}
      {/* ===================================================================== */}
      {isNewSlotModalOpen && (
        <div
          onClick={handleNewSlotBackdropClick}
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-md rounded-3xl shadow-2xl border backdrop-blur-md overflow-hidden ${mentorTheme.surfaceClass}`}
          >
            <div className={`px-6 pt-5 pb-4 flex items-center justify-between border-b ${mentorTheme.surfaceMutedClass} ${mentorTheme.dividerClass}`}>
              <h3 className="font-display font-bold text-sm text-slate-900 dark:text-[#F1F6FA]">
                {isEn ? 'Open New Coaching Schedule Slot' : 'Buka Slot Jadual Bimbingan Baharu'}
              </h3>
              <button
                type="button"
                aria-label={isEn ? 'Close' : 'Tutup'}
                onClick={() => setIsNewSlotModalOpen(false)}
                className={`p-1.5 rounded-xl text-slate-500 dark:text-slate-400 cursor-pointer ${mentorTheme.rowHoverClass}`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-3.5">
              <div>
                <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1">
                  {isEn ? 'Session Date' : 'Tarikh Sesi'}
                </label>
                <ModernDatePicker
                  value={newSlotDate}
                  onChange={setNewSlotDate}
                  valueFormat="malay-day"
                  minDate={toLocalIsoDate(new Date())}
                  accentColor="blue"
                  placeholder={isEn ? 'Select session date' : 'Pilih tarikh sesi'}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1">
                  {isEn ? 'Session Time' : 'Masa Sesi'}
                </label>
                <ModernTimePicker
                  value={newSlotTime}
                  onChange={setNewSlotTime}
                  mode="range"
                  allowRangeToggle
                  formatStyle="12h-am"
                  defaultDurationMinutes={60}
                  accentColor="blue"
                  placeholder={isEn ? 'Select session time' : 'Pilih masa sesi'}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1">
                  {isEn ? 'Session Mode' : 'Mod Sesi'}
                </label>
                <select
                  value={newSlotMode}
                  onChange={(e) => setNewSlotMode(e.target.value as any)}
                  className={`w-full px-3 py-2 rounded-xl text-sm ${mentorTheme.inputClass}`}
                >
                  <option value="Bersemuka di Kampus">
                    {isEn
                      ? 'In-Person at Entrepreneur Hub (K-Belia Coaching Room)'
                      : 'Bersemuka di Hab Usahawan (Bilik Bimbingan K-Belia)'}
                  </option>
                  <option value="Google Meet">Google Meet</option>
                </select>
              </div>

              <div className={`pt-3 border-t flex justify-end gap-2 ${mentorTheme.dividerClass}`}>
                <button
                  type="button"
                  onClick={() => setIsNewSlotModalOpen(false)}
                  className={`px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer ${mentorTheme.secondaryButtonClass}`}
                >
                  {isEn ? 'Close' : 'Tutup'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!newSlotDate.trim() || !newSlotTime.trim()) {
                      triggerToast(
                        isEn
                          ? 'Please enter the coaching session date and time.'
                          : 'Sila masukkan tarikh dan masa sesi bimbingan.',
                        'warning'
                      );
                      return;
                    }
                    const newSlot: PublishedMentorSlot = {
                      id: `slot-${Date.now()}`,
                      date: newSlotDate.trim(),
                      time: newSlotTime.trim(),
                      mode: newSlotMode,
                      createdAt: new Date().toISOString()
                    };
                    const slotStorageKey = `kbelia_mentor_published_slots_${currentMentor.id}`;
                    let existingLocal: PublishedMentorSlot[] = [];
                    try {
                      const raw = localStorage.getItem(slotStorageKey);
                      if (raw) existingLocal = JSON.parse(raw);
                    } catch {
                      // ignore
                    }
                    const mergedSlots = [
                      newSlot,
                      ...(currentMentor.publishedSlots || []),
                      ...existingLocal
                    ].filter((slot, idx, arr) =>
                      arr.findIndex(s => s.date === slot.date && s.time === slot.time) === idx
                    ).slice(0, 50);

                    try {
                      localStorage.setItem(slotStorageKey, JSON.stringify(mergedSlots));
                    } catch {
                      // ignore
                    }

                    const updatedMentor: MentorProfile = {
                      ...currentMentor,
                      publishedSlots: mergedSlots
                    };
                    void saveMentorProfileRecord(updatedMentor).catch(console.error);
                    onUpdateMentor?.(updatedMentor);
                    setNewSlotDate('');
                    setIsNewSlotModalOpen(false);
                    showToast(
                      isEn
                        ? `Coaching slot “${newSlot.date} (${newSlot.time})” published successfully!`
                        : `Slot bimbingan “${newSlot.date} (${newSlot.time})” berjaya diterbitkan!`
                    );
                  }}
                  className={`px-4 py-2 rounded-xl text-sm font-bold shadow-xs cursor-pointer ${mentorTheme.primaryButtonClass}`}
                >
                  {isEn ? 'Publish' : 'Terbit'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mentor Profile Edit Modal */}
      <MentorProfileEditModal
        isOpen={isEditProfileOpen}
        onClose={() => setIsEditProfileOpen(false)}
        mentor={currentMentor}
        isAdminEditing={false}
        onSave={(updated) => {
          onUpdateMentor?.(updated);
          showToast(isEn ? 'Mentor profile updated successfully!' : 'Profil mentor berjaya dikemas kini!');
        }}
      />

    </div>
  );
};
