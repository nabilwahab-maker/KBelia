import React, { useState, useMemo } from 'react';
import {
  Newspaper,
  ArrowRight,
  SlidersHorizontal,
  X,
  Pin,
  Eye,
  EyeOff,
  RotateCcw,
  Calendar
} from 'lucide-react';
import { NewsCategory, PortalNews } from '../types';
import { NEWS_CATEGORIES } from '../data/newsData';
import { AdminNewsManager } from './AdminNewsManager';
import { savePortalNewsRecord } from '../services/dataService';
import { showToast } from './ToastNotification';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { localizeNewsCategory, localizeNewsDisplay } from '../utils/i18nHelpers';
import { ReferenceTableToolbar } from './ReferenceTableKit';
import { PaginationBar, usePagination } from './PaginationBar';
import { ToolbarSortOption } from '../utils/sortUtils';
import { getDashboardRole, getRoleTheme } from '../utils/roleTheme';
import { AcronymText } from './TypographyPrimitives';
import { useModalDismiss } from '../hooks/useModalDismiss';
import { CardHeaderSvgEmblem } from './PortalSvgArtwork';
import { getCategoryFallbackImage, resolveMediaUrl } from '../utils/visualAssets';

interface NewsPageProps {
  newsItems: PortalNews[];
  onRefresh: () => void;
  onOpenAdminNewsTab?: () => void;
}

const NewsImage: React.FC<{
  src?: string;
  alt: string;
  className?: string;
}> = ({ src, alt, className = 'w-full h-full object-cover' }) => {
  const [failedStage, setFailedStage] = useState<0 | 1 | 2>(0);
  const primarySrc = src ? resolveMediaUrl(src) : '';
  const fallbackSrc = getCategoryFallbackImage('business');
  const resolvedSrc = failedStage === 0 && primarySrc ? primarySrc : fallbackSrc;

  if (!resolvedSrc || failedStage >= 2) {
    return (
      <div className="w-full h-full bg-gradient-to-br from-slate-100 via-amber-50 to-slate-200 dark:from-zinc-900 dark:via-zinc-800 dark:to-zinc-900 flex items-center justify-center p-4">
        <Newspaper className="w-8 h-8 text-black/45 dark:text-white/45" />
      </div>
    );
  }

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      width={800}
      height={450}
      loading="eager"
      decoding="sync"
      referrerPolicy="no-referrer"
      onError={() => setFailedStage((prev) => (prev === 0 && primarySrc && primarySrc !== fallbackSrc ? 1 : 2))}
      className={className}
    />
  );
};

export const NewsPage: React.FC<NewsPageProps> = ({
  newsItems,
  onRefresh,
  onOpenAdminNewsTab
}) => {
  const { isAdmin, isMentor } = useAuth();
  const { language } = useLanguage();
  const isEn = language === 'en';
  const dashboardRole = getDashboardRole(isAdmin, isMentor);
  const roleTheme = getRoleTheme(dashboardRole);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'Semua' | NewsCategory>('Semua');
  const [sortBy, setSortBy] = useState<'date_desc' | 'date_asc'>('date_desc');
  const [adminStatusView, setAdminStatusView] = useState<'all' | 'published' | 'draft'>('all');
  const [selectedArticle, setSelectedArticle] = useState<PortalNews | null>(null);
  const [showAdminManagerModal, setShowAdminManagerModal] = useState(false);

  const articleModalDismiss = useModalDismiss(Boolean(selectedArticle), () => setSelectedArticle(null));
  const adminManagerModalDismiss = useModalDismiss(
    showAdminManagerModal,
    () => setShowAdminManagerModal(false)
  );

  const getArticleTimestamp = (item: PortalNews) =>
    new Date(item.publishedAt || item.updatedAt || item.createdAt || 0).getTime() || 0;

  // Strict role-based visibility: non-admins ONLY see published news
  const roleScopedNews = useMemo(() => {
    const base = isAdmin
      ? newsItems.filter(item => adminStatusView === 'all' || item.status === adminStatusView)
      : newsItems.filter(item => item.status === 'published');

    return [...base]
      .sort((a, b) => {
        if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
        return getArticleTimestamp(b) - getArticleTimestamp(a);
      })
      .map(item => localizeNewsDisplay(item, language));
  }, [newsItems, isAdmin, adminStatusView, language]);

  // Top spotlight: pinned or newest as Main News, followed by 3 latest highlights
  const featuredArticle = useMemo(() => roleScopedNews[0] || null, [roleScopedNews]);
  const highlightArticles = useMemo(() => roleScopedNews.slice(1, 4), [roleScopedNews]);

  const sortOptions: ToolbarSortOption[] = [
    { value: 'date_desc', label: isEn ? 'Date (Newest First)' : 'Tarikh (Terbaru Dahulu)' },
    { value: 'date_asc', label: isEn ? 'Date (Oldest First)' : 'Tarikh (Terlama Dahulu)' }
  ];

  const filteredNews = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const matched = roleScopedNews.filter(item => {
      if (selectedCategory !== 'Semua' && item.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.content.toLowerCase().includes(q)
      );
    });

    return [...matched].sort((a, b) => {
      const diff = getArticleTimestamp(a) - getArticleTimestamp(b);
      return sortBy === 'date_asc' ? diff : -diff;
    });
  }, [roleScopedNews, selectedCategory, searchQuery, sortBy]);

  const pagination = usePagination(filteredNews, 7, [
    searchQuery,
    selectedCategory,
    adminStatusView,
    sortBy,
    filteredNews.length
  ]);

  const activeFilterCount =
    (selectedCategory !== 'Semua' ? 1 : 0) +
    (sortBy !== 'date_desc' ? 1 : 0) +
    (isAdmin && adminStatusView !== 'all' ? 1 : 0);

  const formatReadableDate = (iso?: string) => {
    if (!iso) return isEn ? 'Unpublished Draft' : 'Draf Belum Disiar';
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

  const handleAdminQuickStatusToggle = async (e: React.MouseEvent, item: PortalNews) => {
    e.stopPropagation();
    if (!isAdmin) return;
    const nextStatus = item.status === 'published' ? 'draft' : 'published';
    try {
      const rawItem = newsItems.find(n => n.id === item.id) || item;
      await savePortalNewsRecord({ ...rawItem, status: nextStatus });
      showToast(
        nextStatus === 'published'
          ? isEn
            ? 'News published to all users.'
            : 'Berita disiarkan kepada semua pengguna.'
          : isEn
          ? 'News moved to Draft.'
          : 'Berita dipindahkan ke Draf.',
        'success'
      );
      onRefresh();
    } catch {
      showToast(isEn ? 'Failed to update news status.' : 'Gagal menukar status berita.', 'error');
    }
  };

  const handleAdminQuickPinToggle = async (e: React.MouseEvent, item: PortalNews) => {
    e.stopPropagation();
    if (!isAdmin) return;
    try {
      const rawItem = newsItems.find(n => n.id === item.id) || item;
      await savePortalNewsRecord({ ...rawItem, isPinned: !item.isPinned });
      showToast(
        !item.isPinned
          ? isEn
            ? 'News pinned as main headline.'
            : 'Berita dipin sebagai sorotan utama.'
          : isEn
          ? 'News unpinned.'
          : 'Berita dinyahpin.',
        'info'
      );
      onRefresh();
    } catch {
      showToast(isEn ? 'Failed to update pin status.' : 'Gagal mengubah status pin.', 'error');
    }
  };

  return (
    <div className="w-full space-y-4 animate-dashboard-tab">
      {/* Slim Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <CardHeaderSvgEmblem kind="newsBulletin" role={dashboardRole} className="w-10 h-10" />
          <div className="min-w-0">
            <h1 className="font-display text-xl sm:text-2xl font-extrabold text-black dark:text-white tracking-tight kbelia-trim">
              {isEn ? 'News & Announcements' : 'Berita & Pengumuman'}
            </h1>
            <p className="text-xs sm:text-sm text-black/65 dark:text-white/70 mt-0.5 truncate">
              {isEn
                ? 'Official portal announcements, youth grant updates, and Kelantan entrepreneurship highlights.'
                : 'Pengumuman rasmi terkini, makluman geran belia dan sorotan keusahawanan Negeri Kelantan.'}
            </p>
          </div>
        </div>

        {isAdmin && (
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              id="btn-news-open-admin-manager"
              type="button"
              onClick={() => setShowAdminManagerModal(true)}
              className={`px-3.5 py-2 text-xs sm:text-sm inline-flex items-center gap-1.5 shadow-xs ${roleTheme.primaryButtonClass}`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>{isEn ? 'Manage' : 'Urus Berita'}</span>
            </button>
            {onOpenAdminNewsTab && (
              <button
                type="button"
                onClick={onOpenAdminNewsTab}
                className={`px-3 py-2 text-xs sm:text-sm inline-flex items-center gap-1.5 ${roleTheme.secondaryButtonClass}`}
              >
                <span>Dashboard</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* 1. Sorotan Utama Kompak & 2. 3 Kad Sorotan Berita Terkini */}
      {featuredArticle && (
        <div className="space-y-3">
          {/* Compact Horizontal Spotlight */}
          <article
            style={{ '--stagger': 0 } as React.CSSProperties}
            onClick={() => setSelectedArticle(featuredArticle)}
            className="animate-dashboard-card group relative rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 hover:border-blue-400/80 dark:hover:border-blue-500/70 overflow-hidden shadow-2xs transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md cursor-pointer"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
              <div className="lg:col-span-4 relative h-40 sm:h-44 lg:h-auto lg:min-h-[164px] lg:max-h-[188px] bg-slate-100 dark:bg-zinc-800 overflow-hidden">
                <NewsImage
                  src={featuredArticle.imageUrl}
                  alt={featuredArticle.title}
                  className="kbelia-motion-ken-burns-soft w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                />
              </div>

              <div className="lg:col-span-8 p-3.5 sm:p-4 flex flex-col justify-between gap-2.5">
                <div className="space-y-1.5">
                  <div className={`flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs font-semibold tabular-nums ${roleTheme.accentTextClass}`}>
                    <span className="kbelia-small-caps">
                      {featuredArticle.isPinned
                        ? isEn
                          ? 'Pinned'
                          : 'Utama'
                        : isEn
                        ? 'Top Story'
                        : 'Sorotan'}
                    </span>
                    <span className="text-black/30 dark:text-white/30" aria-hidden="true">·</span>
                    <span>{localizeNewsCategory(featuredArticle.category, language)}</span>
                    <span className="text-black/30 dark:text-white/30" aria-hidden="true">·</span>
                    <span className="text-black/65 dark:text-white/70">
                      {formatReadableDate(featuredArticle.publishedAt || featuredArticle.updatedAt)}
                    </span>
                    {isAdmin && featuredArticle.status === 'draft' && (
                      <>
                        <span className="text-black/30 dark:text-white/30" aria-hidden="true">·</span>
                        <span className="text-amber-700 dark:text-amber-400">{isEn ? 'Draft' : 'Draf'}</span>
                      </>
                    )}
                  </div>

                  <h2
                    title={featuredArticle.title}
                    className="font-display text-base sm:text-lg font-extrabold text-black dark:text-white leading-snug tracking-tight kbelia-clamp-2 kbelia-trim"
                  >
                    <AcronymText text={featuredArticle.title} />
                  </h2>

                  <p className="text-xs sm:text-sm text-black/70 dark:text-white/75 leading-relaxed line-clamp-2 kbelia-prose">
                    <AcronymText text={featuredArticle.summary} />
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-zinc-800">
                  <span className={`py-1.5 px-3.5 text-xs sm:text-sm inline-flex items-center gap-1.5 ${roleTheme.primaryButtonClass}`}>
                    <span>{isEn ? 'Read Article' : 'Baca Artikel'}</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>

                  {isAdmin && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={(e) => handleAdminQuickPinToggle(e, featuredArticle)}
                        className={roleTheme.compactSecondaryButtonClass}
                      >
                        <Pin className="w-3.5 h-3.5" />
                        <span>{featuredArticle.isPinned ? (isEn ? 'Unpin' : 'Nyahpin') : 'Pin'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={(e) => handleAdminQuickStatusToggle(e, featuredArticle)}
                        className={roleTheme.compactSecondaryButtonClass}
                      >
                        {featuredArticle.status === 'published' ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                        <span>
                          {featuredArticle.status === 'published'
                            ? isEn
                              ? 'Published'
                              : 'Siar'
                            : isEn
                            ? 'Draft'
                            : 'Draf'}
                        </span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </article>

          {/* 3 Kad Sorotan Berita Terkini (Kompak) */}
          {highlightArticles.length > 0 && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2 px-0.5">
                <h2 className="text-base sm:text-lg font-extrabold text-black dark:text-white tracking-tight">
                  {isEn ? 'Latest News Highlights' : 'Sorotan Berita Terkini'}
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-stretch">
                {highlightArticles.map((article, idx) => (
                  <article
                    key={article.id}
                    style={{ '--stagger': idx + 1 } as React.CSSProperties}
                    onClick={() => setSelectedArticle(article)}
                    className="animate-dashboard-card group relative flex flex-col justify-between rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 hover:border-blue-400/80 dark:hover:border-blue-500/70 shadow-2xs overflow-hidden transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md cursor-pointer"
                  >
                    <div className="relative h-32 sm:h-36 overflow-hidden bg-slate-100 dark:bg-zinc-800 border-b border-slate-100 dark:border-zinc-800">
                      <NewsImage
                        src={article.imageUrl}
                        alt={article.title}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </div>

                    <div className="p-3.5 flex-1 flex flex-col justify-between gap-2.5">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs font-semibold text-black/65 dark:text-white/70 tabular-nums">
                          <span className={roleTheme.accentTextClass}>
                            {localizeNewsCategory(article.category, language)}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{formatReadableDate(article.publishedAt || article.updatedAt)}</span>
                          {isAdmin && article.status === 'draft' && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-amber-700 dark:text-amber-400">{isEn ? 'Draft' : 'Draf'}</span>
                            </>
                          )}
                        </div>

                        <h3
                          title={article.title}
                          className="text-[0.9375rem] font-bold text-black dark:text-white leading-snug kbelia-clamp-2 kbelia-trim"
                        >
                          <AcronymText text={article.title} />
                        </h3>

                        <p className="text-xs sm:text-[0.8125rem] text-black/70 dark:text-white/75 leading-relaxed kbelia-clamp-2 kbelia-prose">
                          <AcronymText text={article.summary} />
                        </p>
                      </div>

                      <div className="pt-2.5 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between gap-2">
                        <span className={`text-xs sm:text-sm font-bold inline-flex items-center gap-1 whitespace-nowrap ${roleTheme.accentTextClass}`}>
                          <span>{isEn ? 'Read' : 'Baca'}</span>
                          <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                        </span>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Direktori Penuh Berita dengan Bar Carian & Butang Penapis Bersepadu */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-700 shadow-2xs overflow-visible">
        <ReferenceTableToolbar
          searchValue={searchQuery}
          onSearchChange={setSearchQuery}
          searchPlaceholder={isEn ? 'Search headline or summary...' : 'Cari tajuk berita atau ringkasan...'}
          filterCount={activeFilterCount}
          onResetFilters={() => {
            setSelectedCategory('Semua');
            setSortBy('date_desc');
            setAdminStatusView('all');
          }}
          sortOptions={sortOptions}
          sortValue={sortBy}
          onSortChange={(val) => setSortBy(val === 'date_asc' ? 'date_asc' : 'date_desc')}
          sortLabel={isEn ? 'Sort by Date' : 'Susun Mengikut Tarikh'}
          rightSlot={
            isAdmin ? (
              <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-zinc-950 rounded-xl border border-slate-200 dark:border-zinc-700">
                {([
                  { id: 'all', label: isEn ? 'All' : 'Semua' },
                  { id: 'published', label: isEn ? 'Published' : 'Siar' },
                  { id: 'draft', label: isEn ? 'Draft' : 'Draf' }
                ] as const).map(opt => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setAdminStatusView(opt.id)}
                    className={`px-2.5 py-1 rounded-xl text-[0.8125rem] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      adminStatusView === opt.id
                        ? roleTheme.segmentedActiveClass
                        : 'text-black/70 dark:text-white/75 hover:text-black dark:hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            ) : undefined
          }
          filterContent={
            <div>
              <label className="block text-[0.8125rem] font-bold text-black/70 dark:text-white/75 mb-1.5">
                {isEn ? 'News Category' : 'Kategori Berita'}
              </label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value as 'Semua' | NewsCategory)}
                className="w-full px-3 py-2 rounded-xl text-sm bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-700 text-black dark:text-white cursor-pointer"
              >
                <option value="Semua">{isEn ? 'All Categories' : 'Semua Kategori'}</option>
                {NEWS_CATEGORIES.map(cat => (
                  <option key={cat} value={cat}>
                    {localizeNewsCategory(cat, language)}
                  </option>
                ))}
              </select>
            </div>
          }
        />

        {filteredNews.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <Newspaper className="w-10 h-10 text-black/35 dark:text-white/35 mx-auto" />
            <h3 className="text-base font-bold text-black dark:text-white">
              {isEn ? 'No matching news found' : 'Tiada berita yang sepadan ditemui'}
            </h3>
            <p className="text-[0.9375rem] text-black/70 dark:text-white/75 max-w-md mx-auto leading-relaxed">
              {searchQuery || selectedCategory !== 'Semua'
                ? isEn
                  ? 'Try changing your search keywords or selecting a different news category.'
                  : 'Cuba tukar kata kunci carian atau pilih kategori berita yang lain.'
                : isEn
                ? 'No official news articles have been published by Admin yet.'
                : 'Belum ada berita rasmi yang disiarkan oleh pihak Pentadbir buat masa ini.'}
            </p>
            {(searchQuery || selectedCategory !== 'Semua' || adminStatusView !== 'all' || sortBy !== 'date_desc') && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('Semua');
                  setAdminStatusView('all');
                  setSortBy('date_desc');
                }}
                className={roleTheme.compactPrimaryButtonClass}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{isEn ? 'Reset' : 'Reset'}</span>
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="flex flex-col divide-y divide-slate-200 dark:divide-zinc-700">
              {pagination.paginatedItems.map(article => (
                <article
                  key={article.id}
                  onClick={() => setSelectedArticle(article)}
                  className="kbelia-table-row p-3.5 sm:px-5 sm:py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 cursor-pointer"
                >
                  <div className="flex items-center gap-3.5 min-w-0 flex-1">
                    <div className="w-16 h-16 rounded-lg bg-slate-100 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 overflow-hidden shrink-0">
                      <NewsImage
                        src={article.imageUrl}
                        alt={article.title}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center gap-2 min-w-0">
                        <h3
                          title={article.title}
                          className="text-sm sm:text-base font-bold text-black dark:text-white kbelia-clamp-2 kbelia-trim"
                        >
                          <AcronymText text={article.title} />
                        </h3>
                        {article.isPinned && (
                          <span className="text-[0.8125rem] font-bold text-amber-700 dark:text-amber-400 shrink-0">
                            · {isEn ? 'Pinned' : 'Utama'}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-black/70 dark:text-white/75 truncate tabular-nums">
                        <span className={`font-semibold ${roleTheme.accentTextClass}`}>
                          {localizeNewsCategory(article.category, language)}
                        </span>
                        <span aria-hidden="true"> · </span>
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3 h-3 inline" />
                          {formatReadableDate(article.publishedAt || article.updatedAt)}
                        </span>
                        {isAdmin && article.status === 'draft' && (
                          <>
                            <span aria-hidden="true"> · </span>
                            <span className="font-semibold text-amber-700 dark:text-amber-400">
                              {isEn ? 'Draft' : 'Draf'}
                            </span>
                          </>
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                    {isAdmin && (
                      <>
                        <button
                          type="button"
                          onClick={(e) => handleAdminQuickPinToggle(e, article)}
                          className={roleTheme.iconButtonClass}
                          title={
                            article.isPinned
                              ? isEn
                                ? 'Unpin News'
                                : 'Nyahpin Berita'
                              : isEn
                              ? 'Pin Headline'
                              : 'Pin Berita Utama'
                          }
                        >
                          <Pin className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => handleAdminQuickStatusToggle(e, article)}
                          className={roleTheme.iconButtonClass}
                          title={
                            article.status === 'published'
                              ? isEn
                                ? 'Move to Draft'
                                : 'Tukar kepada Draf'
                              : isEn
                              ? 'Publish News'
                              : 'Siarkan Berita'
                          }
                        >
                          {article.status === 'published' ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                        </button>
                      </>
                    )}
                    <span className={roleTheme.compactPrimaryButtonClass}>
                      <span>{isEn ? 'Read' : 'Baca'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </article>
              ))}
            </div>

            <PaginationBar
              currentPage={pagination.currentPage}
              totalItems={pagination.totalItems}
              itemsPerPage={7}
              onPageChange={pagination.setCurrentPage}
              itemLabel={isEn ? 'articles' : 'berita'}
            />
          </>
        )}
      </div>

      {/* Full Article Reader Modal */}
      {selectedArticle && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-xs animate-in fade-in duration-150"
          role="dialog"
          aria-modal="true"
          onClick={articleModalDismiss.handleBackdropClick}
        >
          <div
            className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-zinc-900 border border-slate-300 dark:border-zinc-600 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 px-5 sm:px-6 py-4 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-sm border-b border-slate-300 dark:border-zinc-600 flex items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2 text-sm text-black/70 dark:text-white/75 tabular-nums min-w-0">
                <span className="font-bold text-black dark:text-white/75">
                  {localizeNewsCategory(selectedArticle.category, language)}
                </span>
                <span aria-hidden="true">·</span>
                <span>{formatReadableDate(selectedArticle.publishedAt || selectedArticle.updatedAt)}</span>
                {selectedArticle.status === 'draft' && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-bold text-black dark:text-white/75">
                      {isEn ? 'Admin Draft' : 'Draf Admin'}
                    </span>
                  </>
                )}
              </div>

              <button
                type="button"
                onClick={() => setSelectedArticle(null)}
                className="p-2 rounded-xl border border-slate-300 dark:border-zinc-600 text-black/70 dark:text-white hover:bg-slate-100 dark:hover:bg-zinc-800 cursor-pointer shrink-0"
                aria-label={isEn ? 'Close article' : 'Tutup artikel'}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 sm:p-8 space-y-6">
              <div className="space-y-2.5">
                <h2 className="font-display text-fluid-title font-black text-black dark:text-white tracking-tight text-balance kbelia-trim">
                  <AcronymText text={selectedArticle.title} />
                </h2>
              </div>

              <div className="aspect-16/9 rounded-xl overflow-hidden bg-slate-100 dark:bg-zinc-800 border border-slate-300 dark:border-zinc-600">
                <NewsImage src={selectedArticle.imageUrl} alt={selectedArticle.title} />
              </div>

              <p className="text-sm sm:text-base font-semibold text-black dark:text-white leading-relaxed border-b border-slate-300 dark:border-zinc-600 pb-5 kbelia-prose">
                <AcronymText text={selectedArticle.summary} />
              </p>

              <div className="space-y-4 text-sm text-black dark:text-white leading-relaxed kbelia-prose">
                {selectedArticle.content.split(/\n\s*\n/).map((para, idx) => (
                  <p key={idx} className="whitespace-pre-line">
                    <AcronymText text={para} />
                  </p>
                ))}
              </div>
            </div>

            <div className="px-5 sm:px-8 py-4 border-t border-slate-300 dark:border-zinc-600 bg-slate-50 dark:bg-zinc-950 flex flex-wrap items-center justify-between gap-3">
              {isAdmin ? (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedArticle(null);
                    setShowAdminManagerModal(true);
                  }}
                  className={`px-4 py-2 text-sm ${roleTheme.secondaryButtonClass}`}
                >
                  {isEn ? 'Manage' : 'Urus'}
                </button>
              ) : (
                <span className="text-sm text-black/70 dark:text-white/75">
                  {isEn ? 'Official K-Belia Kelantan Portal Announcement' : 'Pengumuman rasmi Portal K-Belia Negeri Kelantan'}
                </span>
              )}

              <button
                type="button"
                onClick={() => setSelectedArticle(null)}
                className={`px-5 py-2 text-sm ${roleTheme.primaryButtonClass}`}
              >
                {isEn ? 'Close' : 'Tutup'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Admin Direct News Management Modal */}
      {isAdmin && showAdminManagerModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-xs animate-in fade-in duration-150"
          role="dialog"
          aria-modal="true"
          onClick={adminManagerModalDismiss.handleBackdropClick}
        >
          <div
            className="w-full max-w-5xl max-h-[90vh] overflow-y-auto rounded-2xl bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-600 shadow-2xl p-4 sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <span className="text-[0.8125rem] kbelia-small-caps text-black/70 dark:text-white/75">
                {isEn ? 'Direct News Management (Admin)' : 'Pengurusan Berita Langsung (Admin)'}
              </span>
              <button
                type="button"
                onClick={() => setShowAdminManagerModal(false)}
                className="p-2 rounded-xl bg-white dark:bg-zinc-900 border border-slate-300 dark:border-zinc-600 text-black dark:text-white hover:bg-slate-100 dark:hover:bg-zinc-800 cursor-pointer"
                aria-label={isEn ? 'Close news manager' : 'Tutup pengurusan berita'}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <AdminNewsManager
              newsItems={newsItems}
              onRefresh={onRefresh}
              compactHeader={true}
            />
          </div>
        </div>
      )}
    </div>
  );
};
