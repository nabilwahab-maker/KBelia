import React, { useEffect, useMemo, useState } from 'react';
import {
  Megaphone,
  Plus,
  Sparkles,
  X,
  Save,
  Edit3,
  Trash2,
  Phone
} from 'lucide-react';
import { collection, onSnapshot } from 'firebase/firestore';
import { B2BListing, KelantanDistrict } from '../types';
import { INITIAL_B2B_LISTINGS } from '../data/b2bData';
import { db } from '../lib/firebase';
import {
  deleteB2BListingRecord,
  getDeletedIds,
  isProductionAuthenticated,
  saveB2BListingRecord
} from '../services/dataService';
import {
  mergeUniqueById,
  subscribeCrossTabSync,
  subscribeDemoSyncCollection
} from '../services/realtimeSync';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useConfirmDelete } from '../context/ConfirmDeleteContext';
import { localizeB2BDisplay } from '../utils/i18nHelpers';
import { ImageDropzone } from './ImageDropzone';
import { PortalImage } from './PortalImage';
import { B2BAdPreviewCard } from './B2BAdPreviewCard';
import { b2bKopiSangaiImg, resolveB2BImage } from '../utils/visualAssets';
import { showToast } from './ToastNotification';
import { PaginationBar, usePagination } from './PaginationBar';
import { DEFAULT_SORT_VALUE, buildStandardSortOptions, compareText, sortRecords } from '../utils/sortUtils';
import { getRoleTheme } from '../utils/roleTheme';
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

const adminTheme = getRoleTheme('admin');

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

export const AdminB2BManager: React.FC = () => {
  const { user, userProfile, isAdmin, isDemoSession, firebaseAuthUid } = useAuth();
  const { language } = useLanguage();
  const isEn = language === 'en';
  const { confirmDelete } = useConfirmDelete();

  const [listings, setListings] = useState<B2BListing[]>(INITIAL_B2B_LISTINGS);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [type, setType] = useState<'supply' | 'demand'>('supply');
  const [authorBusiness, setAuthorBusiness] = useState('');
  const [authorName, setAuthorName] = useState('');
  const [district, setDistrict] = useState<KelantanDistrict>('Kota Bharu');
  const [whatsapp, setWhatsapp] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [saving, setSaving] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'supply' | 'demand'>('all');
  const [districtFilter, setDistrictFilter] = useState<string>('Semua');
  const [sortBy, setSortBy] = useState<string>(DEFAULT_SORT_VALUE);
  const [selectedB2BId, setSelectedB2BId] = useState<string | null>(null);
  const [mobilePreviewOpen, setMobilePreviewOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [isBulkProcessing, setIsBulkProcessing] = useState(false);
  const [viewMode, setViewMode] = useListViewMode('admin_b2b', 'split');

  useEffect(() => {
    const loadLocalB2B = (): B2BListing[] => {
      try {
        const saved = localStorage.getItem('kbelia_b2b_listings');
        return saved ? JSON.parse(saved) : [];
      } catch {
        return [];
      }
    };

    let firestoreItems: B2BListing[] = [];
    let demoSyncItems: B2BListing[] = [];
    let demoDeletedIds: string[] = [];

    const recompute = () => {
      const deleted = [...getDeletedIds(), ...demoDeletedIds];
      const localItems = loadLocalB2B();
      const prodAuth = isProductionAuthenticated();
      const lists = prodAuth
        ? [firestoreItems, demoSyncItems, localItems, INITIAL_B2B_LISTINGS]
        : [demoSyncItems, localItems, firestoreItems, INITIAL_B2B_LISTINGS];
      const merged = mergeUniqueById<B2BListing>(lists, deleted);
      setListings(merged);
    };

    recompute();

    const unsubCrossTab = subscribeCrossTabSync((entity) => {
      if (entity === 'all' || entity === 'b2b' || entity === 'deleted') {
        recompute();
      }
    });

    const unsubFirestore = onSnapshot(
      collection(db, 'b2b_listings'),
      (snap) => {
        const remote: B2BListing[] = [];
        snap.forEach((docSnap) => remote.push({ id: docSnap.id, ...docSnap.data() } as B2BListing));
        firestoreItems = remote;
        recompute();
      },
      () => {
        recompute();
      }
    );

    const unsubDemo = subscribeDemoSyncCollection<B2BListing>('b2b', (items, delIds) => {
      demoSyncItems = items;
      demoDeletedIds = delIds;
      recompute();
    });

    return () => {
      unsubCrossTab();
      unsubFirestore();
      unsubDemo();
    };
  }, [user?.uid, isDemoSession, firebaseAuthUid]);

  const b2bSortOptions = useMemo(
    () =>
      buildStandardSortOptions(
        [
          {
            value: 'supply_first',
            label: isEn ? 'Ad Type (Supplying First)' : 'Jenis Iklan (Membekal Dahulu)'
          },
          {
            value: 'demand_first',
            label: isEn ? 'Ad Type (Seeking First)' : 'Jenis Iklan (Mencari Dahulu)'
          },
          { value: 'district_asc', label: isEn ? 'District (A - Z)' : 'Daerah (A - Z)' }
        ],
        isEn,
        {
          asc: isEn ? 'Ad Title (A - Z)' : 'Tajuk Iklan (A - Z)',
          desc: isEn ? 'Ad Title (Z - A)' : 'Tajuk Iklan (Z - A)'
        }
      ),
    [isEn]
  );

  const filteredListings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = listings.filter((item) => {
      const display = localizeB2BDisplay(item, language);
      if (filterType !== 'all' && item.type !== filterType) return false;
      if (districtFilter !== 'Semua' && item.district !== districtFilter) return false;
      if (!q) return true;
      return (
        display.title.toLowerCase().includes(q) ||
        item.title.toLowerCase().includes(q) ||
        item.authorBusiness.toLowerCase().includes(q) ||
        item.authorName.toLowerCase().includes(q) ||
        item.district.toLowerCase().includes(q) ||
        display.description.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
      );
    });

    return sortRecords(filtered, {
      sortBy,
      getName: (item) => localizeB2BDisplay(item, language).title || item.authorBusiness || '',
      customCompare: (a, b, mode) => {
        if (mode === 'supply_first') return (a.type === 'supply' ? 0 : 1) - (b.type === 'supply' ? 0 : 1);
        if (mode === 'demand_first') return (a.type === 'demand' ? 0 : 1) - (b.type === 'demand' ? 0 : 1);
        if (mode === 'district_asc') return compareText(a.district, b.district);
        return null;
      }
    });
  }, [listings, searchQuery, filterType, districtFilter, sortBy, language]);

  const b2bPagination = usePagination(
    filteredListings,
    7,
    [searchQuery, filterType, districtFilter, sortBy, filteredListings.length],
    'admin_b2b'
  );

  const bulk = useBulkSelection(
    filteredListings,
    b2bPagination.paginatedItems,
    (item) => item.id,
    [searchQuery, filterType, districtFilter, sortBy]
  );

  const selectedListing = useMemo(
    () =>
      filteredListings.find((item) => item.id === selectedB2BId) ||
      b2bPagination.paginatedItems[0] ||
      filteredListings[0] ||
      null,
    [filteredListings, selectedB2BId, b2bPagination.paginatedItems]
  );

  const selectedListingIndex = useMemo(
    () => (selectedListing ? filteredListings.findIndex((item) => item.id === selectedListing.id) : -1),
    [filteredListings, selectedListing]
  );

  const navigateDrawerB2B = (delta: number) => {
    const nextIdx = selectedListingIndex + delta;
    if (nextIdx < 0 || nextIdx >= filteredListings.length) return;
    const nextItem = filteredListings[nextIdx];
    setSelectedB2BId(nextItem.id);
    const targetPage = Math.floor(nextIdx / b2bPagination.pageSize) + 1;
    if (targetPage !== b2bPagination.currentPage) b2bPagination.setCurrentPage(targetPage);
  };

  const displaySelectedListing = useMemo(
    () => (selectedListing ? localizeB2BDisplay(selectedListing, language) : null),
    [selectedListing, language]
  );

  const activeFilterCount =
    (filterType !== 'all' ? 1 : 0) +
    (districtFilter !== 'Semua' ? 1 : 0) +
    (sortBy !== DEFAULT_SORT_VALUE ? 1 : 0);

  if (!isAdmin) return null;

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setType('supply');
    setAuthorBusiness('');
    setAuthorName(userProfile?.fullName || (isEn ? 'K-Belia Secretariat' : 'Urusetia K-Belia'));
    setDistrict('Kota Bharu');
    setWhatsapp('01123456789');
    setDescription('');
    setImageUrl('');
  };

  const handleOpenCreate = () => {
    resetForm();
    setShowForm(true);
  };

  const handleOpenEdit = (item: B2BListing) => {
    setEditingId(item.id);
    setTitle(item.title);
    setType(item.type);
    setAuthorBusiness(item.authorBusiness);
    setAuthorName(item.authorName);
    setDistrict(item.district || 'Kota Bharu');
    setWhatsapp(item.whatsapp || '');
    setDescription(item.description || '');
    setImageUrl(item.imageUrl || '');
    setShowForm(true);
  };

  const handleApplySampleTemplate = () => {
    setType('supply');
    setTitle(
      isEn
        ? 'Fresh Local Roasted Coffee Beans & Youth Kiosk Packs Supplier'
        : 'Pembekal Biji Kopi Sangai Segar & Pek Kiosk Belia'
    );
    setAuthorBusiness(isEn ? 'East Coast Coffee Cooperative' : 'Koperasi Kopi Pantai Timur');
    setAuthorName(userProfile?.fullName || (isEn ? 'B2B Network Secretariat' : 'Urusetia Ruang Niaga'));
    setDistrict('Kota Bharu');
    setWhatsapp('0123456789');
    setDescription(
      isEn
        ? 'Supplying wholesale local roasted coffee beans (1kg–20kg weekly) at special youth kiosk entrepreneur rates with delivery across Kelantan.'
        : 'Menyediakan bekalan borong biji kopi sangai tempatan (1kg–20kg seminggu) dengan harga istimewa usahawan kiosk belia serta penghantaran sekitar Kelantan.'
    );
    setImageUrl(b2bKopiSangaiImg);
    showToast(
      isEn
        ? 'Sample illustrated ad populated into the form and preview.'
        : 'Contoh iklan bergambar diisikan pada borang & pratonton.',
      'info'
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !authorBusiness.trim() || !whatsapp.trim()) {
      showToast(
        isEn
          ? 'Please complete the ad title, business name, and WhatsApp number.'
          : 'Sila lengkapkan tajuk iklan, nama perniagaan, dan nombor WhatsApp.',
        'warning'
      );
      return;
    }

    const cleanPhone = whatsapp.replace(/\D/g, '');
    if (cleanPhone.length < 9) {
      showToast(
        isEn ? 'Please enter a valid WhatsApp number.' : 'Sila masukkan nombor WhatsApp yang sah.',
        'error'
      );
      return;
    }

    setSaving(true);
    const formattedWhatsapp = cleanPhone.startsWith('60')
      ? cleanPhone
      : `60${cleanPhone.replace(/^0/, '')}`;

    const existing = editingId ? listings.find((l) => l.id === editingId) : undefined;
    const item: B2BListing = {
      id: editingId || `b2b-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      ownerId: existing?.ownerId || user?.uid || 'admin',
      authorName: authorName.trim() || userProfile?.fullName || (isEn ? 'K-Belia Secretariat' : 'Urusetia K-Belia'),
      authorBusiness: authorBusiness.trim(),
      district,
      type,
      title: title.trim(),
      description: description.trim(),
      whatsapp: formattedWhatsapp,
      imageUrl: imageUrl.trim(),
      date: existing?.date || 'Hari ini'
    };

    try {
      const saved = await saveB2BListingRecord(item);
      setListings((prev) => [saved, ...prev.filter((x) => x.id !== saved.id)]);
      showToast(
        editingId
          ? (isEn ? 'B2B Business Network ad updated.' : 'Iklan Ruang Niaga berjaya dikemas kini.')
          : (isEn ? 'New B2B ad published to Business Network.' : 'Iklan bergambar baharu berjaya diterbitkan ke Ruang Niaga.'),
        'success'
      );
      setShowForm(false);
      resetForm();
    } catch (err) {
      console.error(err);
      showToast(
        isEn ? 'Failed to save Business Network ad.' : 'Gagal menyimpan iklan Ruang Niaga.',
        'error'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (item: B2BListing) => {
    const display = localizeB2BDisplay(item, language);
    confirmDelete({
      itemName: display.title,
      itemType: isEn ? 'Business Network Ad' : 'Iklan Ruang Niaga',
      onConfirm: async () => {
        try {
          await deleteB2BListingRecord(item.id);
          setListings((prev) => prev.filter((x) => x.id !== item.id));
          if (editingId === item.id) {
            setShowForm(false);
            resetForm();
          }
          showToast(
            isEn ? 'Business Network ad deleted.' : 'Iklan Ruang Niaga berjaya dipadam.',
            'success'
          );
        } catch {
          showToast(
            isEn ? 'Failed to delete Business Network ad.' : 'Gagal memadam iklan Ruang Niaga.',
            'error'
          );
        }
      }
    });
  };

  const hasActiveFilters = Boolean(searchQuery.trim() || activeFilterCount > 0);

  const handleBulkB2BType = async (nextType: 'supply' | 'demand') => {
    const targets = bulk.selectedItems.filter((item) => item.type !== nextType);
    if (targets.length === 0) return;
    setIsBulkProcessing(true);
    try {
      const { succeeded, failed } = await runBulkChunked(targets, async (item) => {
        const saved = await saveB2BListingRecord({ ...item, type: nextType });
        setListings((prev) => prev.map((x) => (x.id === saved.id ? saved : x)));
      });
      bulk.clearSelection();
      showToast(
        isEn
          ? `Updated ${succeeded} ad(s)${failed > 0 ? ` (${failed} failed)` : ''}.`
          : `${succeeded} iklan dikemas kini${failed > 0 ? ` (${failed} gagal)` : ''}.`,
        failed > 0 ? 'warning' : 'success'
      );
    } finally {
      setIsBulkProcessing(false);
    }
  };

  const handleBulkDeleteB2B = () => {
    if (bulk.selectedItems.length === 0) return;
    const targets = [...bulk.selectedItems];
    confirmDelete({
      itemName: isEn ? `${targets.length} selected B2B ads` : `${targets.length} iklan Ruang Niaga dipilih`,
      itemType: isEn ? 'Bulk B2B Delete' : 'Padam Iklan B2B Pukal',
      onConfirm: async () => {
        setIsBulkProcessing(true);
        try {
          const { succeeded, failed } = await runBulkChunked(targets, async (item) => {
            await deleteB2BListingRecord(item.id);
            setListings((prev) => prev.filter((x) => x.id !== item.id));
          });
          bulk.clearSelection();
          showToast(
            isEn
              ? `Deleted ${succeeded} ad(s)${failed > 0 ? ` (${failed} failed)` : ''}.`
              : `${succeeded} iklan dipadam${failed > 0 ? ` (${failed} gagal)` : ''}.`,
            failed > 0 ? 'warning' : 'success'
          );
        } finally {
          setIsBulkProcessing(false);
        }
      }
    });
  };

  const handleBulkExportB2B = () => {
    const rowsToExport = bulk.selectedItems.length > 0 ? bulk.selectedItems : filteredListings;
    exportRowsToCsv(
      'kbelia_ruang_niaga_b2b',
      ['ID', isEn ? 'Title' : 'Tajuk', isEn ? 'Type' : 'Jenis', isEn ? 'Company' : 'Syarikat', isEn ? 'Representative' : 'Wakil', isEn ? 'District' : 'Daerah', 'WhatsApp', isEn ? 'Date' : 'Tarikh'],
      rowsToExport.map((item) => {
        const disp = localizeB2BDisplay(item, language);
        return [
          item.id,
          disp.title,
          item.type === 'supply' ? (isEn ? 'Supplying' : 'Membekal') : (isEn ? 'Seeking' : 'Mencari'),
          disp.authorBusiness,
          disp.authorName,
          disp.district,
          item.whatsapp,
          disp.date
        ];
      })
    );
    showToast(
      isEn ? `Exported ${rowsToExport.length} ad(s) to CSV.` : `${rowsToExport.length} iklan dieksport ke CSV.`,
      'success'
    );
  };

  const b2bColumns: CompactColumn<B2BListing>[] = [
    {
      id: 'title',
      header: isEn ? 'Listing' : 'Iklan',
      render: (item) => {
        const disp = localizeB2BDisplay(item, language);
        return (
          <div className="flex items-center gap-2.5 min-w-0">
            <div className={`w-8 h-8 rounded-lg overflow-hidden shrink-0 border ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
              <PortalImage
                src={resolveB2BImage(item)}
                alt={disp.title}
                fallbackType="b2b"
                fallbackLabel={disp.authorBusiness}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-black dark:text-white truncate max-w-[260px]">
                {disp.title}
              </p>
              <p className="text-[11px] text-black/55 dark:text-white/55 truncate max-w-[240px]">
                {disp.authorBusiness}
              </p>
            </div>
          </div>
        );
      }
    },
    {
      id: 'type',
      header: isEn ? 'Type' : 'Jenis',
      render: (item) => (
        <span
          className={`text-xs font-semibold whitespace-nowrap ${
            item.type === 'supply'
              ? 'text-emerald-700 dark:text-emerald-300'
              : 'text-[#9A5628] dark:text-[#D98A4E]'
          }`}
        >
          {item.type === 'supply' ? (isEn ? 'Supplying' : 'Membekal') : (isEn ? 'Seeking' : 'Mencari')}
        </span>
      )
    },
    {
      id: 'district',
      header: isEn ? 'District' : 'Daerah',
      hideOnMobile: true,
      render: (item) => <span className="text-black/70 dark:text-white/75 whitespace-nowrap">{item.district}</span>
    },
    {
      id: 'whatsapp',
      header: 'WhatsApp',
      align: 'right',
      hideBelowMd: true,
      render: (item) => <span className="font-mono text-xs text-black/65 dark:text-white/65 tabular-nums whitespace-nowrap">+{item.whatsapp}</span>
    }
  ];

  return (
    <div className="space-y-4 animate-dashboard-tab">
      <WorkspaceHeaderCard
        role="admin"
        icon={<Megaphone className="w-5 h-5" />}
        title={isEn ? 'Manage B2B Suppliers' : 'Urus Pembekal B2B'}
        subtitle={
          isEn
            ? 'Oversee raw-material supplier offers and youth entrepreneur sourcing needs.'
            : 'Pantau tawaran pembekal bahan mentah serta keperluan perniagaan usahawan belia.'
        }
        rightActions={
          <button
            id="btn-admin-add-b2b"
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
        searchPlaceholder={isEn ? 'Search ads, company, or district...' : 'Cari iklan, syarikat atau daerah...'}
        filterCount={activeFilterCount}
        onResetFilters={() => {
          setFilterType('all');
          setDistrictFilter('Semua');
          setSortBy(DEFAULT_SORT_VALUE);
        }}
        sortOptions={b2bSortOptions}
        sortValue={sortBy}
        onSortChange={setSortBy}
        extraControls={
          <ListViewModeToggle role="admin" mode={viewMode} onChange={setViewMode} />
        }
        filterContent={
          <>
            <div>
              <span className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1.5">
                {isEn ? 'Listing Type' : 'Jenis Iklan'}
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: 'all', label: isEn ? 'All' : 'Semua' },
                    { id: 'supply', label: isEn ? 'Supplying' : 'Membekal' },
                    { id: 'demand', label: isEn ? 'Seeking' : 'Mencari' }
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setFilterType(opt.id);
                      setMobilePreviewOpen(false);
                    }}
                    className={`px-2 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer transition-colors whitespace-nowrap ${
                      filterType === opt.id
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
                {isEn ? 'District' : 'Daerah'}
              </label>
              <select
                value={districtFilter}
                onChange={(e) => setDistrictFilter(e.target.value)}
                className={`w-full px-3 py-2 rounded-xl text-sm font-medium cursor-pointer focus:outline-none ${adminTheme.inputClass}`}
              >
                <option value="Semua">{isEn ? 'All Districts' : 'Semua Daerah'}</option>
                {DISTRICTS.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
          </>
        }
      />

      {/* Create / Edit Form with Live Card Preview */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className={`rounded-2xl border backdrop-blur-xs overflow-hidden animate-dashboard-tab ${adminTheme.surfaceClass}`}
        >
          <div className={`px-4 sm:px-5 py-3.5 border-b flex flex-wrap items-center justify-between gap-2 ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
            <h4 className="text-base sm:text-lg font-extrabold text-black dark:text-white tracking-tight flex items-center gap-2">
              <Megaphone className={`w-4 h-4 ${adminTheme.accentTextClass}`} />
              <span>
                {editingId
                  ? (isEn ? 'Edit B2B Ad' : 'Edit Iklan Ruang Niaga')
                  : (isEn ? 'Create Illustrated B2B Ad' : 'Cipta Iklan Ruang Niaga Bergambar')}
              </span>
            </h4>

            <div className="flex items-center gap-2">
              {!editingId && (
                <button
                  type="button"
                  onClick={handleApplySampleTemplate}
                  className={`px-3 py-1.5 rounded-xl text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer ${adminTheme.secondaryButtonClass}`}
                >
                  <Sparkles className={`w-3.5 h-3.5 ${adminTheme.accentTextClass}`} />
                  <span>{isEn ? 'Example' : 'Contoh'}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  resetForm();
                }}
                className="p-1.5 rounded-xl text-black/70 dark:text-white/75 hover:text-black dark:hover:text-white cursor-pointer"
                aria-label={isEn ? 'Close form' : 'Tutup borang'}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Left Column: Form Fields + Image Dropzone */}
            <div className="lg:col-span-7 space-y-4">
              <div>
                <label className="block text-sm font-bold text-black dark:text-white mb-1.5">
                  {isEn ? 'Listing Type' : 'Jenis Iklan'}
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setType('supply')}
                    className={`py-2 px-3 text-sm font-bold rounded-xl border text-center transition-colors cursor-pointer ${
                      type === 'supply'
                        ? `${adminTheme.segmentedActiveClass} border-transparent`
                        : adminTheme.secondaryButtonClass
                    }`}
                  >
                    {isEn ? 'Supplying (Offer)' : 'Membekal (Tawaran)'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setType('demand')}
                    className={`py-2 px-3 text-sm font-bold rounded-xl border text-center transition-colors cursor-pointer ${
                      type === 'demand'
                        ? `${adminTheme.segmentedActiveClass} border-transparent`
                        : adminTheme.secondaryButtonClass
                    }`}
                  >
                    {isEn ? 'Seeking Supply' : 'Mencari Bekalan'}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-black dark:text-white mb-1.5">
                  {isEn ? 'Ad Title' : 'Tajuk Iklan'} <span className="text-black dark:text-white">*</span>
                </label>
                <input
                  type="text"
                  required
                  maxLength={200}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={isEn ? 'Enter ad title' : 'Masukkan tajuk iklan'}
                  className={`w-full px-3.5 py-2.5 rounded-xl text-sm font-semibold focus:outline-none ${adminTheme.inputClass}`}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-sm font-bold text-black dark:text-white mb-1.5">
                    {isEn ? 'Business Name' : 'Nama Perniagaan'} <span className="text-black dark:text-white">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={150}
                    value={authorBusiness}
                    onChange={(e) => setAuthorBusiness(e.target.value)}
                    placeholder={isEn ? 'Enter business name' : 'Masukkan nama perniagaan'}
                    className={`w-full px-3.5 py-2.5 rounded-xl text-sm focus:outline-none ${adminTheme.inputClass}`}
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-black dark:text-white mb-1.5">
                    {isEn ? 'District' : 'Daerah'}
                  </label>
                  <select
                    value={district}
                    onChange={(e) => setDistrict(e.target.value as KelantanDistrict)}
                    className={`w-full px-3.5 py-2.5 rounded-xl text-sm font-semibold focus:outline-none ${adminTheme.inputClass}`}
                  >
                    {DISTRICTS.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-sm font-bold text-black dark:text-white mb-1.5">
                    {isEn ? 'Representative Name' : 'Nama Wakil'}
                  </label>
                  <input
                    type="text"
                    maxLength={120}
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    placeholder={isEn ? 'Enter representative name' : 'Masukkan nama wakil'}
                    className={`w-full px-3.5 py-2.5 rounded-xl text-sm focus:outline-none ${adminTheme.inputClass}`}
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-black dark:text-white mb-1.5">
                    {isEn ? 'Phone Number' : 'Nombor Telefon'} <span className="text-black dark:text-white">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    maxLength={30}
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    placeholder={isEn ? 'Enter phone number' : 'Masukkan nombor telefon'}
                    className={`w-full px-3.5 py-2.5 rounded-xl text-sm font-mono focus:outline-none ${adminTheme.inputClass}`}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-black dark:text-white mb-1.5">
                  {isEn ? 'Ad Description' : 'Keterangan Iklan'}
                </label>
                <textarea
                  rows={3}
                  maxLength={1500}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={isEn ? 'Enter ad description' : 'Masukkan keterangan iklan'}
                  className={`w-full px-3.5 py-2.5 rounded-xl text-sm resize-none focus:outline-none ${adminTheme.inputClass}`}
                />
              </div>

              <ImageDropzone
                label={isEn ? 'Ad Image' : 'Gambar Iklan'}
                value={imageUrl}
                onChange={setImageUrl}
                aspectRatio="landscape"
              />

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
                  <Save className="w-4 h-4" />
                  <span>
                    {saving
                      ? (isEn ? 'Saving...' : 'Menyimpan...')
                      : editingId
                        ? (isEn ? 'Save' : 'Simpan')
                        : (isEn ? 'Publish' : 'Siar')}
                  </span>
                </button>
              </div>
            </div>

            {/* Right Column: Live Preview & Visual Composition Guide */}
            <div className="lg:col-span-5 lg:sticky lg:top-4">
              <B2BAdPreviewCard
                type={type}
                title={title}
                authorBusiness={authorBusiness}
                authorName={authorName}
                district={district}
                description={description}
                imageUrl={imageUrl}
                isEn={isEn}
              />
            </div>
          </div>
        </form>
      )}

      <BulkActionBar
        role="admin"
        selectedCount={bulk.selectedCount}
        totalFilteredCount={filteredListings.length}
        allPageSelected={bulk.allPageSelected}
        allFilteredSelected={bulk.allFilteredSelected}
        onSelectAllFiltered={bulk.selectAllFiltered}
        onClearSelection={bulk.clearSelection}
        isProcessing={isBulkProcessing}
        onExportCsv={handleBulkExportB2B}
        actions={[
          {
            label: isEn ? 'Mark Supply' : 'Tanda Membekal',
            tone: 'primary',
            onClick: () => handleBulkB2BType('supply')
          },
          {
            label: isEn ? 'Mark Seeking' : 'Tanda Mencari',
            tone: 'secondary',
            onClick: () => handleBulkB2BType('demand')
          },
          {
            label: isEn ? 'Delete' : 'Padam',
            tone: 'danger',
            icon: <Trash2 className="w-3.5 h-3.5" />,
            onClick: handleBulkDeleteB2B
          }
        ]}
      />

      {filteredListings.length === 0 ? (
        <div className={`rounded-2xl border backdrop-blur-xs py-14 px-6 text-center space-y-2 ${adminTheme.surfaceClass}`}>
          <Megaphone className="w-10 h-10 text-black/30 dark:text-white/30 mx-auto" />
          <p className="text-sm font-bold text-black dark:text-white kbelia-trim">
            {isEn
              ? 'No Business Network ads match your search'
              : 'Tiada iklan Ruang Niaga sepadan dengan carian anda'}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setFilterType('all');
                setDistrictFilter('Semua');
                setSortBy(DEFAULT_SORT_VALUE);
              }}
              className={`mt-1 px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold cursor-pointer ${adminTheme.secondaryButtonClass}`}
            >
              {isEn ? 'Reset' : 'Reset'}
            </button>
          )}
        </div>
      ) : viewMode === 'compact' ? (
        <CompactDataTable
          role="admin"
          items={b2bPagination.paginatedItems}
          getId={(item) => item.id}
          columns={b2bColumns}
          selectedRowId={drawerOpen ? selectedListing?.id : null}
          onRowClick={(item) => {
            setSelectedB2BId(item.id);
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
              currentPage={b2bPagination.currentPage}
              totalItems={b2bPagination.totalItems}
              itemsPerPage={b2bPagination.pageSize}
              onPageChange={b2bPagination.setCurrentPage}
              onPageSizeChange={b2bPagination.setPageSize}
              itemLabel={isEn ? 'ads' : 'iklan'}
              accent="amber"
            />
          }
        />
      ) : (
        <GoogleWorkspaceSplitPane
          role="admin"
          mobileOpen={mobilePreviewOpen && Boolean(displaySelectedListing)}
          onMobileClose={() => setMobilePreviewOpen(false)}
          mobileTitle={displaySelectedListing?.title}
          leftHeader={
            <div className={`px-4 py-2.5 border-b flex items-center justify-between text-xs font-semibold text-black/65 dark:text-white/70 ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
              <span>
                {isEn
                  ? `${filteredListings.length} ads displayed`
                  : `${filteredListings.length} iklan dipaparkan`}
              </span>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setFilterType('all');
                    setDistrictFilter('Semua');
                    setSortBy(DEFAULT_SORT_VALUE);
                  }}
                  className={`font-bold hover:underline cursor-pointer ${adminTheme.accentTextClass}`}
                >
                  {isEn ? 'Reset' : 'Reset'}
                </button>
              )}
            </div>
          }
          leftContent={b2bPagination.paginatedItems.map((item) => {
            const displayItem = localizeB2BDisplay(item, language);
            const isSelected = selectedListing?.id === item.id;
            return (
              <div
                key={item.id}
                role="button"
                tabIndex={0}
                onClick={() => {
                  setSelectedB2BId(item.id);
                  setMobilePreviewOpen(true);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedB2BId(item.id);
                    setMobilePreviewOpen(true);
                  }
                }}
                className={`px-4 py-3.5 cursor-pointer transition-colors flex items-start gap-3 ${
                  isSelected ? getWorkspaceActiveRowClass('admin') : adminTheme.rowHoverClass
                }`}
              >
                <div className={`w-12 h-12 rounded-xl overflow-hidden shrink-0 border ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
                  <PortalImage
                    src={resolveB2BImage(item)}
                    alt={displayItem.title}
                    fallbackType="b2b"
                    fallbackLabel={displayItem.authorBusiness}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-bold text-black dark:text-white leading-snug line-clamp-2 kbelia-trim">
                      {displayItem.title}
                    </p>
                    <span
                      className={`text-[11px] font-bold shrink-0 px-2 py-0.5 rounded-lg ${
                        item.type === 'supply'
                          ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                          : 'bg-[#9A5628]/12 text-[#9A5628] dark:bg-[#D98A4E]/15 dark:text-[#D98A4E]'
                      }`}
                    >
                      {item.type === 'supply'
                        ? (isEn ? 'Supplying' : 'Membekal')
                        : (isEn ? 'Seeking' : 'Mencari')}
                    </span>
                  </div>
                  <div className="text-xs text-black/65 dark:text-white/65 truncate">
                    {displayItem.authorBusiness} · {displayItem.district} · {displayItem.date}
                  </div>
                </div>
              </div>
            );
          })}
          leftFooter={
            <PaginationBar
              currentPage={b2bPagination.currentPage}
              totalItems={b2bPagination.totalItems}
              itemsPerPage={b2bPagination.pageSize}
              onPageChange={b2bPagination.setCurrentPage}
              onPageSizeChange={b2bPagination.setPageSize}
              itemLabel={isEn ? 'ads' : 'iklan'}
              accent="amber"
            />
          }
          rightContent={
            selectedListing && displaySelectedListing ? (
              <div>
                <SidePreviewHeader
                  role="admin"
                  title={displaySelectedListing.title}
                  status={
                    <span
                      className={`px-2.5 py-0.5 rounded-lg text-[11px] font-bold ${
                        selectedListing.type === 'supply'
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          : 'bg-[#9A5628]/15 text-[#9A5628] dark:bg-[#D98A4E]/20 dark:text-[#D98A4E]'
                      }`}
                    >
                      {selectedListing.type === 'supply'
                        ? (isEn ? 'Supplying' : 'Membekal')
                        : (isEn ? 'Seeking' : 'Mencari')}
                    </span>
                  }
                  subtitle={displaySelectedListing.authorBusiness}
                  meta={
                    <>
                      <span>{displaySelectedListing.authorName}</span>
                      <span>·</span>
                      <span>{displaySelectedListing.district}</span>
                      <span>·</span>
                      <span>{displaySelectedListing.date}</span>
                    </>
                  }
                  actions={
                    <ActionButtonGroup
                      roleOverride="admin"
                      onEdit={() => handleOpenEdit(selectedListing)}
                      editLabel={isEn ? 'Edit Ad' : 'Edit Iklan'}
                      onDelete={() => handleDelete(selectedListing)}
                      deleteLabel={isEn ? 'Delete Ad' : 'Padam Iklan'}
                    />
                  }
                />

                <div className="p-4 sm:p-5 space-y-4">
                  <div className={`w-full h-48 sm:h-56 rounded-xl overflow-hidden border ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
                    <PortalImage
                      src={resolveB2BImage(selectedListing)}
                      alt={displaySelectedListing.title}
                      fallbackType="b2b"
                      fallbackLabel={displaySelectedListing.authorBusiness}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <SidePreviewMetricsStrip
                    role="admin"
                    columns={3}
                    items={[
                      { label: isEn ? 'Business Rep' : 'Wakil Perniagaan', value: displaySelectedListing.authorName || '-' },
                      { label: isEn ? 'District' : 'Daerah', value: displaySelectedListing.district },
                      {
                        label: isEn ? 'WhatsApp Contact' : 'WhatsApp Hubungan',
                        value: (
                          <span className="inline-flex items-center gap-1 font-mono">
                            <Phone className="w-3.5 h-3.5" />+{displaySelectedListing.whatsapp}
                          </span>
                        ),
                        accent: true
                      }
                    ]}
                  />

                  <div className={`p-4 rounded-xl border ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
                    <span className="text-[11px] kbelia-small-caps text-slate-500 dark:text-stone-400 block mb-1.5">
                      {isEn ? 'Ad Description' : 'Keterangan Iklan'}
                    </span>
                    <p className="text-sm text-black/85 dark:text-white/90 leading-relaxed whitespace-pre-line kbelia-prose">
                      {displaySelectedListing.description || (isEn ? 'No additional description provided.' : 'Tiada keterangan tambahan disertakan.')}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <SidePreviewEmptyState
                icon={<Megaphone className="w-10 h-10" />}
                title={isEn ? 'No Ad Selected' : 'Tiada Iklan Dipilih'}
                description={isEn ? 'Supplier ad details and edit options will appear here.' : 'Butiran iklan pembekal dan pilihan suntingan akan dipaparkan di sini.'}
              />
            )
          }
        />
      )}

      <SideDetailDrawer
        role="admin"
        open={viewMode === 'compact' && drawerOpen && Boolean(selectedListing && displaySelectedListing)}
        onClose={() => setDrawerOpen(false)}
        title={displaySelectedListing?.title}
        positionIndex={selectedListingIndex >= 0 ? selectedListingIndex : undefined}
        totalCount={filteredListings.length}
        canPrev={selectedListingIndex > 0}
        canNext={selectedListingIndex >= 0 && selectedListingIndex < filteredListings.length - 1}
        onPrev={() => navigateDrawerB2B(-1)}
        onNext={() => navigateDrawerB2B(1)}
      >
        {selectedListing && displaySelectedListing && (
          <div>
            <SidePreviewHeader
              role="admin"
              title={displaySelectedListing.title}
              subtitle={displaySelectedListing.authorBusiness}
              meta={
                <span>
                  {displaySelectedListing.authorName} · {displaySelectedListing.district} · {displaySelectedListing.date}
                </span>
              }
              actions={
                <ActionButtonGroup
                  roleOverride="admin"
                  onEdit={() => {
                    setDrawerOpen(false);
                    handleOpenEdit(selectedListing);
                  }}
                  editLabel={isEn ? 'Edit Ad' : 'Edit Iklan'}
                  onDelete={() => handleDelete(selectedListing)}
                  deleteLabel={isEn ? 'Delete Ad' : 'Padam Iklan'}
                />
              }
            />
            <div className="p-4 sm:p-5 space-y-4">
              <div className={`w-full h-48 rounded-xl overflow-hidden border ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
                <PortalImage
                  src={resolveB2BImage(selectedListing)}
                  alt={displaySelectedListing.title}
                  fallbackType="b2b"
                  fallbackLabel={displaySelectedListing.authorBusiness}
                  className="w-full h-full object-cover"
                />
              </div>
              <SidePreviewMetricsStrip
                role="admin"
                columns={3}
                items={[
                  { label: isEn ? 'Business Rep' : 'Wakil Perniagaan', value: displaySelectedListing.authorName || '-' },
                  { label: isEn ? 'District' : 'Daerah', value: displaySelectedListing.district },
                  { label: 'WhatsApp', value: `+${displaySelectedListing.whatsapp}`, mono: true, accent: true }
                ]}
              />
              <div className={`p-4 rounded-xl border ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
                <p className="text-sm text-black/85 dark:text-white/90 leading-relaxed whitespace-pre-line">
                  {displaySelectedListing.description || (isEn ? 'No additional description provided.' : 'Tiada keterangan tambahan disertakan.')}
                </p>
              </div>
            </div>
          </div>
        )}
      </SideDetailDrawer>
    </div>
  );
};
