import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Store,
  MessageCircle,
  ShieldCheck,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  Package,
  Star
} from 'lucide-react';
import {
  BusinessListing,
  KelantanDistrict,
  ProductItem
} from '../types';
import {
  localizeBusinessCategory,
  localizeBusinessDisplay,
  localizeDistrict,
  localizeProductDisplay
} from '../utils/i18nHelpers';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { showToast } from './ToastNotification';
import { ReferenceTableToolbar } from './ReferenceTableKit';
import { PaginationBar, usePagination } from './PaginationBar';
import { DEFAULT_SORT_VALUE, buildStandardSortOptions, sortRecords } from '../utils/sortUtils';
import { getDashboardRole, getRoleTheme } from '../utils/roleTheme';
import { AcronymText } from './TypographyPrimitives';
import { PortalImage } from './PortalImage';
import { usePrefersReducedMotion } from '../hooks/useMotion';
import { CardHeaderSvgEmblem, SectionMotifSvgArtwork } from './PortalSvgArtwork';
import { LivingNumber } from './LivingNumber';

interface DirectorySectionProps {
  businesses?: BusinessListing[];
  products?: ProductItem[];
  onSelectBusiness: (biz: BusinessListing) => void;
  onOpenRegister?: () => void;
  onRegisterBusiness?: () => void;
}

const CATEGORIES = [
  'Semua Kategori',
  'Makanan & Minuman (F&B)',
  'Fesyen, Batik & Kraf Kelantan',
  'Teknologi & Servis Digital',
  'Kecantikan & Kesihatan',
  'Pertanian & Agrotek',
  'Runcit & Gaya Hidup'
];

const DISTRICTS: KelantanDistrict[] = [
  'Semua Jajahan',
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

const ITEMS_PER_PAGE = 6;
const DEFAULT_BIZ_IMAGE = '/assets/generated/product_kelantan_delights_1793924253401.jpg';

export const DirectorySection: React.FC<DirectorySectionProps> = ({
  businesses = [],
  products = [],
  onSelectBusiness
}) => {
  const { t, language } = useLanguage();
  const isEn = language === 'en';
  const { isAdmin, isMentor } = useAuth();
  const roleTheme = getRoleTheme(getDashboardRole(isAdmin, isMentor));
  const prefersReducedMotion = usePrefersReducedMotion();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua Kategori');
  const [selectedDistrict, setSelectedDistrict] = useState<KelantanDistrict>('Semua Jajahan');
  const [sortBy, setSortBy] = useState<string>(DEFAULT_SORT_VALUE);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [spotlightIndex, setSpotlightIndex] = useState(0);
  const [isSpotlightPaused, setIsSpotlightPaused] = useState(false);

  const productsByBiz = useMemo(() => {
    const map: Record<string, ProductItem[]> = {};
    for (const item of products || []) {
      if (!item?.businessId) continue;
      if (!map[item.businessId]) {
        map[item.businessId] = [];
      }
      map[item.businessId].push(item);
    }
    return map;
  }, [products]);

  const spotlightBusinesses = useMemo(() => {
    const approved = (businesses || []).filter((b) => b && b.isApproved !== false);
    const prioritized = [...approved].sort((a, b) => {
      const scoreA = (a.isFeatured ? 4 : 0) + (a.bannerUrl ? 2 : 0) + (a.ssmNumber ? 1 : 0);
      const scoreB = (b.isFeatured ? 4 : 0) + (b.bannerUrl ? 2 : 0) + (b.ssmNumber ? 1 : 0);
      return scoreB - scoreA;
    });
    return prioritized.slice(0, 5);
  }, [businesses]);

  useEffect(() => {
    if (spotlightIndex >= spotlightBusinesses.length && spotlightBusinesses.length > 0) {
      setSpotlightIndex(0);
    }
  }, [spotlightBusinesses.length, spotlightIndex]);

  useEffect(() => {
    if (prefersReducedMotion || isSpotlightPaused || spotlightBusinesses.length <= 1) {
      return;
    }
    const timer = window.setInterval(() => {
      setSpotlightIndex((prev) => (prev + 1) % spotlightBusinesses.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [prefersReducedMotion, isSpotlightPaused, spotlightBusinesses.length]);

  const sortOptions = buildStandardSortOptions(
    [
      {
        value: 'featured_first',
        label: isEn ? 'Featured & SSM Verified' : 'Pilihan Utama & Disahkan SSM'
      }
    ],
    isEn
  );

  const filteredBusinesses = sortRecords(
    (businesses || []).filter((biz) => {
      const q = (searchQuery || '').trim().toLowerCase();
      const locBiz = localizeBusinessDisplay(biz, language);
      const locCat = localizeBusinessCategory(biz.category, language);
      const matchesSearch =
        !q ||
        (biz.businessName || '').toLowerCase().includes(q) ||
        (biz.tagline || '').toLowerCase().includes(q) ||
        (locBiz.tagline || '').toLowerCase().includes(q) ||
        (biz.description || '').toLowerCase().includes(q) ||
        (locBiz.description || '').toLowerCase().includes(q) ||
        locCat.toLowerCase().includes(q) ||
        (biz.district || '').toLowerCase().includes(q);

      const matchesCat = selectedCategory === 'Semua Kategori' || biz.category === selectedCategory;
      const matchesDist = selectedDistrict === 'Semua Jajahan' || biz.district === selectedDistrict;

      return matchesSearch && matchesCat && matchesDist && biz.isApproved !== false;
    }),
    {
      sortBy,
      getName: (biz) => biz.businessName || biz.ownerName || '',
      customCompare: (a, b, mode) => {
        if (mode === 'featured_first') {
          const scoreA = (a.isFeatured ? 2 : 0) + (a.ssmNumber ? 1 : 0);
          const scoreB = (b.isFeatured ? 2 : 0) + (b.ssmNumber ? 1 : 0);
          return scoreB - scoreA;
        }
        return null;
      }
    }
  );

  const pagination = usePagination(filteredBusinesses, ITEMS_PER_PAGE, [
    searchQuery,
    selectedCategory,
    selectedDistrict,
    sortBy,
    filteredBusinesses.length
  ]);

  const activeFilterCount =
    (selectedCategory !== 'Semua Kategori' ? 1 : 0) +
    (selectedDistrict !== 'Semua Jajahan' ? 1 : 0) +
    (sortBy !== DEFAULT_SORT_VALUE ? 1 : 0);

  const buildWhatsAppHref = (biz: BusinessListing) => {
    const rawPhone = biz.whatsapp || biz.ownerPhone || '';
    const cleanPhone = typeof rawPhone === 'string' ? rawPhone.replace(/[^0-9]/g, '') : '';
    const waGreeting = isEn
      ? `Hello ${biz.businessName}, I found your business on the KBelia Kelantan Portal and would like to inquire.`
      : `Assalamualaikum ${biz.businessName}, saya melihat perniagaan anda di Portal KBelia Kelantan dan ingin bertanya lanjut.`;
    return {
      cleanPhone,
      waLink: cleanPhone ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(waGreeting)}` : '#'
    };
  };

  const activeSpotlight = spotlightBusinesses[spotlightIndex] || null;
  const dashboardRole = getDashboardRole(isAdmin, isMentor);

  return (
    <div className="w-full space-y-5 animate-dashboard-tab">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start sm:items-center gap-3">
          <CardHeaderSvgEmblem kind="b2bTrade" role={dashboardRole} className="w-10 h-10 mt-0.5 sm:mt-0" />
          <div>
            <h1 className="font-display text-fluid-portal font-extrabold text-black dark:text-white tracking-tight kbelia-trim">
              {t('directory_title')}
            </h1>
            <p className="text-sm text-black/65 dark:text-white/70 mt-1 max-w-2xl kbelia-prose">
              {isEn
                ? 'Explore verified Kelantan youth businesses, local products, and registered entrepreneur profiles.'
                : 'Terokai profil perniagaan usahawan belia Kelantan, produk tempatan, dan pembekal yang disahkan.'}
            </p>
          </div>
        </div>
        <SectionMotifSvgArtwork variant="communityNodes" className="w-20 h-16 shrink-0 hidden sm:block" />
      </div>

      {/* Animated Moving Spotlight Hero Carousel */}
      {activeSpotlight && (() => {
        const displaySpotlight = localizeBusinessDisplay(activeSpotlight, language);
        const spotProducts = (productsByBiz[activeSpotlight.id] || []).map((prod) =>
          localizeProductDisplay(prod, language)
        );
        const heroVisual =
          activeSpotlight.bannerUrl ||
          spotProducts[0]?.imageUrl ||
          activeSpotlight.logoUrl ||
          DEFAULT_BIZ_IMAGE;
        const { cleanPhone, waLink } = buildWhatsAppHref(activeSpotlight);

        return (
          <section
            aria-label={isEn ? 'Featured Business Spotlight' : 'Sorotan Perniagaan Pilihan'}
            onMouseEnter={() => setIsSpotlightPaused(true)}
            onMouseLeave={() => setIsSpotlightPaused(false)}
            className={`rounded-2xl border overflow-hidden shadow-2xs transition-colors ${roleTheme.surfaceClass}`}
          >
            <div className="relative">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeSpotlight.id}
                  initial={prefersReducedMotion ? false : { opacity: 0.45, x: 14 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0.45, x: -14 }}
                  transition={{ duration: 0.28, ease: 'easeOut' }}
                  className="grid grid-cols-1 lg:grid-cols-12 items-stretch"
                >
                  {/* Visual Showcase Image */}
                  <div
                    onClick={() => onSelectBusiness(activeSpotlight)}
                    className="lg:col-span-5 relative min-h-[210px] sm:min-h-[245px] bg-slate-100 dark:bg-zinc-800 overflow-hidden cursor-pointer group"
                  >
                    <PortalImage
                      src={heroVisual}
                      alt={displaySpotlight.businessName}
                      fallbackType="business"
                      fallbackLabel={localizeBusinessCategory(activeSpotlight.category, language)}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent pointer-events-none" />

                    <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/70 text-white text-xs font-semibold backdrop-blur-xs">
                      <Star className="w-3.5 h-3.5 text-amber-400 fill-current shrink-0" />
                      <span>{isEn ? 'Featured Business' : 'Sorotan Pilihan'}</span>
                    </div>

                    {spotlightBusinesses.length > 1 && (
                      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
                        <span className="px-2.5 py-1 rounded-lg bg-black/65 text-white text-xs font-semibold tabular-nums backdrop-blur-xs">
                          {spotlightIndex + 1} {isEn ? 'of' : 'daripada'} {spotlightBusinesses.length}
                        </span>
                        <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                          <button
                            type="button"
                            onClick={() =>
                              setSpotlightIndex(
                                (prev) => (prev - 1 + spotlightBusinesses.length) % spotlightBusinesses.length
                              )
                            }
                            aria-label={isEn ? 'Previous spotlight business' : 'Perniagaan sorotan sebelum'}
                            className="kbelia-hit-target w-8 h-8 rounded-full bg-black/65 hover:bg-black/85 text-white inline-flex items-center justify-center transition-colors cursor-pointer"
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setSpotlightIndex((prev) => (prev + 1) % spotlightBusinesses.length)
                            }
                            aria-label={isEn ? 'Next spotlight business' : 'Perniagaan sorotan seterusnya'}
                            className="kbelia-hit-target w-8 h-8 rounded-full bg-black/65 hover:bg-black/85 text-white inline-flex items-center justify-center transition-colors cursor-pointer"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Story & Appetizing Highlights */}
                  <div className="lg:col-span-7 p-4 sm:p-6 flex flex-col justify-between gap-4">
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className={`flex flex-wrap items-center gap-1.5 text-xs font-bold ${roleTheme.accentTextClass}`}>
                          <span>{localizeBusinessCategory(activeSpotlight.category, language)}</span>
                          <span className="text-black/30 dark:text-white/30">·</span>
                          <span className="text-black/70 dark:text-white/75 inline-flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 shrink-0" />
                            <span>{localizeDistrict(activeSpotlight.district, language)}, Kelantan</span>
                          </span>
                        </div>

                        {activeSpotlight.ssmNumber ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700 shrink-0">
                            <ShieldCheck className="w-3.5 h-3.5" />
                            <span>
                              <span className="kbelia-acro">SSM</span> {isEn ? 'Verified' : 'Sah'}
                            </span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-bold bg-slate-100 dark:bg-zinc-800 text-black dark:text-white border border-slate-200 dark:border-zinc-700 shrink-0">
                            {isEn ? 'Active' : 'Aktif'}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-3">
                        {activeSpotlight.logoUrl && (
                          <img
                            src={activeSpotlight.logoUrl}
                            alt={displaySpotlight.businessName}
                            width={44}
                            height={44}
                            className="w-11 h-11 rounded-xl object-cover border border-slate-200 dark:border-zinc-700 shrink-0 bg-white dark:bg-zinc-800"
                          />
                        )}
                        <div className="min-w-0">
                          <h2
                            onClick={() => onSelectBusiness(activeSpotlight)}
                            className="font-display text-fluid-title font-extrabold text-black dark:text-white tracking-tight kbelia-trim cursor-pointer hover:opacity-85 transition-opacity truncate"
                          >
                            {displaySpotlight.businessName}
                          </h2>
                          {displaySpotlight.tagline && (
                            <p className="text-xs sm:text-sm font-semibold text-black/65 dark:text-white/70 truncate">
                              {displaySpotlight.tagline}
                            </p>
                          )}
                        </div>
                      </div>

                      <p className="text-sm text-black/75 dark:text-white/75 leading-relaxed line-clamp-2 kbelia-prose">
                        <AcronymText
                          text={
                            displaySpotlight.description ||
                            (isEn
                              ? 'Quality youth-led Kelantan enterprise offering curated products and prompt local service.'
                              : 'Perniagaan belia Kelantan yang menawarkan produk berkualiti dan layanan mesra pelanggan.')
                          }
                        />
                      </p>

                      {/* Featured Menu / Product Teasers */}
                      {spotProducts.length > 0 && (
                        <div className="flex flex-wrap items-center gap-2 pt-0.5">
                          {spotProducts.slice(0, 2).map((prod) => (
                            <button
                              key={prod.id}
                              type="button"
                              onClick={() => onSelectBusiness(activeSpotlight)}
                              className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${roleTheme.surfaceMutedClass} ${roleTheme.dividerClass} text-black dark:text-white hover:opacity-90`}
                            >
                              {prod.imageUrl && (
                                <img
                                  src={prod.imageUrl}
                                  alt={prod.name}
                                  width={20}
                                  height={20}
                                  className="w-5 h-5 rounded-md object-cover shrink-0"
                                />
                              )}
                              <span className="truncate max-w-[140px]">{prod.name}</span>
                              <span className="font-extrabold tabular-nums">
                                <LivingNumber value={`RM${Number(prod.price || 0).toFixed(2)}`} role={dashboardRole} />
                              </span>
                            </button>
                          ))}
                        </div>
                      )}

                      <div className={`pt-2.5 border-t ${roleTheme.dividerClass} flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-black/70 dark:text-white/75 tabular-nums`}>
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 shrink-0 opacity-75" />
                          <span>
                            {activeSpotlight.businessHours ||
                              (isEn ? 'Daily: 9:00 AM - 10:00 PM' : 'Setiap Hari: 9:00 PG - 10:00 MLM')}
                          </span>
                        </span>
                        <span className="inline-flex items-center gap-1.5 font-semibold">
                          <Package className="w-3.5 h-3.5 shrink-0 opacity-75" />
                          <span>
                            <LivingNumber value={spotProducts.length} role={dashboardRole} highlight="secondary" />{' '}
                            {isEn
                              ? spotProducts.length === 1
                                ? 'Product'
                                : 'Products'
                              : 'Produk'}
                          </span>
                        </span>
                      </div>
                    </div>

                    {/* Actions + Slide Dots */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => onSelectBusiness(activeSpotlight)}
                          className={`py-2 px-4 text-sm inline-flex items-center gap-1.5 shadow-xs ${roleTheme.primaryButtonClass}`}
                        >
                          <span>{isEn ? 'View Catalog' : 'Lihat Katalog'}</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                        <a
                          href={waLink}
                          target={cleanPhone ? '_blank' : undefined}
                          rel={cleanPhone ? 'noopener noreferrer' : undefined}
                          onClick={(e) => {
                            if (!cleanPhone) {
                              e.preventDefault();
                              showToast(
                                isEn
                                  ? 'This business has not added a WhatsApp number yet.'
                                  : 'Perniagaan ini belum mendaftarkan nombor WhatsApp.',
                                'warning'
                              );
                            }
                          }}
                          className={`py-2 px-3.5 text-sm inline-flex items-center gap-1.5 ${roleTheme.secondaryButtonClass}`}
                        >
                          <MessageCircle className="w-4 h-4" />
                          <span>WhatsApp</span>
                        </a>
                      </div>

                      {spotlightBusinesses.length > 1 && (
                        <div className="flex items-center gap-1.5" role="tablist" aria-label={isEn ? 'Spotlight slides' : 'Slaid sorotan'}>
                          {spotlightBusinesses.map((spot, idx) => (
                            <button
                              key={spot.id}
                              type="button"
                              role="tab"
                              aria-selected={idx === spotlightIndex}
                              aria-label={spot.businessName}
                              onClick={() => setSpotlightIndex(idx)}
                              className={`h-2 rounded-full transition-all cursor-pointer ${
                                idx === spotlightIndex
                                  ? `w-6 ${roleTheme.progressFillClass}`
                                  : 'w-2 bg-slate-300 dark:bg-zinc-700 hover:bg-slate-400 dark:hover:bg-zinc-600'
                              }`}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </section>
        );
      })()}

      {/* Main Directory Card Container */}
      <div className={`rounded-2xl border shadow-2xs overflow-visible ${roleTheme.surfaceClass}`}>
        <ReferenceTableToolbar
          searchValue={searchQuery}
          onSearchChange={setSearchQuery}
          searchPlaceholder={t('search_business_ph')}
          filterCount={activeFilterCount}
          onResetFilters={() => {
            setSelectedCategory('Semua Kategori');
            setSelectedDistrict('Semua Jajahan');
            setSortBy(DEFAULT_SORT_VALUE);
          }}
          sortOptions={sortOptions}
          sortValue={sortBy}
          onSortChange={setSortBy}
          sortLabel={isEn ? 'Sort By' : 'Susun Mengikut'}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          filterContent={
            <>
              <div>
                <label className="block text-[0.8125rem] font-bold text-black/70 dark:text-white/75 mb-1.5">
                  {isEn ? 'Category' : 'Kategori'}
                </label>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl text-sm bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-700 text-black dark:text-white cursor-pointer"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {localizeBusinessCategory(c, language)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[0.8125rem] font-bold text-black/70 dark:text-white/75 mb-1.5">
                  {isEn ? 'District' : 'Jajahan'}
                </label>
                <select
                  value={selectedDistrict}
                  onChange={(e) => setSelectedDistrict(e.target.value as KelantanDistrict)}
                  className="w-full px-3 py-2 rounded-xl text-sm bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-700 text-black dark:text-white cursor-pointer"
                >
                  {DISTRICTS.map((d) => (
                    <option key={d} value={d}>
                      {localizeDistrict(d, language)}
                    </option>
                  ))}
                </select>
              </div>
            </>
          }
        />

        {filteredBusinesses.length === 0 ? (
          <div className="text-center py-12 px-4 space-y-2">
            <Store className="w-12 h-12 text-black/35 dark:text-white/35 mx-auto" />
            <h3 className="text-base font-bold text-black dark:text-white">{t('no_businesses_found')}</h3>
            <p className="text-[0.9375rem] text-black/70 dark:text-white/75">{t('no_businesses_desc')}</p>
            {(searchQuery || activeFilterCount > 0) && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('Semua Kategori');
                  setSelectedDistrict('Semua Jajahan');
                  setSortBy(DEFAULT_SORT_VALUE);
                }}
                className={roleTheme.compactSecondaryButtonClass}
              >
                {isEn ? 'Reset Filters' : 'Set Semula Penapis'}
              </button>
            )}
          </div>
        ) : (
          <>
            {viewMode === 'grid' ? (
              <div className="p-4 sm:p-5 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
                {pagination.paginatedItems.map((biz, idx) => {
                  const displayBiz = localizeBusinessDisplay(biz, language);
                  const displayCat = localizeBusinessCategory(biz.category, language);
                  const bizProducts = productsByBiz[biz.id] || [];
                  const cardImg =
                    biz.bannerUrl ||
                    bizProducts[0]?.imageUrl ||
                    biz.logoUrl ||
                    DEFAULT_BIZ_IMAGE;
                  const { cleanPhone, waLink } = buildWhatsAppHref(biz);

                  return (
                    <article
                      key={biz.id}
                      id={`business-card-${biz.id}`}
                      style={{ '--stagger': idx } as React.CSSProperties}
                      onClick={() => onSelectBusiness(biz)}
                      className={`animate-dashboard-card rounded-2xl border transition-all duration-300 flex flex-col justify-between overflow-hidden cursor-pointer group ${roleTheme.surfaceClass} hover:-translate-y-0.5 hover:shadow-md`}
                    >
                      <div>
                        <div className="relative aspect-[16/10] w-full bg-slate-100 dark:bg-zinc-800 border-b border-slate-100 dark:border-zinc-800 overflow-hidden">
                          <PortalImage
                            src={cardImg}
                            alt={displayBiz.businessName}
                            fallbackType="business"
                            fallbackLabel={displayCat}
                            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                          />
                          <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                            {biz.ssmNumber ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-bold bg-emerald-600 text-white shadow-xs">
                                <ShieldCheck className="w-3 h-3" />
                                <span>
                                  <span className="kbelia-acro">SSM</span> {isEn ? 'Verified' : 'Sah'}
                                </span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-bold bg-black/70 text-white backdrop-blur-xs">
                                {isEn ? 'Active' : 'Aktif'}
                              </span>
                            )}
                          </div>
                          <div className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded-md bg-black/70 text-white text-xs font-semibold tabular-nums inline-flex items-center gap-1 backdrop-blur-xs">
                            <Package className="w-3 h-3" />
                            <span>
                              <LivingNumber value={bizProducts.length} revealOnScroll className="!text-white font-bold" />{' '}
                              {isEn ? 'Items' : 'Produk'}
                            </span>
                          </div>
                        </div>

                        <div className="p-4 pb-3 space-y-2">
                          <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                            <span className={`truncate ${roleTheme.accentTextClass}`}>
                              {displayCat}
                            </span>
                            <span className="text-black/60 dark:text-white/65 shrink-0 inline-flex items-center gap-1">
                              <MapPin className="w-3 h-3" />
                              <span>{localizeDistrict(biz.district, language)}</span>
                            </span>
                          </div>

                          <div className="flex items-center gap-2.5">
                            {biz.logoUrl && (
                              <img
                                src={biz.logoUrl}
                                alt=""
                                width={36}
                                height={36}
                                className="w-9 h-9 rounded-lg object-cover border border-slate-200 dark:border-zinc-700 shrink-0 bg-white dark:bg-zinc-800"
                              />
                            )}
                            <h3
                              title={displayBiz.businessName}
                              className="font-bold text-black dark:text-white text-base leading-snug kbelia-clamp-2 kbelia-trim"
                            >
                              {displayBiz.businessName}
                            </h3>
                          </div>

                          <p className="text-sm text-black/65 dark:text-white/70 line-clamp-2 leading-relaxed">
                            {displayBiz.tagline || displayBiz.description || displayCat}
                          </p>

                          <div className="pt-1 flex items-center gap-1.5 text-xs text-black/60 dark:text-white/65 truncate tabular-nums">
                            <Clock className="w-3.5 h-3.5 shrink-0 opacity-75" />
                            <span className="truncate">
                              {biz.businessHours ||
                                (isEn ? 'Daily: 9:00 AM - 10:00 PM' : 'Setiap Hari: 9:00 PG - 10:00 MLM')}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div
                        className={`px-4 py-3 border-t ${roleTheme.dividerClass} flex items-center justify-between gap-2`}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => onSelectBusiness(biz)}
                          className={`py-2 px-3.5 text-xs sm:text-sm inline-flex items-center gap-1.5 flex-1 justify-center ${roleTheme.primaryButtonClass}`}
                        >
                          <span>{isEn ? 'View Catalog' : 'Lihat Katalog'}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>

                        <a
                          href={waLink}
                          target={cleanPhone ? '_blank' : undefined}
                          rel={cleanPhone ? 'noopener noreferrer' : undefined}
                          onClick={(e) => {
                            if (!cleanPhone) {
                              e.preventDefault();
                              showToast(
                                isEn
                                  ? 'This business has not added a WhatsApp number yet.'
                                  : 'Perniagaan ini belum mendaftarkan nombor WhatsApp.',
                                'warning'
                              );
                            }
                          }}
                          title={isEn ? 'Direct WhatsApp' : 'WhatsApp Terus'}
                          className={roleTheme.iconButtonClass}
                        >
                          <MessageCircle className="w-4 h-4" />
                        </a>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className={`flex flex-col divide-y ${roleTheme.dividerClass}`}>
                {pagination.paginatedItems.map((biz) => {
                  const displayBiz = localizeBusinessDisplay(biz, language);
                  const displayCat = localizeBusinessCategory(biz.category, language);
                  const bizProducts = productsByBiz[biz.id] || [];
                  const { cleanPhone, waLink } = buildWhatsAppHref(biz);

                  return (
                    <div
                      key={biz.id}
                      id={`business-card-${biz.id}`}
                      onClick={() => onSelectBusiness(biz)}
                      className={`p-3.5 sm:px-5 sm:py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 transition-colors cursor-pointer ${roleTheme.rowHoverClass}`}
                    >
                      <div className="flex items-center gap-3.5 min-w-0 flex-1">
                        <img
                          src={biz.logoUrl || biz.bannerUrl || bizProducts[0]?.imageUrl || DEFAULT_BIZ_IMAGE}
                          alt={displayBiz.businessName}
                          width={88}
                          height={88}
                          decoding="async"
                          className="w-20 h-20 sm:w-22 sm:h-22 rounded-xl object-cover shrink-0 border border-slate-200 dark:border-zinc-700 bg-slate-100 dark:bg-zinc-800"
                        />

                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center gap-2 min-w-0">
                            <h3
                              title={displayBiz.businessName}
                              className="font-bold text-black dark:text-white text-sm sm:text-base kbelia-clamp-2 kbelia-trim"
                            >
                              {displayBiz.businessName}
                            </h3>
                            {biz.ssmNumber ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700 shrink-0">
                                <ShieldCheck className="w-3 h-3" />
                                <span>
                                  <span className="kbelia-acro">SSM</span> {isEn ? 'Verified' : 'Sah'}
                                </span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-bold bg-slate-100 dark:bg-zinc-800 text-black dark:text-white border border-slate-200 dark:border-zinc-700 shrink-0">
                                {isEn ? 'Active' : 'Aktif'}
                              </span>
                            )}
                          </div>

                          <p className="text-sm text-black/70 dark:text-white/75 truncate tabular-nums kbelia-prose">
                            <AcronymText
                              text={`${displayCat} · ${localizeDistrict(biz.district, language)}, Kelantan${
                                displayBiz.tagline ? ` · ${displayBiz.tagline}` : ''
                              }`}
                            />
                          </p>

                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-black/60 dark:text-white/65 tabular-nums">
                            <span className="inline-flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5 shrink-0 opacity-75" />
                              <span>
                                {biz.businessHours ||
                                  (isEn ? 'Daily: 9:00 AM - 10:00 PM' : 'Setiap Hari: 9:00 PG - 10:00 MLM')}
                              </span>
                            </span>
                            <span className="inline-flex items-center gap-1 font-semibold">
                              <Package className="w-3.5 h-3.5 shrink-0 opacity-75" />
                              <span>
                                {bizProducts.length} {isEn ? 'Products' : 'Produk'}
                              </span>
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
                          onClick={() => onSelectBusiness(biz)}
                          className={`py-2 px-3.5 text-sm inline-flex items-center gap-1.5 shadow-xs ${roleTheme.primaryButtonClass}`}
                        >
                          <span>{isEn ? 'Catalog' : 'Katalog'}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>

                        <a
                          href={waLink}
                          target={cleanPhone ? '_blank' : undefined}
                          rel={cleanPhone ? 'noopener noreferrer' : undefined}
                          onClick={(e) => {
                            if (!cleanPhone) {
                              e.preventDefault();
                              showToast(
                                isEn
                                  ? 'This business has not added a WhatsApp number yet.'
                                  : 'Perniagaan ini belum mendaftarkan nombor WhatsApp.',
                                'warning'
                              );
                            }
                          }}
                          title={isEn ? 'Direct WhatsApp' : 'WhatsApp Terus'}
                          className={roleTheme.iconButtonClass}
                        >
                          <MessageCircle className="w-4 h-4" />
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <PaginationBar
              currentPage={pagination.currentPage}
              totalItems={pagination.totalItems}
              itemsPerPage={ITEMS_PER_PAGE}
              onPageChange={pagination.setCurrentPage}
              itemLabel={isEn ? 'businesses' : 'perniagaan'}
            />
          </>
        )}
      </div>
    </div>
  );
};
