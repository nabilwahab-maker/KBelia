import React, { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { Tooltip } from './MotionPrimitives';

export const DEFAULT_PAGE_SIZE_OPTIONS = [7, 10, 25, 50, 100];

const PAGE_SIZE_STORAGE_PREFIX = 'kbelia_page_size_v1_';

function readSavedPageSize(storageKey: string | undefined, fallback: number): number {
  if (!storageKey || typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(`${PAGE_SIZE_STORAGE_PREFIX}${storageKey}`);
    const parsed = raw ? parseInt(raw, 10) : NaN;
    if (Number.isFinite(parsed) && parsed >= 1 && parsed <= 200) {
      return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return fallback;
}

export const usePagination = <T,>(
  items: T[],
  itemsPerPage = 5,
  resetDeps: unknown[] = [],
  storageKey?: string
) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSizeState] = useState<number>(() =>
    readSavedPageSize(storageKey, itemsPerPage)
  );

  useEffect(() => {
    if (!storageKey) {
      setPageSizeState(itemsPerPage);
    }
  }, [itemsPerPage, storageKey]);

  const setPageSize = useCallback(
    (nextSize: number) => {
      const safe = Math.max(1, Math.min(200, Math.round(nextSize) || itemsPerPage));
      setPageSizeState(safe);
      setCurrentPage(1);
      if (storageKey && typeof window !== 'undefined') {
        try {
          localStorage.setItem(`${PAGE_SIZE_STORAGE_PREFIX}${storageKey}`, String(safe));
        } catch {
          // ignore storage errors
        }
      }
    },
    [itemsPerPage, storageKey]
  );

  const effectiveSize = storageKey ? pageSize : pageSize || itemsPerPage;
  const totalPages = Math.max(1, Math.ceil(items.length / effectiveSize));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);

  useEffect(() => {
    setCurrentPage(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, resetDeps);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const startIndex = (safePage - 1) * effectiveSize;
  const paginatedItems = items.slice(startIndex, startIndex + effectiveSize);

  return {
    currentPage: safePage,
    setCurrentPage,
    pageSize: effectiveSize,
    setPageSize,
    totalPages,
    totalItems: items.length,
    paginatedItems
  };
};

interface PaginationBarProps {
  currentPage: number;
  totalItems: number;
  itemsPerPage?: number;
  onPageChange: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
  pageSizeOptions?: number[];
  showRangeSummary?: boolean;
  showJumpToPage?: boolean;
  itemLabel?: string;
  accent?: 'teal' | 'blue' | 'rose' | 'amber';
  variant?: 'default' | 'compact';
}

export const PaginationBar: React.FC<PaginationBarProps> = ({
  currentPage,
  totalItems,
  itemsPerPage = 5,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = DEFAULT_PAGE_SIZE_OPTIONS,
  showRangeSummary = true,
  showJumpToPage = true,
  itemLabel,
  accent,
  variant = 'compact'
}) => {
  const { isAdmin, isMentor } = useAuth();
  const { language } = useLanguage();
  const isEn = language === 'en';
  const [jumpInput, setJumpInput] = useState('');

  const safeSize = Math.max(1, itemsPerPage);
  const totalPages = Math.max(1, Math.ceil(totalItems / safeSize));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);

  useEffect(() => {
    setJumpInput('');
  }, [safePage, totalPages]);

  if (totalItems === 0) {
    return null;
  }

  const startItem = (safePage - 1) * safeSize + 1;
  const endItem = Math.min(totalItems, safePage * safeSize);
  const resolvedItemLabel = itemLabel || (isEn ? 'records' : 'rekod');
  const resolvedAccent = accent || (isAdmin ? 'amber' : isMentor ? 'blue' : 'teal');

  const activeButtonClass =
    resolvedAccent === 'rose'
      ? 'bg-rose-600 text-white border-rose-600 dark:bg-rose-600 dark:border-rose-500'
      : resolvedAccent === 'amber'
      ? 'bg-[#9A5628] text-white border-[#9A5628] dark:bg-[#D98A4E] dark:text-[#141312] dark:border-[#D98A4E]'
      : resolvedAccent === 'blue'
      ? 'bg-[#1D4ED8] text-white border-[#1D4ED8] dark:bg-[#0EA5E9] dark:text-[#07111A] dark:border-[#0EA5E9]'
      : 'bg-[#0B6E52] text-white border-[#0B6E52] dark:bg-[#10B981] dark:text-[#08120E] dark:border-[#10B981]';

  const focusRingClass =
    resolvedAccent === 'amber'
      ? 'focus:border-[#9A5628] dark:focus:border-[#D98A4E]'
      : resolvedAccent === 'blue'
      ? 'focus:border-[#1D4ED8] dark:focus:border-[#38BDF8]'
      : resolvedAccent === 'rose'
      ? 'focus:border-rose-600 dark:focus:border-rose-400'
      : 'focus:border-[#0B6E52] dark:focus:border-[#34D399]';

  const normalizedOptions = Array.from(new Set([...pageSizeOptions, safeSize])).sort((a, b) => a - b);

  const handleJumpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseInt(jumpInput.trim(), 10);
    if (!Number.isFinite(parsed)) return;
    const target = Math.min(Math.max(1, parsed), totalPages);
    onPageChange(target);
    setJumpInput('');
  };

  const getPageNumbers = (): (number | 'ellipsis')[] => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, idx) => idx + 1);
    }
    const pages: (number | 'ellipsis')[] = [1];
    if (safePage > 3) pages.push('ellipsis');
    const start = Math.max(2, safePage - 1);
    const end = Math.min(totalPages - 1, safePage + 1);
    for (let i = start; i <= end; i += 1) {
      pages.push(i);
    }
    if (safePage < totalPages - 2) pages.push('ellipsis');
    pages.push(totalPages);
    return pages;
  };

  const rangeAndSizeBlock = (showRangeSummary || onPageSizeChange) && (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-slate-600 dark:text-stone-400">
      {showRangeSummary && (
        <span className="tabular-nums whitespace-nowrap">
          {isEn ? (
            <>
              Showing <strong className="font-semibold text-slate-900 dark:text-[#F5F3EE]">{startItem}–{endItem}</strong> of{' '}
              <strong className="font-semibold text-slate-900 dark:text-[#F5F3EE]">{totalItems}</strong> {resolvedItemLabel}
            </>
          ) : (
            <>
              <strong className="font-semibold text-slate-900 dark:text-[#F5F3EE]">{startItem}–{endItem}</strong> daripada{' '}
              <strong className="font-semibold text-slate-900 dark:text-[#F5F3EE]">{totalItems}</strong> {resolvedItemLabel}
            </>
          )}
        </span>
      )}

      {onPageSizeChange && (
        <label className="inline-flex items-center gap-1.5 whitespace-nowrap">
          <span className="text-slate-500 dark:text-stone-400">
            {isEn ? 'Rows:' : 'Baris:'}
          </span>
          <select
            value={safeSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
            aria-label={isEn ? 'Rows per page' : 'Bilangan baris setiap muka'}
            className={`px-2 py-1 rounded-lg text-xs font-semibold tabular-nums border border-slate-200/85 dark:border-white/15 bg-white/80 dark:bg-black/30 text-slate-900 dark:text-[#F5F3EE] cursor-pointer focus:outline-none ${focusRingClass}`}
          >
            {normalizedOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </label>
      )}
    </div>
  );

  const jumpForm = showJumpToPage && totalPages > 2 && (
    <form onSubmit={handleJumpSubmit} className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-stone-400 whitespace-nowrap">
      <span>{isEn ? 'Go to' : 'Pergi ke'}</span>
      <input
        type="number"
        min={1}
        max={totalPages}
        value={jumpInput}
        onChange={(e) => setJumpInput(e.target.value)}
        placeholder={String(safePage)}
        aria-label={isEn ? `Jump to page (1-${totalPages})` : `Lompat ke halaman (1-${totalPages})`}
        className={`w-12 px-1.5 py-1 rounded-lg text-xs font-semibold text-center tabular-nums border border-slate-200/85 dark:border-white/15 bg-white/80 dark:bg-black/30 text-slate-900 dark:text-[#F5F3EE] focus:outline-none ${focusRingClass}`}
      />
      <span className="tabular-nums text-slate-400 dark:text-stone-500">/ {totalPages}</span>
    </form>
  );

  if (variant === 'compact') {
    return (
      <div className="px-4 py-3 border-t border-slate-200/75 dark:border-white/10 flex flex-wrap items-center justify-between gap-2.5 rounded-b-2xl">
        {rangeAndSizeBlock}

        <div className="flex flex-wrap items-center gap-2.5 ml-auto">
          {jumpForm}

          <nav className="flex flex-wrap items-center gap-1" aria-label={isEn ? 'Page navigation' : 'Navigasi halaman'}>
            <Tooltip side="top" content={isEn ? 'Previous page' : 'Halaman sebelumnya'} disabled={safePage <= 1}>
              <button
                type="button"
                onClick={() => onPageChange(Math.max(1, safePage - 1))}
                disabled={safePage <= 1}
                aria-label={isEn ? 'Previous page' : 'Halaman sebelumnya'}
                className="kbelia-hit-target w-8 h-8 rounded-lg border border-slate-200/80 dark:border-white/12 bg-white/60 dark:bg-white/5 text-slate-800 dark:text-[#F5F3EE] hover:bg-slate-100/80 dark:hover:bg-white/10 disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center justify-center cursor-pointer transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            </Tooltip>

            {getPageNumbers().map((page, idx) =>
              page === 'ellipsis' ? (
                <span
                  key={`ellipsis-${idx}`}
                  className="px-1 text-xs text-slate-500 dark:text-stone-400 select-none"
                >
                  …
                </span>
              ) : (
                <button
                  key={page}
                  type="button"
                  onClick={() => onPageChange(page)}
                  aria-current={safePage === page ? 'page' : undefined}
                  className={`kbelia-hit-target min-w-[2rem] h-8 px-1.5 rounded-lg text-xs font-semibold border tabular-nums inline-flex items-center justify-center transition-colors cursor-pointer ${
                    safePage === page
                      ? `${activeButtonClass}`
                      : 'border-transparent bg-transparent text-slate-700 dark:text-stone-300 hover:bg-slate-100/70 dark:hover:bg-white/8'
                  }`}
                >
                  {page}
                </button>
              )
            )}

            <Tooltip side="top" content={isEn ? 'Next page' : 'Halaman seterusnya'} disabled={safePage >= totalPages}>
              <button
                type="button"
                onClick={() => onPageChange(Math.min(totalPages, safePage + 1))}
                disabled={safePage >= totalPages}
                aria-label={isEn ? 'Next page' : 'Halaman seterusnya'}
                className="kbelia-hit-target w-8 h-8 rounded-lg border border-slate-200/80 dark:border-white/12 bg-white/60 dark:bg-white/5 text-slate-800 dark:text-[#F5F3EE] hover:bg-slate-100/80 dark:hover:bg-white/10 disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center justify-center cursor-pointer transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </Tooltip>
          </nav>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-3 mt-3 border-t border-slate-200/75 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
      {rangeAndSizeBlock}

      <div className="flex flex-wrap items-center gap-2.5 ml-auto">
        {jumpForm}

        <nav className="flex flex-wrap items-center gap-1.5" aria-label={isEn ? 'Page navigation' : 'Navigasi halaman'}>
          <button
            type="button"
            onClick={() => onPageChange(Math.max(1, safePage - 1))}
            disabled={safePage <= 1}
            className="px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold border border-slate-200/80 dark:border-white/12 bg-white/60 dark:bg-white/5 text-slate-800 dark:text-[#F5F3EE] hover:bg-slate-100/80 dark:hover:bg-white/10 disabled:opacity-45 disabled:cursor-not-allowed inline-flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>{isEn ? 'Previous' : 'Sebelum'}</span>
          </button>

          {getPageNumbers().map((page, idx) =>
            page === 'ellipsis' ? (
              <span
                key={`ellipsis-${idx}`}
                className="px-1.5 text-sm text-slate-500 dark:text-stone-400 select-none"
              >
                …
              </span>
            ) : (
              <button
                key={page}
                type="button"
                onClick={() => onPageChange(page)}
                aria-current={safePage === page ? 'page' : undefined}
                className={`min-w-[2.125rem] px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold border tabular-nums transition-colors cursor-pointer ${
                  safePage === page
                    ? `${activeButtonClass}`
                    : 'border-slate-200/80 dark:border-white/12 bg-white/60 dark:bg-white/5 text-slate-800 dark:text-[#F5F3EE] hover:bg-slate-100/80 dark:hover:bg-white/10'
                }`}
              >
                {page}
              </button>
            )
          )}

          <button
            type="button"
            onClick={() => onPageChange(Math.min(totalPages, safePage + 1))}
            disabled={safePage >= totalPages}
            className="px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold border border-slate-200/80 dark:border-white/12 bg-white/60 dark:bg-white/5 text-slate-800 dark:text-[#F5F3EE] hover:bg-slate-100/80 dark:hover:bg-white/10 disabled:opacity-45 disabled:cursor-not-allowed inline-flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap"
          >
            <span>{isEn ? 'Next' : 'Seterusnya'}</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </nav>
      </div>
    </div>
  );
};
