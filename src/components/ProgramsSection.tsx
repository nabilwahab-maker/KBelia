import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  ArrowRight,
  Bookmark,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  Star,
  X,
  XCircle,
  Check,
  RotateCcw,
  Banknote
} from 'lucide-react';
import { BusinessListing, GrantApplication, ProgramRegistration, YouthProgram } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useConfirmDelete } from '../context/ConfirmDeleteContext';
import {
  deleteProgram,
  resubmitRevisedGrantApplication,
  saveProgram,
  saveProgramRegistrationRecord,
  subscribeProgramRegistrations
} from '../services/dataService';
import { isValidRegisteredSsm } from '../utils/securityUtils';
import { showToast } from './ToastNotification';
import { PortalImage } from './PortalImage';
import { resolveProgramImage } from '../utils/visualAssets';
import { ActionButtonGroup, ReferenceTableToolbar } from './ReferenceTableKit';
import { PaginationBar, usePagination } from './PaginationBar';
import { EditProgramModal } from './EditProgramModal';
import {
  DEFAULT_SORT_VALUE,
  buildStandardSortOptions,
  parseNumericAmount,
  sortRecords
} from '../utils/sortUtils';
import { getDashboardRole, getRoleTheme } from '../utils/roleTheme';
import { AcronymText } from './TypographyPrimitives';
import {
  localizeApprovalStatus,
  localizeProgramCategory,
  localizeProgramDisplay
} from '../utils/i18nHelpers';
import { useModalDismiss } from '../hooks/useModalDismiss';
import { useBookmarks } from '../hooks/useBookmarks';
import { CardHeaderSvgEmblem, EmptyStateSvgArtwork, SectionMotifSvgArtwork } from './PortalSvgArtwork';
import { LivingNumber } from './LivingNumber';

interface ProgramsSectionProps {
  programs: YouthProgram[];
  grantApplications?: GrantApplication[];
  programRegistrations?: ProgramRegistration[];
  myBusiness?: BusinessListing | null;
  onGoToBusinessProfile?: () => void;
  onOpenGrantModal?: (title?: string, amount?: string) => void;
  onCancelGrant?: (grant: GrantApplication) => Promise<void> | void;
  onRequireLogin?: (message: string) => void;
  onAddProgram?: () => void;
  onRefresh?: () => void;
  isReadOnly?: boolean;
}

const ITEMS_PER_PAGE = 6;

export const ProgramsSection: React.FC<ProgramsSectionProps> = ({
  programs = [],
  grantApplications = [],
  programRegistrations,
  myBusiness,
  onGoToBusinessProfile,
  onOpenGrantModal,
  onCancelGrant,
  onRequireLogin,
  onAddProgram,
  onRefresh,
  isReadOnly = false
}) => {
  const { language } = useLanguage();
  const { user, userProfile, isAdmin, isMentor, openLoginModal } = useAuth();
  const { confirmDelete } = useConfirmDelete();
  const isEn = language === 'en';
  const isAdminView = isAdmin || isReadOnly;
  const dashboardRole = getDashboardRole(isAdmin, isMentor);
  const roleTheme = getRoleTheme(dashboardRole);

  const [activeSection, setActiveSection] = useState<'grants' | 'programs' | 'my_grants'>('grants');
  const [selectedCategory, setSelectedCategory] = useState<string>('Semua');
  const [featuredFilter, setFeaturedFilter] = useState<'all' | 'featured'>('all');
  const [showSavedOnly, setShowSavedOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<string>(DEFAULT_SORT_VALUE);
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const { bookmarks, isBookmarked, toggleBookmark } = useBookmarks(user?.uid);
  const [activeNotice, setActiveNotice] = useState<string | null>(null);
  const [cancellingGrantId, setCancellingGrantId] = useState<string | null>(null);
  const [editingRevisionGrantId, setEditingRevisionGrantId] = useState<string | null>(null);
  const [revSsm, setRevSsm] = useState('');
  const [revBankAcc, setRevBankAcc] = useState('');
  const [revPurpose, setRevPurpose] = useState('');
  const [resubmittingGrant, setResubmittingGrant] = useState(false);
  const [savingRegistrationId, setSavingRegistrationId] = useState<string | null>(null);
  const [editingProgram, setEditingProgram] = useState<YouthProgram | null>(null);
  const [detailProgram, setDetailProgram] = useState<YouthProgram | null>(null);
  const [liveRegistrations, setLiveRegistrations] = useState<ProgramRegistration[]>([]);

  useEffect(() => {
    if (programRegistrations) {
      setLiveRegistrations(programRegistrations);
      return;
    }
    if (!user?.uid) {
      setLiveRegistrations([]);
      return;
    }
    return subscribeProgramRegistrations(user.uid, isAdminView, setLiveRegistrations);
  }, [programRegistrations, user?.uid, isAdminView]);

  const effectiveRegistrations = programRegistrations ?? liveRegistrations;
  const registeredIds = useMemo(() => {
    if (!user?.uid) return [];
    return effectiveRegistrations
      .filter((item) => item.userId === user.uid && item.status === 'registered')
      .map((item) => item.programId);
  }, [effectiveRegistrations, user?.uid]);

  const programDetailDismiss = useModalDismiss(Boolean(detailProgram), () => setDetailProgram(null));

  const programCategoryOptions = useMemo(
    () => [
      { key: 'Semua', label: isEn ? 'All Programs' : 'Semua Program' },
      { key: 'Bengkel & Latihan', label: isEn ? 'Workshops & Training' : 'Bengkel & Latihan' },
      { key: 'Pameran & Ekspo', label: isEn ? 'Expos & Exhibitions' : 'Pameran & Ekspo' },
      { key: 'Pitching & Inkubasi', label: isEn ? 'Pitching & Incubation' : 'Bidaan & Inkubasi' }
    ],
    [isEn]
  );

  const sortOptions = useMemo(
    () => {
      const extraOptions =
        activeSection === 'grants'
          ? [
              {
                value: 'featured_first',
                label: isEn ? 'Featured First' : 'Pilihan Utama Dahulu'
              },
              {
                value: 'amount_desc',
                label: isEn ? 'Grant Amount (Highest)' : 'Nilai Bantuan (Tertinggi)'
              }
            ]
          : [
              {
                value: 'featured_first',
                label: isEn ? 'Featured First' : 'Pilihan Utama Dahulu'
              }
            ];

      return buildStandardSortOptions(extraOptions, isEn, {
        asc: isEn ? 'Title (A - Z)' : 'Tajuk (A - Z)',
        desc: isEn ? 'Title (Z - A)' : 'Tajuk (Z - A)'
      });
    },
    [isEn, activeSection]
  );

  const safePrograms = programs || [];

  const grantItems = useMemo(
    () => safePrograms.filter((p) => p && p.category === 'Geran & Dana'),
    [safePrograms]
  );

  const programItems = useMemo(
    () => safePrograms.filter((p) => p && p.category !== 'Geran & Dana'),
    [safePrograms]
  );

  const sectionPrograms = activeSection === 'grants' ? grantItems : programItems;

  const spotlightProgram = useMemo(() => {
    if (sectionPrograms.length === 0) return null;
    return sectionPrograms.find((p) => p?.isFeatured) || sectionPrograms[0];
  }, [sectionPrograms]);
  const displaySpotlight = spotlightProgram
    ? localizeProgramDisplay(spotlightProgram, language)
    : null;

  const savedSectionCount = useMemo(
    () => sectionPrograms.filter((p) => p && bookmarks.grants.includes(p.id)).length,
    [sectionPrograms, bookmarks.grants]
  );

  const handleToggleProgramBookmark = (e: React.MouseEvent, prog: YouthProgram) => {
    e.stopPropagation();
    const added = toggleBookmark('grants', prog.id);
    showToast(
      added
        ? isEn ? 'Saved to your bookmarks' : 'Disimpan ke senarai'
        : isEn ? 'Removed from bookmarks' : 'Dibuang daripada simpanan',
      'success'
    );
  };

  const filteredPrograms = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const matched = sectionPrograms.filter((p) => {
      if (!p) return false;
      if (showSavedOnly && !bookmarks.grants.includes(p.id)) {
        return false;
      }
      if (activeSection === 'programs' && selectedCategory !== 'Semua' && p.category !== selectedCategory) {
        return false;
      }
      if (featuredFilter === 'featured' && !p.isFeatured) return false;
      if (!q) return true;
      const loc = localizeProgramDisplay(p, language);
      const locCat = localizeProgramCategory(p.category, language);
      return (
        (p.title || '').toLowerCase().includes(q) ||
        (loc.title || '').toLowerCase().includes(q) ||
        (p.category || '').toLowerCase().includes(q) ||
        locCat.toLowerCase().includes(q) ||
        (p.location || '').toLowerCase().includes(q) ||
        (loc.location || '').toLowerCase().includes(q) ||
        (p.organizer || '').toLowerCase().includes(q) ||
        (loc.organizer || '').toLowerCase().includes(q) ||
        (p.grantAmount || '').toLowerCase().includes(q) ||
        (loc.grantAmount || '').toLowerCase().includes(q) ||
        (p.description || '').toLowerCase().includes(q) ||
        (loc.description || '').toLowerCase().includes(q)
      );
    });

    return sortRecords(matched, {
      sortBy,
      getName: (p) => localizeProgramDisplay(p, language).title || '',
      customCompare: (a, b, mode) => {
        if (mode === 'featured_first') {
          return (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0);
        }
        if (mode === 'amount_desc') {
          return parseNumericAmount(b.grantAmount) - parseNumericAmount(a.grantAmount);
        }
        return null;
      }
    });
  }, [sectionPrograms, activeSection, selectedCategory, featuredFilter, showSavedOnly, bookmarks.grants, searchQuery, sortBy, language]);

  const pagination = usePagination(filteredPrograms, ITEMS_PER_PAGE, [
    activeSection,
    searchQuery,
    selectedCategory,
    featuredFilter,
    showSavedOnly,
    sortBy,
    filteredPrograms.length
  ]);

  const activeFilterCount =
    (activeSection === 'programs' && selectedCategory !== 'Semua' ? 1 : 0) +
    (featuredFilter !== 'all' ? 1 : 0) +
    (showSavedOnly ? 1 : 0) +
    (sortBy !== DEFAULT_SORT_VALUE ? 1 : 0);

  const handleResetFilters = () => {
    setSelectedCategory('Semua');
    setFeaturedFilter('all');
    setShowSavedOnly(false);
    setSortBy(DEFAULT_SORT_VALUE);
  };

  const handleSwitchSection = (nextSection: 'grants' | 'programs' | 'my_grants') => {
    if (nextSection === activeSection) return;
    setActiveSection(nextSection);
    setSelectedCategory('Semua');
    setFeaturedFilter('all');
    setShowSavedOnly(false);
    if (nextSection === 'programs' && sortBy === 'amount_desc') {
      setSortBy(DEFAULT_SORT_VALUE);
    }
  };

  const handleToggleFeaturedProgram = async (prog: YouthProgram) => {
    const nextFeatured = !prog.isFeatured;
    try {
      await saveProgram({
        ...prog,
        isFeatured: nextFeatured
      });
      showToast({
        type: 'success',
        title: nextFeatured
          ? (isEn ? 'Marked as Featured' : 'Ditanda Pilihan Utama')
          : (isEn ? 'Removed from Featured' : 'Dinyah-tanda Pilihan Utama'),
        message: localizeProgramDisplay(prog, language).title
      });
      onRefresh?.();
    } catch {
      showToast({
        type: 'error',
        title: isEn ? 'Update Failed' : 'Gagal Mengemas Kini',
        message: isEn ? 'Could not update featured status.' : 'Gagal mengemas kini status pilihan utama.'
      });
    }
  };

  const handleDeleteProgramConfirm = async (prog: YouthProgram) => {
    try {
      await deleteProgram(prog.id);
      if (detailProgram?.id === prog.id) {
        setDetailProgram(null);
      }
      showToast({
        type: 'info',
        title: isEn ? 'Program Deleted' : 'Program Dipadam',
        message: localizeProgramDisplay(prog, language).title
      });
      onRefresh?.();
    } catch {
      showToast({
        type: 'error',
        title: isEn ? 'Delete Failed' : 'Gagal Memadam',
        message: isEn ? 'Could not delete the selected program.' : 'Gagal memadam rekod program.'
      });
    }
  };

  const handleProgramAction = async (prog: YouthProgram) => {
    const isGrantScheme = prog.category === 'Geran & Dana';

    if (!user) {
      const loginMsg = isEn
        ? 'Please sign in with a youth entrepreneur account to submit an application or join this program.'
        : 'Sila log masuk akaun Usahawan Belia untuk memohon geran atau mendaftar program ini.';
      if (onRequireLogin) {
        onRequireLogin(loginMsg);
      } else {
        showToast({
          type: 'info',
          title: isEn ? 'Sign In Required' : 'Log Masuk Diperlukan',
          message: loginMsg
        });
        openLoginModal('user');
      }
      return;
    }

    if (isGrantScheme) {
      const displayProg = localizeProgramDisplay(prog, language);
      if (onOpenGrantModal) {
        onOpenGrantModal(displayProg.title, displayProg.grantAmount || prog.grantAmount || 'RM3,000');
        return;
      }
      showToast({
        type: 'info',
        title: isEn ? 'Sign In Required' : 'Log Masuk Diperlukan',
        message: isEn
          ? 'Please sign in to submit an official grant application.'
          : 'Sila log masuk untuk menghantar permohonan geran rasmi.'
      });
      return;
    }

    if (isAdmin || isMentor) {
      showToast({
        type: 'warning',
        title: isEn ? 'Role Access Restricted' : 'Batas Peranan Sistem',
        message: isEn
          ? 'Program registration is reserved for Youth Entrepreneur accounts.'
          : 'Pendaftaran penyertaan program dikhaskan untuk akaun Usahawan Belia sahaja.'
      });
      return;
    }

    if (registeredIds.includes(prog.id)) {
      const displayTitle = localizeProgramDisplay(prog, language).title;
      showToast({
        type: 'info',
        title: isEn ? 'Already Registered' : 'Telah Didaftarkan',
        message: isEn
          ? `Your registration for “${displayTitle}” is already recorded.`
          : `Penyertaan anda untuk “${displayTitle}” telah pun direkodkan.`
      });
      return;
    }

    try {
      setSavingRegistrationId(prog.id);
      const saved = await saveProgramRegistrationRecord({
        id: `${user.uid}__${prog.id}`,
        programId: prog.id,
        programTitle: prog.title,
        programCategory: prog.category,
        userId: user.uid,
        userName: userProfile?.fullName || user.displayName || 'Usahawan Belia',
        userEmail: user.email || '',
        userPhone: userProfile?.phone || userProfile?.whatsapp || '',
        businessName: userProfile?.businessName || '',
        status: 'registered'
      });

      setLiveRegistrations((prev) => [saved, ...prev.filter((item) => item.id !== saved.id)]);
      const displayTitle = localizeProgramDisplay(prog, language).title;
      const noticeMsg = isEn
        ? `Registration for “${displayTitle}” recorded. Secretariat will send confirmation details before the event date.`
        : `Pendaftaran penyertaan “${displayTitle}” berjaya direkodkan. Pihak Pentadbir K-Belia akan menghubungi anda sebelum tarikh program.`;
      setActiveNotice(noticeMsg);
      showToast({
        type: 'success',
        title: isEn ? 'Participation Recorded' : 'Penyertaan Direkodkan',
        message: displayTitle
      });
      onRefresh?.();
    } catch {
      showToast({
        type: 'error',
        title: isEn ? 'Registration Failed' : 'Pendaftaran Gagal',
        message: isEn
          ? 'Could not save your program registration. Please try again.'
          : 'Gagal menyimpan pendaftaran program anda. Sila cuba lagi.'
      });
    } finally {
      setSavingRegistrationId(null);
    }
  };

  const handleCancelProgramRegistration = async (prog: YouthProgram) => {
    if (!user || savingRegistrationId === prog.id) return;
    try {
      setSavingRegistrationId(prog.id);
      const saved = await saveProgramRegistrationRecord({
        id: `${user.uid}__${prog.id}`,
        programId: prog.id,
        programTitle: prog.title,
        programCategory: prog.category,
        userId: user.uid,
        userName: userProfile?.fullName || user.displayName || 'Usahawan Belia',
        userEmail: user.email || '',
        userPhone: userProfile?.phone || userProfile?.whatsapp || '',
        businessName: userProfile?.businessName || '',
        status: 'cancelled'
      });
      setLiveRegistrations((prev) => [saved, ...prev.filter((item) => item.id !== saved.id)]);
      const displayTitle = localizeProgramDisplay(prog, language).title;
      const noticeMsg = isEn
        ? `Your registration for “${displayTitle}” has been cancelled.`
        : `Penyertaan anda untuk “${displayTitle}” telah dibatalkan.`;
      setActiveNotice(noticeMsg);
      showToast({
        type: 'info',
        title: isEn ? 'Registration Cancelled' : 'Penyertaan Dibatalkan',
        message: displayTitle
      });
      onRefresh?.();
    } catch {
      showToast({
        type: 'error',
        title: isEn ? 'Cancellation Failed' : 'Pembatalan Gagal',
        message: isEn ? 'Could not cancel your registration.' : 'Gagal membatalkan penyertaan anda.'
      });
    } finally {
      setSavingRegistrationId(null);
    }
  };

  const resolveGrantProgramTitle = (grant: GrantApplication): string => {
    const matched = programs.find(
      (p) => p.id === grant.programId || p.title.trim().toLowerCase() === grant.programTitle.trim().toLowerCase()
    );
    return matched ? localizeProgramDisplay(matched, language).title : grant.programTitle;
  };

  const handleCancelGrantClick = async (grant: GrantApplication) => {
    if (!onCancelGrant || cancellingGrantId === grant.id) return;
    try {
      setCancellingGrantId(grant.id);
      await onCancelGrant(grant);
      const displayTitle = resolveGrantProgramTitle(grant);
      setActiveNotice(
        isEn
          ? `Grant application “${displayTitle}” has been cancelled.`
          : `Permohonan geran “${displayTitle}” telah berjaya dibatalkan.`
      );
    } finally {
      setCancellingGrantId(null);
    }
  };

  const visibleGrants = (grantApplications || []).filter((g) => g && g.status !== 'cancelled');
  const pendingGrants = visibleGrants.filter(
    (g) => g.status === 'pending' || g.status === 'revision_required'
  );

  const approvedGrants = visibleGrants.filter((g) => g.status === 'approved');

  const hasBusinessProfile = Boolean(myBusiness);
  const hasRegisteredSsm = isValidRegisteredSsm(myBusiness?.ssmNumber || userProfile?.ssmNumber);
  const isGrantReady = hasBusinessProfile && hasRegisteredSsm;

  const startRevisionEdit = (grant: GrantApplication) => {
    setEditingRevisionGrantId(grant.id);
    setRevSsm(grant.ssmNumber || myBusiness?.ssmNumber || '');
    setRevBankAcc(grant.bankAccountNumber || myBusiness?.bankAccountNumber || '');
    setRevPurpose(grant.fundPurpose || '');
  };

  const handleSubmitRevision = async (grant: GrantApplication) => {
    if (!isValidRegisteredSsm(revSsm) || !revBankAcc.trim() || !revPurpose.trim()) {
      showToast({
        type: 'error',
        title: isEn ? 'Incomplete Details' : 'Maklumat Tidak Lengkap',
        message: isEn
          ? 'Valid SSM number, bank account, and fund usage are required.'
          : 'No. SSM sah, akaun bank, dan tujuan dana diperlukan.'
      });
      return;
    }
    try {
      setResubmittingGrant(true);
      await resubmitRevisedGrantApplication(
        grant.id,
        {
          ssmNumber: revSsm.trim(),
          bankAccountNumber: revBankAcc.replace(/[\s-]/g, ''),
          fundPurpose: revPurpose.trim()
        },
        grant
      );
      setEditingRevisionGrantId(null);
      showToast({
        type: 'success',
        title: isEn ? 'Resubmitted to Mentor' : 'Dihantar Semula',
        message: resolveGrantProgramTitle(grant)
      });
      onRefresh?.();
    } catch {
      showToast({
        type: 'error',
        title: isEn ? 'Error' : 'Ralat',
        message: isEn ? 'Failed to resubmit application.' : 'Gagal menghantar semula permohonan.'
      });
    } finally {
      setResubmittingGrant(false);
    }
  };

  const getProgramStatus = (prog: YouthProgram) => {
    const isGrant = prog.category === 'Geran & Dana';
    const isRegistered = !isGrant && registeredIds.includes(prog.id);
    const localizedTitle = localizeProgramDisplay(prog, language).title.trim().toLowerCase();
    const rawTitle = prog.title.trim().toLowerCase();
    const matchesProgram = (g: GrantApplication) => {
      const gTitle = g.programTitle.trim().toLowerCase();
      return g.programId === prog.id || gTitle === rawTitle || gTitle === localizedTitle;
    };
    const matchingPendingGrant = isGrant ? pendingGrants.find(matchesProgram) : undefined;
    const matchingApprovedGrant = isGrant ? approvedGrants.find(matchesProgram) : undefined;
    return { isGrant, isRegistered, matchingPendingGrant, matchingApprovedGrant };
  };

  const renderProgramActionControls = (
    prog: YouthProgram,
    variant: 'card' | 'spotlight' | 'modal' = 'card'
  ) => {
    const { isGrant, isRegistered, matchingPendingGrant, matchingApprovedGrant } = getProgramStatus(prog);

    if (isAdminView) {
      if (variant === 'modal') {
        return (
          <button
            type="button"
            onClick={() => {
              setDetailProgram(null);
              setEditingProgram(prog);
            }}
            className={`py-2 px-4 text-sm inline-flex items-center gap-2 ${roleTheme.primaryButtonClass}`}
          >
            <span>{isEn ? 'Edit' : 'Sunting'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        );
      }

      const displayProg = localizeProgramDisplay(prog, language);
      return (
        <ActionButtonGroup
          compact
          primaryActions={[
            {
              label: prog.isFeatured
                ? isEn
                  ? 'Unmark Featured'
                  : 'Nyah-tanda Utama'
                : isEn
                ? 'Mark Featured'
                : 'Tandakan Utama',
              icon: <Star className="w-3.5 h-3.5" />,
              tone: prog.isFeatured ? 'secondary' : 'primary',
              onClick: () => handleToggleFeaturedProgram(prog)
            }
          ]}
          onEdit={() => setEditingProgram(prog)}
          editLabel={isEn ? 'Edit Program' : 'Sunting Program'}
          onDelete={() =>
            confirmDelete({
              itemName: displayProg.title,
              itemType: isEn ? 'Grant & Program' : 'Program & Geran',
              onConfirm: () => handleDeleteProgramConfirm(prog)
            })
          }
          deleteLabel={isEn ? 'Delete Program' : 'Padam Program'}
        />
      );
    }

    if (matchingApprovedGrant) {
      return (
        <button
          type="button"
          disabled
          className="px-3.5 py-2 rounded-xl text-[0.8125rem] font-semibold bg-slate-100 dark:bg-zinc-800 text-slate-400 dark:text-zinc-500 border border-slate-200 dark:border-zinc-700 opacity-75 cursor-not-allowed shrink-0 whitespace-nowrap"
        >
          <span>{isEn ? 'Approved' : 'Diluluskan'}</span>
        </button>
      );
    }

    if (matchingPendingGrant) {
      const isNeedsRev = matchingPendingGrant.status === 'revision_required';
      return (
        <div className="flex flex-wrap items-center gap-2">
          {isNeedsRev ? (
            <button
              type="button"
              onClick={() => handleSwitchSection('my_grants')}
              className="py-1.5 px-2.5 bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 border border-amber-300 dark:border-amber-700 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer hover:opacity-90"
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" />
              <span>{isEn ? 'Fix & Resubmit' : 'Perlu Baiki'}</span>
            </button>
          ) : (
            <span className="py-1.5 px-2.5 bg-amber-50 dark:bg-amber-950/50 text-black dark:text-white border border-amber-300 dark:border-amber-700 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap">
              <Clock className="w-3.5 h-3.5 shrink-0" />
              <span>{isEn ? 'Pending' : 'Disemak'}</span>
            </span>
          )}
          {onCancelGrant && (
            <button
              type="button"
              disabled={cancellingGrantId === matchingPendingGrant.id}
              onClick={() => handleCancelGrantClick(matchingPendingGrant)}
              className={`px-2.5 py-1.5 text-xs ${roleTheme.dangerOutlineButtonClass}`}
            >
              <XCircle className="w-3.5 h-3.5" />
              <span>
                {cancellingGrantId === matchingPendingGrant.id
                  ? (isEn ? 'Cancelling...' : 'Batal...')
                  : (isEn ? 'Cancel' : 'Batal')}
              </span>
            </button>
          )}
        </div>
      );
    }

    if (isRegistered) {
      return (
        <div className="flex flex-wrap items-center gap-2">
          <span className="py-1.5 px-2.5 bg-emerald-50 dark:bg-emerald-950/50 text-black dark:text-white border border-emerald-200 dark:border-emerald-800 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            <span>{isEn ? 'Registered' : 'Didaftarkan'}</span>
          </span>
          <button
            type="button"
            onClick={() => handleCancelProgramRegistration(prog)}
            className={`px-2.5 py-1.5 text-xs ${roleTheme.dangerOutlineButtonClass}`}
          >
            <XCircle className="w-3.5 h-3.5" />
            <span>{isEn ? 'Cancel' : 'Batal'}</span>
          </button>
        </div>
      );
    }

    return (
      <button
        type="button"
        onClick={() => {
          if (variant === 'modal') {
            setDetailProgram(null);
          }
          handleProgramAction(prog);
        }}
        className={
          variant === 'card'
            ? roleTheme.compactPrimaryButtonClass
            : `py-2.5 px-4 text-sm inline-flex items-center gap-1.5 ${roleTheme.primaryButtonClass}`
        }
      >
        <span>
          {isGrant
            ? (isEn ? 'Apply' : 'Mohon')
            : (isEn ? 'Join' : 'Daftar')}
        </span>
        <ArrowRight className="w-3.5 h-3.5" />
      </button>
    );
  };

  return (
    <div className="w-full space-y-4 animate-dashboard-tab">
      {/* Notice Banner */}
      {activeNotice && (
        <div className="p-3.5 bg-white dark:bg-slate-800 text-black dark:text-white rounded-xl border border-emerald-200 dark:border-emerald-800 flex items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-2.5 text-sm font-medium">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>{activeNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setActiveNotice(null)}
            className="text-black/70 dark:text-white/75 hover:text-black dark:hover:text-white p-1.5 rounded-xl cursor-pointer"
            aria-label={isEn ? 'Close notice' : 'Tutup notis'}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Slim Contextual Header with Kelantan Songket Crest Motif */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3.5 min-w-0">
          <SectionMotifSvgArtwork variant="songketCrest" className="w-14 h-14 shrink-0 hidden sm:block" />
          <div className="min-w-0">
            <h1 className="font-display text-xl sm:text-2xl font-extrabold text-black dark:text-white tracking-tight kbelia-trim">
              {isEn ? 'Youth Grants & Programs' : 'Geran & Program Belia'}
            </h1>
            <p className="text-xs sm:text-sm text-black/65 dark:text-white/70 mt-0.5 truncate">
              <AcronymText
                text={
                  activeSection === 'grants'
                    ? isEn
                      ? 'Review eligible youth grant funding schemes and monitor your active grant applications.'
                      : 'Semak skim geran pembiayaan perniagaan belia Kelantan serta pantau status permohonan anda.'
                    : isEn
                    ? 'Participate in entrepreneurship workshops, trade expos, and youth incubation programs across Kelantan.'
                    : 'Sertai bengkel kemahiran, ekspo jualan, dan program inkubasi usahawan belia di Kelantan.'
                }
              />
            </p>
          </div>
        </div>
      </div>

      {/* Two-Tab Segmented Switcher: Geran & Dana vs Program & Latihan */}
      <div
        role="tablist"
        aria-label={isEn ? 'Grants and Programs Sections' : 'Bahagian Geran dan Program'}
        className={`inline-flex flex-wrap sm:flex-nowrap items-center gap-1 p-1 rounded-xl border w-full sm:w-fit ${roleTheme.surfaceMutedClass} ${roleTheme.dividerClass}`}
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeSection === 'grants'}
          onClick={() => handleSwitchSection('grants')}
          className={`flex-1 sm:flex-initial min-h-[38px] px-3.5 py-2 rounded-lg text-xs sm:text-sm inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
            activeSection === 'grants'
              ? `${roleTheme.segmentedActiveClass} shadow-2xs`
              : 'text-black/70 dark:text-white/75 hover:text-black dark:hover:text-white font-medium'
          }`}
        >
          <Award className="w-4 h-4 shrink-0" />
          <span>{isEn ? 'Grants & Funding' : 'Geran & Dana'}</span>
          <span className="tabular-nums font-semibold">
            (<LivingNumber value={grantItems.length} tone="inherit" />)
          </span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeSection === 'programs'}
          onClick={() => handleSwitchSection('programs')}
          className={`flex-1 sm:flex-initial min-h-[38px] px-3.5 py-2 rounded-lg text-xs sm:text-sm inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
            activeSection === 'programs'
              ? `${roleTheme.segmentedActiveClass} shadow-2xs`
              : 'text-black/75 dark:text-white/80 hover:text-black dark:hover:text-white font-medium'
          }`}
        >
          <Calendar className="w-4 h-4 shrink-0" />
          <span>{isEn ? 'Programs & Training' : 'Program & Latihan'}</span>
          <span className="tabular-nums font-semibold">
            (<LivingNumber value={programItems.length} tone="inherit" />)
          </span>
        </button>

        {!isAdminView && user && (
          <button
            type="button"
            role="tab"
            aria-selected={activeSection === 'my_grants'}
            onClick={() => handleSwitchSection('my_grants')}
            className={`flex-1 sm:flex-initial min-h-[38px] px-3.5 py-2 rounded-lg text-xs sm:text-sm inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              activeSection === 'my_grants'
                ? `${roleTheme.segmentedActiveClass} shadow-2xs`
                : 'text-black/75 dark:text-white/80 hover:text-black dark:hover:text-white font-medium'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{isEn ? 'My Grants' : 'Geran Saya'}</span>
            <span className="tabular-nums font-semibold">({visibleGrants.length})</span>
          </button>
        )}
      </div>

      {/* ================================================================= */}
      {/* DEDICATED TAB: GERAN SAYA (KELAYAKAN, PENJEJAK 4 LANGKAH & SEMAKAN) */}
      {/* ================================================================= */}
      {activeSection === 'my_grants' && !isAdminView && (
        <div className="space-y-4">
          {/* Bar Kelayakan 3 Cip Ringkas */}
          <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-700 p-4 flex flex-wrap items-center justify-between gap-3 shadow-2xs">
            <div className="flex flex-wrap items-center gap-2">
              {[
                { label: isEn ? 'Business Profile' : 'Profil Niaga', ok: hasBusinessProfile },
                { label: isEn ? 'Valid SSM' : 'No. SSM Sah', ok: hasRegisteredSsm },
                { label: isEn ? 'Ready to Apply' : 'Sedia Mohon', ok: isGrantReady }
              ].map((chip) => (
                <span
                  key={chip.label}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border ${
                    chip.ok
                      ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                      : 'bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300'
                  }`}
                >
                  {chip.ok ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : <X className="w-3.5 h-3.5 stroke-[3]" />}
                  <span>{chip.label}</span>
                </span>
              ))}
            </div>

            {!isGrantReady && onGoToBusinessProfile && (
              <button
                type="button"
                onClick={onGoToBusinessProfile}
                className={roleTheme.compactSecondaryButtonClass}
              >
                {isEn ? 'Update Profile' : 'Kemaskini Profil'}
              </button>
            )}
          </div>

          {/* Senarai Kad Geran dengan Penjejak 4 Langkah */}
          {visibleGrants.length === 0 ? (
            <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-700 p-8 text-center space-y-3">
              <p className="text-sm font-semibold text-black/70 dark:text-white/75">
                {isEn ? 'No active grant applications.' : 'Tiada permohonan geran aktif.'}
              </p>
              <button
                type="button"
                onClick={() => handleSwitchSection('grants')}
                className={roleTheme.compactPrimaryButtonClass}
              >
                {isEn ? 'Browse Grants' : 'Lihat Skim Geran'}
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {visibleGrants.map((grant) => {
                const isDisbursed = grant.disbursementStatus === 'disbursed';
                const needsRevision = grant.status === 'revision_required';
                const steps = [
                  { key: 'sent', label: isEn ? 'Submitted' : 'Dihantar', done: true },
                  {
                    key: 'mentor',
                    label: isEn ? 'Mentor Review' : 'Semakan Mentor',
                    done: Boolean(grant.mentorEndorsed)
                  },
                  {
                    key: 'approved',
                    label: isEn ? 'Approved' : 'Lulus',
                    done: grant.status === 'approved'
                  },
                  {
                    key: 'disbursed',
                    label: isEn ? 'Disbursed' : 'Dana Disalur',
                    done: isDisbursed
                  }
                ];

                return (
                  <div
                    key={grant.id}
                    className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-700 p-4 sm:p-5 space-y-4 shadow-2xs"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="font-bold text-base text-black dark:text-white">
                          {resolveGrantProgramTitle(grant)}
                        </h3>
                        <p className="text-xs text-black/65 dark:text-white/70 tabular-nums mt-0.5">
                          {grant.businessName} · {grant.grantAmount || grant.amount} · SSM {grant.ssmNumber}
                        </p>
                      </div>
                      <span
                        className={`px-2.5 py-1 rounded-lg border text-xs font-bold shrink-0 ${
                          isDisbursed || grant.status === 'approved'
                            ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                            : needsRevision
                            ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300'
                            : grant.status === 'rejected'
                            ? 'bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300'
                            : 'bg-blue-50 dark:bg-blue-950/50 border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300'
                        }`}
                      >
                        {isDisbursed
                          ? isEn
                            ? 'Disbursed'
                            : 'Dana Disalur'
                          : needsRevision
                          ? isEn
                            ? 'Needs Revision'
                            : 'Perlu Baiki'
                          : localizeApprovalStatus(grant.status, language)}
                      </span>
                    </div>

                    {/* 4-Step Compact Stepper */}
                    {(() => {
                      const nextIdx = grant.status === 'rejected' ? -1 : steps.findIndex((s) => !s.done);
                      const hintText = isDisbursed
                        ? isEn
                          ? 'Completed: Grant funds have been disbursed.'
                          : 'Selesai: Dana geran telah disalurkan.'
                        : grant.status === 'rejected'
                        ? isEn
                          ? 'Application was not approved. You may check officer notes or apply for another program.'
                          : 'Permohonan tidak diluluskan. Anda boleh semak catatan pegawai atau mohon program lain.'
                        : needsRevision
                        ? isEn
                          ? 'Next step: Update the requested details below and resubmit.'
                          : 'Langkah seterusnya: Kemas kini maklumat di bawah dan hantar semula.'
                        : grant.status === 'approved'
                        ? isEn
                          ? 'Next step: Approved — awaiting fund disbursement reference.'
                          : 'Langkah seterusnya: Telah diluluskan — menunggu rujukan agihan dana.'
                        : !grant.mentorEndorsed
                        ? isEn
                          ? 'Next step: Awaiting business mentor review and endorsement.'
                          : 'Langkah seterusnya: Menunggu semakan dan sokongan mentor perniagaan.'
                        : isEn
                        ? 'Next step: Mentor endorsed — awaiting final secretariat approval.'
                        : 'Langkah seterusnya: Disokong mentor — menunggu kelulusan akhir urusetia.';

                      return (
                        <div className="rounded-xl bg-slate-50/90 dark:bg-zinc-800/60 border border-slate-200/80 dark:border-zinc-700/80 p-3 space-y-2">
                          <div className="flex items-center gap-2 sm:gap-3 overflow-x-auto pb-0.5">
                            {steps.map((st, idx) => {
                              const isCurrent = idx === nextIdx;
                              return (
                                <React.Fragment key={st.key}>
                                  <div className="flex items-center gap-1.5 shrink-0">
                                    <span
                                      className={`w-6 h-6 rounded-full text-xs font-extrabold inline-flex items-center justify-center border transition-colors ${
                                        st.done
                                          ? 'bg-emerald-700 text-white border-emerald-700'
                                          : isCurrent
                                          ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-500 ring-2 ring-amber-400/35'
                                          : 'bg-white dark:bg-zinc-900 text-black/55 dark:text-white/55 border-slate-300 dark:border-zinc-600'
                                      }`}
                                    >
                                      {st.done ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : idx + 1}
                                    </span>
                                    <span
                                      className={`text-xs font-bold whitespace-nowrap ${
                                        st.done
                                          ? 'text-emerald-800 dark:text-emerald-300'
                                          : isCurrent
                                          ? 'text-amber-900 dark:text-amber-200'
                                          : 'text-black/55 dark:text-white/55'
                                      }`}
                                    >
                                      {st.label}
                                    </span>
                                  </div>
                                  {idx < steps.length - 1 && (
                                    <div
                                      className={`h-0.5 flex-1 min-w-[16px] rounded-full ${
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

                    {/* Rujukan Agihan Dana */}
                    {isDisbursed && grant.disbursementRef && (
                      <div className="px-3.5 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex items-center gap-2 text-xs font-bold text-emerald-800 dark:text-emerald-300">
                        <Banknote className="w-4 h-4 shrink-0" />
                        <span>
                          {isEn ? 'Ref: ' : 'Rujukan Agihan: '}
                          {grant.disbursementRef}
                        </span>
                      </div>
                    )}

                    {/* Maklum Balas & Kemaskini Semula Mentor */}
                    {needsRevision && (
                      <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-bold text-amber-900 dark:text-amber-200">
                            {grant.mentorFeedback || (isEn ? 'Please update details.' : 'Sila kemaskini butiran.')}
                          </span>
                          {editingRevisionGrantId !== grant.id && (
                            <button
                              type="button"
                              onClick={() => startRevisionEdit(grant)}
                              className={`px-3 py-1.5 text-xs inline-flex items-center gap-1.5 ${roleTheme.compactPrimaryButtonClass}`}
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                              <span>{isEn ? 'Update & Resubmit' : 'Kemaskini & Hantar'}</span>
                            </button>
                          )}
                        </div>

                        {editingRevisionGrantId === grant.id && (
                          <div className="pt-2 border-t border-amber-200 dark:border-amber-800 space-y-2.5">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                              <input
                                type="text"
                                value={revSsm}
                                onChange={(e) => setRevSsm(e.target.value)}
                                placeholder={isEn ? 'Valid SSM No.' : 'No. SSM Sah'}
                                className={`px-3 py-2 rounded-xl text-xs font-mono ${roleTheme.inputClass}`}
                              />
                              <input
                                type="text"
                                value={revBankAcc}
                                onChange={(e) => setRevBankAcc(e.target.value)}
                                placeholder={isEn ? 'Bank Account No.' : 'No. Akaun Bank'}
                                className={`px-3 py-2 rounded-xl text-xs font-mono ${roleTheme.inputClass}`}
                              />
                            </div>
                            <textarea
                              rows={2}
                              value={revPurpose}
                              onChange={(e) => setRevPurpose(e.target.value)}
                              placeholder={isEn ? 'Fund purpose' : 'Cadangan penggunaan dana'}
                              className={`w-full px-3 py-2 rounded-xl text-xs ${roleTheme.inputClass}`}
                            />
                            <div className="flex justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => setEditingRevisionGrantId(null)}
                                className={roleTheme.compactSecondaryButtonClass}
                              >
                                {isEn ? 'Cancel' : 'Batal'}
                              </button>
                              <button
                                type="button"
                                disabled={resubmittingGrant}
                                onClick={() => handleSubmitRevision(grant)}
                                className={roleTheme.compactPrimaryButtonClass}
                              >
                                {resubmittingGrant ? (isEn ? 'Sending...' : 'Menghantar...') : isEn ? 'Resubmit' : 'Hantar Semula'}
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Tindakan Batal Jika Masih Dalam Semakan */}
                    {(grant.status === 'pending' || needsRevision) && onCancelGrant && (
                      <div className="flex justify-end">
                        <button
                          type="button"
                          disabled={cancellingGrantId === grant.id}
                          onClick={() => handleCancelGrantClick(grant)}
                          className={`px-3 py-1.5 text-xs ${roleTheme.dangerOutlineButtonClass}`}
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>{isEn ? 'Cancel' : 'Batal'}</span>
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Active Grant Applications Status & Cancel Controls (Grants Tab + Youth Only) */}
      {!isAdminView && activeSection === 'grants' && visibleGrants.length > 0 && (
        <div
          style={{ '--stagger': 0 } as React.CSSProperties}
          className="animate-dashboard-card bg-white dark:bg-slate-800 rounded-2xl border border-slate-300 dark:border-slate-600 overflow-hidden h-fit"
        >
          <div className="px-4 py-3 bg-slate-50 dark:bg-slate-900 border-b border-slate-300 dark:border-slate-600">
            <h2 className="text-base sm:text-lg font-extrabold text-black dark:text-white tracking-tight flex items-center gap-2.5">
              <CardHeaderSvgEmblem kind="grantSupport" role={dashboardRole} className="w-8 h-8" />
              <span>{isEn ? 'Your Grant Applications' : 'Permohonan Geran Anda'}</span>
            </h2>
          </div>

          <div className="flex flex-col divide-y divide-slate-200 dark:divide-slate-700">
            {visibleGrants.map((grant) => {
              const isPending = grant.status === 'pending';
              const isCancelling = cancellingGrantId === grant.id;
              return (
                <div
                  key={grant.id}
                  className="p-3.5 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3.5 min-w-0 flex-1">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                        grant.status === 'approved'
                          ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800/70 text-emerald-700 dark:text-emerald-400'
                          : grant.status === 'rejected'
                          ? 'bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-800/70 text-rose-700 dark:text-rose-400'
                          : 'bg-amber-50 dark:bg-amber-950/50 border-amber-200 dark:border-amber-800/70 text-amber-700 dark:text-amber-400'
                      }`}
                    >
                      {grant.status === 'approved' ? (
                        <CheckCircle2 className="w-5 h-5" />
                      ) : grant.status === 'rejected' ? (
                        <XCircle className="w-5 h-5" />
                      ) : (
                        <Clock className="w-5 h-5" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-bold text-sm sm:text-base text-black dark:text-white kbelia-clamp-2 kbelia-trim">
                          {resolveGrantProgramTitle(grant)}
                        </span>
                        <span className="text-xs font-semibold text-black/40 dark:text-white/40">·</span>
                        <span
                          className={`text-xs font-bold shrink-0 ${
                            grant.status === 'approved'
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : grant.status === 'rejected'
                              ? 'text-rose-700 dark:text-rose-400'
                              : 'text-amber-700 dark:text-amber-400'
                          }`}
                        >
                          {localizeApprovalStatus(grant.status, language)}
                        </span>
                      </div>
                      <p className="text-sm text-black/70 dark:text-white/75 truncate tabular-nums">
                        {grant.businessName} · {grant.grantAmount || grant.amount}
                      </p>
                    </div>
                  </div>

                  {isPending && onCancelGrant && (
                    <button
                      type="button"
                      disabled={isCancelling}
                      onClick={() => handleCancelGrantClick(grant)}
                      className={`px-3 py-2 text-[0.8125rem] self-end sm:self-center ${roleTheme.dangerOutlineButtonClass}`}
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>
                        {isCancelling
                          ? (isEn ? 'Cancelling...' : 'Batal...')
                          : (isEn ? 'Cancel' : 'Batal')}
                      </span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Compact Horizontal Featured Spotlight Card */}
      {activeSection !== 'my_grants' && spotlightProgram && displaySpotlight && (
        <section
          aria-label={isEn ? 'Featured Spotlight' : 'Sorotan Pilihan Utama'}
          style={{ '--stagger': 1, '--kbelia-sheen-duration': '11s' } as React.CSSProperties}
          className={`animate-dashboard-card kbelia-motion-sheen-card rounded-2xl border overflow-hidden shadow-2xs transition-all duration-300 hover:shadow-md ${roleTheme.surfaceClass}`}
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div
              onClick={() => setDetailProgram(spotlightProgram)}
              className="lg:col-span-4 relative h-40 sm:h-44 lg:h-auto lg:min-h-[164px] lg:max-h-[186px] bg-slate-100 dark:bg-zinc-800 overflow-hidden cursor-pointer group"
            >
              <PortalImage
                src={resolveProgramImage(spotlightProgram)}
                alt={displaySpotlight.title}
                fallbackType="program"
                fallbackLabel={localizeProgramCategory(displaySpotlight.category, language)}
                className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
              />
            </div>

            <div className="lg:col-span-8 p-3.5 sm:p-4 flex flex-col justify-between gap-2.5">
              <div className="space-y-1.5">
                <div className={`flex flex-wrap items-center gap-1.5 text-xs font-bold kbelia-small-caps ${roleTheme.accentTextClass}`}>
                  <Star className="w-3.5 h-3.5 fill-current shrink-0" />
                  <span>{isEn ? 'Featured' : 'Pilihan Utama'}</span>
                  <span className="text-black/30 dark:text-white/30">·</span>
                  <span className="text-black/65 dark:text-white/70">
                    {localizeProgramCategory(displaySpotlight.category, language)}
                  </span>
                  {displaySpotlight.grantAmount && (
                    <>
                      <span className="text-black/30 dark:text-white/30">·</span>
                      <span className="font-extrabold tabular-nums">
                        <LivingNumber value={displaySpotlight.grantAmount} role={dashboardRole} highlight="secondary" />
                      </span>
                    </>
                  )}
                </div>

                <h2
                  onClick={() => setDetailProgram(spotlightProgram)}
                  title={displaySpotlight.title}
                  className="font-display text-base sm:text-lg font-extrabold text-black dark:text-white leading-snug tracking-tight kbelia-clamp-2 kbelia-trim cursor-pointer hover:opacity-85 transition-opacity"
                >
                  <AcronymText text={displaySpotlight.title} />
                </h2>

                <p className="text-xs sm:text-sm text-black/70 dark:text-white/75 leading-relaxed line-clamp-2 kbelia-prose">
                  <AcronymText
                    text={
                      displaySpotlight.description ||
                      (isEn
                        ? 'Official youth entrepreneurship initiative open for eligible Kelantan youth founders.'
                        : 'Inisiatif rasmi keusahawanan belia yang dibuka kepada usahawan muda Kelantan yang layak.')
                    }
                  />
                </p>

                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs text-black/65 dark:text-white/70 tabular-nums">
                  <span>{displaySpotlight.date}</span>
                  <span className="text-black/30 dark:text-white/30">·</span>
                  <span>{displaySpotlight.location}</span>
                  <span className="text-black/30 dark:text-white/30">·</span>
                  <span className="truncate">{displaySpotlight.organizer}</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-zinc-800">
                <div
                  className="flex flex-wrap items-center gap-2"
                  onClick={(e) => e.stopPropagation()}
                >
                  {renderProgramActionControls(spotlightProgram, 'card')}
                  <button
                    type="button"
                    onClick={() => setDetailProgram(spotlightProgram)}
                    className={`py-1.5 px-3 text-xs sm:text-sm inline-flex items-center gap-1.5 ${roleTheme.secondaryButtonClass}`}
                  >
                    <span>{isEn ? 'Details' : 'Butiran'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Catalog Container: Integrated Toolbar + Visual Card Grid */}
      {activeSection !== 'my_grants' && (
      <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-700 shadow-2xs overflow-visible">
        {/* Preserved Integrated Toolbar (Search, Contextual Filter, Sort, Admin Add) */}
        <ReferenceTableToolbar
          searchValue={searchQuery}
          onSearchChange={setSearchQuery}
          searchPlaceholder={
            activeSection === 'grants'
              ? isEn
                ? 'Search grant scheme or organizer...'
                : 'Cari skim geran atau penganjur...'
              : isEn
              ? 'Search workshop, expo or location...'
              : 'Cari bengkel, ekspo atau lokasi...'
          }
          filterCount={activeFilterCount}
          onResetFilters={handleResetFilters}
          sortOptions={sortOptions}
          sortValue={sortBy}
          onSortChange={setSortBy}
          sortLabel={isEn ? 'Sort By' : 'Susun Mengikut'}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          rightSlot={
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowSavedOnly((prev) => !prev)}
                aria-pressed={showSavedOnly}
                className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer ${
                  showSavedOnly
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-2xs'
                    : 'bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-200 border-slate-200 dark:border-zinc-700 hover:bg-slate-50 dark:hover:bg-zinc-800'
                }`}
              >
                <Bookmark className={`w-3.5 h-3.5 shrink-0 ${showSavedOnly ? 'fill-current' : ''}`} />
                <span>{isEn ? 'Saved' : 'Disimpan'}</span>
                <span className="tabular-nums">({savedSectionCount})</span>
              </button>
              {isAdminView && onAddProgram && (
                <button
                  type="button"
                  onClick={onAddProgram}
                  className={`min-h-[38px] ${roleTheme.compactPrimaryButtonClass}`}
                >
                  <Award className="w-4 h-4" />
                  <span>{isEn ? 'Add' : 'Tambah'}</span>
                </button>
              )}
            </div>
          }
          filterContent={
            <>
              {activeSection === 'programs' && (
                <div>
                  <label className="block text-[0.8125rem] font-bold kbelia-small-caps text-black/65 dark:text-white/70 mb-1.5">
                    {isEn ? 'Program Category' : 'Kategori Program'}
                  </label>
                  <div className="grid grid-cols-1 gap-1.5">
                    {programCategoryOptions.map((cat) => (
                      <button
                        key={cat.key}
                        type="button"
                        onClick={() => setSelectedCategory(cat.key)}
                        className={`px-3 py-1.5 rounded-xl text-[0.8125rem] font-semibold border text-left transition-colors cursor-pointer ${
                          selectedCategory === cat.key
                            ? `${roleTheme.segmentedActiveClass} border-transparent`
                            : 'bg-slate-50 dark:bg-zinc-950 text-black dark:text-white border-slate-200 dark:border-zinc-700 hover:bg-slate-100 dark:hover:bg-zinc-800'
                        }`}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <label className="block text-[0.8125rem] font-bold kbelia-small-caps text-black/65 dark:text-white/70 mb-1.5">
                  {isEn ? 'Highlight Status' : 'Status Pilihan'}
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    { id: 'all', label: isEn ? 'All' : 'Semua' },
                    { id: 'featured', label: isEn ? 'Featured' : 'Pilihan Utama' }
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setFeaturedFilter(opt.id as 'all' | 'featured')}
                      className={`px-2.5 py-1.5 rounded-xl text-[0.8125rem] font-semibold border transition-colors cursor-pointer ${
                        featuredFilter === opt.id
                          ? `${roleTheme.segmentedActiveClass} border-transparent`
                          : 'bg-slate-50 dark:bg-zinc-950 text-black dark:text-white border-slate-200 dark:border-zinc-700 hover:bg-slate-100 dark:hover:bg-zinc-800'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </>
          }
        />

        {filteredPrograms.length === 0 ? (
          <div className="text-center py-10 px-4 space-y-2.5">
            <EmptyStateSvgArtwork
              variant="grant"
              role={getDashboardRole(isAdmin, isMentor)}
            />
            <p className="text-sm font-bold text-black dark:text-white">
              {showSavedOnly
                ? isEn
                  ? 'No saved items in this section yet.'
                  : 'Tiada item yang disimpan dalam bahagian ini lagi.'
                : searchQuery || activeFilterCount > 0
                ? activeSection === 'grants'
                  ? isEn
                    ? 'No grant schemes match your current search or filters.'
                    : 'Tiada skim geran ditemui sepadan dengan carian atau penapis.'
                  : isEn
                  ? 'No programs match your current search or filters.'
                  : 'Tiada program latihan ditemui sepadan dengan carian atau penapis.'
                : activeSection === 'grants'
                ? isEn
                  ? 'No active grant schemes available right now.'
                  : 'Tiada skim geran aktif buat masa ini.'
                : isEn
                ? 'No entrepreneur programs available right now.'
                : 'Tiada program atau latihan usahawan aktif buat masa ini.'}
            </p>
            {(searchQuery || activeFilterCount > 0) && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  handleResetFilters();
                }}
                className={roleTheme.compactSecondaryButtonClass}
              >
                {isEn ? 'Reset' : 'Reset'}
              </button>
            )}
          </div>
        ) : (
          <>
            {viewMode === 'list' ? (
              <div className={`flex flex-col divide-y ${roleTheme.dividerClass}`}>
                {pagination.paginatedItems.map((prog) => {
                  const displayProg = localizeProgramDisplay(prog, language);
                  const displayCat = localizeProgramCategory(displayProg.category, language);
                  return (
                  <article
                    key={prog.id}
                    id={`program-card-${prog.id}`}
                    onClick={() => setDetailProgram(prog)}
                    className={`p-3.5 sm:px-5 sm:py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 transition-colors cursor-pointer group ${roleTheme.rowHoverClass}`}
                  >
                    <div className="flex items-start sm:items-center gap-3.5 min-w-0 flex-1">
                      <div className="w-18 h-18 sm:w-20 sm:h-16 rounded-xl overflow-hidden border border-slate-200 dark:border-zinc-700 bg-slate-100 dark:bg-zinc-800 shrink-0">
                        <PortalImage
                          src={resolveProgramImage(prog)}
                          alt={displayProg.title}
                          fallbackType="program"
                          fallbackLabel={displayCat}
                          aspectRatio="1 / 1"
                          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
                        />
                      </div>

                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold">
                          <span className={`kbelia-small-caps ${roleTheme.accentTextClass}`}>
                            {displayCat}
                          </span>
                          {prog.isFeatured && (
                            <>
                              <span className="text-black/30 dark:text-white/30">·</span>
                              <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-400">
                                <Star className="w-3 h-3 fill-current shrink-0" />
                                <span>{isEn ? 'Featured' : 'Pilihan Utama'}</span>
                              </span>
                            </>
                          )}
                          {displayProg.grantAmount && (
                            <span className="px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 font-extrabold tabular-nums">
                              {displayProg.grantAmount}
                            </span>
                          )}
                        </div>

                        <h3 className="font-bold text-black dark:text-white text-sm sm:text-base leading-snug kbelia-clamp-2 group-hover:opacity-85 transition-opacity">
                          {displayProg.title}
                        </h3>

                        <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-xs text-black/65 dark:text-white/70 tabular-nums">
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 shrink-0 opacity-75" />
                            <span>{displayProg.date}</span>
                          </span>
                          <span className="inline-flex items-center gap-1 truncate">
                            <MapPin className="w-3.5 h-3.5 shrink-0 opacity-75" />
                            <span className="truncate">{displayProg.location}</span>
                          </span>
                          <span className="hidden md:inline-flex items-center gap-1 text-black/55 dark:text-white/60 truncate">
                            <Building2 className="w-3.5 h-3.5 shrink-0 opacity-75" />
                            <span className="truncate">{displayProg.organizer}</span>
                          </span>
                        </div>
                      </div>
                    </div>

                    <div
                      className="flex items-center gap-2 shrink-0 self-end sm:self-center"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={(e) => handleToggleProgramBookmark(e, prog)}
                        aria-label={
                          isBookmarked('grants', prog.id)
                            ? isEn ? 'Remove bookmark' : 'Buang simpanan'
                            : isEn ? 'Save bookmark' : 'Simpan item'
                        }
                        aria-pressed={isBookmarked('grants', prog.id)}
                        className={`w-9 h-9 rounded-xl border inline-flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
                          isBookmarked('grants', prog.id)
                            ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-400'
                            : 'bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-700 text-slate-500 dark:text-zinc-400 hover:text-emerald-600 dark:hover:text-emerald-400'
                        }`}
                      >
                        <Bookmark className={`w-4 h-4 ${isBookmarked('grants', prog.id) ? 'fill-current' : ''}`} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDetailProgram(prog)}
                        className={`px-3 py-2 text-xs ${roleTheme.compactSecondaryButtonClass}`}
                      >
                        {isEn ? 'Details' : 'Butiran'}
                      </button>
                      {renderProgramActionControls(prog, 'card')}
                    </div>
                  </article>
                  );
                })}
              </div>
            ) : (
              /* Compact Visual 3-Column Program Card Grid */
              <div className="p-3.5 sm:p-4 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
                {pagination.paginatedItems.map((prog, idx) => {
                  const displayProg = localizeProgramDisplay(prog, language);
                  const displayCat = localizeProgramCategory(displayProg.category, language);
                  return (
                  <article
                    key={prog.id}
                    id={`program-card-${prog.id}`}
                    style={{ '--stagger': idx } as React.CSSProperties}
                    onClick={() => setDetailProgram(prog)}
                    className="animate-dashboard-card rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 hover:border-blue-400 dark:hover:border-zinc-500 hover:-translate-y-0.5 hover:shadow-md transition-all duration-300 flex flex-col justify-between overflow-hidden cursor-pointer group"
                  >
                    <div>
                      <div className="relative h-36 sm:h-40 w-full bg-slate-100 dark:bg-zinc-800 border-b border-slate-100 dark:border-zinc-800 overflow-hidden">
                        <PortalImage
                          src={resolveProgramImage(prog)}
                          alt={displayProg.title}
                          fallbackType="program"
                          fallbackLabel={displayCat}
                          className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                        />
                        <button
                          type="button"
                          onClick={(e) => handleToggleProgramBookmark(e, prog)}
                          aria-label={
                            isBookmarked('grants', prog.id)
                              ? isEn ? 'Remove bookmark' : 'Buang simpanan'
                              : isEn ? 'Save bookmark' : 'Simpan item'
                          }
                          aria-pressed={isBookmarked('grants', prog.id)}
                          className={`absolute top-2.5 right-2.5 w-9 h-9 rounded-full border backdrop-blur-xs shadow-xs flex items-center justify-center transition-colors cursor-pointer ${
                            isBookmarked('grants', prog.id)
                              ? 'bg-emerald-600 border-emerald-600 text-white'
                              : 'bg-white/95 dark:bg-zinc-900/90 border-slate-200/80 dark:border-zinc-700 text-slate-700 dark:text-zinc-200 hover:text-emerald-600'
                          }`}
                        >
                          <Bookmark className={`w-4 h-4 ${isBookmarked('grants', prog.id) ? 'fill-current' : ''}`} />
                        </button>
                      </div>

                      <div className="p-3.5 pb-2.5">
                        <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold">
                          <span className={`kbelia-small-caps ${roleTheme.accentTextClass}`}>
                            {displayCat}
                          </span>
                          {prog.isFeatured && (
                            <>
                              <span className="text-black/30 dark:text-white/30">·</span>
                              <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-400">
                                <Star className="w-3 h-3 fill-current shrink-0" />
                                <span>{isEn ? 'Featured' : 'Pilihan Utama'}</span>
                              </span>
                            </>
                          )}
                        </div>

                        <h3 className="font-bold text-black dark:text-white text-[0.9375rem] leading-snug kbelia-clamp-2 kbelia-trim mt-1 group-hover:opacity-85 transition-opacity">
                          {displayProg.title}
                        </h3>

                        <p className="text-xs sm:text-[0.8125rem] text-black/65 dark:text-white/70 leading-relaxed line-clamp-2 mt-1">
                          {displayProg.description ||
                            (isEn
                              ? 'Open for eligible youth entrepreneurs in Kelantan.'
                              : 'Terbuka kepada usahawan belia Kelantan yang memenuhi syarat kelayakan.')}
                        </p>

                        <div className="mt-2 text-xs text-black/60 dark:text-white/65 truncate tabular-nums">
                          {displayProg.date} · {displayProg.location}
                        </div>
                      </div>
                    </div>

                    {/* Card Footer: Tabular Grant Value / View Details + Direct Integrated Card Actions */}
                    <div className="px-3.5 py-2.5 border-t border-slate-100 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-2">
                      <div className="min-w-0">
                        {displayProg.grantAmount ? (
                          <span className="text-xs sm:text-sm font-extrabold tabular-nums block truncate">
                            <LivingNumber value={displayProg.grantAmount} role={dashboardRole} revealOnScroll />
                          </span>
                        ) : (
                          <span className={`text-xs font-semibold inline-flex items-center gap-1 group-hover:underline ${roleTheme.accentTextClass}`}>
                            <span>{isEn ? 'Details' : 'Butiran'}</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </span>
                        )}
                      </div>

                      <div
                        className="flex items-center gap-2 shrink-0"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {displayProg.grantAmount && (
                          <button
                            type="button"
                            onClick={() => setDetailProgram(prog)}
                            className={`text-xs font-semibold hover:underline px-1.5 py-1 cursor-pointer whitespace-nowrap ${roleTheme.accentTextClass}`}
                          >
                            {isEn ? 'Details' : 'Butiran'}
                          </button>
                        )}
                        {renderProgramActionControls(prog, 'card')}
                      </div>
                    </div>
                  </article>
                  );
                })}
              </div>
            )}

            <PaginationBar
              currentPage={pagination.currentPage}
              totalItems={pagination.totalItems}
              itemsPerPage={ITEMS_PER_PAGE}
              onPageChange={pagination.setCurrentPage}
              itemLabel={
                activeSection === 'grants'
                  ? isEn
                    ? 'grants'
                    : 'geran'
                  : isEn
                  ? 'programs'
                  : 'program'
              }
            />
          </>
        )}
      </div>
      )}

      {/* Program & Grant Full Details Modal */}
      {detailProgram && (() => {
        const displayDetail = localizeProgramDisplay(detailProgram, language);
        const displayDetailCat = localizeProgramCategory(displayDetail.category, language);
        return (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-[2px]"
          onClick={programDetailDismiss.handleBackdropClick}
          role="dialog"
          aria-modal="true"
          aria-labelledby="program-detail-modal-title"
        >
          <div
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 shadow-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[16/9] w-full bg-slate-100 dark:bg-zinc-800 border-b border-slate-200 dark:border-zinc-700 shrink-0 overflow-hidden">
              <PortalImage
                src={resolveProgramImage(detailProgram)}
                alt={displayDetail.title}
                fallbackType="program"
                fallbackLabel={displayDetailCat}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => setDetailProgram(null)}
                aria-label={isEn ? 'Close details' : 'Tutup butiran'}
                className={`absolute top-3 right-3 ${roleTheme.iconButtonClass}`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 sm:p-6 space-y-5">
              <div>
                <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold kbelia-small-caps">
                  <span className={roleTheme.accentTextClass}>
                    {displayDetailCat}
                  </span>
                  {detailProgram.isFeatured && (
                    <>
                      <span className="text-black/30 dark:text-white/30">·</span>
                      <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-400">
                        <Star className="w-3.5 h-3.5 fill-current shrink-0" />
                        <span>{isEn ? 'Featured' : 'Pilihan Utama'}</span>
                      </span>
                    </>
                  )}
                </div>
                <h2
                  id="program-detail-modal-title"
                  className="text-xl sm:text-2xl font-extrabold text-black dark:text-white tracking-tight mt-1.5 text-balance"
                >
                  {displayDetail.title}
                </h2>
              </div>

              {/* Structured Key Facts Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 border-y border-slate-200 dark:border-zinc-700 py-4 text-sm">
                <div className="flex items-start gap-2.5">
                  <Calendar className="w-4 h-4 text-black/55 dark:text-white/60 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-xs font-semibold kbelia-small-caps text-black/55 dark:text-white/60 block">
                      {isEn ? 'Schedule & Closing' : 'Tarikh dan Tempoh'}
                    </span>
                    <span className="font-semibold text-black dark:text-white tabular-nums">
                      {displayDetail.date}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-black/55 dark:text-white/60 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-xs kbelia-small-caps text-black/55 dark:text-white/60 block">
                      {isEn ? 'Location' : 'Lokasi'}
                    </span>
                    <span className="font-semibold text-black dark:text-white">
                      {displayDetail.location}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Building2 className="w-4 h-4 text-black/55 dark:text-white/60 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-xs kbelia-small-caps text-black/55 dark:text-white/60 block">
                      {isEn ? 'Organizer' : 'Penganjur'}
                    </span>
                    <span className="font-semibold text-black dark:text-white">
                      {displayDetail.organizer}
                    </span>
                  </div>
                </div>

                {displayDetail.grantAmount && (
                  <div className="flex items-start gap-2.5">
                    <Award className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="text-xs kbelia-small-caps text-black/55 dark:text-white/60 block">
                        {isEn ? 'Funding Value' : 'Nilai Bantuan'}
                      </span>
                      <span className="font-extrabold text-emerald-700 dark:text-emerald-400 tabular-nums">
                        {displayDetail.grantAmount}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <h3 className="text-xs kbelia-small-caps text-black/55 dark:text-white/60">
                  {isEn ? 'Program Details & Eligibility' : 'Huraian & Maklumat Program'}
                </h3>
                <p className="text-sm sm:text-base text-black/75 dark:text-white/80 leading-relaxed whitespace-pre-line kbelia-prose">
                  {displayDetail.description ||
                    (isEn
                      ? 'Open to registered Kelantan youth entrepreneurs. Submit your application to receive official secretariat review.'
                      : 'Terbuka kepada usahawan belia Kelantan yang berdaftar. Hantar permohonan atau pendaftaran untuk semakan lanjut pihak urus setia.')}
                </p>
              </div>
            </div>

            <div className="px-5 sm:px-6 py-4 bg-slate-50 dark:bg-zinc-950/60 border-t border-slate-200 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setDetailProgram(null)}
                className={`py-2 px-4 text-sm ${roleTheme.secondaryButtonClass}`}
              >
                {isEn ? 'Close' : 'Tutup'}
              </button>
              <div>{renderProgramActionControls(detailProgram, 'modal')}</div>
            </div>
          </div>
        </div>
        );
      })()}

      {/* Edit Program Modal (Admin) */}
      <EditProgramModal
        isOpen={Boolean(editingProgram)}
        program={editingProgram}
        onClose={() => setEditingProgram(null)}
        onSaved={(updated) => {
          setEditingProgram(null);
          showToast({
            type: 'success',
            title: isEn ? 'Program Updated' : 'Program Dikemas Kini',
            message: localizeProgramDisplay(updated, language).title
          });
          onRefresh?.();
        }}
      />
    </div>
  );
};
