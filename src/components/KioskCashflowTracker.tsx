import React, { useState, useEffect, useMemo } from 'react';
import {
  Save,
  Coins,
  Download,
  Plus,
  Search,
  Calendar,
  X,
  Trash2,
  FileText
} from 'lucide-react';
import { KioskDailySale } from '../types';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { localizeCashflowDisplay } from '../utils/i18nHelpers';
import { useConfirmDelete } from '../context/ConfirmDeleteContext';
import {
  getDeletedIds,
  saveCashflowRecord,
  deleteCashflowRecord,
  getSeededDemoCashflowRecords
} from '../services/dataService';
import { mergeUniqueById, subscribeCrossTabSync, subscribeDemoSyncCollection } from '../services/realtimeSync';
import { showToast } from './ToastNotification';
import { EditCashflowModal } from './EditCashflowModal';
import { PaginationBar, usePagination } from './PaginationBar';
import { exportSalesToExcel } from '../utils/excelExport';
import { downloadHtmlAsPdf } from '../utils/pdfGenerator';
import { escapeHtml } from '../utils/printUtils';
import { DEFAULT_SORT_VALUE, buildStandardSortOptions, sortRecords } from '../utils/sortUtils';
import { ModernDatePicker, addDaysIso, toLocalIsoDate } from './ModernDateTimePicker';
import { useAnimatedMetric } from '../hooks/useMotion';
import { useLongPressSelection } from '../hooks/useLongPressSelection';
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

interface KioskCashflowTrackerProps {
  kioskName?: string;
  records?: KioskDailySale[];
}

type SaleSortKey = 'date' | 'cashSales' | 'qrSales' | 'expenses' | 'net';
type SaleCategoryFilter = 'all' | 'cash' | 'qr';
type SaleAmountFilter = 'all' | 'under_100' | '100_300' | 'over_300';

const formatSaleDate = (dateStr?: string, lang: 'ms' | 'en' = 'ms'): string => {
  if (!dateStr) return '-';
  const parsed = new Date(`${dateStr.slice(0, 10)}T00:00:00`);
  if (isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString(lang === 'en' ? 'en-MY' : 'ms-MY', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
};

const formatMonthLabel = (ym: string, lang: 'ms' | 'en' = 'ms'): string => {
  if (ym === 'Semua') return lang === 'en' ? 'All Months' : 'Semua Bulan';
  const parsed = new Date(`${ym}-01T00:00:00`);
  if (isNaN(parsed.getTime())) return ym;
  return parsed.toLocaleDateString(lang === 'en' ? 'en-MY' : 'ms-MY', {
    month: 'long',
    year: 'numeric'
  });
};

export const KioskCashflowTracker: React.FC<KioskCashflowTrackerProps> = ({
  kioskName = 'Kiosk Kapsul K-Belia',
  records: externalRecords
}) => {
  const { language } = useLanguage();
  const isEn = language === 'en';
  const { user, isDemoSession } = useAuth();
  const { confirmDelete } = useConfirmDelete();
  const ownerId = user?.uid || 'guest';
  const storageKey = `kbelia_cashflow_records_${ownerId}`;

  const [salesRecords, setSalesRecords] = useState<KioskDailySale[]>([]);
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [cash, setCash] = useState('');
  const [qr, setQr] = useState('');
  const [expenses, setExpenses] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [editingRecord, setEditingRecord] = useState<KioskDailySale | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);

  // Reference Table UI states: Search, Filter Popover, Sort, Selection, Row Action Menu
  const [salesSearch, setSalesSearch] = useState('');
  const [monthFilter, setMonthFilter] = useState<string>('Semua');
  const [categoryFilter, setCategoryFilter] = useState<SaleCategoryFilter>('all');
  const [amountFilter, setAmountFilter] = useState<SaleAmountFilter>('all');
  const [sortBy, setSortBy] = useState<string>(DEFAULT_SORT_VALUE);
  const [sortConfig] = useState<{ key: SaleSortKey; dir: 'asc' | 'desc' }>({
    key: 'date',
    dir: 'desc'
  });
  const validSaleIds = useMemo(() => salesRecords.map((r) => r.id), [salesRecords]);
  const {
    isSelectionMode,
    selectedIds,
    exitSelectionMode,
    toggleRow: toggleSelectRow,
    removeId: removeSaleId,
    togglePage: toggleSelectPage,
    getRowHandlers: getSaleRowHandlers
  } = useLongPressSelection({
    scopeId: 'cashflow-sales',
    validIds: validSaleIds
  });
  const [selectedRecordId, setSelectedRecordId] = useState<string | null>(null);
  const [mobilePreviewOpen, setMobilePreviewOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [isBulkProcessing, setIsBulkProcessing] = useState(false);
  const [viewMode, setViewMode] = useListViewMode('belia_cashflow', 'split');

  useEffect(() => {
    let demoSyncItems: KioskDailySale[] = [];
    let demoDeletedIds: string[] = [];

    const loadAndMergeLocal = () => {
      try {
        const localItems = getSeededDemoCashflowRecords(ownerId, isDemoSession);
        const deleted = [...getDeletedIds(), ...demoDeletedIds];
        const scopedExternal = (externalRecords || []).filter(r => !r.ownerId || r.ownerId === ownerId);
        const scopedDemoSync = demoSyncItems.filter(r => !r.ownerId || r.ownerId === ownerId);
        const scopedLocal = localItems.filter(r => !r.ownerId || r.ownerId === ownerId);
        setSalesRecords(mergeUniqueById<KioskDailySale>([scopedExternal, scopedDemoSync, scopedLocal], deleted));
      } catch {
        setSalesRecords([]);
      }
    };

    loadAndMergeLocal();

    const handleSync = () => loadAndMergeLocal();
    window.addEventListener('kbelia_cashflow_updated', handleSync);
    const unsubCrossTab = subscribeCrossTabSync((entity) => {
      if (entity === 'all' || entity === 'cashflow' || entity === 'deleted') {
        loadAndMergeLocal();
      }
    });
    const unsubDemoSync = subscribeDemoSyncCollection<KioskDailySale>('cashflow', (items, delIds) => {
      demoSyncItems = items;
      demoDeletedIds = delIds;
      loadAndMergeLocal();
    });

    return () => {
      window.removeEventListener('kbelia_cashflow_updated', handleSync);
      unsubCrossTab();
      unsubDemoSync();
    };
  }, [ownerId, isDemoSession, externalRecords, storageKey]);

  // Selection synchronization is handled automatically by useLongPressSelection

  const availableMonths = useMemo(() => {
    const months = new Set<string>();
    salesRecords.forEach((r) => {
      if (r.date && r.date.length >= 7) {
        months.add(r.date.slice(0, 7));
      }
    });
    return ['Semua', ...Array.from(months).sort((a, b) => b.localeCompare(a))];
  }, [salesRecords]);

  const cashflowSortOptions = useMemo(
    () =>
      buildStandardSortOptions(
        [
          { value: 'date_desc', label: isEn ? 'Record Date (Newest)' : 'Tarikh Rekod (Terbaru)' },
          { value: 'date_asc', label: isEn ? 'Record Date (Oldest)' : 'Tarikh Rekod (Terlama)' },
          { value: 'net_desc', label: isEn ? 'Net Profit (Highest)' : 'Untung Bersih (Tertinggi)' },
          { value: 'total_desc', label: isEn ? 'Total Sales (Highest)' : 'Jumlah Jualan (Tertinggi)' }
        ],
        isEn,
        {
          asc: isEn ? 'Notes or Title (A - Z)' : 'Catatan atau Tajuk (A - Z)',
          desc: isEn ? 'Notes or Title (Z - A)' : 'Catatan atau Tajuk (Z - A)'
        }
      ),
    [isEn]
  );

  const filteredSortedSales = useMemo(() => {
    const q = salesSearch.trim().toLowerCase();
    const filtered = salesRecords.filter((r) => {
      const dailyTotal = r.cashSales + r.qrSales;
      const displayRecord = localizeCashflowDisplay(r, language);
      const matchesSearch =
        !q ||
        (r.date || '').toLowerCase().includes(q) ||
        formatSaleDate(r.date, language).toLowerCase().includes(q) ||
        (r.notes || '').toLowerCase().includes(q) ||
        (displayRecord.notes || '').toLowerCase().includes(q);
      const matchesMonth =
        monthFilter === 'Semua' || (r.date || '').startsWith(monthFilter);
      const matchesCategory =
        categoryFilter === 'all' ||
        (categoryFilter === 'cash' && r.cashSales > 0 && r.qrSales === 0) ||
        (categoryFilter === 'qr' && r.qrSales > 0 && r.cashSales === 0);
      const matchesAmount =
        amountFilter === 'all' ||
        (amountFilter === 'under_100' && dailyTotal < 100) ||
        (amountFilter === '100_300' && dailyTotal >= 100 && dailyTotal <= 300) ||
        (amountFilter === 'over_300' && dailyTotal > 300);
      return matchesSearch && matchesMonth && matchesCategory && matchesAmount;
    });

    if (sortBy === 'table_column') {
      const dirMult = sortConfig.dir === 'asc' ? 1 : -1;
      return [...filtered].sort((a, b) => {
        switch (sortConfig.key) {
          case 'cashSales':
            return (a.cashSales - b.cashSales) * dirMult;
          case 'qrSales':
            return (a.qrSales - b.qrSales) * dirMult;
          case 'expenses':
            return (a.expenses - b.expenses) * dirMult;
          case 'net': {
            const netA = (a.cashSales + a.qrSales) - a.expenses;
            const netB = (b.cashSales + b.qrSales) - b.expenses;
            return (netA - netB) * dirMult;
          }
          case 'date':
          default:
            return (a.date || '').localeCompare(b.date || '') * dirMult;
        }
      });
    }

    return sortRecords(filtered, {
      sortBy,
      getName: (r) => localizeCashflowDisplay(r, language).notes || formatSaleDate(r.date, language) || r.date || '',
      customCompare: (a, b, mode) => {
        if (mode === 'date_desc') return (b.date || '').localeCompare(a.date || '');
        if (mode === 'date_asc') return (a.date || '').localeCompare(b.date || '');
        if (mode === 'net_desc') {
          const netA = (a.cashSales + a.qrSales) - a.expenses;
          const netB = (b.cashSales + b.qrSales) - b.expenses;
          return netB - netA;
        }
        if (mode === 'total_desc') {
          return (b.cashSales + b.qrSales) - (a.cashSales + a.qrSales);
        }
        return null;
      }
    });
  }, [salesRecords, salesSearch, monthFilter, categoryFilter, amountFilter, sortBy, sortConfig, language]);

  const salesPagination = usePagination(
    filteredSortedSales,
    7,
    [
      salesRecords.length,
      salesSearch,
      monthFilter,
      categoryFilter,
      amountFilter,
      sortBy,
      sortConfig.key,
      sortConfig.dir
    ],
    'belia_cashflow'
  );

  const cashflowBulk = useBulkSelection(
    filteredSortedSales,
    salesPagination.paginatedItems,
    (r) => r.id,
    [salesSearch, monthFilter, categoryFilter, amountFilter, sortBy]
  );

  const activeFilterCount =
    (monthFilter !== 'Semua' ? 1 : 0) +
    (categoryFilter !== 'all' ? 1 : 0) +
    (amountFilter !== 'all' ? 1 : 0) +
    (sortBy !== DEFAULT_SORT_VALUE ? 1 : 0);

  const pageIds = salesPagination.paginatedItems.map((r) => r.id);
  const allPageSelected =
    pageIds.length > 0 && pageIds.every((id) => selectedIds.includes(id));

  const toggleSelectAllOnPage = () => {
    toggleSelectPage(pageIds);
  };

  const activeSale =
    filteredSortedSales.find((r) => r.id === selectedRecordId) ||
    salesPagination.paginatedItems[0] ||
    filteredSortedSales[0] ||
    null;

  const activeSaleIdx = activeSale
    ? filteredSortedSales.findIndex((r) => r.id === activeSale.id)
    : -1;

  const navigateSale = (nextIdx: number) => {
    const target = filteredSortedSales[nextIdx];
    if (!target) return;
    setSelectedRecordId(target.id);
    const targetPage = Math.floor(nextIdx / salesPagination.pageSize) + 1;
    if (targetPage !== salesPagination.currentPage) {
      salesPagination.setCurrentPage(targetPage);
    }
  };

  const handleExportSales = () => {
    const targetList =
      selectedIds.length > 0
        ? filteredSortedSales.filter((r) => selectedIds.includes(r.id))
        : filteredSortedSales;

    if (targetList.length === 0) {
      showToast({
        type: 'info',
        title: isEn ? 'No Records to Export' : 'Tiada Rekod Untuk Dieksport',
        message: isEn
          ? 'The selected or filtered sales records list is empty.'
          : 'Rekod jualan yang dipilih atau ditapis kosong.'
      });
      return;
    }

    const periodLabel =
      monthFilter && monthFilter !== 'Semua'
        ? monthFilter
        : isEn
        ? 'All Recorded Dates'
        : 'Semua Tarikh Rekod';

    exportSalesToExcel(targetList, kioskName, {
      language: isEn ? 'en' : 'ms',
      periodLabel
    });
    showToast({
      type: 'success',
      title: isEn ? 'Excel Export Successful' : 'Export Excel Berjaya',
      message: isEn
        ? `${targetList.length} sales records downloaded as a 2-sheet .xlsx report.`
        : `${targetList.length} rekod jualan telah dimuat turun sebagai laporan .xlsx (2 helaian).`
    });
  };

  const handleExportSalesPdf = async () => {
    const targetList =
      selectedIds.length > 0
        ? filteredSortedSales.filter((r) => selectedIds.includes(r.id))
        : filteredSortedSales;

    if (targetList.length === 0) {
      showToast({
        type: 'info',
        title: isEn ? 'No Records to Export' : 'Tiada Rekod Untuk Dieksport',
        message: isEn
          ? 'The selected or filtered sales records list is empty.'
          : 'Rekod jualan yang dipilih atau ditapis kosong.'
      });
      return;
    }

    const totalCash = targetList.reduce((acc, r) => acc + (Number(r.cashSales) || 0), 0);
    const totalQr = targetList.reduce((acc, r) => acc + (Number(r.qrSales) || 0), 0);
    const totalGross = totalCash + totalQr;
    const totalExpenses = targetList.reduce((acc, r) => acc + (Number(r.expenses) || 0), 0);
    const totalNet = totalGross - totalExpenses;
    const periodLabel =
      monthFilter && monthFilter !== 'Semua'
        ? monthFilter
        : isEn
        ? 'All Recorded Dates'
        : 'Semua Tarikh Rekod';
    const generatedAt = new Date().toLocaleDateString(isEn ? 'en-MY' : 'ms-MY', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });

    const rowsHtml = targetList
      .map((r, idx) => {
        const cashVal = Number(r.cashSales) || 0;
        const qrVal = Number(r.qrSales) || 0;
        const expVal = Number(r.expenses) || 0;
        const grossVal = cashVal + qrVal;
        const netVal = grossVal - expVal;
        const localizedNotes = localizeCashflowDisplay(r, language).notes || '-';
        return `
          <tr style="border-bottom:1px solid #E2E8F0;background:${idx % 2 === 1 ? '#F8FAFC' : '#FFFFFF'};">
            <td style="padding:7px 8px;font-size:11px;text-align:center;color:#475569;">${idx + 1}</td>
            <td style="padding:7px 8px;font-size:11px;white-space:nowrap;font-family:monospace;color:#0F172A;">${escapeHtml(r.date)}</td>
            <td style="padding:7px 8px;font-size:11px;text-align:right;font-family:monospace;">${cashVal.toFixed(2)}</td>
            <td style="padding:7px 8px;font-size:11px;text-align:right;font-family:monospace;">${qrVal.toFixed(2)}</td>
            <td style="padding:7px 8px;font-size:11px;text-align:right;font-family:monospace;color:#B45309;">${expVal.toFixed(2)}</td>
            <td style="padding:7px 8px;font-size:11px;text-align:right;font-family:monospace;font-weight:700;color:${netVal >= 0 ? '#0B6E52' : '#BE123C'};">${netVal.toFixed(2)}</td>
            <td style="padding:7px 8px;font-size:11px;color:#334155;max-width:220px;">${escapeHtml(localizedNotes)}</td>
          </tr>
        `;
      })
      .join('');

    const html = `
      <div style="width:794px;box-sizing:border-box;padding:28px 32px;background:#FFFFFF;color:#0F172A;font-family:system-ui,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:3px solid #0B6E52;padding-bottom:14px;margin-bottom:18px;">
          <div>
            <div style="font-size:11px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#0B6E52;">Portal K-Belia Kelantan</div>
            <h1 style="margin:4px 0 2px 0;font-size:20px;font-weight:800;color:#0F172A;">
              ${isEn ? 'Sales & Cashflow Statement' : 'Penyata Jualan & Aliran Tunai'}
            </h1>
            <div style="font-size:12px;color:#475569;">${escapeHtml(kioskName || 'Kiosk K-Belia')}</div>
          </div>
          <div style="text-align:right;font-size:11px;color:#475569;line-height:1.5;">
            <div><strong>${isEn ? 'Period:' : 'Tempoh:'}</strong> ${escapeHtml(periodLabel)}</div>
            <div><strong>${isEn ? 'Records:' : 'Rekod:'}</strong> ${targetList.length}</div>
            <div><strong>${isEn ? 'Generated:' : 'Tarikh Jana:'}</strong> ${escapeHtml(generatedAt)}</div>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:18px;">
          <div style="border:1px solid #CBD5E1;border-radius:10px;padding:10px 12px;background:#F8FAFC;">
            <div style="font-size:10px;font-weight:700;text-transform:uppercase;color:#64748B;">${isEn ? 'Gross Sales' : 'Jumlah Jualan'}</div>
            <div style="font-size:15px;font-weight:800;font-family:monospace;margin-top:3px;color:#0F172A;">RM ${totalGross.toFixed(2)}</div>
          </div>
          <div style="border:1px solid #CBD5E1;border-radius:10px;padding:10px 12px;background:#F8FAFC;">
            <div style="font-size:10px;font-weight:700;text-transform:uppercase;color:#64748B;">${isEn ? 'DuitNow QR' : 'Bayaran QR'}</div>
            <div style="font-size:15px;font-weight:800;font-family:monospace;margin-top:3px;color:#0B6E52;">RM ${totalQr.toFixed(2)}</div>
          </div>
          <div style="border:1px solid #CBD5E1;border-radius:10px;padding:10px 12px;background:#F8FAFC;">
            <div style="font-size:10px;font-weight:700;text-transform:uppercase;color:#64748B;">${isEn ? 'Expenses' : 'Perbelanjaan'}</div>
            <div style="font-size:15px;font-weight:800;font-family:monospace;margin-top:3px;color:#B45309;">RM ${totalExpenses.toFixed(2)}</div>
          </div>
          <div style="border:1px solid #0B6E52;border-radius:10px;padding:10px 12px;background:#ECFDF5;">
            <div style="font-size:10px;font-weight:700;text-transform:uppercase;color:#0B6E52;">${isEn ? 'Net Balance' : 'Baki Bersih'}</div>
            <div style="font-size:15px;font-weight:800;font-family:monospace;margin-top:3px;color:${totalNet >= 0 ? '#065F46' : '#BE123C'};">RM ${totalNet.toFixed(2)}</div>
          </div>
        </div>

        <table style="width:100%;border-collapse:collapse;border:1px solid #CBD5E1;">
          <thead>
            <tr style="background:#0B6E52;color:#FFFFFF;">
              <th style="padding:8px;font-size:11px;text-align:center;">${isEn ? 'No' : 'Bil'}</th>
              <th style="padding:8px;font-size:11px;text-align:left;">${isEn ? 'Date' : 'Tarikh'}</th>
              <th style="padding:8px;font-size:11px;text-align:right;">${isEn ? 'Cash (RM)' : 'Tunai (RM)'}</th>
              <th style="padding:8px;font-size:11px;text-align:right;">QR (RM)</th>
              <th style="padding:8px;font-size:11px;text-align:right;">${isEn ? 'Expenses (RM)' : 'Belanja (RM)'}</th>
              <th style="padding:8px;font-size:11px;text-align:right;">${isEn ? 'Net (RM)' : 'Bersih (RM)'}</th>
              <th style="padding:8px;font-size:11px;text-align:left;">${isEn ? 'Notes' : 'Catatan'}</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
          </tbody>
          <tfoot>
            <tr style="background:#F1F5F9;border-top:2px solid #0F172A;font-weight:800;">
              <td colspan="2" style="padding:8px;font-size:11px;">${isEn ? 'TOTAL' : 'JUMLAH'} (${targetList.length})</td>
              <td style="padding:8px;font-size:11px;text-align:right;font-family:monospace;">${totalCash.toFixed(2)}</td>
              <td style="padding:8px;font-size:11px;text-align:right;font-family:monospace;">${totalQr.toFixed(2)}</td>
              <td style="padding:8px;font-size:11px;text-align:right;font-family:monospace;color:#B45309;">${totalExpenses.toFixed(2)}</td>
              <td style="padding:8px;font-size:11px;text-align:right;font-family:monospace;color:${totalNet >= 0 ? '#065F46' : '#BE123C'};">${totalNet.toFixed(2)}</td>
              <td style="padding:8px;font-size:11px;"></td>
            </tr>
          </tfoot>
        </table>

        <div style="margin-top:16px;padding-top:10px;border-top:1px solid #E2E8F0;font-size:10px;color:#64748B;display:flex;justify-content:space-between;">
          <span>${isEn ? 'Generated from K-Belia Kelantan Youth Entrepreneur Portal' : 'Dijana melalui Portal Usahawan Belia Kelantan (K-Belia)'}</span>
          <span>${escapeHtml(generatedAt)}</span>
        </div>
      </div>
    `;

    const fileName = `${isEn ? 'kbelia-cashflow-statement' : 'penyata-aliran-tunai-kbelia'}-${new Date().toISOString().slice(0, 10)}.pdf`;
    const ok = await downloadHtmlAsPdf(html, fileName);
    if (ok) {
      showToast({
        type: 'success',
        title: isEn ? 'PDF Export Successful' : 'Eksport PDF Berjaya',
        message: isEn
          ? `${targetList.length} sales record(s) exported as a formatted PDF statement.`
          : `${targetList.length} rekod jualan dieksport sebagai penyata PDF rasmi.`
      });
    } else {
      showToast({
        type: 'error',
        title: isEn ? 'PDF Export Failed' : 'Gagal Eksport PDF',
        message: isEn ? 'Unable to generate PDF statement right now.' : 'Tidak dapat menjana penyata PDF buat masa ini.'
      });
    }
  };

  const handleAddRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);
    const cashVal = parseFloat(cash) || 0;
    const qrVal = parseFloat(qr) || 0;
    const expVal = parseFloat(expenses) || 0;

    if (cashVal < 0 || qrVal < 0 || expVal < 0) {
      setValidationError(
        isEn
          ? 'Sales and expense amounts cannot be negative.'
          : 'Nilai jualan dan perbelanjaan tidak boleh negatif.'
      );
      return;
    }

    if (cashVal === 0 && qrVal === 0 && expVal === 0) {
      setValidationError(
        isEn
          ? 'Please enter at least a cash sale, DuitNow QR sale, or expense amount.'
          : 'Sila masukkan sekurang-kurangnya jumlah jualan tunai, DuitNow QR atau perbelanjaan.'
      );
      return;
    }

    const newRecord: KioskDailySale & { ownerId: string } = {
      id: `cf-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      ownerId,
      businessName: kioskName,
      date,
      cashSales: cashVal,
      qrSales: qrVal,
      expenses: expVal,
      notes: notes.trim() || (isEn ? 'Daily sales record' : 'Rekod jualan harian'),
      createdAt: new Date().toISOString()
    };

    try {
      setSaving(true);
      await saveCashflowRecord(newRecord);
      setSalesRecords(prev => [newRecord, ...prev.filter(r => r.id !== newRecord.id)]);
      setCash('');
      setQr('');
      setExpenses('');
      setNotes('');
      setShowAddForm(false);
      showToast({
        type: 'success',
        title: isEn ? 'Sales Record Saved' : 'Rekod Jualan Disimpan',
        message: isEn
          ? `Transaction dated ${date} has been recorded.`
          : `Transaksi bertarikh ${date} berjaya direkodkan.`
      });
    } catch (err: any) {
      setValidationError(
        err?.message || (isEn ? 'Failed to save cashflow record.' : 'Gagal menyimpan rekod aliran tunai.')
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteRecord = async (id: string) => {
    try {
      await deleteCashflowRecord(id, ownerId);
      setSalesRecords(prev => prev.filter(r => r.id !== id));
      removeSaleId(id);
      showToast({
        type: 'info',
        title: isEn ? 'Record Deleted' : 'Rekod Dipadam',
        message: isEn
          ? 'Daily sales record has been removed from the list.'
          : 'Rekod jualan harian telah dipadam daripada senarai.'
      });
    } catch (err: any) {
      setValidationError(err?.message || (isEn ? 'Failed to delete record.' : 'Gagal memadam rekod.'));
    }
  };

  const handleBulkExportSalesCsv = () => {
    const targetList = cashflowBulk.selectedItems;
    if (targetList.length === 0) return;
    const rows = targetList.map((r) => {
      const gross = r.cashSales + r.qrSales;
      const net = gross - r.expenses;
      return [
        r.date,
        r.cashSales.toFixed(2),
        r.qrSales.toFixed(2),
        r.expenses.toFixed(2),
        gross.toFixed(2),
        net.toFixed(2),
        localizeCashflowDisplay(r, language).notes || ''
      ];
    });
    exportRowsToCsv(
      `aliran_tunai_${new Date().toISOString().slice(0, 10)}.csv`,
      ['Tarikh', 'Tunai (RM)', 'DuitNow QR (RM)', 'Belanja (RM)', 'Jumlah Kotor (RM)', 'Baki Bersih (RM)', 'Catatan'],
      rows
    );
    showToast({
      type: 'success',
      title: isEn ? 'CSV Exported' : 'CSV Dieksport',
      message: isEn ? `${rows.length} sales record(s) exported to CSV.` : `${rows.length} rekod jualan dieksport ke CSV.`
    });
  };

  const handleBulkExportSalesExcel = () => {
    const targetList = cashflowBulk.selectedItems;
    if (targetList.length === 0) return;
    exportSalesToExcel(targetList, kioskName, {
      language: isEn ? 'en' : 'ms',
      periodLabel:
        monthFilter && monthFilter !== 'Semua'
          ? monthFilter
          : isEn
          ? 'All Recorded Dates'
          : 'Semua Tarikh Rekod'
    });
    showToast({
      type: 'success',
      title: isEn ? 'Excel Export Successful' : 'Export Excel Berjaya',
      message: isEn
        ? `${targetList.length} sales records downloaded as a 2-sheet .xlsx report.`
        : `${targetList.length} rekod jualan telah dimuat turun sebagai laporan .xlsx (2 helaian).`
    });
  };

  const handleBulkDeleteSales = () => {
    const targets = cashflowBulk.selectedItems;
    if (targets.length === 0) return;
    confirmDelete({
      itemName: isEn ? `${targets.length} selected sales records` : `${targets.length} rekod jualan dipilih`,
      itemType: isEn ? 'Daily Sales Records' : 'Rekod Jualan Harian',
      onConfirm: async () => {
        setIsBulkProcessing(true);
        try {
          const { succeeded, failed } = await runBulkChunked(targets, async (r) => {
            await deleteCashflowRecord(r.id, ownerId);
            removeSaleId(r.id);
          });
          const deletedIdSet = new Set(targets.map((t) => t.id));
          setSalesRecords((prev) => prev.filter((item) => !deletedIdSet.has(item.id)));
          cashflowBulk.clearSelection();
          showToast({
            type: failed > 0 ? 'warning' : 'info',
            title: isEn ? 'Bulk Delete Complete' : 'Padam Pukal Selesai',
            message: isEn
              ? `${succeeded} record(s) deleted${failed > 0 ? `, ${failed} failed` : ''}.`
              : `${succeeded} rekod dipadam${failed > 0 ? `, ${failed} gagal` : ''}.`
          });
        } finally {
          setIsBulkProcessing(false);
        }
      }
    });
  };

  const cashflowColumns: CompactColumn<KioskDailySale>[] = [
    {
      id: 'date',
      header: isEn ? 'Date' : 'Tarikh',
      render: (r) => (
        <div className="min-w-0 max-w-[180px]">
          <p className="font-semibold text-slate-900 dark:text-[#F4F1EA] tabular-nums whitespace-nowrap">
            {formatSaleDate(r.date, language)}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-stone-400 truncate md:hidden">
            {localizeCashflowDisplay(r, language).notes || (isEn ? 'Daily sales' : 'Rekod jualan')}
          </p>
        </div>
      )
    },
    {
      id: 'notes',
      header: isEn ? 'Notes' : 'Catatan',
      hideBelowMd: true,
      render: (r) => (
        <span className="text-slate-600 dark:text-stone-400 truncate block max-w-[220px]">
          {localizeCashflowDisplay(r, language).notes || (isEn ? 'Daily sales record' : 'Rekod jualan harian')}
        </span>
      )
    },
    {
      id: 'cash',
      header: isEn ? 'Cash' : 'Tunai',
      align: 'right',
      hideOnMobile: true,
      render: (r) => (
        <span className="font-mono text-slate-700 dark:text-stone-300 whitespace-nowrap">
          RM {r.cashSales.toFixed(2)}
        </span>
      )
    },
    {
      id: 'qr',
      header: 'QR',
      align: 'right',
      hideOnMobile: true,
      render: (r) => (
        <span className="font-mono text-slate-700 dark:text-stone-300 whitespace-nowrap">
          RM {r.qrSales.toFixed(2)}
        </span>
      )
    },
    {
      id: 'expenses',
      header: isEn ? 'Expenses' : 'Belanja',
      align: 'right',
      hideBelowMd: true,
      render: (r) => (
        <span className="font-mono text-slate-500 dark:text-stone-400 whitespace-nowrap">
          RM {r.expenses.toFixed(2)}
        </span>
      )
    },
    {
      id: 'net',
      header: isEn ? 'Net' : 'Bersih',
      align: 'right',
      render: (r) => {
        const net = r.cashSales + r.qrSales - r.expenses;
        return (
          <span
            className={`font-mono font-bold whitespace-nowrap ${
              net >= 0 ? 'text-[#0B6E52] dark:text-[#34D399]' : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            {net >= 0 ? '+' : ''}RM {net.toFixed(2)}
          </span>
        );
      }
    }
  ];

  const totalRevenue = salesRecords.reduce((acc, r) => acc + r.cashSales + r.qrSales, 0);
  const totalExpenses = salesRecords.reduce((acc, r) => acc + r.expenses, 0);
  const netProfit = totalRevenue - totalExpenses;
  const totalQrSales = salesRecords.reduce((acc, r) => acc + r.qrSales, 0);

  const formattedRevenue = `RM ${totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const formattedExpenses = `RM ${totalExpenses.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const formattedNetProfit = `RM ${netProfit.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const formattedQrSales = `RM ${totalQrSales.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  const animatedRevenue = useAnimatedMetric(formattedRevenue);
  const animatedExpenses = useAnimatedMetric(formattedExpenses);
  const animatedNetProfit = useAnimatedMetric(formattedNetProfit);
  const animatedQrSales = useAnimatedMetric(formattedQrSales);

  const beliaTheme = getRoleTheme('belia');

  return (
    <div className="animate-dashboard-tab space-y-4">
      <div className="px-1">
        <h2 className="text-lg sm:text-xl font-semibold text-slate-900 dark:text-[#F4F1EA] tracking-tight">
          {isEn ? 'Cashflow Ledger' : 'Catatan Aliran Tunai'}
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-stone-400 mt-0.5">
          {isEn
            ? 'Daily record of your business sales and expenses.'
            : 'Rekod harian hasil jualan dan perbelanjaan perniagaan anda.'}
        </p>
      </div>

      {/* Ringkasan Kewangan Mendatar */}
      <div className={`relative overflow-hidden grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x rounded-2xl border transition-colors ${beliaTheme.surfaceClass} ${beliaTheme.dividerClass}`}>
        <div className="kbelia-motion-aurora-drift" aria-hidden="true" />
        <div className="relative z-10 p-4">
          <span className="text-xs font-medium text-slate-600 dark:text-stone-400 block mb-1">
            {isEn ? 'Total Sales' : 'Jumlah Jualan'}
          </span>
          <span className="text-xl sm:text-2xl font-bold font-mono text-slate-900 dark:text-[#F4F1EA] tabular-nums tracking-tight">
            {animatedRevenue}
          </span>
        </div>

        <div className="relative z-10 p-4">
          <span className="text-xs font-medium text-slate-600 dark:text-stone-400 block mb-1">
            {isEn ? 'Expenses' : 'Perbelanjaan'}
          </span>
          <span className="text-xl sm:text-2xl font-bold font-mono text-slate-900 dark:text-[#F4F1EA] tabular-nums tracking-tight">
            {animatedExpenses}
          </span>
        </div>

        <div className="relative z-10 p-4">
          <span className="text-xs font-medium text-slate-600 dark:text-stone-400 block mb-1">
            {isEn ? 'Net Balance' : 'Baki Positif'}
          </span>
          <span className={`text-xl sm:text-2xl font-bold font-mono tabular-nums tracking-tight ${beliaTheme.accentTextClass}`}>
            {animatedNetProfit}
          </span>
        </div>

        <div className="relative z-10 p-4">
          <span className="text-xs font-medium text-slate-600 dark:text-stone-400 block mb-1">
            {isEn ? 'QR Payments' : 'Bayaran QR'}
          </span>
          <span className={`text-xl sm:text-2xl font-bold font-mono tabular-nums tracking-tight ${beliaTheme.accentStrongTextClass}`}>
            {animatedQrSales}
          </span>
        </div>
      </div>

      {/* Collapsible Record Input Form */}
      {showAddForm && (
        <div className={`animate-dashboard-tab rounded-2xl border overflow-hidden transition-colors ${beliaTheme.surfaceClass}`}>
          <div className={`border-b py-3.5 px-5 flex items-center justify-between ${beliaTheme.dividerClass}`}>
            <span className="text-sm sm:text-base font-semibold text-slate-900 dark:text-[#F4F1EA] flex items-center gap-2">
              <Coins className={`w-4 h-4 ${beliaTheme.accentTextClass}`} />
              <span>{isEn ? 'Add Daily Entry' : 'Tambah Catatan Harian'}</span>
            </span>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              aria-label={isEn ? 'Close sales entry form' : 'Tutup borang catatan jualan'}
              className="p-1.5 rounded-xl text-slate-500 dark:text-stone-400 hover:text-slate-900 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleAddRecord} className="p-4 sm:p-5 space-y-4">
            {validationError && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-800 dark:text-rose-200 text-sm font-medium border border-rose-200 dark:border-rose-800">
                {validationError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div>
                <label className="text-sm font-medium text-slate-800 dark:text-[#F4F1EA] block mb-1.5">
                  {isEn ? 'Date' : 'Tarikh'}
                </label>
                <ModernDatePicker
                  value={date}
                  onChange={setDate}
                  valueFormat="iso"
                  quickDates={[
                    { label: isEn ? 'Today' : 'Hari Ini', value: toLocalIsoDate(new Date()) },
                    { label: isEn ? 'Yesterday' : 'Semalam', value: addDaysIso(toLocalIsoDate(new Date()), -1) },
                    { label: isEn ? '2 Days Ago' : '2 Hari Lepas', value: addDaysIso(toLocalIsoDate(new Date()), -2) }
                  ]}
                  placeholder={isEn ? 'Select sales date' : 'Pilih tarikh jualan'}
                />
              </div>
              <div>
                <label className="text-sm font-medium text-slate-800 dark:text-[#F4F1EA] block mb-1.5">
                  {isEn ? 'Cash Sales (RM)' : 'Jualan Tunai (RM)'}
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  value={cash}
                  onChange={(e) => setCash(e.target.value)}
                  className={`w-full px-3.5 py-2 rounded-xl text-sm focus:outline-none transition-all ${beliaTheme.inputClass}`}
                />
              </div>
              <div>
                <label className="text-sm font-medium text-slate-800 dark:text-[#F4F1EA] block mb-1.5">
                  {isEn ? 'QR Payments (RM)' : 'Bayaran QR (RM)'}
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  value={qr}
                  onChange={(e) => setQr(e.target.value)}
                  className={`w-full px-3.5 py-2 rounded-xl text-sm focus:outline-none transition-all ${beliaTheme.inputClass}`}
                />
              </div>
              <div>
                <label className="text-sm font-medium text-slate-800 dark:text-[#F4F1EA] block mb-1.5">
                  {isEn ? 'Expenses (RM)' : 'Perbelanjaan (RM)'}
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  value={expenses}
                  onChange={(e) => setExpenses(e.target.value)}
                  className={`w-full px-3.5 py-2 rounded-xl text-sm focus:outline-none transition-all ${beliaTheme.inputClass}`}
                />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-1">
              <div className="flex-1">
                <input
                  type="text"
                  placeholder={
                    isEn
                      ? 'Brief daily notes (e.g. Weekend sales)'
                      : 'Catatan ringkas harian (contoh: Jualan hujung minggu)'
                  }
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className={`w-full px-3.5 py-2 rounded-xl text-sm focus:outline-none transition-all ${beliaTheme.inputClass}`}
                />
              </div>
              <div className="flex items-center justify-end gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className={`min-h-[38px] px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer transition-colors ${beliaTheme.secondaryButtonClass}`}
                >
                  {isEn ? 'Cancel' : 'Batal'}
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className={`min-h-[38px] px-5 py-2 rounded-xl text-sm font-semibold disabled:opacity-50 transition-colors flex items-center justify-center gap-1.5 cursor-pointer shrink-0 ${beliaTheme.primaryButtonClass}`}
                >
                  <Save className="w-4 h-4 shrink-0" />
                  <span>{saving ? (isEn ? 'Saving...' : 'Menyimpan...') : isEn ? 'Save' : 'Simpan'}</span>
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Google Workspace Header + Split-Pane Cashflow List & Preview */}
      <WorkspaceHeaderCard
        role="belia"
        icon={<Coins className="w-5 h-5" />}
        title={isEn ? 'Daily Sales Log' : 'Rekod Jualan Harian'}
        subtitle={
          isEn
            ? 'Record and monitor your daily business sales and cashflow.'
            : 'Rekod dan pantau jualan harian serta aliran tunai perniagaan anda.'
        }
        searchValue={salesSearch}
        onSearchChange={setSalesSearch}
        searchPlaceholder={isEn ? 'Search date or notes...' : 'Cari tarikh atau catatan...'}
        rightActions={
          <>
            {isSelectionMode && (
              <div
                data-selection-scope="cashflow-sales"
                className={`animate-selection-checkbox inline-flex items-center gap-1.5 pl-3 pr-1.5 py-1 rounded-xl border text-[0.8125rem] font-semibold ${beliaTheme.activeMiniBtnClass}`}
              >
                <span className="tabular-nums">
                  {selectedIds.length} {isEn ? 'selected' : 'dipilih'}
                </span>
                <button
                  type="button"
                  onClick={exitSelectionMode}
                  aria-label={isEn ? 'Exit selection mode' : 'Tutup mod pilihan'}
                  title={isEn ? 'Exit selection mode' : 'Tutup mod pilihan'}
                  className="p-1 rounded-lg hover:bg-black/10 dark:hover:bg-white/10 cursor-pointer transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            <ActionButtonGroup
              roleOverride="belia"
              compact
              selectionScope="cashflow-sales"
              primaryActions={[
                {
                  label: showAddForm
                    ? isEn
                      ? 'Close Form'
                      : 'Tutup Borang'
                    : isEn
                    ? 'Add Record'
                    : 'Tambah Rekod',
                  icon: showAddForm ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />,
                  tone: 'primary',
                  onClick: () => setShowAddForm((prev) => !prev)
                },
                {
                  label:
                    selectedIds.length > 0
                      ? `Excel (${selectedIds.length})`
                      : 'Excel',
                  icon: <Download className="w-3.5 h-3.5" />,
                  tone: 'secondary',
                  onClick: handleExportSales
                },
                {
                  label:
                    selectedIds.length > 0
                      ? `PDF (${selectedIds.length})`
                      : 'PDF',
                  icon: <FileText className="w-3.5 h-3.5" />,
                  tone: 'secondary',
                  onClick: () => {
                    void handleExportSalesPdf();
                  }
                }
              ]}
            />
          </>
        }
        filterCount={activeFilterCount}
        onResetFilters={() => {
          setMonthFilter('Semua');
          setCategoryFilter('all');
          setAmountFilter('all');
          setSortBy(DEFAULT_SORT_VALUE);
        }}
        sortOptions={
          sortBy === 'table_column'
            ? [{ value: '', label: isEn ? 'Follow Table Column' : 'Ikut Lajur Jadual' }, ...cashflowSortOptions]
            : cashflowSortOptions
        }
        sortValue={sortBy === 'table_column' ? '' : sortBy}
        onSortChange={(val) => {
          if (val) setSortBy(val);
        }}
        extraControls={<ListViewModeToggle role="belia" mode={viewMode} onChange={setViewMode} />}
        filterContent={
          <>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-stone-300 mb-1.5">
                {isEn ? 'Record Month' : 'Bulan Rekod'}
              </label>
              <select
                value={monthFilter}
                onChange={(e) => setMonthFilter(e.target.value)}
                className={`w-full px-3 py-2 rounded-xl text-sm font-medium cursor-pointer focus:outline-none ${beliaTheme.inputClass}`}
              >
                {availableMonths.map((ym) => (
                  <option key={ym} value={ym}>
                    {formatMonthLabel(ym, language)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <span className="block text-xs font-semibold text-slate-700 dark:text-stone-300 mb-1.5">
                {isEn ? 'Payment Method' : 'Kaedah Bayaran'}
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: 'all', label: isEn ? 'All' : 'Semua' },
                    { id: 'cash', label: isEn ? 'Cash' : 'Tunai' },
                    { id: 'qr', label: 'QR' }
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setCategoryFilter(opt.id)}
                    className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer transition-colors whitespace-nowrap ${
                      categoryFilter === opt.id
                        ? beliaTheme.activeMiniBtnClass
                        : beliaTheme.secondaryButtonClass
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="block text-xs font-semibold text-slate-700 dark:text-stone-300 mb-1.5">
                {isEn ? 'Total Sales Range' : 'Julat Jumlah Jualan'}
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {(
                  [
                    { id: 'all', label: isEn ? 'All' : 'Semua' },
                    { id: 'under_100', label: isEn ? 'Under RM100' : 'Bawah RM100' },
                    { id: '100_300', label: 'RM100 - RM300' },
                    { id: 'over_300', label: isEn ? 'Above RM300' : 'Atas RM300' }
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setAmountFilter(opt.id)}
                    className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer transition-colors whitespace-nowrap ${
                      amountFilter === opt.id
                        ? beliaTheme.activeMiniBtnClass
                        : beliaTheme.secondaryButtonClass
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

      {viewMode === 'compact' ? (
        filteredSortedSales.length === 0 ? (
          <div className={`rounded-2xl border py-12 px-6 text-center space-y-2 ${beliaTheme.surfaceClass}`}>
            <Coins className="w-9 h-9 text-slate-400 dark:text-stone-500 mx-auto" />
            <h4 className="text-sm font-semibold text-slate-900 dark:text-[#F4F1EA]">
              {salesRecords.length === 0
                ? (isEn ? 'No Sales Records Yet' : 'Belum Ada Catatan Jualan')
                : (isEn ? 'No Matching Records Found' : 'Tiada Rekod Padan Dengan Carian')}
            </h4>
            {salesRecords.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setSalesSearch('');
                  setMonthFilter('Semua');
                  setCategoryFilter('all');
                  setAmountFilter('all');
                }}
                className={`text-xs font-semibold hover:underline cursor-pointer ${beliaTheme.accentTextClass}`}
              >
                {isEn ? 'Reset Filters' : 'Reset'}
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            <BulkActionBar
              role="belia"
              selectedCount={cashflowBulk.selectedCount}
              totalFilteredCount={filteredSortedSales.length}
              allPageSelected={cashflowBulk.allPageSelected}
              allFilteredSelected={cashflowBulk.allFilteredSelected}
              onSelectAllFiltered={cashflowBulk.selectAllFiltered}
              onClearSelection={cashflowBulk.clearSelection}
              onExportCsv={handleBulkExportSalesCsv}
              isProcessing={isBulkProcessing}
              actions={[
                {
                  label: isEn ? 'Export Excel' : 'Export Excel',
                  icon: <Download className="w-3.5 h-3.5" />,
                  tone: 'primary',
                  onClick: handleBulkExportSalesExcel
                },
                {
                  label: isEn ? 'Delete' : 'Padam',
                  icon: <Trash2 className="w-3.5 h-3.5" />,
                  tone: 'danger',
                  onClick: handleBulkDeleteSales
                }
              ]}
            />
            <CompactDataTable
              role="belia"
              items={salesPagination.paginatedItems}
              getId={(r) => r.id}
              columns={cashflowColumns}
              selectedRowId={drawerOpen ? activeSale?.id : null}
              onRowClick={(r) => {
                setSelectedRecordId(r.id);
                setDrawerOpen(true);
              }}
              selectable
              isChecked={cashflowBulk.isSelected}
              onToggleOne={cashflowBulk.toggleOne}
              allPageSelected={cashflowBulk.allPageSelected}
              somePageSelected={cashflowBulk.somePageSelected}
              onTogglePage={cashflowBulk.togglePage}
              footer={
                <PaginationBar
                  currentPage={salesPagination.currentPage}
                  totalItems={salesPagination.totalItems}
                  itemsPerPage={salesPagination.pageSize}
                  onPageChange={salesPagination.setCurrentPage}
                  onPageSizeChange={salesPagination.setPageSize}
                  itemLabel={isEn ? 'sales records' : 'rekod jualan'}
                />
              }
            />
            <SideDetailDrawer
              role="belia"
              open={drawerOpen && Boolean(activeSale)}
              onClose={() => setDrawerOpen(false)}
              title={activeSale ? formatSaleDate(activeSale.date, language) : undefined}
              positionIndex={activeSaleIdx >= 0 ? activeSaleIdx : undefined}
              totalCount={filteredSortedSales.length}
              canPrev={activeSaleIdx > 0}
              canNext={activeSaleIdx >= 0 && activeSaleIdx < filteredSortedSales.length - 1}
              onPrev={() => navigateSale(activeSaleIdx - 1)}
              onNext={() => navigateSale(activeSaleIdx + 1)}
            >
              {activeSale && (() => {
                const displayActiveSale = localizeCashflowDisplay(activeSale, language);
                const totalSale = activeSale.cashSales + activeSale.qrSales;
                const net = totalSale - activeSale.expenses;
                return (
                  <div>
                    <SidePreviewHeader
                      role="belia"
                      media={
                        <div className={`w-12 h-12 rounded-2xl border flex items-center justify-center ${beliaTheme.activeMiniBtnClass}`}>
                          <Coins className="w-5 h-5" />
                        </div>
                      }
                      title={
                        isEn
                          ? `Entry for ${formatSaleDate(activeSale.date, language)}`
                          : `Catatan ${formatSaleDate(activeSale.date, language)}`
                      }
                      status={
                        <span
                          className={`px-2.5 py-0.5 rounded-lg text-xs font-semibold tabular-nums ${
                            net >= 0
                              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                              : 'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300'
                          }`}
                        >
                          {net >= 0 ? (isEn ? 'Positive Balance' : 'Baki Positif') : isEn ? 'Deficit Balance' : 'Baki Defisit'}
                        </span>
                      }
                      subtitle={activeSale.businessName || kioskName}
                      meta={
                        <>
                          <span className="font-mono tabular-nums">{activeSale.date}</span>
                          <span>&middot;</span>
                          <span className="tabular-nums">
                            {isEn ? 'Total Sales' : 'Jumlah Jualan'}: RM {totalSale.toFixed(2)}
                          </span>
                        </>
                      }
                      actions={
                        <ActionButtonGroup
                          roleOverride="belia"
                          onEdit={() => setEditingRecord(activeSale)}
                          editLabel={isEn ? 'Edit Record' : 'Sunting Rekod'}
                          onDelete={() =>
                            confirmDelete({
                              itemName: `${activeSale.date} - RM ${totalSale.toFixed(2)}`,
                              itemType: isEn ? 'Daily Sales Record' : 'Rekod Jualan Harian',
                              onConfirm: () => handleDeleteRecord(activeSale.id)
                            })
                          }
                          deleteLabel={isEn ? 'Delete Record' : 'Padam Rekod'}
                        />
                      }
                    />
                    <div className="p-4 sm:p-5 space-y-4">
                      <SidePreviewMetricsStrip
                        role="belia"
                        items={[
                          { label: isEn ? 'Cash Sales' : 'Jualan Tunai', value: `RM ${activeSale.cashSales.toFixed(2)}`, mono: true },
                          { label: isEn ? 'DuitNow QR Payments' : 'Bayaran DuitNow QR', value: `RM ${activeSale.qrSales.toFixed(2)}`, mono: true },
                          { label: isEn ? 'Daily Expenses' : 'Perbelanjaan Harian', value: `RM ${activeSale.expenses.toFixed(2)}`, mono: true }
                        ]}
                      />
                      <SidePreviewMetricsStrip
                        role="belia"
                        columns={2}
                        items={[
                          { label: isEn ? 'Gross Sales Total' : 'Jumlah Jualan Kotor', value: `RM ${totalSale.toFixed(2)}`, mono: true },
                          {
                            label: isEn ? 'Daily Net Balance' : 'Baki Bersih Harian',
                            value: `RM ${net.toFixed(2)}`,
                            mono: true,
                            accent: net >= 0
                          }
                        ]}
                      />
                      <div className="space-y-1.5">
                        <h5 className="text-xs kbelia-small-caps text-slate-500 dark:text-stone-400">
                          {isEn ? 'Daily Notes' : 'Catatan Harian'}
                        </h5>
                        <div className={`p-3.5 rounded-xl border text-sm text-slate-800 dark:text-stone-200 leading-relaxed whitespace-pre-line ${beliaTheme.surfaceMutedClass} ${beliaTheme.dividerClass}`}>
                          {displayActiveSale.notes ||
                            (isEn
                              ? 'No additional notes recorded for this date.'
                              : 'Tiada catatan tambahan direkodkan untuk tarikh ini.')}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </SideDetailDrawer>
          </div>
        )
      ) : (
      <GoogleWorkspaceSplitPane
        role="belia"
        leftSelectionScope="cashflow-sales"
        mobileOpen={mobilePreviewOpen}
        onMobileClose={() => setMobilePreviewOpen(false)}
        mobileTitle={activeSale ? formatSaleDate(activeSale.date, language) : isEn ? 'Cashflow' : 'Aliran Tunai'}
        leftHeader={
          filteredSortedSales.length > 0 ? (
            isSelectionMode ? (
              <div className={`px-4 py-2 border-b flex items-center justify-between gap-2 text-xs font-semibold ${beliaTheme.activeMiniBtnClass} ${beliaTheme.dividerClass}`}>
                <label className="inline-flex items-center gap-2.5 cursor-pointer select-none animate-selection-checkbox">
                  <input
                    type="checkbox"
                    checked={allPageSelected}
                    onChange={toggleSelectAllOnPage}
                    aria-label={isEn ? 'Select all sales records on this page' : 'Pilih semua rekod jualan pada halaman ini'}
                    className="w-4 h-4 rounded border-slate-300 dark:border-stone-600 cursor-pointer accent-[#0B6E52] dark:accent-[#10B981]"
                  />
                  <span>{isEn ? 'Select All (This Page)' : 'Pilih Semua (Halaman Ini)'}</span>
                </label>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="tabular-nums">
                    {selectedIds.length} {isEn ? 'selected' : 'dipilih'}
                  </span>
                  <button
                    type="button"
                    onClick={exitSelectionMode}
                    aria-label={isEn ? 'Exit selection mode' : 'Tutup mod pilihan'}
                    title={isEn ? 'Exit selection mode' : 'Tutup mod pilihan'}
                    className="p-1.5 rounded-lg hover:bg-black/10 dark:hover:bg-white/10 cursor-pointer transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <div className={`px-4 py-2.5 border-b flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-stone-400 ${beliaTheme.surfaceMutedClass} ${beliaTheme.dividerClass}`}>
                <span className="font-medium">
                  {isEn ? 'Long press an item to select' : 'Tekan lama item untuk memilih'}
                </span>
                <span className="font-semibold tabular-nums text-slate-600 dark:text-stone-300">
                  {filteredSortedSales.length} {isEn ? 'records' : 'rekod'}
                </span>
              </div>
            )
          ) : undefined
        }
        leftContent={
          salesRecords.length === 0 ? (
            <div className="p-10 text-center space-y-1.5">
              <Coins className="w-9 h-9 text-slate-400 dark:text-stone-500 mx-auto" />
              <h4 className="text-sm font-semibold text-slate-900 dark:text-[#F4F1EA]">
                {isEn ? 'No Sales Records Yet' : 'Belum Ada Catatan Jualan'}
              </h4>
              <p className="text-xs text-slate-600 dark:text-stone-400">
                {isEn
                  ? 'Click the Add button above to record your daily sales.'
                  : 'Klik butang Tambah di atas untuk merekodkan jualan harian anda.'}
              </p>
            </div>
          ) : filteredSortedSales.length === 0 ? (
            <div className="p-10 text-center space-y-2">
              <Search className="w-8 h-8 text-slate-400 dark:text-stone-500 mx-auto" />
              <h4 className="text-sm font-semibold text-slate-900 dark:text-[#F4F1EA]">
                {isEn ? 'No Matching Records Found' : 'Tiada Rekod Padan Dengan Carian'}
              </h4>
              <button
                type="button"
                onClick={() => {
                  setSalesSearch('');
                  setMonthFilter('Semua');
                  setCategoryFilter('all');
                  setAmountFilter('all');
                }}
                className={`text-xs font-semibold hover:underline cursor-pointer ${beliaTheme.accentTextClass}`}
              >
                {isEn ? 'Reset Filters' : 'Reset'}
              </button>
            </div>
          ) : (
            salesPagination.paginatedItems.map((r) => {
              const displayRecord = localizeCashflowDisplay(r, language);
              const dailyTotal = r.cashSales + r.qrSales;
              const dailyNet = dailyTotal - r.expenses;
              const isChecked = selectedIds.includes(r.id);
              const isSelected = activeSale?.id === r.id;

              const rowHandlers = getSaleRowHandlers(r.id, () => {
                setSelectedRecordId(r.id);
                setMobilePreviewOpen(true);
              });
              const highlightRow = isSelectionMode ? isChecked : isSelected;

              return (
                <div
                  key={r.id}
                  {...rowHandlers}
                  role="button"
                  tabIndex={0}
                  aria-selected={isSelectionMode ? isChecked : isSelected}
                  className={`w-full text-left p-3.5 sm:px-4 flex items-start gap-3 transition-colors cursor-pointer select-none ${
                    highlightRow
                      ? getWorkspaceActiveRowClass('belia')
                      : beliaTheme.rowHoverClass
                  }`}
                >
                  {isSelectionMode && (
                    <div
                      className="pt-1 shrink-0 animate-selection-checkbox"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => toggleSelectRow(r.id)}
                        aria-label={isEn ? `Select record dated ${r.date}` : `Pilih rekod bertarikh ${r.date}`}
                        className="w-4 h-4 rounded border-slate-300 dark:border-stone-600 cursor-pointer accent-[#0B6E52] dark:accent-[#10B981]"
                      />
                    </div>
                  )}
                  <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${beliaTheme.activeMiniBtnClass}`}>
                    <Calendar className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className={`text-sm font-bold truncate tabular-nums kbelia-trim ${isSelected ? beliaTheme.accentTextClass : 'text-slate-900 dark:text-[#F4F1EA]'}`}>
                        {formatSaleDate(r.date, language)}
                      </span>
                      <span
                        className={`text-xs font-mono font-bold tabular-nums shrink-0 ${
                          dailyNet >= 0
                            ? 'text-[#0B6E52] dark:text-[#34D399]'
                            : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {dailyNet >= 0 ? '+' : ''}RM {dailyNet.toFixed(2)}
                      </span>
                    </div>
                    <p className="text-xs font-medium text-slate-600 dark:text-stone-400 tabular-nums truncate">
                      {isEn ? 'Cash' : 'Tunai'} RM {r.cashSales.toFixed(2)} &middot; QR RM {r.qrSales.toFixed(2)} &middot;{' '}
                      {isEn ? 'Expenses' : 'Belanja'} RM {r.expenses.toFixed(2)}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-stone-400 truncate">
                      {displayRecord.notes || (isEn ? 'Daily sales record' : 'Rekod jualan harian')}
                    </p>
                  </div>
                </div>
              );
            })
          )
        }
        leftFooter={
          filteredSortedSales.length > 0 ? (
            <PaginationBar
              variant="compact"
              currentPage={salesPagination.currentPage}
              totalItems={salesPagination.totalItems}
              itemsPerPage={salesPagination.pageSize}
              onPageChange={salesPagination.setCurrentPage}
              onPageSizeChange={salesPagination.setPageSize}
              itemLabel={isEn ? 'sales records' : 'rekod jualan'}
            />
          ) : undefined
        }
        rightContent={
          !activeSale ? (
            <SidePreviewEmptyState
              icon={<Coins className="w-10 h-10 text-slate-400 dark:text-stone-500" />}
              title={isEn ? 'No Record Selected' : 'Tiada Rekod Dipilih'}
              description={
                isEn
                  ? 'Breakdown of cash sales, QR payments, expenses, and daily notes will appear here.'
                  : 'Pecahan jualan tunai, bayaran QR, perbelanjaan dan nota harian akan dipaparkan di sini.'
              }
            />
          ) : (() => {
            const displayActiveSale = localizeCashflowDisplay(activeSale, language);
            const totalSale = activeSale.cashSales + activeSale.qrSales;
            const net = totalSale - activeSale.expenses;
            return (
              <div>
                <SidePreviewHeader
                  role="belia"
                  media={
                    <div className={`w-14 h-14 rounded-2xl border flex items-center justify-center ${beliaTheme.activeMiniBtnClass}`}>
                      <Coins className="w-6 h-6" />
                    </div>
                  }
                  title={
                    isEn
                      ? `Entry for ${formatSaleDate(activeSale.date, language)}`
                      : `Catatan ${formatSaleDate(activeSale.date, language)}`
                  }
                  status={
                    <span
                      className={`px-2.5 py-0.5 rounded-lg text-xs font-semibold tabular-nums ${
                        net >= 0
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                          : 'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300'
                      }`}
                    >
                      {net >= 0 ? (isEn ? 'Positive Balance' : 'Baki Positif') : isEn ? 'Deficit Balance' : 'Baki Defisit'}
                    </span>
                  }
                  subtitle={activeSale.businessName || kioskName}
                  meta={
                    <>
                      <span className="font-mono tabular-nums">{activeSale.date}</span>
                      <span>&middot;</span>
                      <span className="tabular-nums">
                        {isEn ? 'Total Sales' : 'Jumlah Jualan'}: RM {totalSale.toFixed(2)}
                      </span>
                    </>
                  }
                  actions={
                    <ActionButtonGroup
                      roleOverride="belia"
                      onEdit={() => setEditingRecord(activeSale)}
                      editLabel={isEn ? 'Edit Record' : 'Sunting Rekod'}
                      onDelete={() =>
                        confirmDelete({
                          itemName: `${activeSale.date} - RM ${totalSale.toFixed(2)}`,
                          itemType: isEn ? 'Daily Sales Record' : 'Rekod Jualan Harian',
                          onConfirm: () => handleDeleteRecord(activeSale.id)
                        })
                      }
                      deleteLabel={isEn ? 'Delete Record' : 'Padam Rekod'}
                    />
                  }
                />

                <div className="p-4 sm:p-5 space-y-4">
                  <SidePreviewMetricsStrip
                    role="belia"
                    items={[
                      { label: isEn ? 'Cash Sales' : 'Jualan Tunai', value: `RM ${activeSale.cashSales.toFixed(2)}`, mono: true },
                      { label: isEn ? 'DuitNow QR Payments' : 'Bayaran DuitNow QR', value: `RM ${activeSale.qrSales.toFixed(2)}`, mono: true },
                      { label: isEn ? 'Daily Expenses' : 'Perbelanjaan Harian', value: `RM ${activeSale.expenses.toFixed(2)}`, mono: true }
                    ]}
                  />

                  <SidePreviewMetricsStrip
                    role="belia"
                    columns={2}
                    items={[
                      { label: isEn ? 'Gross Sales Total' : 'Jumlah Jualan Kotor', value: `RM ${totalSale.toFixed(2)}`, mono: true },
                      {
                        label: isEn ? 'Daily Net Balance' : 'Baki Bersih Harian',
                        value: `RM ${net.toFixed(2)}`,
                        mono: true,
                        accent: net >= 0
                      }
                    ]}
                  />

                  <div className="space-y-1.5">
                    <h5 className="text-xs kbelia-small-caps text-slate-500 dark:text-stone-400">
                      {isEn ? 'Daily Notes' : 'Catatan Harian'}
                    </h5>
                    <div className={`p-3.5 rounded-xl border text-sm text-slate-800 dark:text-stone-200 leading-relaxed whitespace-pre-line ${beliaTheme.surfaceMutedClass} ${beliaTheme.dividerClass}`}>
                      {displayActiveSale.notes ||
                        (isEn
                          ? 'No additional notes recorded for this date.'
                          : 'Tiada catatan tambahan direkodkan untuk tarikh ini.')}
                    </div>
                  </div>
                </div>
              </div>
            );
          })()
        }
      />
      )}

      <EditCashflowModal
        isOpen={Boolean(editingRecord)}
        record={editingRecord}
        ownerId={ownerId}
        businessName={kioskName}
        onClose={() => setEditingRecord(null)}
        onSaved={(updated) => {
          setSalesRecords(prev => prev.map(item => (item.id === updated.id ? updated : item)));
          setEditingRecord(null);
          showToast({
            type: 'success',
            title: isEn ? 'Record Updated' : 'Rekod Dikemas Kini',
            message: isEn
              ? `Sales record dated ${updated.date} saved successfully.`
              : `Rekod jualan bertarikh ${updated.date} berjaya disimpan.`
          });
        }}
      />
    </div>
  );
};
