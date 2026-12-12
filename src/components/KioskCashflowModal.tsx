import React, { useState, useEffect } from 'react';
import {
  Coins,
  X,
  QrCode,
  Trash2,
  Edit3,
  Printer,
  Download,
  CheckCircle2,
  Store,
  Loader2
} from 'lucide-react';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { KioskDailySale } from '../types';
import { useAuth } from '../context/AuthContext';
import { useConfirmDelete } from '../context/ConfirmDeleteContext';
import {
  getDeletedIds,
  isProductionAuthenticated,
  saveCashflowRecord,
  deleteCashflowRecord,
  getSeededDemoCashflowRecords
} from '../services/dataService';
import { mergeUniqueById, subscribeCrossTabSync, subscribeDemoSyncCollection } from '../services/realtimeSync';
import { EditCashflowModal } from './EditCashflowModal';
import { showToast } from './ToastNotification';
import { openAndPrintDocument, generateCashflowStatementOfficialHtml } from '../utils/printUtils';
import { downloadHtmlAsPdf } from '../utils/pdfGenerator';
import { getDashboardRole, getRoleTheme } from '../utils/roleTheme';
import { ModernDatePicker, addDaysIso, toLocalIsoDate } from './ModernDateTimePicker';
import { QrCodeGraphic } from './QrCodeGraphic';
import { buildBusinessQrPayload } from '../utils/qrUtils';
import { TabLabel } from './TypographyPrimitives';
import { useLanguage } from '../context/LanguageContext';
import { localizeCashflowDisplay } from '../utils/i18nHelpers';
import { ErrorRetryPanel } from './ErrorRetryPanel';
import { useModalDismiss } from '../hooks/useModalDismiss';
import { RowActionMenu } from './ReferenceTableKit';

interface KioskCashflowModalProps {
  isOpen: boolean;
  onClose: () => void;
  kioskName?: string;
  businessName?: string;
}

export const KioskCashflowModal: React.FC<KioskCashflowModalProps> = ({
  isOpen,
  onClose,
  kioskName = 'Kiosk Modular KBelia',
  businessName
}) => {
  const { language } = useLanguage();
  const isEn = language === 'en';
  const resolvedBusinessName = businessName || (isEn ? 'Your Business' : 'Perniagaan Anda');
  const { user, isDemoSession, isAdmin, isMentor } = useAuth();
  const roleTheme = getRoleTheme(getDashboardRole(isAdmin, isMentor));
  const { confirmDelete } = useConfirmDelete();
  const ownerId = user?.uid || 'guest';
  const storageKey = `kbelia_cashflow_records_${ownerId}`;

  const [activeTab, setActiveTab] = useState<'sales' | 'qr'>('sales');
  const [salesRecords, setSalesRecords] = useState<KioskDailySale[]>([]);

  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [cash, setCash] = useState('');
  const [qr, setQr] = useState('');
  const [expenses, setExpenses] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [editingRecord, setEditingRecord] = useState<KioskDailySale | null>(null);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const prodAuth = isProductionAuthenticated();
    let prodItems: KioskDailySale[] = [];
    let demoSyncItems: KioskDailySale[] = [];
    let demoDeletedIds: string[] = [];

    const recompute = () => {
      try {
        const localItems = getSeededDemoCashflowRecords(ownerId, isDemoSession);
        const deleted = [...getDeletedIds(), ...demoDeletedIds];
        const scopedDemoSync = demoSyncItems.filter(r => !r.ownerId || r.ownerId === ownerId);
        const scopedLocal = localItems.filter(r => !r.ownerId || r.ownerId === ownerId);
        setSalesRecords(
          mergeUniqueById<KioskDailySale>(
            prodAuth ? [prodItems, scopedDemoSync, scopedLocal] : [scopedDemoSync, scopedLocal],
            deleted
          )
        );
      } catch {
        setSalesRecords([]);
      }
    };

    recompute();

    const handleSync = () => recompute();
    window.addEventListener('kbelia_cashflow_updated', handleSync);
    const unsubCrossTab = subscribeCrossTabSync((entity) => {
      if (entity === 'all' || entity === 'cashflow' || entity === 'deleted') recompute();
    });

    let unsubProd = () => {};
    if (prodAuth && auth.currentUser) {
      unsubProd = onSnapshot(
        query(collection(db, 'cashflow_records'), where('ownerId', '==', auth.currentUser.uid)),
        (snap) => {
          prodItems = snap.docs.map(d => ({ id: d.id, ...d.data() } as KioskDailySale));
          recompute();
        },
        (err) => console.debug('Cashflow modal listener notice:', err?.message || err)
      );
    }

    const unsubDemoSync = subscribeDemoSyncCollection<KioskDailySale>('cashflow', (items, delIds) => {
      demoSyncItems = items;
      demoDeletedIds = delIds;
      recompute();
    });

    return () => {
      window.removeEventListener('kbelia_cashflow_updated', handleSync);
      unsubCrossTab();
      unsubProd();
      unsubDemoSync();
    };
  }, [isOpen, ownerId, isDemoSession, storageKey]);

  const { handleBackdropClick } = useModalDismiss(
    isOpen,
    onClose,
    saving || isDownloadingPdf || Boolean(editingRecord)
  );

  if (!isOpen) return null;

  const totalCash = salesRecords.reduce((acc, r) => acc + r.cashSales, 0);
  const totalQr = salesRecords.reduce((acc, r) => acc + r.qrSales, 0);
  const totalRevenue = totalCash + totalQr;
  const totalExpenses = salesRecords.reduce((acc, r) => acc + r.expenses, 0);
  const netProfit = totalRevenue - totalExpenses;

  const executeAddRecord = async () => {
    setValidationError(null);
    setSaveFailed(false);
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
      businessName: resolvedBusinessName,
      date,
      cashSales: cashVal,
      qrSales: qrVal,
      expenses: expVal,
      notes: notes.trim() || (isEn ? 'Daily sales' : 'Jualan harian'),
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
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (err: any) {
      setSaveFailed(true);
      setValidationError(
        err?.message ||
          (isEn
            ? 'Failed to save sales record. Please check your connection and retry.'
            : 'Gagal menyimpan rekod jualan. Sila semak sambungan dan cuba semula.')
      );
    } finally {
      setSaving(false);
    }
  };

  const handleAddRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    await executeAddRecord();
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteCashflowRecord(id, ownerId);
      setSalesRecords(prev => prev.filter(r => r.id !== id));
    } catch (err: any) {
      setValidationError(err?.message || (isEn ? 'Failed to delete record.' : 'Gagal memadam rekod.'));
    }
  };

  const handlePrint = () => {
    const html = generateCashflowStatementOfficialHtml({
      kioskName,
      businessName: resolvedBusinessName,
      salesRecords,
      totals: { totalCash, totalQr, totalRevenue, totalExpenses, netProfit },
      mode: activeTab
    });
    const docTitle = activeTab === 'qr'
      ? `Standee_QR_${resolvedBusinessName.replace(/\s+/g, '_')}`
      : `Penyata_Aliran_Tunai_${resolvedBusinessName.replace(/\s+/g, '_')}`;
    void openAndPrintDocument(html, docTitle);
  };

  const handleDownloadPdf = async () => {
    if (isDownloadingPdf) return;
    setIsDownloadingPdf(true);
    try {
      const html = generateCashflowStatementOfficialHtml({
        kioskName,
        businessName: resolvedBusinessName,
        salesRecords,
        totals: { totalCash, totalQr, totalRevenue, totalExpenses, netProfit },
        mode: activeTab
      });
      const fileName = activeTab === 'qr'
        ? `Standee_QR_${resolvedBusinessName.replace(/\s+/g, '_')}`
        : `Penyata_Aliran_Tunai_${resolvedBusinessName.replace(/\s+/g, '_')}`;
      const ok = await downloadHtmlAsPdf(html, fileName);
      if (ok) {
        showToast({
          type: 'success',
          title: isEn ? 'PDF Downloaded Successfully' : 'PDF Berjaya Dimuat Turun',
          message: activeTab === 'qr'
            ? (isEn ? 'DuitNow QR display saved as PDF.' : 'Paparan QR DuitNow berjaya disimpan sebagai PDF.')
            : (isEn ? 'Cashflow statement saved as PDF.' : 'Penyata aliran tunai berjaya disimpan sebagai PDF.')
        });
      } else {
        showToast({
          type: 'error',
          title: isEn ? 'PDF Generation Failed' : 'Gagal Menjana PDF',
          message: isEn ? 'Please use the Print button to save via your browser.' : 'Sila cuba butang Cetak untuk simpan melalui pelayar.'
        });
      }
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  return (
    <div
      onClick={handleBackdropClick}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-900/50 backdrop-blur-xs animate-in fade-in duration-200 overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl bg-white dark:bg-slate-800 rounded-3xl shadow-2xl border border-slate-300 dark:border-slate-600 overflow-hidden flex flex-col max-h-[92vh] transition-all"
        role="dialog"
        aria-modal="true"
      >

        {/* Header */}
        <div className="bg-[#FAF8F3] dark:bg-[#101815] text-black dark:text-white px-5 sm:px-7 py-4.5 flex items-center justify-between shrink-0 border-b border-[#E2DCCB] dark:border-[#24342D] print:hidden">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 flex items-center justify-center border border-emerald-200 dark:border-emerald-800/70">
              <Coins className="w-6 h-6 text-black dark:text-white" />
            </div>
            <div>
              <div className="text-[0.8125rem] kbelia-small-caps text-black dark:text-white/75">
                {isEn ? 'Kiosk Financial Management System' : 'Sistem Pengurusan Kewangan Kiosk'}
              </div>
              <h3 className="font-black text-base sm:text-lg text-black dark:text-white">
                {isEn ? 'Smart Kiosk Cashbook & Sales' : 'Buku Tunai & Jualan Kiosk Pintar'}
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isEn ? 'Close' : 'Tutup'}
            className={roleTheme.iconButtonClass}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Sub-tabs */}
        <div role="tablist" className={`flex items-center gap-2 px-5 sm:px-7 pt-4 border-b ${roleTheme.dividerClass} ${roleTheme.surfaceMutedClass} shrink-0 print:hidden`}>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'sales'}
            onClick={() => setActiveTab('sales')}
            className={`pb-3 px-3 text-sm font-bold transition-all border-b-2 cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'sales'
                ? roleTheme.tabActiveUnderlineClass
                : roleTheme.tabIdleUnderlineClass
            }`}
          >
            <Coins className="w-3.5 h-3.5" />
            <TabLabel text={isEn ? 'Daily Sales Records' : 'Rekod Jualan Harian'} />
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'qr'}
            onClick={() => setActiveTab('qr')}
            className={`pb-3 px-3 text-sm font-bold transition-all border-b-2 cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'qr'
                ? roleTheme.tabActiveUnderlineClass
                : roleTheme.tabIdleUnderlineClass
            }`}
          >
            <QrCode className="w-3.5 h-3.5" />
            <TabLabel text={isEn ? 'DuitNow QR' : 'QR DuitNow'} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-7 space-y-6">

          {activeTab === 'sales' ? (
            <div className="space-y-6 animate-in fade-in duration-200">

              {/* Financial KPI Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600">
                  <span className="text-[0.8125rem] font-semibold text-black/70 dark:text-white/75">
                    {isEn ? 'Gross Sales' : 'Jumlah Kasar'}
                  </span>
                  <div className="text-lg sm:text-xl font-black text-black dark:text-white tabular-nums mt-0.5">
                    RM {totalRevenue.toFixed(2)}
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800">
                  <span className="text-[0.8125rem] font-semibold text-black dark:text-white/75">DuitNow QR</span>
                  <div className="text-lg sm:text-xl font-black text-black dark:text-white tabular-nums mt-0.5">
                    RM {totalQr.toFixed(2)}
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800">
                  <span className="text-[0.8125rem] font-semibold text-black dark:text-white/75">
                    {isEn ? 'Expenses' : 'Perbelanjaan'}
                  </span>
                  <div className="text-lg sm:text-xl font-black text-black dark:text-white tabular-nums mt-0.5">
                    RM {totalExpenses.toFixed(2)}
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-emerald-600 text-white shadow-xs">
                  <span className="text-[0.8125rem] font-semibold text-white">
                    {isEn ? 'Net Profit' : 'Untung Bersih'}
                  </span>
                  <div className="text-lg sm:text-xl font-black tabular-nums mt-0.5">
                    RM {netProfit.toFixed(2)}
                  </div>
                </div>
              </div>

              {/* Form Tambah Rekod */}
              <div className="bg-slate-50 dark:bg-slate-900 p-4 sm:p-5 rounded-2xl border border-slate-300 dark:border-slate-600 print:hidden">
                <h4 className="text-sm kbelia-small-caps text-black dark:text-white mb-3 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Coins className="w-4 h-4 text-black dark:text-white/75" />
                    {isEn ? "Add Today's Sales Record" : 'Tambah Rekod Jualan Hari Ini'}
                  </span>
                  <span className="text-[0.8125rem] font-normal text-black/70 dark:text-white/75">{kioskName}</span>
                </h4>

                {validationError && (
                  <ErrorRetryPanel
                    compact
                    className="mb-3"
                    message={validationError}
                    onRetry={saveFailed ? () => void executeAddRecord() : undefined}
                    isRetrying={saving}
                  />
                )}

                {showSuccess && (
                  <div className="mb-3 p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-black dark:text-white text-sm font-bold border border-emerald-300 dark:border-emerald-800 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-black dark:text-white" />
                    {isEn ? 'Sales record saved!' : 'Rekod jualan berjaya disimpan!'}
                  </div>
                )}

                <form noValidate onSubmit={handleAddRecord} className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-black dark:text-white mb-1.5">
                        {isEn ? 'Date' : 'Tarikh'}
                      </label>
                      <ModernDatePicker
                        value={date}
                        onChange={setDate}
                        valueFormat="iso"
                        quickDates={[
                          { label: isEn ? 'Today' : 'Hari Ini', value: toLocalIsoDate(new Date()) },
                          { label: isEn ? 'Yesterday' : 'Semalam', value: addDaysIso(toLocalIsoDate(new Date()), -1) }
                        ]}
                        placeholder={isEn ? 'Select date' : 'Pilih tarikh'}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-black dark:text-white mb-1.5">
                        {isEn ? 'Cash Sales' : 'Jualan Tunai'}
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        placeholder={isEn ? 'Enter cash amount' : 'Masukkan jumlah tunai'}
                        value={cash}
                        onChange={(e) => setCash(e.target.value)}
                        className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-xl text-sm font-medium text-black dark:text-white placeholder:text-black/45 dark:placeholder:text-white/45 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-600 dark:focus:border-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-black dark:text-white mb-1.5">
                        {isEn ? 'DuitNow QR Sales' : 'Jualan DuitNow QR'}
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        placeholder={isEn ? 'Enter QR amount' : 'Masukkan jumlah QR'}
                        value={qr}
                        onChange={(e) => setQr(e.target.value)}
                        className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-xl text-sm font-medium text-black dark:text-white placeholder:text-black/45 dark:placeholder:text-white/45 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-600 dark:focus:border-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-black dark:text-white mb-1.5">
                        {isEn ? 'Expenses' : 'Belanja Kos'}
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        placeholder={isEn ? 'Enter expense amount' : 'Masukkan jumlah belanja'}
                        value={expenses}
                        onChange={(e) => setExpenses(e.target.value)}
                        className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-xl text-sm font-medium text-black dark:text-white placeholder:text-black/45 dark:placeholder:text-white/45 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-600 dark:focus:border-blue-500"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                    <input
                      type="text"
                      placeholder={isEn ? 'Enter sales notes' : 'Masukkan catatan jualan'}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="flex-1 px-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-xl text-sm text-black dark:text-white placeholder:text-black/45 dark:placeholder:text-white/45 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-600 dark:focus:border-blue-500"
                    />
                    <button
                      type="submit"
                      disabled={saving}
                      className={`px-5 py-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed shadow-sm ${roleTheme.primaryButtonClass}`}
                    >
                      {saving
                        ? isEn
                          ? 'Saving record...'
                          : 'Menyimpan rekod...'
                        : isEn
                        ? '+ Save Record'
                        : '+ Simpan'}
                    </button>
                  </div>
                </form>
              </div>

              {/* Senarai Lejar Jualan */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-black dark:text-white">
                    {isEn
                      ? `Sales Transaction History (${salesRecords.length} Days Recorded)`
                      : `Sejarah Transaksi Jualan (${salesRecords.length} Hari Direkod)`}
                  </h4>
                  <div className="print:hidden">
                    <RowActionMenu
                      buttonClassName={roleTheme.iconButtonClass}
                      menuWidthClass="w-52"
                      ariaLabel={isEn ? 'Ledger export actions' : 'Tindakan eksport lejar'}
                      items={[
                        {
                          label: isEn ? 'Print Statement' : 'Cetak Penyata',
                          icon: <Printer className="w-3.5 h-3.5" />,
                          onClick: handlePrint
                        },
                        {
                          label: isDownloadingPdf
                            ? isEn
                              ? 'Generating PDF...'
                              : 'Menjana PDF...'
                            : isEn
                            ? 'Download PDF'
                            : 'Muat Turun PDF',
                          icon: isDownloadingPdf ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Download className="w-3.5 h-3.5" />
                          ),
                          tone: 'accent',
                          disabled: isDownloadingPdf,
                          onClick: () => void handleDownloadPdf()
                        }
                      ]}
                    />
                  </div>
                </div>

                {salesRecords.length === 0 ? (
                  <div className="text-center py-8 text-sm text-black/70 dark:text-white/75 border border-dashed border-slate-300 dark:border-slate-600 rounded-2xl">
                    {isEn
                      ? 'No sales records yet. Record your first transaction above.'
                      : 'Tiada rekod jualan lagi. Rekodkan transaksi pertama anda di atas.'}
                  </div>
                ) : (
                  <div className="border border-slate-300 dark:border-slate-600 rounded-2xl overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-slate-50 dark:bg-slate-900 text-black/70 dark:text-white/75 border-b border-slate-300 dark:border-slate-600 text-[0.8125rem]">
                        <tr>
                          <th className="py-2.5 px-3">{isEn ? 'Date' : 'Tarikh'}</th>
                          <th className="py-2.5 px-3">{isEn ? 'Cash' : 'Tunai'}</th>
                          <th className="py-2.5 px-3">{isEn ? 'DuitNow QR' : 'QR DuitNow'}</th>
                          <th className="py-2.5 px-3">{isEn ? 'Expenses' : 'Belanja'}</th>
                          <th className="py-2.5 px-3">{isEn ? 'Net Profit' : 'Untung Bersih'}</th>
                          <th className="py-2.5 px-3">{isEn ? 'Notes' : 'Catatan'}</th>
                          <th className="py-2.5 px-3 text-right print:hidden">{isEn ? 'Actions' : 'Tindakan'}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-300 dark:divide-slate-600 text-black dark:text-white">
                        {salesRecords.map((r) => {
                          const dailyNet = (r.cashSales + r.qrSales) - r.expenses;
                          const displayRecord = localizeCashflowDisplay(r, language);
                          return (
                            <tr key={r.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30">
                              <td className="py-2.5 px-3 font-semibold text-black dark:text-white whitespace-nowrap tabular-nums">{r.date}</td>
                              <td className="py-2.5 px-3 tabular-nums font-mono">RM {r.cashSales.toFixed(2)}</td>
                              <td className="py-2.5 px-3 tabular-nums font-mono text-black dark:text-white/75 font-bold">RM {r.qrSales.toFixed(2)}</td>
                              <td className="py-2.5 px-3 tabular-nums font-mono text-black dark:text-white/75">RM {r.expenses.toFixed(2)}</td>
                              <td className="py-2.5 px-3 tabular-nums font-mono font-bold text-black dark:text-white">RM {dailyNet.toFixed(2)}</td>
                              <td className="py-2.5 px-3 text-[0.875rem] text-black/70 dark:text-white/75 max-w-[160px] truncate">{displayRecord.notes}</td>
                              <td className="py-2.5 px-3 text-right print:hidden">
                                <RowActionMenu
                                  buttonClassName={roleTheme.iconButtonClass}
                                  menuWidthClass="w-44"
                                  ariaLabel={isEn ? `Actions for ${r.date}` : `Tindakan untuk ${r.date}`}
                                  items={[
                                    {
                                      label: isEn ? 'Edit Record' : 'Sunting Rekod',
                                      icon: <Edit3 className="w-3.5 h-3.5" />,
                                      onClick: () => setEditingRecord(r)
                                    },
                                    {
                                      label: isEn ? 'Delete Record' : 'Padam Rekod',
                                      icon: <Trash2 className="w-3.5 h-3.5" />,
                                      tone: 'danger',
                                      dividerBefore: true,
                                      onClick: () =>
                                        confirmDelete({
                                          itemName: `${r.date} - RM ${(r.cashSales + r.qrSales).toFixed(2)}`,
                                          itemType: isEn ? 'Daily Sales Record' : 'Rekod Jualan Harian',
                                          onConfirm: () => handleDelete(r.id)
                                        })
                                    }
                                  ]}
                                />
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

            </div>
          ) : (
            <div className="space-y-6 text-center py-4 animate-in fade-in duration-200">
              <div className="max-w-sm mx-auto bg-white p-6 rounded-3xl border-2 border-slate-900 shadow-xl text-black space-y-4">
                <div className="bg-rose-700 text-white p-3 rounded-2xl kbelia-small-caps text-sm flex items-center justify-center gap-2">
                  <span>DuitNow QR</span>
                </div>

                <div className="flex justify-center">
                  <QrCodeGraphic
                    value={buildBusinessQrPayload(resolvedBusinessName, kioskName)}
                    size={172}
                    monogramText="QR"
                    showDownloadButton
                    downloadFileName={`QR_Standee_${resolvedBusinessName.replace(/\s+/g, '_')}.png`}
                    downloadLabelBottom={resolvedBusinessName.toUpperCase()}
                    subcaption={kioskName}
                  />
                </div>

                <div>
                  <div className="font-extrabold text-sm text-black kbelia-small-caps">{resolvedBusinessName}</div>
                  <div className="text-[0.8125rem] font-mono text-black font-semibold">{kioskName}</div>
                  <div className="text-[0.8125rem] text-black/70 mt-1">
                    {isEn
                      ? 'Scan this QR code for official kiosk business review and verification on the KBelia Portal.'
                      : 'Imbas kod QR untuk semakan dan pengesahan rasmi perniagaan kiosk di Portal KBelia.'}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 print:hidden">
                <button
                  type="button"
                  onClick={handlePrint}
                  className={`px-5 py-2.5 text-sm inline-flex items-center gap-2 shadow-sm ${roleTheme.primaryButtonClass}`}
                >
                  <Printer className="w-4 h-4" />
                  <span>{isEn ? 'Print QR Standee' : 'Cetak Standee QR'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleDownloadPdf()}
                  disabled={isDownloadingPdf}
                  className={`px-5 py-2.5 text-sm inline-flex items-center gap-2 shadow-sm ${roleTheme.secondaryButtonClass}`}
                >
                  {isDownloadingPdf ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                  <span>
                    {isDownloadingPdf
                      ? isEn
                        ? 'Generating...'
                        : 'Menjana...'
                      : isEn
                      ? 'Download PDF'
                      : 'Muat Turun PDF'}
                  </span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 sm:px-7 border-t border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 flex items-center justify-between shrink-0 print:hidden">
          <div className="text-[0.8125rem] text-black/70 dark:text-white/75">
            {isDemoSession
              ? isEn
                ? 'Demo Mode: Cashflow records sync directly with Firebase.'
                : 'Mod Demo: Rekod buku tunai disegerakkan terus ke Firebase.'
              : isEn
              ? 'Records synced with your entrepreneur account.'
              : 'Rekod disegerakkan dengan akaun usahawan anda.'}
          </div>
          <button
            type="button"
            onClick={onClose}
            className={`px-5 py-2 text-sm ${roleTheme.secondaryButtonClass}`}
          >
            {isEn ? 'Close' : 'Tutup'}
          </button>
        </div>

      </div>

      <EditCashflowModal
        isOpen={Boolean(editingRecord)}
        record={editingRecord}
        ownerId={ownerId}
        businessName={resolvedBusinessName}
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
