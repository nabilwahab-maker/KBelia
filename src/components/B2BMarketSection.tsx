import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  Building2,
  Calendar,
  MapPin,
  Megaphone,
  MessageCircle,
  Plus,
  Sparkles,
  User,
  X
} from 'lucide-react';
import { collection, onSnapshot } from 'firebase/firestore';
import { B2BListing, KelantanDistrict } from '../types';
import { INITIAL_B2B_LISTINGS } from '../data/b2bData';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { db } from '../lib/firebase';
import {
  getDeletedIds,
  isProductionAuthenticated,
  saveB2BListingRecord
} from '../services/dataService';
import { showToast } from './ToastNotification';
import {
  mergeUniqueById,
  subscribeCrossTabSync,
  subscribeDemoSyncCollection
} from '../services/realtimeSync';
import { PortalImage } from './PortalImage';
import { resolveB2BImage } from '../utils/visualAssets';
import { ReferenceTableToolbar } from './ReferenceTableKit';
import { PaginationBar, usePagination } from './PaginationBar';
import { DEFAULT_SORT_VALUE, buildStandardSortOptions, compareText, sortRecords } from '../utils/sortUtils';
import { getDashboardRole, getRoleTheme } from '../utils/roleTheme';
import { AcronymText } from './TypographyPrimitives';
import { localizeB2BDisplay, localizeDistrict } from '../utils/i18nHelpers';
import { useModalDismiss } from '../hooks/useModalDismiss';
import { useBookmarks } from '../hooks/useBookmarks';
import { CardHeaderSvgEmblem } from './PortalSvgArtwork';

const ITEMS_PER_PAGE = 6;
const SPOTLIGHT_ROTATE_MS = 6000;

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

interface B2BMarketSectionProps {
  defaultBusinessName?: string;
}

export const B2BMarketSection: React.FC<B2BMarketSectionProps> = ({ defaultBusinessName }) => {
  const { language } = useLanguage();
  const { user, userProfile, firebaseAuthUid, isDemoSession, isAdmin, isMentor } = useAuth();
  const isEn = language === 'en';
  const dashboardRole = getDashboardRole(isAdmin, isMentor);
  const roleTheme = getRoleTheme(dashboardRole);
  const isYouthUser = Boolean(user && !isAdmin && !isMentor);

  const [listings, setListings] = useState<B2BListing[]>(() => {
    try {
      const deletedSet = new Set(getDeletedIds());
      const saved = localStorage.getItem('kbelia_b2b_listings');
      if (saved) {
        return (JSON.parse(saved) as B2BListing[]).filter((x) => !deletedSet.has(x.id));
      }
    } catch {
      // ignore
    }
    return INITIAL_B2B_LISTINGS;
  });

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

    const recomputeListings = () => {
      const deleted = [...getDeletedIds(), ...demoDeletedIds];
      const localItems = loadLocalB2B();
      const prodAuth = isProductionAuthenticated();
      const lists = prodAuth
        ? [firestoreItems, demoSyncItems, localItems, INITIAL_B2B_LISTINGS]
        : [demoSyncItems, localItems, firestoreItems, INITIAL_B2B_LISTINGS];
      setListings(mergeUniqueById<B2BListing>(lists, deleted));
    };

    recomputeListings();

    const unsubCrossTab = subscribeCrossTabSync((entity) => {
      if (entity === 'all' || entity === 'b2b' || entity === 'deleted') {
        recomputeListings();
      }
    });

    const unsubscribe = onSnapshot(
      collection(db, 'b2b_listings'),
      (snap) => {
        const remote: B2BListing[] = [];
        snap.forEach((docSnap) => remote.push({ id: docSnap.id, ...docSnap.data() } as B2BListing));
        firestoreItems = remote;
        recomputeListings();
      },
      (err) => {
        console.debug('Ruang Niaga listener notice:', err?.message || err);
        recomputeListings();
      }
    );

    const unsubDemoSync = subscribeDemoSyncCollection<B2BListing>('b2b', (items, delIds) => {
      demoSyncItems = items;
      demoDeletedIds = delIds;
      recomputeListings();
    });

    return () => {
      unsubCrossTab();
      unsubscribe();
      unsubDemoSync();
    };
  }, [user?.uid, firebaseAuthUid, isDemoSession]);

  const [filterType, setFilterType] = useState<'all' | 'supply' | 'demand'>('all');
  const [filterDistrict, setFilterDistrict] = useState<string>('all');
  const [showSavedOnly, setShowSavedOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<string>(DEFAULT_SORT_VALUE);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const { bookmarks, isBookmarked, toggleBookmark } = useBookmarks(user?.uid);
  const [spotlightIndex, setSpotlightIndex] = useState<number>(0);
  const [isSpotlightPaused, setIsSpotlightPaused] = useState<boolean>(false);
  const [detailListing, setDetailListing] = useState<B2BListing | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [formType, setFormType] = useState<'supply' | 'demand'>('supply');
  const [formTitle, setFormTitle] = useState('');
  const [formBusiness, setFormBusiness] = useState('');
  const [formDistrict, setFormDistrict] = useState<KelantanDistrict>('Kota Bharu');
  const [formWhatsapp, setFormWhatsapp] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [isSubmittingAd, setIsSubmittingAd] = useState(false);

  const spotlightCount = listings.length;
  const safeSpotlightIndex = spotlightCount > 0 ? spotlightIndex % spotlightCount : 0;
  const spotlightListing = spotlightCount > 0 ? listings[safeSpotlightIndex] : null;

  useEffect(() => {
    if (spotlightCount <= 1 || isSpotlightPaused || detailListing || isCreateModalOpen) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      setSpotlightIndex((prev) => (prev + 1) % spotlightCount);
    }, SPOTLIGHT_ROTATE_MS);

    return () => window.clearInterval(timer);
  }, [spotlightCount, isSpotlightPaused, detailListing, isCreateModalOpen]);

  const detailModalDismiss = useModalDismiss(Boolean(detailListing), () => setDetailListing(null));
  const createModalDismiss = useModalDismiss(isCreateModalOpen, () => setIsCreateModalOpen(false));

  const handleOpenCreateAdModal = () => {
    setFormType('supply');
    setFormTitle('');
    setFormBusiness(defaultBusinessName || userProfile?.businessName || '');
    const userDist = (userProfile?.district as KelantanDistrict) || 'Kota Bharu';
    setFormDistrict(DISTRICTS.includes(userDist) ? userDist : 'Kota Bharu');
    setFormWhatsapp(userProfile?.whatsapp || userProfile?.phone || '');
    setFormDescription('');
    setIsCreateModalOpen(true);
  };

  const handleCreateB2BSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || isSubmittingAd) return;

    const cleanWa = formWhatsapp.replace(/[^0-9]/g, '');
    if (!formTitle.trim() || !formBusiness.trim() || !formDescription.trim() || cleanWa.length < 9) {
      showToast({
        type: 'warning',
        title: isEn ? 'Incomplete Details' : 'Maklumat Tidak Lengkap',
        message: isEn
          ? 'Please enter the ad title, business name, description, and a valid WhatsApp number.'
          : 'Sila lengkapkan tajuk iklan, nama perniagaan, penerangan dan nombor WhatsApp yang sah.'
      });
      return;
    }

    const normalizedWa = cleanWa.startsWith('60')
      ? cleanWa
      : cleanWa.startsWith('0')
      ? `6${cleanWa}`
      : `60${cleanWa}`;

    try {
      setIsSubmittingAd(true);
      const saved = await saveB2BListingRecord({
        id: `b2b-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        ownerId: user.uid,
        authorName: userProfile?.fullName || user.displayName || 'Usahawan Belia',
        authorBusiness: formBusiness.trim(),
        district: formDistrict,
        type: formType,
        title: formTitle.trim(),
        description: formDescription.trim(),
        whatsapp: normalizedWa,
        date: isEn ? 'Today' : 'Hari ini'
      });

      setListings((prev) => [saved, ...prev.filter((item) => item.id !== saved.id)]);
      setIsCreateModalOpen(false);
      showToast({
        type: 'success',
        title: isEn ? 'B2B Listing Published' : 'Iklan B2B Diterbitkan',
        message: saved.title
      });
    } catch {
      showToast({
        type: 'error',
        title: isEn ? 'Publish Failed' : 'Gagal Menerbitkan Iklan',
        message: isEn
          ? 'Could not publish your B2B listing. Please try again.'
          : 'Gagal menerbitkan iklan B2B anda. Sila cuba lagi.'
      });
    } finally {
      setIsSubmittingAd(false);
    }
  };

  const buildWhatsAppHref = (item: B2BListing) => {
    const localized = localizeB2BDisplay(item, language);
    const msg = isEn
      ? `Hello ${item.authorName}, I saw your Ruang Niaga listing on K-Belia Portal: ${localized.title}`
      : `Salam ${item.authorName}, saya melihat iklan Ruang Niaga anda di Portal K-Belia: ${localized.title}`;
    return `https://wa.me/${item.whatsapp}?text=${encodeURIComponent(msg)}`;
  };

  const sortOptions = buildStandardSortOptions(
    [
      { value: 'supply_first', label: isEn ? 'Type (Supplying First)' : 'Jenis (Membekal Dahulu)' },
      { value: 'demand_first', label: isEn ? 'Type (Seeking First)' : 'Jenis (Mencari Dahulu)' },
      { value: 'district_asc', label: isEn ? 'District (A - Z)' : 'Daerah (A - Z)' }
    ],
    isEn,
    {
      asc: isEn ? 'Ad Title (A - Z)' : 'Tajuk Iklan (A - Z)',
      desc: isEn ? 'Ad Title (Z - A)' : 'Tajuk Iklan (Z - A)'
    }
  );

  const savedB2BCount = listings.filter((item) => bookmarks.b2b.includes(item.id)).length;

  const handleToggleB2BBookmark = (e: React.MouseEvent, item: B2BListing) => {
    e.stopPropagation();
    const added = toggleBookmark('b2b', item.id);
    showToast({
      type: 'success',
      title: added
        ? isEn ? 'Saved to your bookmarks' : 'Disimpan ke senarai'
        : isEn ? 'Removed from bookmarks' : 'Dibuang daripada simpanan',
      message: localizeB2BDisplay(item, language).title
    });
  };

  const filteredListings = sortRecords(
    listings.filter((item) => {
      if (showSavedOnly && !bookmarks.b2b.includes(item.id)) return false;
      const matchType = filterType === 'all' || item.type === filterType;
      const matchDist = filterDistrict === 'all' || item.district === filterDistrict;
      const q = searchQuery.trim().toLowerCase();
      const loc = localizeB2BDisplay(item, language);
      const matchSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        loc.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        loc.description.toLowerCase().includes(q) ||
        item.authorBusiness.toLowerCase().includes(q) ||
        item.authorName.toLowerCase().includes(q) ||
        item.district.toLowerCase().includes(q);
      return matchType && matchDist && matchSearch;
    }),
    {
      sortBy,
      getName: (item) => localizeB2BDisplay(item, language).title || item.authorBusiness || '',
      customCompare: (a, b, mode) => {
        if (mode === 'supply_first') return (a.type === 'supply' ? 0 : 1) - (b.type === 'supply' ? 0 : 1);
        if (mode === 'demand_first') return (a.type === 'demand' ? 0 : 1) - (b.type === 'demand' ? 0 : 1);
        if (mode === 'district_asc') return compareText(a.district, b.district);
        return null;
      }
    }
  );

  const pagination = usePagination(filteredListings, ITEMS_PER_PAGE, [
    searchQuery,
    filterType,
    filterDistrict,
    showSavedOnly,
    sortBy,
    filteredListings.length
  ]);

  const activeFilterCount =
    (filterType !== 'all' ? 1 : 0) +
    (filterDistrict !== 'all' ? 1 : 0) +
    (showSavedOnly ? 1 : 0) +
    (sortBy !== DEFAULT_SORT_VALUE ? 1 : 0);

  return (
    <div className="w-full space-y-4 animate-dashboard-tab">
      {/* Slim Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <CardHeaderSvgEmblem kind="b2bTrade" role={dashboardRole} className="w-10 h-10" />
          <div className="min-w-0">
            <h1 className="font-display text-xl sm:text-2xl font-extrabold text-black dark:text-white tracking-tight kbelia-trim">
              {isEn ? 'B2B Supplier Network' : 'Rangkaian Pembekal B2B'}
            </h1>
            <p className="text-xs sm:text-sm text-black/65 dark:text-white/70 mt-0.5 truncate">
              <AcronymText
                text={
                  isEn
                    ? 'Connect directly with verified Kelantan wholesale suppliers, raw material providers, and B2B partners.'
                    : 'Hubungi pembekal borong, pembekal bahan mentah kiosk, dan rakan strategik usahawan belia di seluruh Kelantan.'
                }
              />
            </p>
          </div>
        </div>
        {isYouthUser && (
          <button
            type="button"
            id="btn-youth-create-b2b"
            onClick={handleOpenCreateAdModal}
            className={`px-3.5 py-2 text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 shrink-0 ${roleTheme.primaryButtonClass}`}
          >
            <Plus className="w-4 h-4" />
            <span>{isEn ? 'Post B2B Ad' : 'Iklan B2B'}</span>
          </button>
        )}
      </div>

      {/* Compact Horizontal Featured Spotlight Carousel */}
      {spotlightListing && (() => {
        const displaySpotlight = localizeB2BDisplay(spotlightListing, language);
        return (
        <section
          aria-label={isEn ? 'Featured Supply Spotlight' : 'Sorotan Pilihan Utama'}
          onMouseEnter={() => setIsSpotlightPaused(true)}
          onMouseLeave={() => setIsSpotlightPaused(false)}
          onFocus={() => setIsSpotlightPaused(true)}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node)) {
              setIsSpotlightPaused(false);
            }
          }}
          style={{ '--stagger': 0, '--kbelia-sheen-duration': '10s' } as React.CSSProperties}
          className="animate-dashboard-card kbelia-motion-sheen-card rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 overflow-hidden shadow-2xs transition-all duration-300 hover:shadow-md"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div
              onClick={() => setDetailListing(spotlightListing)}
              className="lg:col-span-4 relative h-40 sm:h-44 lg:h-auto lg:min-h-[164px] lg:max-h-[184px] bg-slate-100 dark:bg-zinc-800 overflow-hidden cursor-pointer group"
            >
              <PortalImage
                key={spotlightListing.id}
                src={resolveB2BImage(spotlightListing)}
                alt={displaySpotlight.title}
                fallbackType="b2b"
                fallbackLabel={spotlightListing.authorBusiness}
                className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
              />
            </div>

            <div className="lg:col-span-8 p-3.5 sm:p-4 flex flex-col justify-between gap-2.5">
              <div className="space-y-1.5" aria-live="polite">
                <div className="flex flex-wrap items-center gap-1.5 text-xs kbelia-small-caps">
                  <span className={`inline-flex items-center gap-1 ${roleTheme.accentTextClass}`}>
                    <Sparkles className="w-3.5 h-3.5 shrink-0" />
                    <span>{isEn ? 'Featured Spotlight' : 'Sorotan Pilihan'}</span>
                  </span>
                  <span className="text-black/30 dark:text-white/30">·</span>
                  <span
                    className={
                      spotlightListing.type === 'supply'
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-amber-700 dark:text-amber-400'
                    }
                  >
                    {spotlightListing.type === 'supply'
                      ? (isEn ? 'Supplying' : 'Membekal')
                      : (isEn ? 'Seeking' : 'Mencari')}
                  </span>
                  <span className="text-black/30 dark:text-white/30">·</span>
                  <span className="text-black/65 dark:text-white/70 truncate">
                    {spotlightListing.authorBusiness} ({localizeDistrict(spotlightListing.district, language)})
                  </span>
                </div>

                <h2
                  onClick={() => setDetailListing(spotlightListing)}
                  title={displaySpotlight.title}
                  className="font-display text-base sm:text-lg font-extrabold text-black dark:text-white leading-snug tracking-tight kbelia-clamp-2 kbelia-trim cursor-pointer hover:opacity-85 transition-opacity"
                >
                  <AcronymText text={displaySpotlight.title} />
                </h2>

                <p className="text-xs sm:text-sm text-black/70 dark:text-white/75 leading-relaxed line-clamp-2 kbelia-prose">
                  <AcronymText text={displaySpotlight.description} />
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-slate-100 dark:border-zinc-800">
                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={buildWhatsAppHref(spotlightListing)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`py-1.5 px-3.5 text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 ${roleTheme.primaryButtonClass}`}
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => setDetailListing(spotlightListing)}
                    className={`py-1.5 px-3 text-xs sm:text-sm inline-flex items-center gap-1.5 ${roleTheme.secondaryButtonClass}`}
                  >
                    <span>{isEn ? 'Details' : 'Butiran'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {spotlightCount > 1 && (
                  <div
                    className="flex items-center gap-1.5"
                    role="tablist"
                    aria-label={isEn ? 'Spotlight slides' : 'Slaid sorotan'}
                  >
                    {listings.map((item, idx) => {
                      const isActiveSlide = idx === safeSpotlightIndex;
                      const locSlide = localizeB2BDisplay(item, language);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          role="tab"
                          aria-selected={isActiveSlide}
                          aria-label={`${isEn ? 'Show listing' : 'Papar iklan'} ${idx + 1}: ${locSlide.title}`}
                          onClick={() => setSpotlightIndex(idx)}
                          className={`h-1.5 rounded-full transition-all cursor-pointer ${
                            isActiveSlide
                              ? `w-6 ${roleTheme.progressFillClass}`
                              : 'w-2.5 bg-slate-200 dark:bg-zinc-700 hover:bg-slate-300 dark:hover:bg-zinc-600'
                          }`}
                        />
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
        );
      })()}

      {/* Ruang Niaga: Single Integrated Toolbar + 3-Column Visual Card Grid */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-700 shadow-2xs overflow-visible">
        <ReferenceTableToolbar
          searchValue={searchQuery}
          onSearchChange={setSearchQuery}
          searchPlaceholder={isEn ? 'Search ad or district...' : 'Cari iklan atau daerah...'}
          filterCount={activeFilterCount}
          onResetFilters={() => {
            setFilterType('all');
            setFilterDistrict('all');
            setShowSavedOnly(false);
            setSortBy(DEFAULT_SORT_VALUE);
          }}
          sortOptions={sortOptions}
          sortValue={sortBy}
          onSortChange={setSortBy}
          sortLabel={isEn ? 'Sort By' : 'Susun Mengikut'}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          rightSlot={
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
              <span className="tabular-nums">({savedB2BCount})</span>
            </button>
          }
          filterContent={
            <>
              <div>
                <label className="block text-[0.8125rem] font-bold text-black/70 dark:text-white/75 mb-1.5">
                  {isEn ? 'Listing Type' : 'Jenis Iklan'}
                </label>
                <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-50 dark:bg-zinc-950 p-1 border border-slate-200 dark:border-zinc-700">
                  <button
                    type="button"
                    onClick={() => setFilterType('all')}
                    className={`px-2 py-1.5 text-[0.8125rem] font-bold rounded-xl transition-colors cursor-pointer ${
                      filterType === 'all'
                        ? roleTheme.segmentedActiveClass
                        : 'text-black/70 dark:text-white/75 hover:text-black dark:hover:text-white'
                    }`}
                  >
                    {isEn ? 'All' : 'Semua'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setFilterType('demand')}
                    className={`px-2 py-1.5 text-[0.8125rem] font-bold rounded-xl transition-colors cursor-pointer ${
                      filterType === 'demand'
                        ? roleTheme.segmentedActiveClass
                        : 'text-black/70 dark:text-white/75 hover:text-black dark:hover:text-white'
                    }`}
                  >
                    {isEn ? 'Seeking' : 'Mencari'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setFilterType('supply')}
                    className={`px-2 py-1.5 text-[0.8125rem] font-bold rounded-xl transition-colors cursor-pointer ${
                      filterType === 'supply'
                        ? roleTheme.segmentedActiveClass
                        : 'text-black/70 dark:text-white/75 hover:text-black dark:hover:text-white'
                    }`}
                  >
                    {isEn ? 'Supplying' : 'Membekal'}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[0.8125rem] font-bold text-black/70 dark:text-white/75 mb-1.5">
                  {isEn ? 'District' : 'Daerah'}
                </label>
                <select
                  value={filterDistrict}
                  onChange={(e) => setFilterDistrict(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl text-sm bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-700 text-black dark:text-white cursor-pointer"
                >
                  <option value="all">{isEn ? 'Across Kelantan' : 'Seluruh Kelantan'}</option>
                  <option value="Kota Bharu">Kota Bharu</option>
                  <option value="Bachok">Bachok</option>
                  <option value="Pasir Mas">Pasir Mas</option>
                  <option value="Tumpat">Tumpat</option>
                  <option value="Tanah Merah">Tanah Merah</option>
                  <option value="Machang">Machang</option>
                  <option value="Pasir Puteh">Pasir Puteh</option>
                  <option value="Kuala Krai">Kuala Krai</option>
                  <option value="Gua Musang">Gua Musang</option>
                  <option value="Jeli">Jeli</option>
                </select>
              </div>
            </>
          }
        />

        {/* Grid Kad Visual 3-Lajur Ruang Niaga */}
        {filteredListings.length === 0 ? (
          <div className="py-12 px-4 text-center">
            <Megaphone className="w-10 h-10 text-black/35 dark:text-white/35 mx-auto mb-3" />
            <p className="text-sm font-bold text-black dark:text-white">
              {showSavedOnly
                ? isEn
                  ? 'No saved B2B listings yet'
                  : 'Tiada iklan B2B yang disimpan lagi'
                : isEn
                ? 'No Ruang Niaga listings match your filter'
                : 'Tiada iklan Ruang Niaga sepadan dengan carian anda'}
            </p>
            {(searchQuery.trim() !== '' || activeFilterCount > 0) && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setFilterType('all');
                  setFilterDistrict('all');
                  setShowSavedOnly(false);
                  setSortBy(DEFAULT_SORT_VALUE);
                }}
                className={`mt-3 ${roleTheme.compactSecondaryButtonClass}`}
              >
                {isEn ? 'Reset' : 'Reset'}
              </button>
            )}
          </div>
        ) : (
          <>
            {viewMode === 'grid' ? (
              <div className="p-3.5 sm:p-4 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
                {pagination.paginatedItems.map((item, idx) => {
                  const displayItem = localizeB2BDisplay(item, language);
                  return (
                  <article
                    key={item.id}
                    style={{ '--stagger': idx } as React.CSSProperties}
                    onClick={() => setDetailListing(item)}
                    className="animate-dashboard-card rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 hover:border-teal-500 dark:hover:border-zinc-500 hover:-translate-y-0.5 hover:shadow-md transition-all duration-300 flex flex-col justify-between overflow-hidden cursor-pointer group"
                  >
                    <div>
                      <div className="relative h-36 sm:h-40 w-full bg-slate-100 dark:bg-zinc-800 border-b border-slate-100 dark:border-zinc-800 overflow-hidden">
                        <PortalImage
                          src={resolveB2BImage(item)}
                          alt={displayItem.title}
                          fallbackType="b2b"
                          fallbackLabel={item.authorBusiness}
                          className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                        />
                        <button
                          type="button"
                          onClick={(e) => handleToggleB2BBookmark(e, item)}
                          aria-label={
                            isBookmarked('b2b', item.id)
                              ? isEn ? 'Remove bookmark' : 'Buang simpanan'
                              : isEn ? 'Save listing' : 'Simpan iklan'
                          }
                          aria-pressed={isBookmarked('b2b', item.id)}
                          className={`absolute top-2.5 right-2.5 w-9 h-9 rounded-full border backdrop-blur-xs shadow-xs flex items-center justify-center transition-colors cursor-pointer ${
                            isBookmarked('b2b', item.id)
                              ? 'bg-emerald-600 border-emerald-600 text-white'
                              : 'bg-white/95 dark:bg-zinc-900/90 border-slate-200/80 dark:border-zinc-700 text-slate-700 dark:text-zinc-200 hover:text-emerald-600'
                          }`}
                        >
                          <Bookmark className={`w-4 h-4 ${isBookmarked('b2b', item.id) ? 'fill-current' : ''}`} />
                        </button>
                      </div>

                      <div className="p-3.5 pb-2.5">
                        <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold">
                          <span
                            className={`kbelia-small-caps ${
                              item.type === 'supply'
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : 'text-amber-700 dark:text-amber-400'
                            }`}
                          >
                            {item.type === 'supply'
                              ? (isEn ? 'Supplying' : 'Membekal')
                              : (isEn ? 'Seeking' : 'Mencari')}
                          </span>
                          <span className="text-black/30 dark:text-white/30">·</span>
                          <span className="text-black/65 dark:text-white/70 truncate">
                            {item.authorBusiness}
                          </span>
                        </div>

                        <h3
                          title={displayItem.title}
                          className="text-[0.9375rem] font-bold text-black dark:text-white leading-snug kbelia-clamp-2 kbelia-trim mt-1 group-hover:opacity-85 transition-opacity"
                        >
                          <AcronymText text={displayItem.title} />
                        </h3>

                        <p className="text-xs sm:text-[0.8125rem] text-black/65 dark:text-white/70 leading-relaxed kbelia-clamp-2 kbelia-prose mt-1">
                          <AcronymText text={displayItem.description} />
                        </p>

                        <div className="mt-2 text-xs text-black/60 dark:text-white/65 truncate tabular-nums">
                          {localizeDistrict(item.district, language)} · {displayItem.date}
                        </div>
                      </div>
                    </div>

                    {/* Card Footer: View Details + Direct WhatsApp CTA */}
                    <div className="px-3.5 py-2.5 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between gap-2">
                      <span className={`text-xs font-semibold inline-flex items-center gap-1 group-hover:underline whitespace-nowrap ${roleTheme.accentTextClass}`}>
                        <span>{isEn ? 'Details' : 'Butiran'}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>

                      <a
                        href={buildWhatsAppHref(item)}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className={roleTheme.compactPrimaryButtonClass}
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>{isEn ? 'Contact' : 'Hubungi'}</span>
                      </a>
                    </div>
                  </article>
                  );
                })}
              </div>
            ) : (
              <div className={`flex flex-col divide-y ${roleTheme.dividerClass}`}>
                {pagination.paginatedItems.map((item) => {
                  const displayItem = localizeB2BDisplay(item, language);
                  return (
                  <article
                    key={item.id}
                    onClick={() => setDetailListing(item)}
                    className={`p-3.5 sm:px-5 sm:py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 transition-colors cursor-pointer group ${roleTheme.rowHoverClass}`}
                  >
                    <div className="flex items-start sm:items-center gap-3.5 min-w-0 flex-1">
                      <div className="w-18 h-18 sm:w-20 sm:h-16 rounded-xl overflow-hidden border border-slate-200 dark:border-zinc-700 bg-slate-100 dark:bg-zinc-800 shrink-0">
                        <PortalImage
                          src={resolveB2BImage(item)}
                          alt={displayItem.title}
                          fallbackType="b2b"
                          fallbackLabel={item.authorBusiness}
                          aspectRatio="1 / 1"
                          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
                        />
                      </div>

                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold">
                          <span
                            className={`kbelia-small-caps ${
                              item.type === 'supply'
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : 'text-amber-700 dark:text-amber-400'
                            }`}
                          >
                            {item.type === 'supply'
                              ? (isEn ? 'Supplying' : 'Membekal')
                              : (isEn ? 'Seeking' : 'Mencari')}
                          </span>
                          <span className="text-black/30 dark:text-white/30">·</span>
                          <span className="text-black/65 dark:text-white/70 truncate">
                            {item.authorBusiness}
                          </span>
                        </div>

                        <h3
                          title={displayItem.title}
                          className="text-sm sm:text-base font-bold text-black dark:text-white leading-snug kbelia-clamp-2 kbelia-trim group-hover:opacity-85 transition-opacity"
                        >
                          <AcronymText text={displayItem.title} />
                        </h3>

                        <p className="text-xs sm:text-sm text-black/65 dark:text-white/70 truncate">
                          <AcronymText text={displayItem.description} />
                        </p>

                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-black/60 dark:text-white/65 tabular-nums">
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 opacity-75 shrink-0" />
                            <span>{localizeDistrict(item.district, language)}</span>
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 opacity-75 shrink-0" />
                            <span>{displayItem.date}</span>
                          </span>
                        </div>
                      </div>
                    </div>

                    <div
                      className="flex items-center justify-end gap-2 shrink-0 sm:pl-3"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={(e) => handleToggleB2BBookmark(e, item)}
                        aria-label={
                          isBookmarked('b2b', item.id)
                            ? isEn ? 'Remove bookmark' : 'Buang simpanan'
                            : isEn ? 'Save listing' : 'Simpan iklan'
                        }
                        aria-pressed={isBookmarked('b2b', item.id)}
                        className={`w-9 h-9 rounded-xl border inline-flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
                          isBookmarked('b2b', item.id)
                            ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-400'
                            : 'bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-700 text-slate-500 dark:text-zinc-400 hover:text-emerald-600 dark:hover:text-emerald-400'
                        }`}
                      >
                        <Bookmark className={`w-4 h-4 ${isBookmarked('b2b', item.id) ? 'fill-current' : ''}`} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDetailListing(item)}
                        className={`text-xs font-semibold inline-flex items-center gap-1 hover:underline whitespace-nowrap cursor-pointer ${roleTheme.accentTextClass}`}
                      >
                        <span>{isEn ? 'Details' : 'Butiran'}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>

                      <a
                        href={buildWhatsAppHref(item)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={roleTheme.compactPrimaryButtonClass}
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>{isEn ? 'Contact' : 'Hubungi'}</span>
                      </a>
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
              itemLabel={isEn ? 'listings' : 'iklan ruang niaga'}
            />
          </>
        )}
      </div>

      {/* B2B Listing Full Details Modal */}
      {detailListing && (() => {
        const displayDetail = localizeB2BDisplay(detailListing, language);
        return (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-[2px]"
          onClick={detailModalDismiss.handleBackdropClick}
          role="dialog"
          aria-modal="true"
          aria-labelledby="b2b-detail-modal-title"
        >
          <div
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 shadow-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[16/9] w-full bg-slate-100 dark:bg-zinc-800 border-b border-slate-200 dark:border-zinc-700 shrink-0 overflow-hidden">
              <PortalImage
                src={resolveB2BImage(detailListing)}
                alt={displayDetail.title}
                fallbackType="b2b"
                fallbackLabel={detailListing.authorBusiness}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => setDetailListing(null)}
                aria-label={isEn ? 'Close details' : 'Tutup butiran'}
                className={`absolute top-3 right-3 ${roleTheme.iconButtonClass}`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 sm:p-6 space-y-5">
              <div>
                <div className="flex flex-wrap items-center gap-1.5 text-xs kbelia-small-caps">
                  <span
                    className={
                      detailListing.type === 'supply'
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-amber-700 dark:text-amber-400'
                    }
                  >
                    {detailListing.type === 'supply'
                      ? (isEn ? 'Supplying Wholesale' : 'Membekal Borong')
                      : (isEn ? 'Seeking Supplier' : 'Mencari Pembekal')}
                  </span>
                  <span className="text-black/30 dark:text-white/30">·</span>
                  <span className="text-black/60 dark:text-white/65">
                    {localizeDistrict(detailListing.district, language)}
                  </span>
                </div>
                <h2
                  id="b2b-detail-modal-title"
                  className="font-display text-fluid-title font-extrabold text-black dark:text-white tracking-tight mt-1.5 text-balance kbelia-trim"
                >
                  <AcronymText text={displayDetail.title} />
                </h2>
              </div>

              {/* Structured Business Facts Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 border-y border-slate-200 dark:border-zinc-700 py-4 text-sm">
                <div className="flex items-start gap-2.5">
                  <Building2 className="w-4 h-4 text-black/55 dark:text-white/60 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-xs kbelia-small-caps text-black/55 dark:text-white/60 block">
                      {isEn ? 'Business Name' : 'Nama Perniagaan'}
                    </span>
                    <span className="font-semibold text-black dark:text-white">
                      {detailListing.authorBusiness}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <User className="w-4 h-4 text-black/55 dark:text-white/60 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-xs kbelia-small-caps text-black/55 dark:text-white/60 block">
                      {isEn ? 'Contact Person' : 'Rakan Niaga'}
                    </span>
                    <span className="font-semibold text-black dark:text-white">
                      {detailListing.authorName}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-black/55 dark:text-white/60 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-xs kbelia-small-caps text-black/55 dark:text-white/60 block">
                      {isEn ? 'District' : 'Daerah Operasi'}
                    </span>
                    <span className="font-semibold text-black dark:text-white">
                      {localizeDistrict(detailListing.district, language)}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Calendar className="w-4 h-4 text-black/55 dark:text-white/60 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-xs kbelia-small-caps text-black/55 dark:text-white/60 block">
                      {isEn ? 'Posted' : 'Tarikh Siaran'}
                    </span>
                    <span className="font-semibold text-black dark:text-white tabular-nums">
                      {displayDetail.date}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="text-xs kbelia-small-caps text-black/55 dark:text-white/60">
                  {isEn ? 'Supply & Trade Details' : 'Huraian Bekalan & Permintaan'}
                </h3>
                <p className="text-sm sm:text-base text-black/75 dark:text-white/80 leading-relaxed whitespace-pre-line kbelia-prose">
                  {displayDetail.description}
                </p>
              </div>
            </div>

            <div className="px-5 sm:px-6 py-4 bg-slate-50 dark:bg-zinc-950/60 border-t border-slate-200 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setDetailListing(null)}
                className={`py-2 px-4 text-sm ${roleTheme.secondaryButtonClass}`}
              >
                {isEn ? 'Close' : 'Tutup'}
              </button>

              <a
                href={buildWhatsAppHref(detailListing)}
                target="_blank"
                rel="noopener noreferrer"
                className={`py-2.5 px-4 text-sm inline-flex items-center justify-center gap-2 ${roleTheme.primaryButtonClass}`}
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
        );
      })()}

      {/* Youth B2B Ad Creation Modal */}
      {isCreateModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-[2px]"
          onClick={createModalDismiss.handleBackdropClick}
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-b2b-modal-title"
        >
          <div
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-slate-200 dark:border-zinc-800 flex items-center justify-between gap-3">
              <div>
                <h2
                  id="create-b2b-modal-title"
                  className="text-lg font-extrabold text-black dark:text-white tracking-tight"
                >
                  {isEn ? 'Publish B2B Ad' : 'Siar Iklan Rangkaian B2B'}
                </h2>
                <p className="text-xs text-black/60 dark:text-white/65 mt-0.5">
                  {isEn
                    ? 'Offer wholesale stock or request raw materials from Kelantan youth suppliers.'
                    : 'Tawarkan stok borong atau cari pembekal bahan mentah sesama usahawan belia.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsCreateModalOpen(false)}
                aria-label={isEn ? 'Close modal' : 'Tutup tetingkap'}
                className={roleTheme.iconButtonClass}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateB2BSubmit} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-bold kbelia-small-caps text-black/65 dark:text-white/70 mb-1.5">
                  {isEn ? 'Listing Type' : 'Jenis Iklan'}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'supply' as const, label: isEn ? 'Supplying Goods' : 'Membekal Produk' },
                    { id: 'demand' as const, label: isEn ? 'Seeking Supplier' : 'Mencari Pembekal' }
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setFormType(opt.id)}
                      className={`px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-colors cursor-pointer ${
                        formType === opt.id
                          ? `${roleTheme.segmentedActiveClass} border-transparent`
                          : 'bg-slate-50 dark:bg-zinc-950 text-black dark:text-white border-slate-200 dark:border-zinc-700'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold kbelia-small-caps text-black/65 dark:text-white/70 mb-1.5">
                  {isEn ? 'Ad Title' : 'Tajuk Iklan'}
                </label>
                <input
                  type="text"
                  required
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder={
                    isEn
                      ? 'Example: Wholesale Packaging Cups and Lids'
                      : 'Contoh: Bekalan Cawan Plastik dan Penutup Borong'
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-sm text-black dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/40"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold kbelia-small-caps text-black/65 dark:text-white/70 mb-1.5">
                    {isEn ? 'Business Name' : 'Nama Perniagaan'}
                  </label>
                  <input
                    type="text"
                    required
                    value={formBusiness}
                    onChange={(e) => setFormBusiness(e.target.value)}
                    placeholder={isEn ? 'Enter business name' : 'Masukkan nama perniagaan'}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-sm text-black dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/40"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold kbelia-small-caps text-black/65 dark:text-white/70 mb-1.5">
                    {isEn ? 'District' : 'Daerah'}
                  </label>
                  <select
                    value={formDistrict}
                    onChange={(e) => setFormDistrict(e.target.value as KelantanDistrict)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-sm text-black dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/40"
                  >
                    {DISTRICTS.map((dist) => (
                      <option key={dist} value={dist}>
                        {dist}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold kbelia-small-caps text-black/65 dark:text-white/70 mb-1.5">
                  {isEn ? 'WhatsApp Number' : 'Nombor WhatsApp'}
                </label>
                <input
                  type="tel"
                  required
                  value={formWhatsapp}
                  onChange={(e) => setFormWhatsapp(e.target.value)}
                  placeholder={isEn ? 'Example: 0199123456' : 'Contoh: 0199123456'}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-sm text-black dark:text-white tabular-nums focus:outline-hidden focus:ring-2 focus:ring-blue-500/40"
                />
              </div>

              <div>
                <label className="block text-xs font-bold kbelia-small-caps text-black/65 dark:text-white/70 mb-1.5">
                  {isEn ? 'Supply or Request Details' : 'Penerangan Bekalan atau Permintaan'}
                </label>
                <textarea
                  rows={4}
                  required
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder={
                    isEn
                      ? 'State minimum order quantity, delivery coverage, or specifications needed.'
                      : 'Nyatakan kuantiti minimum, kawasan penghantaran atau spesifikasi yang diperlukan.'
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-sm text-black dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/40 resize-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className={`px-4 py-2 text-sm ${roleTheme.secondaryButtonClass}`}
                >
                  {isEn ? 'Cancel' : 'Batal'}
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingAd}
                  className={`px-4 py-2 text-sm font-bold ${roleTheme.primaryButtonClass}`}
                >
                  {isSubmittingAd
                    ? isEn
                      ? 'Publishing...'
                      : 'Menerbitkan...'
                    : isEn
                    ? 'Publish Ad'
                    : 'Siar Iklan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
