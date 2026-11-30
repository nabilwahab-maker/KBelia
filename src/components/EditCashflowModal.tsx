import React, { useEffect, useState } from 'react';
import { X, Save, Loader2, Edit3 } from 'lucide-react';
import { KioskDailySale } from '../types';
import { saveCashflowRecord } from '../services/dataService';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { getDashboardRole, getRoleTheme } from '../utils/roleTheme';
import { ModernDatePicker, addDaysIso, toLocalIsoDate } from './ModernDateTimePicker';
import { ErrorRetryPanel } from './ErrorRetryPanel';

interface EditCashflowModalProps {
  isOpen: boolean;
  record: KioskDailySale | null;
  ownerId: string;
  businessName?: string;
  onClose: () => void;
  onSaved: (updated: KioskDailySale) => void;
}

export const EditCashflowModal: React.FC<EditCashflowModalProps> = ({
  isOpen,
  record,
  ownerId,
  businessName,
  onClose,
  onSaved
}) => {
  const { isAdmin, isMentor } = useAuth();
  const { language } = useLanguage();
  const isEn = language === 'en';
  const roleTheme = getRoleTheme(getDashboardRole(isAdmin, isMentor));

  const [date, setDate] = useState('');
  const [cashSales, setCashSales] = useState('');
  const [qrSales, setQrSales] = useState('');
  const [expenses, setExpenses] = useState('');
  const [notes, setNotes] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && record) {
      setDate(record.date || new Date().toISOString().slice(0, 10));
      setCashSales(String(record.cashSales ?? 0));
      setQrSales(String(record.qrSales ?? 0));
      setExpenses(String(record.expenses ?? 0));
      setNotes(record.notes || '');
      setError(null);
      setIsSaving(false);
    }
  }, [isOpen, record]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSaving) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isSaving, onClose]);

  if (!isOpen || !record) return null;

  const cashVal = parseFloat(cashSales) || 0;
  const qrVal = parseFloat(qrSales) || 0;
  const expVal = parseFloat(expenses) || 0;
  const previewNet = cashVal + qrVal - expVal;

  const executeSave = async () => {
    setError(null);

    if (!date.trim()) {
      setError(isEn ? 'Please choose a record date.' : 'Sila pilih tarikh rekod.');
      return;
    }
    if (cashVal < 0 || qrVal < 0 || expVal < 0) {
      setError(
        isEn
          ? 'Sales and expense amounts cannot be less than RM0.'
          : 'Nilai jualan dan belanja tidak boleh kurang daripada RM0.'
      );
      return;
    }
    if (cashVal === 0 && qrVal === 0 && expVal === 0) {
      setError(
        isEn
          ? 'Please enter at least one sales or expense amount.'
          : 'Sila masukkan sekurang-kurangnya satu jumlah jualan atau belanja.'
      );
      return;
    }

    try {
      setIsSaving(true);
      const updated = await saveCashflowRecord({
        id: record.id,
        ownerId: record.ownerId || ownerId,
        businessName: record.businessName || businessName || (isEn ? 'Your Business' : 'Perniagaan Anda'),
        date: date.trim(),
        cashSales: cashVal,
        qrSales: qrVal,
        expenses: expVal,
        notes: notes.trim() || (isEn ? 'Daily sales record' : 'Rekod jualan harian'),
        createdAt: record.createdAt
      });
      onSaved(updated);
    } catch (err) {
      console.error('Gagal mengemas kini rekod jualan:', err);
      setError(
        isEn
          ? 'Could not save changes. Please check your connection and try again.'
          : 'Gagal menyimpan perubahan. Sila semak sambungan anda dan cuba lagi.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await executeSave();
  };

  return (
    <div
      className="fixed inset-0 z-[9995] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-cashflow-modal-title"
      onClick={() => {
        if (!isSaving) onClose();
      }}
    >
      <div
        className="relative w-full max-w-lg bg-white dark:bg-slate-800 rounded-2xl border border-slate-300 dark:border-slate-600 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className={`${roleTheme.surfaceMutedClass} border-b ${roleTheme.dividerClass} px-6 py-4 flex items-center justify-between`}>
          <div className="flex items-center gap-2.5 min-w-0">
            <div className={`w-9 h-9 rounded-xl ${roleTheme.activeMiniBtnClass} border flex items-center justify-center shrink-0`}>
              <Edit3 className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3 id="edit-cashflow-modal-title" className="text-sm sm:text-base font-bold text-black dark:text-white truncate">
                {isEn ? 'Edit Daily Sales Record' : 'Edit Rekod Jualan Harian'}
              </h3>
              <p className="text-[0.875rem] text-black/70 dark:text-white/75 truncate">
                {isEn
                  ? 'Update daily sales, expenses, and operational notes.'
                  : 'Kemaskini rekod jualan, perbelanjaan dan catatan harian.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={isSaving}
            onClick={onClose}
            aria-label={isEn ? 'Close edit dialog' : 'Tutup tetingkap edit'}
            className={`${roleTheme.iconButtonClass} disabled:opacity-40`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form noValidate onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <ErrorRetryPanel
              compact
              message={error}
              onRetry={() => {
                void executeSave();
              }}
              isRetrying={isSaving}
            />
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-sm font-semibold text-black dark:text-white mb-1.5">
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
              <label className="block text-sm font-semibold text-black dark:text-white mb-1.5">
                {isEn ? 'Cash Sales' : 'Jualan Tunai'}
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={cashSales}
                onChange={(e) => setCashSales(e.target.value)}
                placeholder={isEn ? 'Enter amount' : 'Masukkan jumlah'}
                className={`w-full px-3.5 py-2.5 rounded-xl text-sm sm:text-[0.9375rem] font-mono tabular-nums focus:outline-none ${roleTheme.inputClass}`}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-black dark:text-white mb-1.5">
                {isEn ? 'QR Sales' : 'Jualan QR'}
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={qrSales}
                onChange={(e) => setQrSales(e.target.value)}
                placeholder={isEn ? 'Enter amount' : 'Masukkan jumlah'}
                className={`w-full px-3.5 py-2.5 rounded-xl text-sm sm:text-[0.9375rem] font-mono tabular-nums focus:outline-none ${roleTheme.inputClass}`}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-black dark:text-white mb-1.5">
                {isEn ? 'Expenses' : 'Perbelanjaan'}
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={expenses}
                onChange={(e) => setExpenses(e.target.value)}
                placeholder={isEn ? 'Enter amount' : 'Masukkan jumlah'}
                className={`w-full px-3.5 py-2.5 rounded-xl text-sm sm:text-[0.9375rem] font-mono tabular-nums focus:outline-none ${roleTheme.inputClass}`}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-black dark:text-white mb-1.5">
              {isEn ? 'Notes' : 'Catatan'}
            </label>
            <input
              type="text"
              maxLength={500}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={isEn ? 'Enter notes' : 'Masukkan catatan'}
              className={`w-full px-3.5 py-2.5 rounded-xl text-sm sm:text-[0.9375rem] focus:outline-none ${roleTheme.inputClass}`}
            />
          </div>

          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 flex items-center justify-between text-sm">
            <span className="font-medium text-black/70 dark:text-white/75">
              {isEn ? 'Calculated Net Profit:' : 'Untung Bersih Dikira:'}
            </span>
            <span className="font-bold font-mono tabular-nums text-black dark:text-white">
              RM {previewNet.toFixed(2)}
            </span>
          </div>

          <div className="flex flex-col-reverse sm:flex-row justify-end items-center gap-3 pt-3 border-t border-slate-300 dark:border-slate-600">
            <button
              type="button"
              disabled={isSaving}
              onClick={onClose}
              className={`w-full sm:w-auto min-h-[42px] px-5 py-2.5 text-sm sm:text-[0.9375rem] disabled:opacity-50 ${roleTheme.secondaryButtonClass}`}
            >
              {isEn ? 'Cancel' : 'Batal'}
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className={`w-full sm:w-auto min-h-[42px] px-6 py-2.5 text-sm sm:text-[0.9375rem] shadow-sm inline-flex items-center justify-center gap-2 disabled:opacity-60 ${roleTheme.primaryButtonClass}`}
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                  <span>{isEn ? 'Saving changes...' : 'Menyimpan perubahan...'}</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 shrink-0" />
                  <span>{isEn ? 'Save' : 'Simpan'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
