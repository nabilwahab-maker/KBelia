import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Columns2,
  Rows3,
  ChevronLeft,
  ChevronRight,
  X,
  Check,
  Minus,
  Download,
  Loader2
} from 'lucide-react';
import { DashboardRole, getRoleTheme } from '../utils/roleTheme';
import { useLanguage } from '../context/LanguageContext';

export type ListViewMode = 'split' | 'compact';

const VIEW_MODE_STORAGE_PREFIX = 'kbelia_list_view_mode_v1_';

export function useListViewMode(
  storageKey: string,
  defaultMode: ListViewMode = 'split'
): [ListViewMode, (mode: ListViewMode) => void] {
  const [mode, setModeState] = useState<ListViewMode>(() => {
    if (typeof window === 'undefined') return defaultMode;
    try {
      const saved = localStorage.getItem(`${VIEW_MODE_STORAGE_PREFIX}${storageKey}`);
      if (saved === 'split' || saved === 'compact') return saved;
    } catch {
      // ignore storage errors
    }
    return defaultMode;
  });

  const setMode = useCallback(
    (next: ListViewMode) => {
      setModeState(next);
      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem(`${VIEW_MODE_STORAGE_PREFIX}${storageKey}`, next);
        } catch {
          // ignore storage errors
        }
      }
    },
    [storageKey]
  );

  return [mode, setMode];
}

export function useBulkSelection<T>(
  allFilteredItems: T[],
  pageItems: T[],
  getId: (item: T) => string,
  resetDeps: unknown[] = []
) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    setSelectedIds(new Set());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, resetDeps);

  const validFilteredIdSet = useMemo(
    () => new Set(allFilteredItems.map(getId)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [allFilteredItems]
  );

  const effectiveSelectedIds = useMemo(() => {
    const next = new Set<string>();
    selectedIds.forEach((id) => {
      if (validFilteredIdSet.has(id)) next.add(id);
    });
    return next;
  }, [selectedIds, validFilteredIdSet]);

  const selectedItems = useMemo(
    () => allFilteredItems.filter((item) => effectiveSelectedIds.has(getId(item))),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [allFilteredItems, effectiveSelectedIds]
  );

  const pageIds = useMemo(() => pageItems.map(getId), [pageItems, getId]);
  const selectedOnPageCount = pageIds.filter((id) => effectiveSelectedIds.has(id)).length;
  const allPageSelected = pageIds.length > 0 && selectedOnPageCount === pageIds.length;
  const somePageSelected = selectedOnPageCount > 0 && !allPageSelected;
  const allFilteredSelected =
    allFilteredItems.length > 0 && effectiveSelectedIds.size === allFilteredItems.length;

  const isSelected = useCallback(
    (id: string) => effectiveSelectedIds.has(id),
    [effectiveSelectedIds]
  );

  const toggleOne = useCallback((id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const togglePage = useCallback(() => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (allPageSelected) {
        pageIds.forEach((id) => next.delete(id));
      } else {
        pageIds.forEach((id) => next.add(id));
      }
      return next;
    });
  }, [allPageSelected, pageIds]);

  const selectAllFiltered = useCallback(() => {
    setSelectedIds(new Set(allFilteredItems.map(getId)));
  }, [allFilteredItems, getId]);

  const clearSelection = useCallback(() => {
    setSelectedIds(new Set());
  }, []);

  return {
    selectedIds: effectiveSelectedIds,
    selectedItems,
    selectedCount: effectiveSelectedIds.size,
    allPageSelected,
    somePageSelected,
    allFilteredSelected,
    isSelected,
    toggleOne,
    togglePage,
    selectAllFiltered,
    clearSelection
  };
}

export async function runBulkChunked<T>(
  items: T[],
  worker: (item: T) => Promise<void>,
  chunkSize = 8
): Promise<{ succeeded: number; failed: number }> {
  let succeeded = 0;
  let failed = 0;
  for (let i = 0; i < items.length; i += chunkSize) {
    const slice = items.slice(i, i + chunkSize);
    const results = await Promise.allSettled(slice.map((item) => worker(item)));
    for (const r of results) {
      if (r.status === 'fulfilled') succeeded += 1;
      else failed += 1;
    }
  }
  return { succeeded, failed };
}

export function exportRowsToCsv(
  filename: string,
  headers: string[],
  rows: (string | number | boolean | null | undefined)[][]
): void {
  const escapeCell = (val: string | number | boolean | null | undefined) => {
    const raw = val === null || val === undefined ? '' : String(val);
    const safe = raw.replace(/\r?\n/g, ' ');
    if (/[",\n]/.test(safe)) {
      return `"${safe.replace(/"/g, '""')}"`;
    }
    return safe;
  };
  const csv = [
    headers.map(escapeCell).join(','),
    ...rows.map((row) => row.map(escapeCell).join(','))
  ].join('\n');

  const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

interface ListViewModeToggleProps {
  role: DashboardRole;
  mode: ListViewMode;
  onChange: (mode: ListViewMode) => void;
}

export const ListViewModeToggle: React.FC<ListViewModeToggleProps> = ({
  role,
  mode,
  onChange
}) => {
  const { language } = useLanguage();
  const isEn = language === 'en';
  const theme = getRoleTheme(role);

  return (
    <div
      role="group"
      aria-label={isEn ? 'List layout mode' : 'Mod paparan senarai'}
      className={`inline-flex items-center p-0.5 rounded-xl border shrink-0 min-h-[38px] ${theme.surfaceMutedClass} ${theme.dividerClass}`}
    >
      <button
        type="button"
        onClick={() => onChange('split')}
        aria-pressed={mode === 'split'}
        title={isEn ? 'Split view (with live side preview)' : 'Mod Split (dengan pratonton sisi kekal)'}
        className={`min-h-[32px] px-2.5 py-1 rounded-[10px] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
          mode === 'split'
            ? theme.segmentedActiveClass
            : 'text-slate-600 dark:text-stone-300 hover:text-slate-900 dark:hover:text-white'
        }`}
      >
        <Columns2 className="w-3.5 h-3.5 shrink-0" />
        <span className="hidden sm:inline">Split</span>
      </button>
      <button
        type="button"
        onClick={() => onChange('compact')}
        aria-pressed={mode === 'compact'}
        title={isEn ? 'Compact table view (bulk actions & side drawer)' : 'Mod Padat (tindakan pukal & laci sisi)'}
        className={`min-h-[32px] px-2.5 py-1 rounded-[10px] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
          mode === 'compact'
            ? theme.segmentedActiveClass
            : 'text-slate-600 dark:text-stone-300 hover:text-slate-900 dark:hover:text-white'
        }`}
      >
        <Rows3 className="w-3.5 h-3.5 shrink-0" />
        <span className="hidden sm:inline">{isEn ? 'Compact' : 'Padat'}</span>
      </button>
    </div>
  );
};

interface RowCheckboxProps {
  role: DashboardRole;
  checked: boolean;
  indeterminate?: boolean;
  onChange: () => void;
  ariaLabel: string;
}

export const RowCheckbox: React.FC<RowCheckboxProps> = ({
  role,
  checked,
  indeterminate = false,
  onChange,
  ariaLabel
}) => {
  const activeClass =
    role === 'admin'
      ? 'bg-[#9A5628] border-[#9A5628] text-white dark:bg-[#D98A4E] dark:border-[#D98A4E] dark:text-[#141312]'
      : role === 'mentor'
      ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white dark:bg-[#0EA5E9] dark:border-[#0EA5E9] dark:text-[#07111A]'
      : 'bg-[#0B6E52] border-[#0B6E52] text-white dark:bg-[#10B981] dark:border-[#10B981] dark:text-[#08120E]';

  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={indeterminate ? 'mixed' : checked}
      aria-label={ariaLabel}
      onClick={(e) => {
        e.stopPropagation();
        onChange();
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.stopPropagation();
        }
      }}
      className={`w-4.5 h-4.5 rounded-[5px] border inline-flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
        checked || indeterminate
          ? activeClass
          : 'border-slate-300 dark:border-stone-600 bg-white/80 dark:bg-black/30 hover:border-slate-500 dark:hover:border-stone-400'
      }`}
    >
      {indeterminate ? (
        <Minus className="w-3 h-3 stroke-[3]" />
      ) : checked ? (
        <Check className="w-3 h-3 stroke-[3]" />
      ) : null}
    </button>
  );
};

export interface BulkActionSpec {
  label: string;
  onClick: () => void;
  icon?: React.ReactNode;
  tone?: 'primary' | 'secondary' | 'danger';
  disabled?: boolean;
}

interface BulkActionBarProps {
  role: DashboardRole;
  selectedCount: number;
  totalFilteredCount: number;
  allPageSelected: boolean;
  allFilteredSelected: boolean;
  onSelectAllFiltered?: () => void;
  onClearSelection: () => void;
  actions: BulkActionSpec[];
  onExportCsv?: () => void;
  isProcessing?: boolean;
}

export const BulkActionBar: React.FC<BulkActionBarProps> = ({
  role,
  selectedCount,
  totalFilteredCount,
  allPageSelected,
  allFilteredSelected,
  onSelectAllFiltered,
  onClearSelection,
  actions,
  onExportCsv,
  isProcessing = false
}) => {
  const { language } = useLanguage();
  const isEn = language === 'en';

  if (selectedCount === 0) return null;

  const barClass =
    role === 'admin'
      ? 'bg-[#9A5628] text-white border-[#7D451F] dark:bg-[#2E2219] dark:text-[#F5EFE6] dark:border-[#D98A4E]/45'
      : role === 'mentor'
      ? 'bg-[#1D4ED8] text-white border-[#1E40AF] dark:bg-[#132238] dark:text-[#F1F6FA] dark:border-[#38BDF8]/45'
      : 'bg-[#0B6E52] text-white border-[#095A43] dark:bg-[#102920] dark:text-[#F4F1EA] dark:border-[#34D399]/45';

  return (
    <div
      role="region"
      aria-label={isEn ? 'Bulk actions' : 'Tindakan pukal'}
      className={`sticky top-2 z-20 px-4 py-2.5 rounded-xl border shadow-md flex flex-wrap items-center justify-between gap-2.5 transition-all ${barClass}`}
    >
      <div className="flex flex-wrap items-center gap-2.5 text-xs sm:text-sm font-semibold">
        {isProcessing && <Loader2 className="w-4 h-4 animate-spin shrink-0" />}
        <span className="tabular-nums">
          {isEn ? `${selectedCount} selected` : `${selectedCount} rekod dipilih`}
        </span>

        {allPageSelected && !allFilteredSelected && totalFilteredCount > selectedCount && onSelectAllFiltered && (
          <button
            type="button"
            disabled={isProcessing}
            onClick={onSelectAllFiltered}
            className="underline underline-offset-2 text-xs font-bold opacity-95 hover:opacity-100 cursor-pointer disabled:opacity-50"
          >
            {isEn
              ? `Select all ${totalFilteredCount} filtered`
              : `Pilih semua ${totalFilteredCount} hasil tapisan`}
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {actions.map((action, idx) => {
          const btnClass =
            action.tone === 'danger'
              ? 'bg-rose-600 hover:bg-rose-700 text-white border border-rose-500/70'
              : action.tone === 'primary'
              ? 'bg-white text-slate-900 hover:bg-slate-100 border border-white/80'
              : 'bg-white/15 hover:bg-white/25 text-white border border-white/25';

          return (
            <button
              key={`${action.label}-${idx}`}
              type="button"
              disabled={isProcessing || action.disabled}
              onClick={action.onClick}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors disabled:opacity-45 disabled:cursor-not-allowed ${btnClass}`}
            >
              {action.icon && <span className="shrink-0">{action.icon}</span>}
              <span>{action.label}</span>
            </button>
          );
        })}

        {onExportCsv && (
          <button
            type="button"
            disabled={isProcessing}
            onClick={onExportCsv}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap bg-white/15 hover:bg-white/25 text-white border border-white/25 cursor-pointer transition-colors disabled:opacity-45"
          >
            <Download className="w-3.5 h-3.5 shrink-0" />
            <span>CSV</span>
          </button>
        )}

        <button
          type="button"
          disabled={isProcessing}
          onClick={onClearSelection}
          aria-label={isEn ? 'Clear selection' : 'Batal pilihan'}
          className="px-2.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 bg-white/10 hover:bg-white/20 text-white/90 cursor-pointer transition-colors disabled:opacity-45"
        >
          <X className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">{isEn ? 'Clear' : 'Batal'}</span>
        </button>
      </div>
    </div>
  );
};

export interface CompactColumn<T> {
  id: string;
  header: string;
  align?: 'left' | 'right' | 'center';
  widthClass?: string;
  hideOnMobile?: boolean;
  hideBelowMd?: boolean;
  render: (item: T) => React.ReactNode;
}

interface CompactDataTableProps<T> {
  role: DashboardRole;
  items: T[];
  getId: (item: T) => string;
  columns: CompactColumn<T>[];
  selectedRowId?: string | null;
  onRowClick: (item: T) => void;
  selectable?: boolean;
  isChecked?: (id: string) => boolean;
  onToggleOne?: (id: string) => void;
  allPageSelected?: boolean;
  somePageSelected?: boolean;
  onTogglePage?: () => void;
  footer?: React.ReactNode;
  headerBanner?: React.ReactNode;
}

export function CompactDataTable<T>({
  role,
  items,
  getId,
  columns,
  selectedRowId,
  onRowClick,
  selectable = false,
  isChecked,
  onToggleOne,
  allPageSelected = false,
  somePageSelected = false,
  onTogglePage,
  footer,
  headerBanner
}: CompactDataTableProps<T>) {
  const { language } = useLanguage();
  const isEn = language === 'en';
  const theme = getRoleTheme(role);

  const activeRowBg =
    role === 'admin'
      ? 'bg-[#9A5628]/10 dark:bg-[#D98A4E]/15'
      : role === 'mentor'
      ? 'bg-[#1D4ED8]/10 dark:bg-[#3B82F6]/15'
      : 'bg-[#0B6E52]/10 dark:bg-[#10B981]/15';

  return (
    <div className={`rounded-2xl border backdrop-blur-xs overflow-hidden ${theme.surfaceClass}`}>
      {headerBanner}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className={`border-b text-[11px] font-semibold text-slate-600 dark:text-stone-400 ${theme.surfaceMutedClass} ${theme.dividerClass}`}>
              {selectable && onTogglePage && (
                <th className="w-10 pl-4 pr-2 py-2.5 align-middle">
                  <RowCheckbox
                    role={role}
                    checked={allPageSelected}
                    indeterminate={somePageSelected}
                    onChange={onTogglePage}
                    ariaLabel={isEn ? 'Select all rows on this page' : 'Pilih semua baris di muka ini'}
                  />
                </th>
              )}
              {columns.map((col) => (
                <th
                  key={col.id}
                  className={`px-3 py-2.5 whitespace-nowrap ${
                    col.align === 'right'
                      ? 'text-right'
                      : col.align === 'center'
                      ? 'text-center'
                      : 'text-left'
                  } ${col.widthClass || ''} ${col.hideOnMobile ? 'hidden sm:table-cell' : ''} ${
                    col.hideBelowMd ? 'hidden md:table-cell' : ''
                  }`}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className={`divide-y ${theme.dividerClass}`}>
            {items.map((item) => {
              const id = getId(item);
              const checked = isChecked ? isChecked(id) : false;
              const isActive = selectedRowId === id;

              return (
                <tr
                  key={id}
                  tabIndex={0}
                  onClick={() => onRowClick(item)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onRowClick(item);
                    }
                  }}
                  className={`h-11 cursor-pointer transition-colors ${
                    checked || isActive ? activeRowBg : theme.rowHoverClass
                  }`}
                >
                  {selectable && onToggleOne && (
                    <td
                      className="w-10 pl-4 pr-2 py-2 align-middle"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <RowCheckbox
                        role={role}
                        checked={checked}
                        onChange={() => onToggleOne(id)}
                        ariaLabel={isEn ? 'Select row' : 'Pilih baris'}
                      />
                    </td>
                  )}
                  {columns.map((col) => (
                    <td
                      key={col.id}
                      className={`px-3 py-2 align-middle text-xs sm:text-[13px] ${
                        col.align === 'right'
                          ? 'text-right tabular-nums'
                          : col.align === 'center'
                          ? 'text-center'
                          : 'text-left'
                      } ${col.widthClass || ''} ${col.hideOnMobile ? 'hidden sm:table-cell' : ''} ${
                        col.hideBelowMd ? 'hidden md:table-cell' : ''
                      }`}
                    >
                      {col.render(item)}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {footer}
    </div>
  );
}

interface SideDetailDrawerProps {
  role: DashboardRole;
  open: boolean;
  onClose: () => void;
  title?: string;
  positionIndex?: number;
  totalCount?: number;
  onPrev?: () => void;
  onNext?: () => void;
  canPrev?: boolean;
  canNext?: boolean;
  children: React.ReactNode;
}

export const SideDetailDrawer: React.FC<SideDetailDrawerProps> = ({
  role,
  open,
  onClose,
  title,
  positionIndex,
  totalCount,
  onPrev,
  onNext,
  canPrev = false,
  canNext = false,
  children
}) => {
  const { language } = useLanguage();
  const isEn = language === 'en';
  const theme = getRoleTheme(role);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open || typeof document === 'undefined') return null;

  const panelBg =
    role === 'admin'
      ? 'bg-[#FAF8F5] dark:bg-[#161412]'
      : role === 'mentor'
      ? 'bg-[#F7F8FB] dark:bg-[#0F141B]'
      : 'bg-[#FAF9F6] dark:bg-[#111815]';

  return createPortal(
    <div
      className="fixed inset-0 z-[70] flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={title || (isEn ? 'Record details' : 'Butiran rekod')}
    >
      <div
        className="fixed inset-0 bg-black/35 dark:bg-black/55 backdrop-blur-[1px] transition-opacity"
        onClick={onClose}
      />
      <aside
        className={`relative z-10 w-full max-w-2xl h-full flex flex-col border-l shadow-2xl overflow-hidden ${panelBg} ${theme.dividerClass}`}
      >
        <div
          className={`sticky top-0 z-20 px-4 py-3 border-b flex items-center justify-between gap-2 shrink-0 ${theme.topbarBgClass} ${theme.dividerClass}`}
        >
          <div className="flex items-center gap-2 min-w-0">
            {typeof positionIndex === 'number' && typeof totalCount === 'number' && totalCount > 0 && (
              <span className="text-xs font-semibold text-slate-600 dark:text-stone-400 tabular-nums whitespace-nowrap">
                {positionIndex + 1} / {totalCount}
              </span>
            )}
            {title && (
              <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-[#F5F2EC] truncate">
                {title}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {(onPrev || onNext) && (
              <div className="inline-flex items-center gap-1 mr-1">
                <button
                  type="button"
                  disabled={!canPrev}
                  onClick={onPrev}
                  aria-label={isEn ? 'Previous record' : 'Rekod sebelumnya'}
                  title={isEn ? 'Previous record' : 'Rekod sebelumnya'}
                  className={`w-8 h-8 rounded-lg inline-flex items-center justify-center border cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed transition-colors ${theme.secondaryButtonClass}`}
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  disabled={!canNext}
                  onClick={onNext}
                  aria-label={isEn ? 'Next record' : 'Rekod seterusnya'}
                  title={isEn ? 'Next record' : 'Rekod seterusnya'}
                  className={`w-8 h-8 rounded-lg inline-flex items-center justify-center border cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed transition-colors ${theme.secondaryButtonClass}`}
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
            <button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
              aria-label={isEn ? 'Close drawer' : 'Tutup laci sisi'}
              className={`w-8 h-8 rounded-lg inline-flex items-center justify-center border cursor-pointer transition-colors ${theme.secondaryButtonClass}`}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">{children}</div>
      </aside>
    </div>,
    document.body
  );
};
