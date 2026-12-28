import React, { useState, useMemo } from 'react';
import {
  Newspaper,
  Plus,
  Save,
  X,
  Send,
  Pin,
  PinOff,
  Edit3,
  Trash2,
  Eye,
  FileEdit
} from 'lucide-react';
import { NewsCategory, NewsStatus, PortalNews } from '../types';
import { NEWS_CATEGORIES } from '../data/newsData';
import {
  savePortalNewsRecord,
  deletePortalNewsRecord
} from '../services/dataService';
import { emitAdminOrMentorNotification } from '../services/notificationStore';
import { ImageDropzone } from './ImageDropzone';
import { showToast } from './ToastNotification';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useConfirmDelete } from '../context/ConfirmDeleteContext';
import { PaginationBar, usePagination } from './PaginationBar';
import { DEFAULT_SORT_VALUE, buildStandardSortOptions, compareText, sortRecords } from '../utils/sortUtils';
import { getRoleTheme } from '../utils/roleTheme';
import { useFormValidation, bilingualRules } from '../hooks/useFormValidation';
import { ErrorRetryPanel } from './ErrorRetryPanel';
import {
  GoogleWorkspaceSplitPane,
  SidePreviewEmptyState,
  SidePreviewHeader,
  SidePreviewMetricsStrip,
  WorkspaceHeaderCard,
  getWorkspaceActiveRowClass
} from './GoogleWorkspaceSplitPane';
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
import { resolveMediaUrl } from '../utils/visualAssets';
import { localizeNewsCategory, localizeNewsDisplay } from '../utils/i18nHelpers';

const adminTheme = getRoleTheme('admin');

interface AdminNewsManagerProps {
  newsItems: PortalNews[];
  onRefresh: () => void;
  compactHeader?: boolean;
}

export const AdminNewsManager: React.FC<AdminNewsManagerProps> = ({
  newsItems,
  onRefresh,
  compactHeader = false
}) => {
  const { user, userProfile, isAdmin } = useAuth();
  const { language } = useLanguage();
  const isEn = language === 'en';
  const { confirmDelete } = useConfirmDelete();

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<NewsCategory>('Pengumuman');
  const [status, setStatus] = useState<NewsStatus>('published');
  const [isPinned, setIsPinned] = useState(false);
  const [summary, setSummary] = useState('');
  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState<string>('');
  const [notifyAllUsers, setNotifyAllUsers] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const newsValidation = useFormValidation(
    {
      title: bilingualRules.required('Tajuk Berita', 'Article Title'),
      summary: bilingualRules.required('Ringkasan Berita', 'Article Summary'),
      content: bilingualRules.required('Kandungan Berita', 'Article Content')
    },
    language
  );

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | NewsCategory>('all');
  const [pinnedFilter, setPinnedFilter] = useState<'all' | 'pinned' | 'normal'>('all');
  const [sortPreset, setSortPreset] = useState<string>(DEFAULT_SORT_VALUE);
  const [selectedNewsId, setSelectedNewsId] = useState<string | null>(null);
  const [mobilePreviewOpen, setMobilePreviewOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [isBulkProcessing, setIsBulkProcessing] = useState(false);
  const [viewMode, setViewMode] = useListViewMode('admin_news', 'split');

  const newsSortOptions = useMemo(
    () =>
      buildStandardSortOptions(
        [
          { value: 'pinned_first', label: isEn ? 'Pinned Highlights First' : 'Sorotan Dipin Dahulu' },
          { value: 'status_published', label: isEn ? 'Status (Published First)' : 'Status (Disiar Dahulu)' },
          { value: 'category_asc', label: isEn ? 'Category (A - Z)' : 'Kategori (A - Z)' }
        ],
        isEn,
        {
          asc: isEn ? 'Article Title (A - Z)' : 'Tajuk Berita (A - Z)',
          desc: isEn ? 'Article Title (Z - A)' : 'Tajuk Berita (Z - A)'
        }
      ),
    [isEn]
  );

  const filteredList = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = newsItems.filter(item => {
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      if (pinnedFilter === 'pinned' && !item.isPinned) return false;
      if (pinnedFilter === 'normal' && item.isPinned) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });

    return sortRecords(filtered, {
      sortBy: sortPreset,
      getName: (item) => item.title || '',
      customCompare: (a, b, mode) => {
        if (mode === 'pinned_first') return (a.isPinned === b.isPinned ? 0 : a.isPinned ? -1 : 1);
        if (mode === 'status_published') return (a.status === 'published' ? 0 : 1) - (b.status === 'published' ? 0 : 1);
        if (mode === 'category_asc') return compareText(a.category, b.category);
        return null;
      }
    });
  }, [newsItems, searchQuery, statusFilter, categoryFilter, pinnedFilter, sortPreset]);

  const newsPagination = usePagination(
    filteredList,
    7,
    [searchQuery, statusFilter, categoryFilter, pinnedFilter, sortPreset, filteredList.length],
    'admin_news'
  );

  const bulk = useBulkSelection(
    filteredList,
    newsPagination.paginatedItems,
    (item) => item.id,
    [searchQuery, statusFilter, categoryFilter, pinnedFilter, sortPreset]
  );

  const selectedNews = useMemo(
    () =>
      filteredList.find((item) => item.id === selectedNewsId) ||
      newsPagination.paginatedItems[0] ||
      filteredList[0] ||
      null,
    [filteredList, selectedNewsId, newsPagination.paginatedItems]
  );

  const selectedNewsIndex = useMemo(
    () => (selectedNews ? filteredList.findIndex((item) => item.id === selectedNews.id) : -1),
    [filteredList, selectedNews]
  );

  const navigateDrawerNews = (delta: number) => {
    const nextIdx = selectedNewsIndex + delta;
    if (nextIdx < 0 || nextIdx >= filteredList.length) return;
    const nextItem = filteredList[nextIdx];
    setSelectedNewsId(nextItem.id);
    const targetPage = Math.floor(nextIdx / newsPagination.pageSize) + 1;
    if (targetPage !== newsPagination.currentPage) newsPagination.setCurrentPage(targetPage);
  };

  const activeFilterCount =
    (statusFilter !== 'all' ? 1 : 0) +
    (categoryFilter !== 'all' ? 1 : 0) +
    (pinnedFilter !== 'all' ? 1 : 0) +
    (sortPreset !== DEFAULT_SORT_VALUE ? 1 : 0);

  if (!isAdmin) return null;

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setCategory('Pengumuman');
    setStatus('published');
    setIsPinned(false);
    setSummary('');
    setContent('');
    setImageUrl('');
    setNotifyAllUsers(true);
  };

  const handleOpenCreate = () => {
    resetForm();
    setShowForm(true);
  };

  const handleOpenEdit = (item: PortalNews) => {
    setEditingId(item.id);
    setTitle(item.title);
    setCategory(item.category);
    setStatus(item.status);
    setIsPinned(item.isPinned);
    setSummary(item.summary);
    setContent(item.content);
    setImageUrl(item.imageUrl || '');
    setNotifyAllUsers(false);
    setFormError(null);
    newsValidation.resetValidation();
    setShowForm(true);
  };

  const executeSaveNews = async () => {
    setFormError(null);
    if (Object.keys(newsValidation.validateAll({ title, summary, content })).length > 0) {
      setFormError(
        isEn
          ? 'Please complete the article title, summary, and content before saving.'
          : 'Sila lengkapkan tajuk, ringkasan, dan kandungan berita sebelum menyimpan.'
      );
      return;
    }

    setSaving(true);
    try {
      const existing = editingId ? newsItems.find(n => n.id === editingId) : undefined;
      const saved = await savePortalNewsRecord({
        id: editingId || undefined,
        title,
        summary,
        content,
        category,
        status,
        isPinned,
        imageUrl,
        authorId: user?.uid || 'admin',
        authorName: userProfile?.fullName || user?.displayName || 'Pentadbir K-Belia',
        publishedAt: existing?.publishedAt,
        createdAt: existing?.createdAt
      });

      if (saved.status === 'published' && notifyAllUsers) {
        emitAdminOrMentorNotification({
          title: isEn ? `News Update: ${saved.title}` : `Berita Baharu: ${saved.title}`,
          message: saved.summary,
          sender: saved.authorName,
          senderRole: 'admin',
          targetRole: 'all',
          actionTab: 'news'
        });
      }

      showToast(
        editingId
          ? isEn
            ? 'News article updated.'
            : 'Berita berjaya dikemaskini.'
          : saved.status === 'published'
          ? isEn
            ? 'News published to all portal users.'
            : 'Berita baharu telah disiarkan kepada semua pengguna.'
          : isEn
          ? 'Article saved as admin draft.'
          : 'Berita disimpan sebagai draf pentadbir.',
        'success'
      );
      setShowForm(false);
      resetForm();
      setFormError(null);
      newsValidation.resetValidation();
      onRefresh();
    } catch (err) {
      console.error(err);
      setFormError(
        isEn
          ? 'Could not save this news article. Please check your connection and try again.'
          : 'Gagal menyimpan berita. Sila semak sambungan anda dan cuba lagi.'
      );
      showToast(
        isEn ? 'Failed to save news article.' : 'Gagal menyimpan berita. Sila cuba lagi.',
        'error'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await executeSaveNews();
  };

  const handleQuickToggleStatus = async (item: PortalNews) => {
    const nextStatus: NewsStatus = item.status === 'published' ? 'draft' : 'published';
    try {
      await savePortalNewsRecord({
        ...item,
        status: nextStatus
      });
      showToast(
        nextStatus === 'published'
          ? isEn
            ? 'News is now published to all portal users.'
            : 'Berita kini disiarkan kepada semua pengguna.'
          : isEn
          ? 'Article switched to Draft (Admin only).'
          : 'Berita ditukar kepada Draf (Admin sahaja).',
        'success'
      );
      onRefresh();
    } catch {
      showToast(isEn ? 'Failed to update news status.' : 'Gagal mengemaskini status berita.', 'error');
    }
  };

  const handleQuickTogglePin = async (item: PortalNews) => {
    try {
      await savePortalNewsRecord({
        ...item,
        isPinned: !item.isPinned
      });
      showToast(
        !item.isPinned
          ? isEn
            ? 'Article pinned as Featured News.'
            : 'Berita dipin sebagai Berita Utama.'
          : isEn
          ? 'Article unpinned from featured highlights.'
          : 'Berita dinyahpin dari sorotan utama.',
        'info'
      );
      onRefresh();
    } catch {
      showToast(isEn ? 'Failed to update pin status.' : 'Gagal mengubah status pin berita.', 'error');
    }
  };

  const handleDelete = async (newsId: string) => {
    try {
      await deletePortalNewsRecord(newsId);
      if (editingId === newsId) {
        setShowForm(false);
        resetForm();
      }
      showToast(isEn ? 'Article deleted.' : 'Berita telah dipadam.', 'success');
      onRefresh();
    } catch {
      showToast(isEn ? 'Failed to delete article.' : 'Gagal memadam berita.', 'error');
    }
  };

  const formatDate = (iso?: string) => {
    if (!iso) return isEn ? 'Unpublished' : 'Belum disiar';
    try {
      return new Intl.DateTimeFormat(isEn ? 'en-MY' : 'ms-MY', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      }).format(new Date(iso));
    } catch {
      return iso.slice(0, 10);
    }
  };

  const hasActiveFilters = Boolean(searchQuery.trim() || activeFilterCount > 0);

  const handleBulkNewsUpdate = async (patch: Partial<Pick<PortalNews, 'status' | 'isPinned'>>, successLabel: string) => {
    if (bulk.selectedItems.length === 0) return;
    setIsBulkProcessing(true);
    try {
      const { succeeded, failed } = await runBulkChunked(bulk.selectedItems, async (item) => {
        await savePortalNewsRecord({ ...item, ...patch });
      });
      bulk.clearSelection();
      onRefresh();
      showToast(
        `${successLabel} (${succeeded}${failed > 0 ? `, ${failed} ${isEn ? 'failed' : 'gagal'}` : ''}).`,
        failed > 0 ? 'warning' : 'success'
      );
    } finally {
      setIsBulkProcessing(false);
    }
  };

  const handleBulkDeleteNews = () => {
    if (bulk.selectedItems.length === 0) return;
    const targets = [...bulk.selectedItems];
    confirmDelete({
      itemName: isEn ? `${targets.length} selected news articles` : `${targets.length} artikel berita dipilih`,
      itemType: isEn ? 'Bulk News Delete' : 'Padam Berita Pukal',
      onConfirm: async () => {
        setIsBulkProcessing(true);
        try {
          const { succeeded, failed } = await runBulkChunked(targets, async (item) => {
            await deletePortalNewsRecord(item.id);
          });
          bulk.clearSelection();
          onRefresh();
          showToast(
            isEn
              ? `Deleted ${succeeded} article(s)${failed > 0 ? ` (${failed} failed)` : ''}.`
              : `${succeeded} artikel dipadam${failed > 0 ? ` (${failed} gagal)` : ''}.`,
            failed > 0 ? 'warning' : 'success'
          );
        } finally {
          setIsBulkProcessing(false);
        }
      }
    });
  };

  const handleBulkExportNews = () => {
    const rowsToExport = bulk.selectedItems.length > 0 ? bulk.selectedItems : filteredList;
    exportRowsToCsv(
      'kbelia_berita',
      ['ID', isEn ? 'Title' : 'Tajuk', isEn ? 'Category' : 'Kategori', isEn ? 'Status' : 'Status', isEn ? 'Pinned' : 'Dipin', isEn ? 'Date' : 'Tarikh'],
      rowsToExport.map((item) => [
        item.id,
        localizeNewsDisplay(item, language).title,
        localizeNewsCategory(item.category, language),
        item.status === 'published' ? (isEn ? 'Published' : 'Disiar') : (isEn ? 'Draft' : 'Draf'),
        item.isPinned ? (isEn ? 'Yes' : 'Ya') : (isEn ? 'No' : 'Tidak'),
        formatDate(item.publishedAt || item.updatedAt)
      ])
    );
    showToast(
      isEn ? `Exported ${rowsToExport.length} article(s) to CSV.` : `${rowsToExport.length} artikel dieksport ke CSV.`,
      'success'
    );
  };

  const newsColumns: CompactColumn<PortalNews>[] = [
    {
      id: 'title',
      header: isEn ? 'Article' : 'Artikel',
      render: (item) => {
        const disp = localizeNewsDisplay(item, language);
        return (
          <div className="flex items-center gap-2.5 min-w-0">
            <div className={`w-9 h-7 rounded-md overflow-hidden shrink-0 border ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
              {item.imageUrl ? (
                <img
                  src={resolveMediaUrl(item.imageUrl)}
                  alt={disp.title}
                  width={36}
                  height={28}
                  loading="eager" decoding="sync"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-black/45 dark:text-white/45">
                  <Newspaper className="w-3.5 h-3.5" />
                </div>
              )}
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-black dark:text-white truncate max-w-[280px]">
                {disp.title}
              </p>
              {item.isPinned && (
                <span className={`text-[11px] font-semibold ${adminTheme.accentTextClass}`}>
                  {isEn ? 'Featured Highlight' : 'Sorotan Utama'}
                </span>
              )}
            </div>
          </div>
        );
      }
    },
    {
      id: 'category',
      header: isEn ? 'Category' : 'Kategori',
      hideOnMobile: true,
      render: (item) => (
        <span className="text-black/70 dark:text-white/75 whitespace-nowrap">
          {localizeNewsCategory(item.category, language)}
        </span>
      )
    },
    {
      id: 'status',
      header: isEn ? 'Status' : 'Status',
      render: (item) => (
        <span
          className={`text-xs font-semibold whitespace-nowrap ${
            item.status === 'published'
              ? 'text-emerald-700 dark:text-emerald-300'
              : 'text-amber-700 dark:text-amber-300'
          }`}
        >
          {item.status === 'published' ? (isEn ? 'Published' : 'Disiar') : (isEn ? 'Draft' : 'Draf')}
        </span>
      )
    },
    {
      id: 'date',
      header: isEn ? 'Updated' : 'Tarikh',
      align: 'right',
      hideBelowMd: true,
      render: (item) => (
        <span className="tabular-nums text-xs text-black/60 dark:text-white/60 whitespace-nowrap">
          {formatDate(item.publishedAt || item.updatedAt)}
        </span>
      )
    }
  ];

  return (
    <div className="space-y-4 animate-dashboard-tab">
      <WorkspaceHeaderCard
        role="admin"
        icon={<Newspaper className="w-5 h-5" />}
        title={<span className={compactHeader ? 'text-base sm:text-lg' : ''}>{isEn ? 'Manage Portal News' : 'Urus Berita Portal'}</span>}
        subtitle={
          isEn
            ? 'Publish news, official announcements, and featured portal broadcasts.'
            : 'Terbitkan berita, pengumuman rasmi dan hebahan utama portal.'
        }
        rightActions={
          <button
            id="btn-admin-add-news"
            type="button"
            onClick={showForm ? () => setShowForm(false) : handleOpenCreate}
            className={`px-3.5 py-2 rounded-xl text-sm font-bold inline-flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer whitespace-nowrap shrink-0 ${adminTheme.primaryButtonClass}`}
          >
            {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            <span>{showForm ? (isEn ? 'Close' : 'Tutup') : (isEn ? 'Add' : 'Tambah')}</span>
          </button>
        }
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder={isEn ? 'Search title or category...' : 'Cari tajuk atau kategori...'}
        filterCount={activeFilterCount}
        onResetFilters={() => {
          setStatusFilter('all');
          setCategoryFilter('all');
          setPinnedFilter('all');
          setSortPreset(DEFAULT_SORT_VALUE);
        }}
        sortOptions={newsSortOptions}
        sortValue={sortPreset}
        onSortChange={setSortPreset}
        extraControls={
          <ListViewModeToggle role="admin" mode={viewMode} onChange={setViewMode} />
        }
        filterContent={
          <>
            <div>
              <span className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1.5">
                {isEn ? 'Publish Status' : 'Status Siaran'}
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: 'all', label: isEn ? 'All' : 'Semua' },
                    { id: 'published', label: isEn ? 'Published' : 'Disiar' },
                    { id: 'draft', label: isEn ? 'Draft' : 'Draf' }
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setStatusFilter(opt.id);
                      setMobilePreviewOpen(false);
                    }}
                    className={`px-2 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer transition-colors whitespace-nowrap ${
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

            <div>
              <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1.5">
                {isEn ? 'News Category' : 'Kategori Berita'}
              </label>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value as 'all' | NewsCategory)}
                className={`w-full px-3 py-2 rounded-xl text-sm font-medium cursor-pointer focus:outline-none ${adminTheme.inputClass}`}
              >
                <option value="all">{isEn ? 'All Categories' : 'Semua Kategori'}</option>
                {NEWS_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>{localizeNewsCategory(cat, language)}</option>
                ))}
              </select>
            </div>

            <div>
              <span className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1.5">
                {isEn ? 'Highlight' : 'Sorotan'}
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: 'all', label: isEn ? 'All' : 'Semua' },
                    { id: 'pinned', label: isEn ? 'Pinned' : 'Dipin' },
                    { id: 'normal', label: isEn ? 'Regular' : 'Biasa' }
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPinnedFilter(opt.id)}
                    className={`px-2 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer transition-colors whitespace-nowrap ${
                      pinnedFilter === opt.id
                        ? adminTheme.activeMiniBtnClass
                        : adminTheme.secondaryButtonClass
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

      {/* Create / Edit News Form */}
      {showForm && (
        <form
          noValidate
          onSubmit={handleSubmit}
          className={`rounded-2xl border backdrop-blur-xs overflow-hidden animate-dashboard-tab ${adminTheme.surfaceClass}`}
        >
          <div className={`px-4 sm:px-5 py-3.5 border-b flex items-center justify-between ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
            <h4 className="text-base sm:text-lg font-extrabold text-black dark:text-white tracking-tight flex items-center gap-2">
              <Newspaper className={`w-4 h-4 ${adminTheme.accentTextClass}`} />
              <span>
                {editingId
                  ? isEn
                    ? 'Edit News Article'
                    : 'Edit Artikel Berita'
                  : isEn
                  ? 'Add News & Announcement'
                  : 'Tambah Berita & Pengumuman'}
              </span>
            </h4>
            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                resetForm();
                setFormError(null);
                newsValidation.resetValidation();
              }}
              className="kbelia-hit-target p-1.5 rounded-xl text-black/70 dark:text-white/75 hover:text-black dark:hover:text-white cursor-pointer"
              aria-label={isEn ? 'Close form' : 'Tutup borang'}
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-4 sm:p-5 space-y-4">
            {formError && (
              <ErrorRetryPanel
                compact
                message={formError}
                onRetry={() => {
                  void executeSaveNews();
                }}
                isRetrying={saving}
              />
            )}

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
              <div className="md:col-span-6">
                <label className="block text-sm font-bold text-black dark:text-white mb-1.5">
                  {isEn ? 'Article Title' : 'Tajuk Berita'} <span className="text-black dark:text-white">*</span>
                </label>
                <input
                  type="text"
                  maxLength={200}
                  value={title}
                  onChange={(e) => {
                    const val = e.target.value;
                    setTitle(val);
                    newsValidation.handleFieldChange('title', val, { title: val, summary, content });
                  }}
                  onBlur={() => newsValidation.handleFieldBlur('title', title, { title, summary, content })}
                  aria-invalid={Boolean(newsValidation.errors.title)}
                  placeholder={isEn ? 'Enter article title' : 'Masukkan tajuk berita'}
                  className={`w-full px-3.5 py-2.5 rounded-xl text-sm sm:text-[0.9375rem] font-semibold focus:outline-none ${adminTheme.inputClass}`}
                />
                {newsValidation.errors.title && (
                  <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">{newsValidation.errors.title}</p>
                )}
              </div>

              <div className="md:col-span-3">
                <label className="block text-sm font-bold text-black dark:text-white mb-1.5">
                  {isEn ? 'Category' : 'Kategori'}
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as NewsCategory)}
                  className={`w-full px-3.5 py-2.5 rounded-xl text-sm sm:text-[0.9375rem] cursor-pointer focus:outline-none ${adminTheme.inputClass}`}
                >
                  {NEWS_CATEGORIES.map(cat => (
                    <option key={cat} value={cat}>{localizeNewsCategory(cat, language)}</option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-3">
                <label className="block text-sm font-bold text-black dark:text-white mb-1.5">
                  {isEn ? 'Publish Status' : 'Status Penerbitan'}
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as NewsStatus)}
                  className={`w-full px-3.5 py-2.5 rounded-xl text-sm sm:text-[0.9375rem] cursor-pointer focus:outline-none ${adminTheme.inputClass}`}
                >
                  <option value="published">{isEn ? 'Published (All Users)' : 'Siar (Semua Pengguna)'}</option>
                  <option value="draft">{isEn ? 'Draft (Admin Only)' : 'Draf (Admin Sahaja)'}</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-black dark:text-white mb-1.5">
                {isEn ? 'Article Summary' : 'Ringkasan Berita'} <span className="text-black dark:text-white">*</span>
              </label>
              <textarea
                rows={2}
                maxLength={500}
                value={summary}
                onChange={(e) => {
                  const val = e.target.value;
                  setSummary(val);
                  newsValidation.handleFieldChange('summary', val, { title, summary: val, content });
                }}
                onBlur={() => newsValidation.handleFieldBlur('summary', summary, { title, summary, content })}
                aria-invalid={Boolean(newsValidation.errors.summary)}
                placeholder={isEn ? 'Enter brief summary' : 'Masukkan ringkasan berita'}
                className={`w-full px-3.5 py-2.5 rounded-xl text-sm sm:text-[0.9375rem] focus:outline-none ${adminTheme.inputClass}`}
              />
              {newsValidation.errors.summary && (
                <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">{newsValidation.errors.summary}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-bold text-black dark:text-white mb-1.5">
                {isEn ? 'Article Content' : 'Kandungan Berita'} <span className="text-black dark:text-white">*</span>
              </label>
              <textarea
                rows={6}
                maxLength={8000}
                value={content}
                onChange={(e) => {
                  const val = e.target.value;
                  setContent(val);
                  newsValidation.handleFieldChange('content', val, { title, summary, content: val });
                }}
                onBlur={() => newsValidation.handleFieldBlur('content', content, { title, summary, content })}
                aria-invalid={Boolean(newsValidation.errors.content)}
                placeholder={isEn ? 'Enter full article content' : 'Masukkan kandungan berita'}
                className={`w-full px-3.5 py-2.5 rounded-xl text-sm sm:text-[0.9375rem] leading-relaxed focus:outline-none ${adminTheme.inputClass}`}
              />
              {newsValidation.errors.content && (
                <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">{newsValidation.errors.content}</p>
              )}
            </div>

            <ImageDropzone
              label={isEn ? 'Article Cover Image' : 'Gambar Berita'}
              value={imageUrl}
              onChange={(val) => setImageUrl(val)}
              aspectRatio="16:9"
            />

            {/* Controls: Pin & Broadcast Notification */}
            <div className={`flex flex-col sm:flex-row sm:items-center gap-4 pt-2 border-t ${adminTheme.dividerClass}`}>
              <label className="inline-flex items-center gap-2.5 text-sm font-semibold text-black dark:text-white cursor-pointer">
                <input
                  type="checkbox"
                  checked={isPinned}
                  onChange={(e) => setIsPinned(e.target.checked)}
                  className="w-4 h-4 rounded border-stone-300 text-[#9A5628] focus:ring-[#D98A4E]/30"
                />
                <span>
                  {isEn
                    ? 'Pin as Featured News at top of News page'
                    : 'Pin sebagai Berita Utama di bahagian atas halaman Berita'}
                </span>
              </label>

              {status === 'published' && (
                <label className="inline-flex items-center gap-2.5 text-sm font-semibold text-black dark:text-white cursor-pointer">
                  <input
                    type="checkbox"
                    checked={notifyAllUsers}
                    onChange={(e) => setNotifyAllUsers(e.target.checked)}
                    className="w-4 h-4 rounded border-stone-300 text-[#9A5628] focus:ring-[#D98A4E]/30"
                  />
                  <span>
                    {isEn
                      ? 'Send broadcast notification to Youth & Mentors'
                      : 'Hantar notifikasi hebahan kepada Belia & Mentor'}
                  </span>
                </label>
              )}
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  resetForm();
                }}
                className={`px-4 py-2.5 rounded-xl text-sm font-semibold cursor-pointer ${adminTheme.secondaryButtonClass}`}
              >
                {isEn ? 'Cancel' : 'Batal'}
              </button>
              <button
                type="submit"
                disabled={saving}
                className={`px-5 py-2.5 rounded-xl text-sm font-bold inline-flex items-center gap-2 shadow-xs disabled:opacity-50 cursor-pointer ${adminTheme.primaryButtonClass}`}
              >
                {status === 'published' ? <Send className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
                <span>
                  {saving
                    ? isEn
                      ? status === 'published'
                        ? 'Publishing article...'
                        : 'Saving draft...'
                      : status === 'published'
                      ? 'Menyiarkan berita...'
                      : 'Menyimpan draf...'
                    : editingId
                    ? isEn
                      ? 'Save Changes'
                      : 'Simpan Perubahan'
                    : status === 'published'
                    ? isEn
                      ? 'Publish News'
                      : 'Siarkan Berita'
                    : isEn
                    ? 'Save Draft'
                    : 'Simpan Draf'}
                </span>
              </button>
            </div>
          </div>
        </form>
      )}

      <BulkActionBar
        role="admin"
        selectedCount={bulk.selectedCount}
        totalFilteredCount={filteredList.length}
        allPageSelected={bulk.allPageSelected}
        allFilteredSelected={bulk.allFilteredSelected}
        onSelectAllFiltered={bulk.selectAllFiltered}
        onClearSelection={bulk.clearSelection}
        isProcessing={isBulkProcessing}
        onExportCsv={handleBulkExportNews}
        actions={[
          {
            label: isEn ? 'Publish' : 'Siarkan',
            tone: 'primary',
            icon: <Send className="w-3.5 h-3.5" />,
            onClick: () => handleBulkNewsUpdate({ status: 'published' }, isEn ? 'Published articles' : 'Artikel disiarkan')
          },
          {
            label: isEn ? 'Move to Draft' : 'Jadikan Draf',
            tone: 'secondary',
            icon: <FileEdit className="w-3.5 h-3.5" />,
            onClick: () => handleBulkNewsUpdate({ status: 'draft' }, isEn ? 'Moved to draft' : 'Ditukar ke draf')
          },
          {
            label: isEn ? 'Pin' : 'Pin',
            tone: 'secondary',
            icon: <Pin className="w-3.5 h-3.5" />,
            onClick: () => handleBulkNewsUpdate({ isPinned: true }, isEn ? 'Pinned articles' : 'Artikel dipin')
          },
          {
            label: isEn ? 'Delete' : 'Padam',
            tone: 'danger',
            icon: <Trash2 className="w-3.5 h-3.5" />,
            onClick: handleBulkDeleteNews
          }
        ]}
      />

      {filteredList.length === 0 ? (
        <div className={`rounded-2xl border backdrop-blur-xs p-10 text-center space-y-3 ${adminTheme.surfaceClass}`}>
          <Newspaper className="w-8 h-8 text-black/35 dark:text-white/35 mx-auto" />
          <p className="text-sm font-bold text-black dark:text-white kbelia-trim">
            {isEn ? 'No articles found' : 'Tiada artikel ditemui'}
          </p>
          <p className="text-xs sm:text-sm text-black/70 dark:text-white/75">
            {isEn
              ? 'Create a new article or adjust the search filters above.'
              : 'Cipta berita baharu atau ubah tapisan carian di atas.'}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setStatusFilter('all');
                  setCategoryFilter('all');
                  setPinnedFilter('all');
                  setSortPreset(DEFAULT_SORT_VALUE);
                }}
                className={`px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer ${adminTheme.secondaryButtonClass}`}
              >
                {isEn ? 'Reset Filters' : 'Reset Filter'}
              </button>
            )}
            <button
              type="button"
              onClick={handleOpenCreate}
              className={`px-4 py-2 rounded-xl text-sm font-bold cursor-pointer inline-flex items-center gap-1.5 ${adminTheme.primaryButtonClass}`}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isEn ? 'Add First Article' : 'Tambah Berita Pertama'}</span>
            </button>
          </div>
        </div>
      ) : viewMode === 'compact' ? (
        <CompactDataTable
          role="admin"
          items={newsPagination.paginatedItems}
          getId={(item) => item.id}
          columns={newsColumns}
          selectedRowId={drawerOpen ? selectedNews?.id : null}
          onRowClick={(item) => {
            setSelectedNewsId(item.id);
            setDrawerOpen(true);
          }}
          selectable
          isChecked={bulk.isSelected}
          onToggleOne={bulk.toggleOne}
          allPageSelected={bulk.allPageSelected}
          somePageSelected={bulk.somePageSelected}
          onTogglePage={bulk.togglePage}
          footer={
            <PaginationBar
              currentPage={newsPagination.currentPage}
              totalItems={newsPagination.totalItems}
              itemsPerPage={newsPagination.pageSize}
              onPageChange={newsPagination.setCurrentPage}
              onPageSizeChange={newsPagination.setPageSize}
              itemLabel={isEn ? 'articles' : 'artikel'}
              accent="amber"
            />
          }
        />
      ) : (
        <GoogleWorkspaceSplitPane
          role="admin"
          mobileOpen={mobilePreviewOpen && Boolean(selectedNews)}
          onMobileClose={() => setMobilePreviewOpen(false)}
          mobileTitle={selectedNews ? localizeNewsDisplay(selectedNews, language).title : undefined}
          leftHeader={
            <div className={`px-4 py-2.5 border-b flex items-center justify-between text-xs font-semibold text-black/65 dark:text-white/70 ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
              <span>
                {filteredList.length} {isEn ? 'articles shown' : 'artikel dipaparkan'}
              </span>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setStatusFilter('all');
                    setCategoryFilter('all');
                    setPinnedFilter('all');
                    setSortPreset(DEFAULT_SORT_VALUE);
                  }}
                  className={`font-bold hover:underline cursor-pointer ${adminTheme.accentTextClass}`}
                >
                  {isEn ? 'Reset' : 'Reset'}
                </button>
              )}
            </div>
          }
          leftContent={newsPagination.paginatedItems.map((item) => {
            const isSelected = selectedNews?.id === item.id;
            const dispItem = localizeNewsDisplay(item, language);
            return (
              <div
                key={item.id}
                role="button"
                tabIndex={0}
                onClick={() => {
                  setSelectedNewsId(item.id);
                  setMobilePreviewOpen(true);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedNewsId(item.id);
                    setMobilePreviewOpen(true);
                  }
                }}
                className={`px-4 py-3.5 cursor-pointer transition-colors flex items-start gap-3 ${
                  isSelected ? getWorkspaceActiveRowClass('admin') : adminTheme.rowHoverClass
                }`}
              >
                <div className={`w-20 h-20 rounded-xl overflow-hidden shrink-0 border ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
                  {item.imageUrl ? (
                    <img
                      src={resolveMediaUrl(item.imageUrl)}
                      alt={dispItem.title}
                      width={80}
                      height={80}
                      loading="eager" decoding="sync"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-black/55 dark:text-white/60">
                      <Newspaper className="w-4 h-4" />
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-bold text-black dark:text-white leading-snug line-clamp-2 kbelia-trim">
                      {dispItem.title}
                    </p>
                    <span
                      className={`text-[11px] font-bold shrink-0 px-2 py-0.5 rounded-lg ${
                        item.status === 'published'
                          ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                          : 'bg-amber-500/12 text-amber-700 dark:text-amber-300'
                      }`}
                    >
                      {item.status === 'published' ? (isEn ? 'Published' : 'Disiar') : (isEn ? 'Draft' : 'Draf')}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-black/65 dark:text-white/65">
                    <span>{localizeNewsCategory(item.category, language)}</span>
                    {item.isPinned && (
                      <span className={`font-bold inline-flex items-center gap-1 ${adminTheme.accentTextClass}`}>
                        · <Pin className="w-3 h-3" /> {isEn ? 'Featured' : 'Utama'}
                      </span>
                    )}
                    <span className="tabular-nums">· {formatDate(item.publishedAt || item.updatedAt)}</span>
                  </div>
                </div>
              </div>
            );
          })}
          leftFooter={
            <PaginationBar
              currentPage={newsPagination.currentPage}
              totalItems={newsPagination.totalItems}
              itemsPerPage={newsPagination.pageSize}
              onPageChange={newsPagination.setCurrentPage}
              onPageSizeChange={newsPagination.setPageSize}
              itemLabel={isEn ? 'articles' : 'artikel'}
              accent="amber"
            />
          }
          rightContent={
            selectedNews ? (
              (() => {
                const dispSelected = localizeNewsDisplay(selectedNews, language);
                return (
              <div>
                <SidePreviewHeader
                  role="admin"
                  title={dispSelected.title}
                  status={
                    <span
                      className={`px-2.5 py-0.5 rounded-lg text-[11px] font-bold ${
                        selectedNews.status === 'published'
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                      }`}
                    >
                      {selectedNews.status === 'published' ? (isEn ? 'Published' : 'Disiar') : (isEn ? 'Draft' : 'Draf')}
                    </span>
                  }
                  subtitle={localizeNewsCategory(selectedNews.category, language)}
                  meta={
                    <>
                      <span>{isEn ? 'By' : 'Oleh'} {dispSelected.authorName || (isEn ? 'K-Belia Admin' : 'Pentadbir K-Belia')}</span>
                      <span>·</span>
                      <span className="tabular-nums">{formatDate(selectedNews.publishedAt || selectedNews.updatedAt)}</span>
                      {selectedNews.isPinned && (
                        <>
                          <span>·</span>
                          <span className={`font-bold ${adminTheme.accentTextClass}`}>
                            {isEn ? 'Pinned Featured News' : 'Berita Utama Dipin'}
                          </span>
                        </>
                      )}
                    </>
                  }
                  actions={
                    <ActionButtonGroup
                      roleOverride="admin"
                      primaryActions={[
                        {
                          label: selectedNews.status === 'published'
                            ? (isEn ? 'Move to Draft' : 'Jadikan Draf')
                            : (isEn ? 'Publish' : 'Siarkan'),
                          icon: selectedNews.status === 'published' ? <FileEdit className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />,
                          tone: selectedNews.status === 'published' ? 'secondary' : 'primary',
                          onClick: () => handleQuickToggleStatus(selectedNews)
                        },
                        {
                          label: selectedNews.isPinned
                            ? (isEn ? 'Unpin' : 'Nyahpin')
                            : (isEn ? 'Pin' : 'Pin'),
                          icon: selectedNews.isPinned ? <PinOff className="w-3.5 h-3.5" /> : <Pin className="w-3.5 h-3.5" />,
                          tone: 'secondary',
                          onClick: () => handleQuickTogglePin(selectedNews)
                        }
                      ]}
                      onEdit={() => handleOpenEdit(selectedNews)}
                      editLabel={isEn ? 'Edit Article' : 'Edit Berita'}
                      onDelete={() =>
                        confirmDelete({
                          itemName: dispSelected.title,
                          itemType: isEn ? 'Portal News' : 'Berita Portal',
                          onConfirm: () => handleDelete(selectedNews.id)
                        })
                      }
                      deleteLabel={isEn ? 'Delete Article' : 'Padam Berita'}
                    />
                  }
                />

                <div className="p-4 sm:p-5 space-y-4">
                  {selectedNews.imageUrl && (
                    <div className={`w-full h-48 sm:h-56 rounded-xl overflow-hidden border ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
                      <img
                        src={resolveMediaUrl(selectedNews.imageUrl)}
                        alt={dispSelected.title}
                        width={768}
                        height={224}
                        loading="eager" decoding="sync"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}

                  <SidePreviewMetricsStrip
                    role="admin"
                    columns={3}
                    items={[
                      { label: isEn ? 'Category' : 'Kategori', value: localizeNewsCategory(selectedNews.category, language) },
                      {
                        label: isEn ? 'Highlight' : 'Sorotan Utama',
                        value: selectedNews.isPinned
                          ? isEn
                            ? 'Pinned on Top'
                            : 'Dipin di Atas'
                          : isEn
                          ? 'Standard Article'
                          : 'Artikel Biasa',
                        accent: selectedNews.isPinned
                      },
                      { label: isEn ? 'Updated Date' : 'Tarikh Kemas Kini', value: formatDate(selectedNews.publishedAt || selectedNews.updatedAt) }
                    ]}
                  />

                  <div className={`p-3.5 rounded-xl border ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
                    <span className="text-[11px] kbelia-small-caps text-slate-500 dark:text-stone-400 block mb-1">
                      {isEn ? 'Article Summary' : 'Ringkasan Berita'}
                    </span>
                    <p className="text-sm font-medium text-black/85 dark:text-white/90 leading-relaxed kbelia-prose">
                      {dispSelected.summary}
                    </p>
                  </div>

                  <div className={`p-4 rounded-xl border ${adminTheme.surfaceClass} ${adminTheme.dividerClass}`}>
                    <span className="text-[11px] kbelia-small-caps text-slate-500 dark:text-stone-400 block mb-2">
                      {isEn ? 'Full Content' : 'Kandungan Penuh'}
                    </span>
                    <div className="text-sm text-black/85 dark:text-white/90 leading-relaxed whitespace-pre-line kbelia-prose">
                      {dispSelected.content}
                    </div>
                  </div>
                </div>
              </div>
                );
              })()
            ) : (
              <SidePreviewEmptyState
                icon={<Newspaper className="w-10 h-10" />}
                title={isEn ? 'No Article Selected' : 'Tiada Artikel Dipilih'}
                description={
                  isEn
                    ? 'Article content and publishing settings will appear here.'
                    : 'Kandungan berita dan tetapan siaran akan dipaparkan di sini.'
                }
              />
            )
          }
        />
      )}

      <SideDetailDrawer
        role="admin"
        open={viewMode === 'compact' && drawerOpen && Boolean(selectedNews)}
        onClose={() => setDrawerOpen(false)}
        title={selectedNews ? localizeNewsDisplay(selectedNews, language).title : undefined}
        positionIndex={selectedNewsIndex >= 0 ? selectedNewsIndex : undefined}
        totalCount={filteredList.length}
        canPrev={selectedNewsIndex > 0}
        canNext={selectedNewsIndex >= 0 && selectedNewsIndex < filteredList.length - 1}
        onPrev={() => navigateDrawerNews(-1)}
        onNext={() => navigateDrawerNews(1)}
      >
        {selectedNews && (() => {
          const dispSelected = localizeNewsDisplay(selectedNews, language);
          return (
            <div>
              <SidePreviewHeader
                role="admin"
                title={dispSelected.title}
                meta={
                  <span>
                    {localizeNewsCategory(selectedNews.category, language)} ·{' '}
                    {selectedNews.status === 'published' ? (isEn ? 'Published' : 'Disiar') : (isEn ? 'Draft' : 'Draf')} ·{' '}
                    {formatDate(selectedNews.publishedAt || selectedNews.updatedAt)}
                  </span>
                }
                actions={
                  <ActionButtonGroup
                    roleOverride="admin"
                    primaryActions={[
                      {
                        label: selectedNews.isPinned ? (isEn ? 'Unpin' : 'Nyahpin') : (isEn ? 'Pin' : 'Pin'),
                        tone: 'secondary',
                        icon: selectedNews.isPinned ? <PinOff className="w-3.5 h-3.5" /> : <Pin className="w-3.5 h-3.5" />,
                        onClick: () => handleQuickTogglePin(selectedNews)
                      }
                    ]}
                    onEdit={() => {
                      setDrawerOpen(false);
                      handleOpenEdit(selectedNews);
                    }}
                    editLabel={isEn ? 'Edit Article' : 'Edit Berita'}
                    onDelete={() =>
                      confirmDelete({
                        itemName: dispSelected.title,
                        itemType: isEn ? 'Portal News' : 'Berita Portal',
                        onConfirm: () => handleDelete(selectedNews.id)
                      })
                    }
                    deleteLabel={isEn ? 'Delete Article' : 'Padam Berita'}
                  />
                }
              />
              <div className="p-4 sm:p-5 space-y-4">
                {selectedNews.imageUrl && (
                  <div className={`w-full h-48 rounded-xl overflow-hidden border ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
                    <img
                      src={resolveMediaUrl(selectedNews.imageUrl)}
                      alt={dispSelected.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <div className={`p-3.5 rounded-xl border ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
                  <p className="text-sm font-medium text-black/85 dark:text-white/90 leading-relaxed">
                    {dispSelected.summary}
                  </p>
                </div>
                <div className={`p-4 rounded-xl border ${adminTheme.surfaceClass} ${adminTheme.dividerClass}`}>
                  <div className="text-sm text-black/85 dark:text-white/90 leading-relaxed whitespace-pre-line">
                    {dispSelected.content}
                  </div>
                </div>
              </div>
            </div>
          );
        })()}
      </SideDetailDrawer>
    </div>
  );
};
