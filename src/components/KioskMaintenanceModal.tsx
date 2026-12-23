import React, { useState, useEffect } from 'react';
import {
  Wrench,
  X,
  CheckCircle2,
  AlertCircle,
  Send,
  Zap,
  Droplets,
  Key,
  Home,
  Lock
} from 'lucide-react';
import { MaintenanceTicket } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { createMaintenanceTicket } from '../services/dataService';
import { emitAdminOrMentorNotification } from '../services/notificationStore';
import { getDashboardRole, getRoleTheme } from '../utils/roleTheme';
import { showToast } from './ToastNotification';
import { useFormValidation, bilingualRules } from '../hooks/useFormValidation';
import { ErrorRetryPanel } from './ErrorRetryPanel';
import { validateMalaysianPhone } from '../utils/securityUtils';
import { useModalDismiss } from '../hooks/useModalDismiss';

interface KioskMaintenanceModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultSlotCode?: string;
  defaultKioskName?: string;
  isEligible?: boolean;
}

export const KioskMaintenanceModal: React.FC<KioskMaintenanceModalProps> = ({
  isOpen,
  onClose,
  defaultSlotCode = 'CAP-KB-01',
  defaultKioskName = 'Hab Belia Kota Bharu Sentral',
  isEligible = true
}) => {
  const { language } = useLanguage();
  const { user, userProfile, isAdmin, isMentor } = useAuth();
  const roleTheme = getRoleTheme(getDashboardRole(isAdmin, isMentor));
  const [category, setCategory] = useState<MaintenanceTicket['issueCategory']>('Elektrik & Suis');
  const [description, setDescription] = useState('');
  const [reporterName, setReporterName] = useState('');
  const [reporterPhone, setReporterPhone] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitFailed, setSubmitFailed] = useState(false);
  const [ticketId, setTicketId] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const {
    errors: fieldErrors,
    handleFieldBlur,
    handleFieldChange,
    validateAll,
    resetValidation,
  } = useFormValidation<{ description: string; reporterName: string; reporterPhone: string }>(
    {
      description: bilingualRules.required('butiran kerosakan kiosk anda', 'the maintenance issue details'),
      reporterName: bilingualRules.required('nama penuh pengadu', 'reporter full name'),
      reporterPhone: (value, _vals, lang) => {
        if (!value.trim()) {
          return lang === 'en' ? 'Please enter your phone number.' : 'Sila masukkan nombor telefon anda.';
        }
        if (!validateMalaysianPhone(value)) {
          return lang === 'en'
            ? 'Please enter a valid Malaysian phone number.'
            : 'Sila masukkan nombor telefon Malaysia yang sah.';
        }
        return undefined;
      },
    },
    language
  );

  useEffect(() => {
    if (isOpen) {
      setSubmitted(false);
      setErrorMsg(null);
      setSubmitFailed(false);
      resetValidation();
      setDescription('');
      setReporterName(userProfile?.fullName || user?.displayName || '');
      setReporterPhone(userProfile?.phone || '');
    }
  }, [isOpen, userProfile, user, resetValidation]);

  const { handleBackdropClick } = useModalDismiss(isOpen, onClose, submitting);

  if (!isOpen) return null;

  const executeTicketSubmit = async () => {
    setErrorMsg(null);
    setSubmitFailed(false);
    if (!isAdmin && !isEligible) {
      setErrorMsg(
        language === 'en'
          ? 'Facility reports open after your kiosk is approved, tenancy agreement is signed, and rent is paid.'
          : 'Aduan fasiliti hanya dibuka selepas permohonan diluluskan, perjanjian sewa ditandatangani, dan sewa disahkan dibayar.'
      );
      return;
    }
    const nextErrors = validateAll({ description, reporterName, reporterPhone });
    if (Object.keys(nextErrors).length > 0) {
      setErrorMsg(
        language === 'en'
          ? 'Please complete the highlighted fields below.'
          : 'Sila lengkapkan maklumat bertanda merah di bawah.'
      );
      return;
    }

    try {
      setSubmitting(true);
      const created = await createMaintenanceTicket({
        ownerId: user?.uid || 'guest',
        slotCode: defaultSlotCode,
        kioskName: defaultKioskName,
        reporterName: reporterName.trim(),
        reporterPhone: reporterPhone.trim(),
        issueCategory: category,
        description: description.trim()
      });
      setTicketId(created.id);
      setSubmitted(true);
      emitAdminOrMentorNotification({
        title:
          language === 'en'
            ? `New Maintenance Ticket: ${defaultSlotCode}`
            : `Tiket Penyelenggaraan Baharu: ${defaultSlotCode}`,
        message:
          language === 'en'
            ? `${reporterName.trim()} reported a “${category}” issue at ${defaultKioskName}.`
            : `${reporterName.trim()} melaporkan isu “${category}” di ${defaultKioskName}.`,
        senderRole: 'user',
        targetRole: 'admin',
        targetUserId: '',
        sender: reporterName.trim() || (language === 'en' ? 'Youth Entrepreneur' : 'Usahawan Belia'),
        type: 'kiosk',
        actionTab: 'admin'
      });
      showToast({
        type: 'success',
        title: language === 'en' ? 'Maintenance Ticket Submitted' : 'Tiket Aduan Diterima',
        message: `${language === 'en' ? 'Reference No' : 'Nombor Rujukan'}: ${created.id}`
      });
    } catch (err: any) {
      setSubmitFailed(true);
      setErrorMsg(err?.message || (language === 'en'
        ? 'Failed to submit ticket. Please check your connection and retry.'
        : 'Gagal menghantar tiket aduan. Sila semak sambungan dan cuba semula.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await executeTicketSubmit();
  };

  return (
    <div
      onClick={handleBackdropClick}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in duration-200 overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-300 dark:border-slate-600 scale-100 transition-all max-h-[90vh] overflow-hidden flex flex-col my-6"
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="bg-[#FAF8F3] dark:bg-[#101815] border-b border-[#E2DCCB] dark:border-[#24342D] py-4.5 px-6 sm:px-7 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800/70 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
              <Wrench className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-black dark:text-white tracking-tight">
                {language === 'en' ? 'Kiosk Maintenance & Issue Ticket' : 'Tiket Aduan & Penyelenggaraan Kiosk'}
              </h3>
              <p className="text-[0.9375rem] text-black/70 dark:text-white/75">
                {language === 'en' ? 'Technical & Facilities Unit, Kelantan Youth Hub' : 'Unit Teknikal & Fasiliti Hab Usahawan K-Belia'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={language === 'en' ? 'Close' : 'Tutup'}
            className={roleTheme.iconButtonClass}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto">
          {errorMsg && (
            <ErrorRetryPanel
              compact
              className="mb-4"
              message={errorMsg}
              onRetry={submitFailed ? () => void executeTicketSubmit() : undefined}
              isRetrying={submitting}
            />
          )}

          {!isAdmin && !isEligible ? (
            <div className="py-8 px-4 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-900 flex items-center justify-center mx-auto text-black/50 dark:text-white/50">
                <Lock className="w-5 h-5" />
              </div>
              <h4 className="text-base font-bold text-black dark:text-white">
                {language === 'en' ? 'Facility Reports Not Yet Open' : 'Aduan Fasiliti Belum Dibuka'}
              </h4>
              <p className="text-sm text-black/65 dark:text-white/70 max-w-sm mx-auto leading-relaxed">
                {language === 'en'
                  ? 'Facility reports open after your kiosk is approved, tenancy agreement is signed, and rent is paid.'
                  : 'Aduan fasiliti hanya dibuka selepas permohonan diluluskan, perjanjian sewa ditandatangani, dan sewa disahkan dibayar.'}
              </p>
              <button
                type="button"
                onClick={onClose}
                className={`mt-2 py-2.5 px-6 text-sm ${roleTheme.secondaryButtonClass}`}
              >
                {language === 'en' ? 'Close' : 'Tutup'}
              </button>
            </div>
          ) : !submitted ? (
            <form noValidate onSubmit={handleSubmit} className="space-y-5">
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 flex items-center justify-between">
                <div>
                  <span className="text-black/70 dark:text-white/75 block text-[0.8125rem] kbelia-small-caps">
                    {language === 'en' ? 'Kiosk Location:' : 'Lokasi Kiosk:'}
                  </span>
                  <span className="text-sm sm:text-[0.9375rem] font-bold text-black dark:text-white">{defaultKioskName}</span>
                </div>
                <span className="font-mono font-bold text-sm sm:text-[0.9375rem] text-black dark:text-white px-2.5 py-1 rounded-md bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800/70">
                  {defaultSlotCode}
                </span>
              </div>

              {/* Category Selector */}
              <div>
                <label className="text-sm sm:text-[0.9375rem] font-medium text-black dark:text-white block mb-2">
                  {language === 'en' ? 'Issue Category *' : 'Kategori Kerosakan *'}
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  {[
                    { cat: 'Elektrik & Suis', labelEn: 'Electrical & Power', icon: Zap },
                    { cat: 'Paip & Air', labelEn: 'Plumbing & Water', icon: Droplets },
                    { cat: 'Pintu & Kunci', labelEn: 'Door & Lock', icon: Key },
                    { cat: 'Struktur & Bumbung', labelEn: 'Structure & Roof', icon: Home }
                  ].map(({ cat, labelEn, icon: Icon }) => {
                    const isSelected = category === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setCategory(cat as MaintenanceTicket['issueCategory'])}
                        className={`p-3 rounded-xl border text-left flex items-center gap-2.5 transition-all cursor-pointer ${
                          isSelected
                            ? `${roleTheme.activeMiniBtnClass} font-bold`
                            : 'bg-slate-50 dark:bg-slate-900 border-slate-300 dark:border-slate-600 text-black dark:text-white hover:border-slate-400 dark:hover:border-slate-500'
                        }`}
                      >
                        <Icon className={`w-4 h-4 shrink-0 ${isSelected ? roleTheme.accentTextClass : 'text-black/70 dark:text-white/70'}`} />
                        <span className="text-sm font-semibold">{language === 'en' ? labelEn : cat}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="text-sm sm:text-[0.9375rem] font-medium text-black dark:text-white block mb-2">
                  {language === 'en' ? 'Issue Details *' : 'Penerangan Masalah *'}
                </label>
                <textarea
                  rows={3}
                  required
                  aria-invalid={Boolean(fieldErrors.description)}
                  value={description}
                  onChange={(e) => {
                    const nextVal = e.target.value;
                    setDescription(nextVal);
                    handleFieldChange('description', nextVal, { description: nextVal, reporterName, reporterPhone });
                  }}
                  onBlur={(e) => handleFieldBlur('description', e.target.value, { description: e.target.value, reporterName, reporterPhone })}
                  placeholder={language === 'en' ? 'Enter issue details' : 'Masukkan penerangan masalah'}
                  className={`w-full px-4 py-2.5 rounded-xl text-sm sm:text-[0.9375rem] bg-slate-50 dark:bg-slate-900 border ${
                    fieldErrors.description ? 'border-rose-500 focus:ring-rose-500' : 'border-slate-300 dark:border-slate-600 focus:bg-white dark:focus:bg-slate-800 focus:border-blue-600 focus:ring-blue-500/30 dark:focus:border-blue-500'
                  } text-black dark:text-white placeholder:text-black/45 dark:placeholder:text-white/45 focus:outline-none focus:ring-2 transition-all`}
                />
                {fieldErrors.description && (
                  <p className="mt-1.5 text-[0.875rem] text-rose-700 dark:text-rose-300 flex items-center gap-1 font-medium">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    {fieldErrors.description}
                  </p>
                )}
              </div>

              {/* 2-Column Paired Inputs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="text-sm sm:text-[0.9375rem] font-medium text-black dark:text-white block mb-2">
                    {language === 'en' ? 'Reporter Name *' : 'Nama Pengadu *'}
                  </label>
                  <input
                    type="text"
                    required
                    aria-invalid={Boolean(fieldErrors.reporterName)}
                    placeholder={language === 'en' ? 'Enter full name' : 'Masukkan nama penuh'}
                    value={reporterName}
                    onChange={(e) => {
                      const nextVal = e.target.value;
                      setReporterName(nextVal);
                      handleFieldChange('reporterName', nextVal, { description, reporterName: nextVal, reporterPhone });
                    }}
                    onBlur={(e) => handleFieldBlur('reporterName', e.target.value, { description, reporterName: e.target.value, reporterPhone })}
                    className={`w-full px-4 py-2.5 rounded-xl text-sm sm:text-[0.9375rem] bg-slate-50 dark:bg-slate-900 border ${
                      fieldErrors.reporterName ? 'border-rose-500 focus:ring-rose-500' : 'border-slate-300 dark:border-slate-600 focus:bg-white dark:focus:bg-slate-800 focus:border-blue-600 focus:ring-blue-500/30 dark:focus:border-blue-500'
                    } text-black dark:text-white placeholder:text-black/45 dark:placeholder:text-white/45 focus:outline-none focus:ring-2 transition-all`}
                  />
                  {fieldErrors.reporterName && (
                    <p className="mt-1.5 text-[0.875rem] text-rose-700 dark:text-rose-300 flex items-center gap-1 font-medium">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      {fieldErrors.reporterName}
                    </p>
                  )}
                </div>
                <div>
                  <label className="text-sm sm:text-[0.9375rem] font-medium text-black dark:text-white block mb-2">
                    {language === 'en' ? 'Phone Number *' : 'Nombor Telefon *'}
                  </label>
                  <input
                    type="tel"
                    required
                    aria-invalid={Boolean(fieldErrors.reporterPhone)}
                    placeholder={language === 'en' ? 'Enter phone number' : 'Masukkan nombor telefon'}
                    value={reporterPhone}
                    onChange={(e) => {
                      const nextVal = e.target.value;
                      setReporterPhone(nextVal);
                      handleFieldChange('reporterPhone', nextVal, { description, reporterName, reporterPhone: nextVal });
                    }}
                    onBlur={(e) => handleFieldBlur('reporterPhone', e.target.value, { description, reporterName, reporterPhone: e.target.value })}
                    className={`w-full px-4 py-2.5 rounded-xl text-sm sm:text-[0.9375rem] font-mono bg-slate-50 dark:bg-slate-900 border ${
                      fieldErrors.reporterPhone ? 'border-rose-500 focus:ring-rose-500' : 'border-slate-300 dark:border-slate-600 focus:bg-white dark:focus:bg-slate-800 focus:border-blue-600 focus:ring-blue-500/30 dark:focus:border-blue-500'
                    } text-black dark:text-white placeholder:text-black/45 dark:placeholder:text-white/45 focus:outline-none focus:ring-2 transition-all`}
                  />
                  {fieldErrors.reporterPhone && (
                    <p className="mt-1.5 text-[0.875rem] text-rose-700 dark:text-rose-300 flex items-center gap-1 font-medium">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      {fieldErrors.reporterPhone}
                    </p>
                  )}
                </div>
              </div>

              {/* Action Buttons Footer */}
              <div className="flex justify-end items-center gap-3 pt-5 border-t border-slate-300 dark:border-slate-600">
                <button
                  type="button"
                  onClick={onClose}
                  className={`py-2.5 px-5 text-sm sm:text-[0.9375rem] ${roleTheme.secondaryButtonClass}`}
                >
                  {language === 'en' ? 'Cancel' : 'Batal'}
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className={`py-2.5 px-6 text-sm sm:text-[0.9375rem] disabled:opacity-50 disabled:cursor-not-allowed shadow-sm inline-flex items-center gap-2 ${roleTheme.primaryButtonClass}`}
                >
                  <Send className="w-4 h-4" />
                  <span>{submitting ? (language === 'en' ? 'Submitting ticket...' : 'Menghantar tiket...') : (language === 'en' ? 'Submit Ticket' : 'Hantar')}</span>
                </button>
              </div>
            </form>
          ) : (
            <div className="text-center py-6">
              <CheckCircle2 className={`w-12 h-12 mx-auto mb-3 ${roleTheme.accentTextClass}`} />
              <h4 className="text-base sm:text-lg font-bold text-black dark:text-white mb-1">
                {language === 'en' ? `Maintenance Ticket #${ticketId} Submitted` : `Tiket Aduan #${ticketId} Berjaya Dihantar`}
              </h4>
              <p className="text-[0.9375rem] text-black dark:text-white/75 leading-relaxed max-w-sm mx-auto mb-6">
                {language === 'en'
                  ? 'The facilities technical team has been notified. An on-duty technician will contact you within 2-4 working hours.'
                  : 'Pasukan teknikal fasiliti Hab Usahawan telah dimaklumkan. Juruteknik bertugas akan menghubungi anda dalam tempoh 2-4 jam waktu bekerja.'}
              </p>
              <button
                type="button"
                onClick={onClose}
                className={`py-2.5 px-6 text-sm sm:text-[0.9375rem] ${roleTheme.primaryButtonClass}`}
              >
                {language === 'en' ? 'Close' : 'Tutup'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
