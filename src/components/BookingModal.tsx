import React, { useState, useEffect } from 'react';
import { 
  X, 
  Building2, 
  Calendar, 
  Clock, 
  DollarSign, 
  MapPin, 
  Sparkles, 
  CheckCircle2, 
  AlertCircle,
  LogIn,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  RotateCcw,
  Store,
  Check
} from 'lucide-react';
import { CapsuleSlot, BusinessCategory, PortalSettings } from '../types';
import { useAuth } from '../context/AuthContext';
import { createCapsuleBooking } from '../services/dataService';
import { emitAdminOrMentorNotification } from '../services/notificationStore';
import confetti from 'canvas-confetti';
import { showToast } from './ToastNotification';
import { PortalImage } from './PortalImage';
import { resolveSlotImage } from '../utils/visualAssets';
import { ModernDatePicker } from './ModernDateTimePicker';
import { 
  validateMyKad, 
  validateMalaysianPhone, 
  saveFormDraft, 
  loadFormDraft, 
  clearFormDraft,
  maskMyKad 
} from '../utils/securityUtils';
import { useLanguage } from '../context/LanguageContext';
import {
  localizeBusinessCategory,
  localizeDistrict,
  localizeSlotDisplay
} from '../utils/i18nHelpers';
import { useFormValidation, bilingualRules } from '../hooks/useFormValidation';
import { ErrorRetryPanel } from './ErrorRetryPanel';
import { getDashboardRole, getRoleTheme } from '../utils/roleTheme';
import { DirectionalStepPanel, Tooltip } from './MotionPrimitives';
import { useModalDismiss } from '../hooks/useModalDismiss';

interface BookingModalProps {
  slot?: CapsuleSlot | null;
  selectedSlot?: CapsuleSlot | null;
  allSlots: CapsuleSlot[];
  portalSettings?: PortalSettings;
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  onBookingSuccess?: () => void;
}

const CATEGORIES: BusinessCategory[] = [
  'Makanan & Minuman (F&B)',
  'Fesyen, Batik & Kraf Kelantan',
  'Teknologi & Servis Digital',
  'Kecantikan & Kesihatan',
  'Pertanian & Agrotek',
  'Runcit & Gaya Hidup'
];

export const BookingModal: React.FC<BookingModalProps> = ({
  slot,
  selectedSlot,
  allSlots = [],
  portalSettings,
  isOpen,
  onClose,
  onSuccess,
  onBookingSuccess
}) => {
  const activeSlot = selectedSlot !== undefined ? selectedSlot : slot;
  const handleSuccess = onBookingSuccess || onSuccess;
  const { language } = useLanguage();
  const isEn = language === 'en';
  const { user, userProfile, openLoginModal, isAdmin, isMentor } = useAuth();
  const roleTheme = getRoleTheme(getDashboardRole(isAdmin, isMentor));
  const safeAllSlots = allSlots || [];
  const subsidyRate = portalSettings?.portalSubsidyRate ?? 50;
  const maxLeaseDuration = portalSettings?.maxLeaseDurationMonths ?? 12;
  const isMaintenanceMode = portalSettings?.systemStatus === 'maintenance';
  const todayISO = new Date().toISOString().split('T')[0];

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedSlotId, setSelectedSlotId] = useState<string>(slot?.id || (safeAllSlots[0]?.id || ''));
  const [businessName, setBusinessName] = useState(userProfile?.businessName || '');
  const [businessCategory, setBusinessCategory] = useState<BusinessCategory>(userProfile?.category || 'Makanan & Minuman (F&B)');
  const [durationMonths, setDurationMonths] = useState<number>(3);
  const [startDate, setStartDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [pitchNotes, setPitchNotes] = useState('');
  const [phone, setPhone] = useState(userProfile?.phone || '');
  const [icNumber, setIcNumber] = useState(userProfile?.icNumber || '');
  const [pdpaConsent, setPdpaConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitFailed, setSubmitFailed] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [hasDraftRestored, setHasDraftRestored] = useState(false);

  const {
    errors: fieldErrors,
    handleFieldBlur,
    handleFieldChange,
    validateAll,
    resetValidation,
  } = useFormValidation<{ businessName: string; phone: string; icNumber: string }>(
    {
      businessName: bilingualRules.required('nama perniagaan atau jenama anda', 'your business or brand name'),
      phone: (value, _vals, lang) => {
        if (!value.trim()) {
          return lang === 'en'
            ? 'Please enter a contact phone number.'
            : 'Sila masukkan nombor telefon untuk dihubungi.';
        }
        if (!validateMalaysianPhone(value)) {
          return lang === 'en'
            ? 'Please enter a valid Malaysian phone number.'
            : 'Sila masukkan nombor telefon Malaysia yang sah.';
        }
        return undefined;
      },
      icNumber: (value, _vals, lang) => {
        if (!value.trim()) {
          return lang === 'en'
            ? 'Please enter a valid 12-digit MyKad number.'
            : 'Sila masukkan nombor MyKad 12 digit yang sah.';
        }
        const icValidation = validateMyKad(value);
        if (!icValidation.isValid) {
          return (
            icValidation.errorMessage ||
            (lang === 'en'
              ? 'Please enter a valid 12-digit MyKad number.'
              : 'Sila masukkan nombor MyKad 12 digit yang sah.')
          );
        }
        return undefined;
      },
    },
    language
  );

  // Restore draft if available (or hydrate from profile) and reset submission on new open
  useEffect(() => {
    if (isOpen) {
      setSubmitted(false);
      setStep(1);
      setError(null);
      setSubmitFailed(false);
      resetValidation();

      const draft = loadFormDraft<any>('kiosk_booking');
      if (draft && draft.data && !hasDraftRestored) {
        if (draft.data.businessName) setBusinessName(draft.data.businessName);
        if (draft.data.businessCategory) setBusinessCategory(draft.data.businessCategory);
        if (draft.data.phone) setPhone(draft.data.phone);
        if (draft.data.icNumber) setIcNumber(draft.data.icNumber);
        if (draft.data.pitchNotes) setPitchNotes(draft.data.pitchNotes);
        if (draft.data.selectedSlotId) setSelectedSlotId(draft.data.selectedSlotId);
        setHasDraftRestored(true);
      } else if (!draft && !hasDraftRestored && userProfile) {
        if (!businessName && userProfile.businessName) setBusinessName(userProfile.businessName);
        if (userProfile.category) setBusinessCategory(userProfile.category);
        if (!phone && userProfile.phone) setPhone(userProfile.phone);
        if (!icNumber && userProfile.icNumber) setIcNumber(userProfile.icNumber);
        setHasDraftRestored(true);
      }
    } else {
      setHasDraftRestored(false);
    }
  }, [isOpen, hasDraftRestored, userProfile, resetValidation]);

  // Auto-save form draft on change
  useEffect(() => {
    if (isOpen && businessName) {
      saveFormDraft('kiosk_booking', {
        businessName,
        businessCategory,
        phone,
        icNumber,
        pitchNotes,
        selectedSlotId
      });
    }
  }, [isOpen, businessName, businessCategory, phone, icNumber, pitchNotes, selectedSlotId]);

  // Sync selected slot if prop changes or when modal is opened
  useEffect(() => {
    if (isOpen) {
      const isSlotFree = (s?: CapsuleSlot | null) => Boolean(s && s.status === 'available' && !s.currentTenantBusinessName);
      if (isSlotFree(activeSlot)) {
        setSelectedSlotId(activeSlot!.id);
      } else if (safeAllSlots.length > 0) {
        const firstAvailable = safeAllSlots.find(s => isSlotFree(s));
        if (firstAvailable) {
          setSelectedSlotId(firstAvailable.id);
        } else if (activeSlot) {
          setSelectedSlotId(activeSlot.id);
        } else if (safeAllSlots[0]) {
          setSelectedSlotId(safeAllSlots[0].id);
        }
      }
    }
  }, [activeSlot, safeAllSlots, isOpen]);

  const { handleBackdropClick } = useModalDismiss(isOpen, () => handleResetAndClose(), loading);

  if (!isOpen) return null;

  const currentSlot = safeAllSlots.find(s => s && s.id === selectedSlotId) || activeSlot || safeAllSlots[0];
  const displaySlot = currentSlot ? localizeSlotDisplay(currentSlot, language) : null;
  const isCurrentSlotAvailable = Boolean(currentSlot && currentSlot.status === 'available' && !currentSlot.currentTenantBusinessName);
  const monthlyRate = Number(currentSlot?.monthlyRate) || 150;
  const marketRate = subsidyRate > 0 && subsidyRate < 100
    ? Math.round(monthlyRate / (1 - subsidyRate / 100))
    : monthlyRate * 2;

  const handleNextStep = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError(null);
    setSubmitFailed(false);

    if (step === 1) {
      if (!currentSlot) {
        setError(isEn ? 'Please select a valid kiosk location.' : 'Sila pilih lokasi kiosk yang sah.');
        return;
      }
      if (!isCurrentSlotAvailable) {
        setError(
          isEn
            ? `Kiosk ${currentSlot.code} (${displaySlot?.name || currentSlot.name}) is currently occupied. Please select an available unit.`
            : `Kiosk ${currentSlot.code} (${displaySlot?.name || currentSlot.name}) telah disewa atau sedang beroperasi. Sila pilih kiosk yang masih kosong.`
        );
        return;
      }
      setStep(2);
    } else if (step === 2) {
      const nextErrors = validateAll({ businessName, phone, icNumber });
      if (Object.keys(nextErrors).length > 0) {
        setError(
          isEn
            ? 'Please review and correct the highlighted fields below.'
            : 'Sila periksa dan betulkan maklumat yang bertanda merah di bawah.'
        );
        return;
      }
      setStep(3);
    }
  };

  const executeBookingSubmit = async () => {
    if (!user) {
      setError(isEn ? 'Please sign in first to submit your application.' : 'Sila log masuk terlebih dahulu untuk memohon.');
      return;
    }

    if (isMaintenanceMode) {
      setError(
        isEn
          ? 'New applications are temporarily closed for maintenance. Please try again shortly.'
          : 'Sistem permohonan baharu sedang diselenggara buat sementara waktu. Sila cuba sebentar lagi.'
      );
      return;
    }

    if (!pdpaConsent) {
      setError(
        isEn
          ? 'Please tick the consent box before submitting.'
          : 'Sila tandakan kotak persetujuan sebelum meneruskan.'
      );
      return;
    }

    try {
      setLoading(true);
      setError(null);
      setSubmitFailed(false);

      await createCapsuleBooking({
        slotId: currentSlot.id,
        slotCode: currentSlot.code,
        slotName: currentSlot.name,
        hubLocation: currentSlot.hubLocation,
        applicantId: user.uid,
        applicantName: userProfile?.fullName || user.displayName || (isEn ? 'Youth Entrepreneur' : 'Usahawan Belia'),
        applicantEmail: user.email || '',
        applicantPhone: phone || userProfile?.phone || '+60',
        applicantMyKad: icNumber.trim(),
        businessName,
        businessCategory,
        durationMonths,
        startDate: startDate || todayISO,
        monthlyRate,
        pitchNotes
      });

      confetti({ particleCount: 70, spread: 60 });
      clearFormDraft('kiosk_booking');
      setSubmitted(true);
      emitAdminOrMentorNotification({
        title: isEn ? `New Kiosk Application: ${currentSlot.code}` : `Permohonan Kiosk Baharu: ${currentSlot.code}`,
        message: isEn
          ? `${businessName} (${userProfile?.fullName || user.displayName || 'Youth Entrepreneur'}) has applied for unit ${displaySlot?.name || currentSlot.name}.`
          : `${businessName} (${userProfile?.fullName || user.displayName || 'Usahawan Belia'}) telah memohon unit ${displaySlot?.name || currentSlot.name}.`,
        senderRole: 'user',
        targetRole: 'admin',
        targetUserId: '',
        sender: userProfile?.fullName || user.displayName || (isEn ? 'Youth Entrepreneur' : 'Usahawan Belia'),
        type: 'kiosk',
        actionTab: 'admin'
      });
      showToast({
        type: 'success',
        title: isEn ? 'Kiosk Application Submitted!' : 'Permohonan Kiosk Berjaya Dihantar!',
        message: isEn
          ? `Your application for ${displaySlot?.name || 'Youth Kiosk'} has been recorded. Our coordinator will review your profile.`
          : `Permohonan kiosk ${displaySlot?.name || 'Kiosk Belia'} telah direkodkan. Pegawai penyelaras akan menyemak profil anda.`
      });
      if (handleSuccess) handleSuccess();
    } catch (err: any) {
      console.error(err);
      setSubmitFailed(true);
      setError(
        err?.message ||
          (isEn
            ? 'Failed to submit kiosk application. Please check your connection and retry.'
            : 'Gagal menghantar permohonan kiosk. Sila semak sambungan dan cuba semula.')
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await executeBookingSubmit();
  };

  const handleResetAndClose = () => {
    setSubmitted(false);
    setError(null);
    setSubmitFailed(false);
    resetValidation();
    setStep(1);
    onClose();
  };

  return (
    <div
      onClick={handleBackdropClick}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-900/50 backdrop-blur-xs animate-fade-in overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-slate-300 dark:border-slate-600 animate-in transition-all max-h-[90vh] flex flex-col overflow-hidden my-auto"
        role="dialog"
        aria-modal="true"
      >
        
        {/* Header - STICKY & SHRINK-0 */}
        <div className="border-b border-[#E2DCCB] dark:border-[#24342D] py-4 px-6 sm:px-7 flex items-center justify-between bg-[#FAF8F3] dark:bg-[#101815] shrink-0 sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${roleTheme.activeMiniBtnClass}`}>
              <Store className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-black dark:text-white tracking-tight">
                {isEn ? 'Youth Kiosk Rental Application' : 'Permohonan Sewa Kiosk Belia'}
              </h3>
              <p className="text-[0.9375rem] text-black dark:text-white">
                {isEn
                  ? 'Kelantan Youth Entrepreneur Development Hub (KBelia)'
                  : 'Hab Pembangunan Usahawan Belia Kelantan (KBelia)'}
              </p>
            </div>
          </div>
          <Tooltip side="bottom" content={isEn ? 'Close' : 'Tutup'}>
            <button
              type="button"
              onClick={handleResetAndClose}
              className={roleTheme.iconButtonClass}
              aria-label={isEn ? 'Close' : 'Tutup'}
            >
              <X className="w-5 h-5" />
            </button>
          </Tooltip>
        </div>

        {/* Interactive Stepper */}
        {!submitted && (
          <div className="bg-slate-50 dark:bg-slate-900 px-6 py-4 border-b border-slate-300 dark:border-slate-600 shrink-0">
            <div className="flex items-center justify-between max-w-md mx-auto">
              
              {/* Step 1 Node */}
              <div className="flex flex-col items-center gap-1.5 flex-1">
                <div className="flex items-center w-full">
                  <div className="w-full h-0.5 opacity-0" />
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-[0.8125rem] font-bold transition-all shrink-0 ${
                    step >= 1
                      ? roleTheme.badgeClass
                      : 'bg-slate-200 dark:bg-slate-800 text-black/70 dark:text-white/75'
                  }`}>
                    {step > 1 ? <Check className="w-4 h-4 stroke-[3]" /> : '1'}
                  </div>
                  <div className={`w-full h-0.5 transition-colors ${
                    step > 1 ? roleTheme.progressFillClass : 'bg-slate-200 dark:bg-slate-700'
                  }`} />
                </div>
                <span className={`text-[0.8125rem] font-bold text-center leading-tight ${
                  step === 1 ? 'text-black dark:text-white/75 font-extrabold' : step > 1 ? 'text-black dark:text-white' : 'text-black/70'
                }`}>
                  {isEn ? 'Package & Location' : 'Pakej & Lokasi'}
                </span>
              </div>

              {/* Step 2 Node */}
              <div className="flex flex-col items-center gap-1.5 flex-1">
                <div className="flex items-center w-full">
                  <div className={`w-full h-0.5 transition-colors ${
                    step > 1 ? roleTheme.progressFillClass : 'bg-slate-200 dark:bg-slate-700'
                  }`} />
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-[0.8125rem] font-bold transition-all shrink-0 ${
                    step >= 2
                      ? roleTheme.badgeClass
                      : 'bg-slate-200 dark:bg-slate-800 text-black/70 dark:text-white/75'
                  }`}>
                    {step > 2 ? <Check className="w-4 h-4 stroke-[3]" /> : '2'}
                  </div>
                  <div className={`w-full h-0.5 transition-colors ${
                    step > 2 ? roleTheme.progressFillClass : 'bg-slate-200 dark:bg-slate-700'
                  }`} />
                </div>
                <span className={`text-[0.8125rem] font-bold text-center leading-tight ${
                  step === 2 ? 'text-black dark:text-white/75 font-extrabold' : step > 2 ? 'text-black dark:text-white' : 'text-black/70'
                }`}>
                  {isEn ? 'Founder Profile' : 'Profil Usahawan'}
                </span>
              </div>

              {/* Step 3 Node */}
              <div className="flex flex-col items-center gap-1.5 flex-1">
                <div className="flex items-center w-full">
                  <div className={`w-full h-0.5 transition-colors ${
                    step > 2 ? roleTheme.progressFillClass : 'bg-slate-200 dark:bg-slate-700'
                  }`} />
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-[0.8125rem] font-bold transition-all shrink-0 ${
                    step === 3
                      ? roleTheme.badgeClass
                      : 'bg-slate-200 dark:bg-slate-800 text-black/70 dark:text-white/75'
                  }`}>
                    3
                  </div>
                  <div className="w-full h-0.5 opacity-0" />
                </div>
                <span className={`text-[0.8125rem] font-bold text-center leading-tight ${
                  step === 3 ? 'text-black dark:text-white/75 font-extrabold' : 'text-black/70'
                }`}>
                  {isEn ? 'Preview & Confirm' : 'Prapapar & Sah'}
                </span>
              </div>

            </div>
          </div>
        )}

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1">
          {error && (
            <ErrorRetryPanel
              compact
              className="mb-4"
              message={error}
              onRetry={submitFailed && step === 3 && pdpaConsent ? () => void executeBookingSubmit() : undefined}
              isRetrying={loading}
            />
          )}

          {!user ? (
            <div className="text-center py-8">
              <LogIn className="w-10 h-10 text-black dark:text-white/75 mx-auto mb-3" />
              <h4 className="text-base font-bold text-black dark:text-white mb-2">
                {isEn ? 'Sign In Required to Apply' : 'Log Masuk Diperlukan untuk Memohon'}
              </h4>
              <p className="text-[0.9375rem] text-black dark:text-white/75 max-w-sm mx-auto mb-6">
                {isEn
                  ? 'Please sign in to your KBelia account first so your application status and offer letter can be linked directly to your profile.'
                  : 'Sila log masuk ke akaun KBelia anda terlebih dahulu supaya status permohonan dan surat tawaran dapat dipautkan terus ke profil anda.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  openLoginModal();
                }}
                className={`py-2.5 px-6 text-sm sm:text-[0.9375rem] ${roleTheme.primaryButtonClass}`}
              >
                {isEn ? 'Sign In' : 'Log Masuk'}
              </button>
            </div>
          ) : isMaintenanceMode ? (
            <div className="text-center py-8">
              <AlertCircle className="w-10 h-10 text-black/70 dark:text-white/75 mx-auto mb-3" />
              <h4 className="text-base font-bold text-black dark:text-white mb-2">
                {isEn ? 'Kiosk Applications Temporarily Closed' : 'Permohonan Kiosk Ditutup Sementara'}
              </h4>
              <p className="text-[0.9375rem] text-black dark:text-white/75 max-w-sm mx-auto mb-6">
                {portalSettings?.portalAnnouncement ||
                  (isEn
                    ? 'The system is undergoing scheduled maintenance. Please try again shortly.'
                    : 'Sistem sedang menjalani penyelenggaraan berjadual. Sila cuba sebentar lagi.')}
              </p>
              <button
                type="button"
                onClick={handleResetAndClose}
                className={`py-2.5 px-6 text-sm sm:text-[0.9375rem] ${roleTheme.secondaryButtonClass}`}
              >
                {isEn ? 'Close' : 'Tutup'}
              </button>
            </div>
          ) : submitted ? (
            <div className="text-center py-6">
              <CheckCircle2 className="w-12 h-12 text-black dark:text-white/75 mx-auto mb-3" />
              <h4 className="text-lg font-bold text-black dark:text-white mb-1">
                {isEn ? 'Kiosk Application Submitted!' : 'Permohonan Kiosk Berjaya Dihantar!'}
              </h4>
              <p className="text-[0.9375rem] text-black dark:text-white/75 max-w-md mx-auto leading-relaxed mb-4">
                {isEn
                  ? 'Our officers are reviewing your application. Check your latest status in your dashboard. Once approved, your official QR-verified Offer Letter will be available immediately.'
                  : 'Pegawai kami sedang menyemak permohonan anda. Sila semak status terkini di Dashboard anda. Sebaik diluluskan, Surat Tawaran Rasmi berkod QR akan terus tersedia.'}
              </p>
              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-sm text-black dark:text-white mb-6 max-w-sm mx-auto">
                {isEn ? 'Your Reference Number:' : 'Nombor Rujukan Anda:'}{' '}
                <strong>KBN-{currentSlot?.code}-{new Date().getFullYear()}</strong>
              </div>
              <button
                type="button"
                onClick={handleResetAndClose}
                className={`py-2.5 px-6 text-sm sm:text-[0.9375rem] ${roleTheme.primaryButtonClass}`}
              >
                {isEn ? 'Close' : 'Tutup'}
              </button>
            </div>
          ) : (
            <DirectionalStepPanel stepKey={step} orderIndex={step}>
              {/* STEP 1: LOKASI & PILIHAN PAKEJ KIOSK */}
              {step === 1 && (
                <form noValidate onSubmit={handleNextStep} className="space-y-5">
                  <div>
                    <label className="text-sm sm:text-[0.9375rem] font-medium text-black dark:text-white block mb-2">
                      {isEn ? 'Kiosk Location *' : 'Lokasi Kiosk *'}
                    </label>
                    <select
                      value={selectedSlotId}
                      onChange={(e) => setSelectedSlotId(e.target.value)}
                      className={`w-full px-4.5 py-3 rounded-xl text-sm sm:text-[0.9375rem] font-medium focus:outline-none transition-all cursor-pointer ${roleTheme.inputClass}`}
                    >
                      {safeAllSlots.map((s) => {
                        const isFree = s.status === 'available' && !s.currentTenantBusinessName;
                        const locS = localizeSlotDisplay(s, language);
                        return (
                          <option key={s.id} value={s.id} disabled={!isFree} className="dark:bg-slate-900">
                            {s.code} - {locS.name} ({localizeDistrict(s.district, language)}){' '}
                            {isFree
                              ? isEn
                                ? '· [Available]'
                                : '· [Kosong]'
                              : isEn
                              ? '· [Occupied]'
                              : '· [Telah Berdaftar - Penuh]'}
                          </option>
                        );
                      })}
                    </select>
                  </div>

                  {currentSlot && displaySlot && (
                    <div className="p-4 sm:p-4.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 flex flex-col sm:flex-row gap-4 items-start h-fit">
                      <div className="w-full sm:w-44 shrink-0 aspect-[4/3] sm:h-32 rounded-xl overflow-hidden border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800">
                        <PortalImage
                          src={resolveSlotImage(currentSlot)}
                          alt={isEn ? `Kiosk design ${displaySlot.name}` : `Reka bentuk kiosk ${displaySlot.name}`}
                          fallbackType="kiosk"
                          fallbackLabel={currentSlot.code}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      <div className="flex-1 min-w-0 flex flex-col gap-3 justify-between">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-[0.8125rem] font-bold text-black dark:text-white/75">
                                {currentSlot.code}
                              </span>
                              {displaySlot.size && (
                                <span className="text-[0.8125rem] text-black/70 dark:text-white/75">
                                  · {displaySlot.size}
                                </span>
                              )}
                            </div>
                            <h4 className="text-sm font-bold text-black dark:text-white mt-0.5">
                              {displaySlot.name}
                            </h4>
                            <p className="text-[0.9375rem] text-black dark:text-white/75 flex items-center gap-1 mt-0.5">
                              <MapPin className="w-3.5 h-3.5 text-black dark:text-white/75 shrink-0" />
                              <span className="truncate">{displaySlot.hubLocation} ({localizeDistrict(currentSlot.district, language)})</span>
                            </p>
                          </div>
                          {isCurrentSlotAvailable ? (
                            <span className="px-2.5 py-1 rounded-lg text-[0.8125rem] font-bold bg-emerald-100 text-black dark:bg-emerald-950 dark:text-white border border-emerald-200 dark:border-emerald-800 shrink-0">
                              {isEn ? 'Available' : 'Kosong'}
                            </span>
                          ) : (
                            <span className="px-2.5 py-1 rounded-lg text-[0.8125rem] font-bold bg-rose-100 text-black dark:bg-rose-950 dark:text-white border border-rose-200 dark:border-rose-800 shrink-0">
                              {isEn ? 'Occupied' : 'Penuh'}
                            </span>
                          )}
                        </div>

                        <div className="grid grid-cols-2 gap-3 text-sm pt-2.5 border-t border-slate-300 dark:border-slate-600">
                          <div className="p-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600">
                            <span className="text-black/70 dark:text-white/75 text-[0.8125rem] font-medium block">
                              {isEn ? 'Regular Market Rate:' : 'Kadar Pasaran Biasa:'}
                            </span>
                            <span className="line-through text-black/70 dark:text-white/75 font-semibold text-sm tabular-nums">
                              RM {marketRate} {isEn ? 'per month' : 'sebulan'}
                            </span>
                          </div>
                          <div className="p-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/40">
                            <span className="text-black dark:text-white text-[0.8125rem] font-bold block">
                              {isEn
                                ? `Youth Subsidized Rate (Save RM ${Math.max(0, marketRate - monthlyRate)}):`
                                : `Kadar Subsidi Belia (Jimat RM ${Math.max(0, marketRate - monthlyRate)}):`}
                            </span>
                            <span className="text-sm sm:text-base font-black text-black dark:text-white/75 tabular-nums">
                              RM {monthlyRate} {isEn ? 'per month' : 'sebulan'}
                            </span>
                          </div>
                        </div>

                        <div className="text-[0.8125rem] text-black dark:text-white/75">
                          <strong className="text-black dark:text-white">
                            {isEn ? 'Included Amenities:' : 'Kemudahan Termasuk:'}
                          </strong>{' '}
                          {displaySlot.amenities?.join(', ') ||
                            (isEn
                              ? 'Power Supply, Broadband Wi-Fi & 24/7 Security'
                              : 'Elektrik, Wi-Fi Jalur Lebar & Kawalan Keselamatan')}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Duration Cards */}
                  <div>
                    <label className="text-sm sm:text-[0.9375rem] font-medium text-black dark:text-white block mb-2">
                      {isEn ? 'Kiosk Lease Duration *' : 'Tempoh Sewaan Kiosk *'}
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {[
                        {
                          months: 3,
                          title: isEn ? '3 Months' : '3 Bulan',
                          subtitle: isEn ? 'Starter Package' : 'Pakej Permulaan',
                          total: `RM ${(monthlyRate * 3).toLocaleString()}`,
                          badge: isEn ? 'Market Trial' : 'Uji Pasaran',
                          badgeColor: 'bg-slate-100 text-black border border-slate-300 dark:bg-slate-800 dark:text-white'
                        },
                        {
                          months: 6,
                          title: isEn ? '6 Months' : '6 Bulan',
                          subtitle: isEn ? 'Growth Package' : 'Pakej Pertumbuhan',
                          total: `RM ${(monthlyRate * 6).toLocaleString()}`,
                          badge: isEn ? 'Most Popular' : 'Paling Popular',
                          badgeColor: 'bg-amber-50 text-black border border-amber-200 dark:bg-amber-950/40 dark:text-white font-bold'
                        },
                        {
                          months: 12,
                          title: isEn ? '12 Months' : '12 Bulan',
                          subtitle: isEn ? 'Full Annual Package' : 'Pakej Tahunan Penuh',
                          total: `RM ${(monthlyRate * 12).toLocaleString()}`,
                          badge: isEn ? 'Best Value' : 'Jimat & Stabil',
                          badgeColor: 'bg-blue-50 text-black border border-blue-200 dark:bg-blue-950/60 dark:text-white'
                        }
                      ].filter(pkg => pkg.months <= maxLeaseDuration).map((pkg) => {
                        const isSelected = durationMonths === pkg.months;
                        return (
                          <button
                            key={pkg.months}
                            type="button"
                            onClick={() => setDurationMonths(pkg.months)}
                            className={`p-3.5 rounded-xl text-left border transition-all cursor-pointer relative flex flex-col justify-between ${
                              isSelected
                                ? `${roleTheme.activeMiniBtnClass} ring-1 ring-current/20 shadow-xs`
                                : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 hover:border-slate-400 dark:hover:border-slate-500'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-1 mb-2">
                              <span className="text-xs font-semibold text-black/70 dark:text-white/75">
                                {pkg.badge}
                              </span>
                              <div className={`w-4 h-4 rounded-md border flex items-center justify-center ${
                                isSelected
                                  ? roleTheme.badgeClass + ' border-transparent'
                                  : 'border-slate-300 dark:border-slate-600'
                              }`}>
                                {isSelected && <CheckCircle2 className="w-3.5 h-3.5" />}
                              </div>
                            </div>
                            <div>
                              <div className="font-extrabold text-sm text-black dark:text-white">
                                {pkg.title}
                              </div>
                              <div className="text-[0.8125rem] text-black/70 dark:text-white/75">
                                {pkg.subtitle}
                              </div>
                            </div>
                            <div className="mt-2.5 pt-2 border-t border-slate-300 dark:border-slate-600 flex items-baseline justify-between">
                              <span className="text-[0.8125rem] text-black/70 dark:text-white/75">
                                {isEn ? 'Total:' : 'Jumlah:'}
                              </span>
                              <span className="text-sm font-black text-black dark:text-white/75 tabular-nums">{pkg.total}</span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Start Date */}
                  <div>
                    <label className="text-sm sm:text-[0.9375rem] font-medium text-black dark:text-white block mb-2">
                      {isEn ? 'Operations Start Date *' : 'Tarikh Mula Operasi *'}
                    </label>
                    <ModernDatePicker
                      value={startDate}
                      onChange={setStartDate}
                      valueFormat="iso"
                      minDate={todayISO}
                      placeholder={isEn ? 'Select operations start date' : 'Pilih tarikh mula operasi'}
                    />
                  </div>

                  {/* Action Buttons Footer */}
                  <div className="flex justify-end items-center gap-3 pt-5 border-t border-slate-300 dark:border-slate-600">
                    <button
                      type="button"
                      onClick={handleResetAndClose}
                      className={`py-2.5 px-5 text-sm sm:text-[0.9375rem] ${roleTheme.secondaryButtonClass}`}
                    >
                      {isEn ? 'Cancel' : 'Batal'}
                    </button>
                    <button
                      type="submit"
                      disabled={!isCurrentSlotAvailable}
                      className={`py-2.5 px-6 text-sm sm:text-[0.9375rem] flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed ${roleTheme.primaryButtonClass}`}
                    >
                      <span>{isEn ? 'Next' : 'Seterusnya'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </form>
              )}

              {/* STEP 2: PROFIL USAHAWAN */}
              {step === 2 && (
                <form noValidate onSubmit={handleNextStep} className="space-y-5">
                  {/* Row 1: Nama Perniagaan + Kategori */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="text-sm sm:text-[0.9375rem] font-medium text-black dark:text-white block mb-2">
                        {isEn ? 'Business Name *' : 'Nama Perniagaan *'}
                      </label>
                      <input
                        type="text"
                        required
                        aria-invalid={Boolean(fieldErrors.businessName)}
                        placeholder={isEn ? 'Enter business name' : 'Masukkan nama perniagaan'}
                        value={businessName}
                        onChange={(e) => {
                          const nextVal = e.target.value;
                          setBusinessName(nextVal);
                          handleFieldChange('businessName', nextVal, { businessName: nextVal, phone, icNumber });
                        }}
                        onBlur={(e) => handleFieldBlur('businessName', e.target.value, { businessName: e.target.value, phone, icNumber })}
                        className={`w-full px-4 py-2.5 rounded-xl text-sm sm:text-[0.9375rem] bg-slate-50 dark:bg-slate-900 border ${
                          fieldErrors.businessName 
                            ? 'border-rose-500 focus:ring-rose-500' 
                            : 'border-slate-300 dark:border-slate-600 focus:bg-white dark:focus:bg-slate-800 focus:border-blue-600 focus:ring-blue-500/30 dark:focus:border-blue-500'
                        } text-black dark:text-white placeholder:text-black/45 dark:placeholder:text-white/45 font-medium focus:outline-none focus:ring-2 transition-all`}
                      />
                      {fieldErrors.businessName && (
                        <p className="mt-1.5 text-[0.875rem] text-rose-700 dark:text-rose-300 flex items-center gap-1 font-medium">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          {fieldErrors.businessName}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="text-sm sm:text-[0.9375rem] font-medium text-black dark:text-white block mb-2">
                        {isEn ? 'Business Category *' : 'Kategori Perniagaan *'}
                      </label>
                      <select
                        value={businessCategory}
                        onChange={(e) => setBusinessCategory(e.target.value as BusinessCategory)}
                        className="w-full px-4 py-2.5 rounded-xl text-sm sm:text-[0.9375rem] bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 text-black dark:text-white font-medium focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-600 transition-all cursor-pointer dark:focus:border-blue-500"
                      >
                        {CATEGORIES.map((c) => (
                          <option key={c} value={c} className="dark:bg-slate-900">
                            {localizeBusinessCategory(c, language)}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Row 2: Nombor Telefon + Nombor Kad Pengenalan */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="text-sm sm:text-[0.9375rem] font-medium text-black dark:text-white block mb-2">
                        {isEn ? 'Phone Number *' : 'Nombor Telefon *'}
                      </label>
                      <input
                        type="tel"
                        required
                        aria-invalid={Boolean(fieldErrors.phone)}
                        placeholder={isEn ? 'Enter phone number' : 'Masukkan nombor telefon'}
                        value={phone}
                        onChange={(e) => {
                          const nextVal = e.target.value;
                          setPhone(nextVal);
                          handleFieldChange('phone', nextVal, { businessName, phone: nextVal, icNumber });
                        }}
                        onBlur={(e) => handleFieldBlur('phone', e.target.value, { businessName, phone: e.target.value, icNumber })}
                        className={`w-full px-4 py-2.5 rounded-xl text-sm sm:text-[0.9375rem] font-mono bg-slate-50 dark:bg-slate-900 border ${
                          fieldErrors.phone 
                            ? 'border-rose-500 focus:ring-rose-500' 
                            : 'border-slate-300 dark:border-slate-600 focus:bg-white dark:focus:bg-slate-800 focus:border-blue-600 focus:ring-blue-500/30 dark:focus:border-blue-500'
                        } text-black dark:text-white placeholder:text-black/45 dark:placeholder:text-white/45 focus:outline-none focus:ring-2 transition-all`}
                      />
                      {fieldErrors.phone && (
                        <p className="mt-1.5 text-[0.875rem] text-rose-700 dark:text-rose-300 flex items-center gap-1 font-medium">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          {fieldErrors.phone}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="text-sm sm:text-[0.9375rem] font-medium text-black dark:text-white block mb-2">
                        {isEn ? 'MyKad Number *' : 'Nombor Kad Pengenalan *'}
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={14}
                        aria-invalid={Boolean(fieldErrors.icNumber)}
                        placeholder={isEn ? 'Enter MyKad number' : 'Masukkan nombor kad pengenalan'}
                        value={icNumber}
                        onChange={(e) => {
                          const nextVal = e.target.value;
                          setIcNumber(nextVal);
                          handleFieldChange('icNumber', nextVal, { businessName, phone, icNumber: nextVal });
                        }}
                        onBlur={(e) => handleFieldBlur('icNumber', e.target.value, { businessName, phone, icNumber: e.target.value })}
                        className={`w-full px-4 py-2.5 rounded-xl text-sm sm:text-[0.9375rem] font-mono bg-slate-50 dark:bg-slate-900 border ${
                          fieldErrors.icNumber 
                            ? 'border-rose-500 focus:ring-rose-500' 
                            : 'border-slate-300 dark:border-slate-600 focus:bg-white dark:focus:bg-slate-800 focus:border-blue-600 focus:ring-blue-500/30 dark:focus:border-blue-500'
                        } text-black dark:text-white placeholder:text-black/45 dark:placeholder:text-white/45 focus:outline-none focus:ring-2 transition-all`}
                      />
                      {fieldErrors.icNumber && (
                        <p className="mt-1.5 text-[0.875rem] text-rose-700 dark:text-rose-300 flex items-center gap-1 font-medium">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          {fieldErrors.icNumber}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Row 3: Ringkasan Operasi Full Width */}
                  <div>
                    <label className="text-sm sm:text-[0.9375rem] font-medium text-black dark:text-white block mb-2">
                      {isEn ? 'Products & Operations Summary' : 'Penerangan Produk dan Operasi'}
                    </label>
                    <textarea
                      rows={3}
                      placeholder={
                        isEn
                          ? 'Briefly describe your products and daily kiosk operations'
                          : 'Masukkan penerangan ringkas produk dan operasi'
                      }
                      value={pitchNotes}
                      onChange={(e) => setPitchNotes(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl text-sm sm:text-[0.9375rem] bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 text-black dark:text-white placeholder:text-black/45 dark:placeholder:text-white/45 focus:bg-white dark:focus:bg-slate-800 focus:border-blue-600 focus:ring-2 focus:ring-blue-500/30 focus:outline-none transition-all dark:focus:border-blue-500"
                    />
                  </div>

                  {/* Action Buttons Footer */}
                  <div className="flex justify-end items-center gap-3 pt-5 border-t border-slate-300 dark:border-slate-600">
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className={`py-2.5 px-5 text-sm sm:text-[0.9375rem] flex items-center gap-2 ${roleTheme.secondaryButtonClass}`}
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>{isEn ? 'Back' : 'Kembali'}</span>
                    </button>
                    <button
                      type="submit"
                      className={`py-2.5 px-6 text-sm sm:text-[0.9375rem] flex items-center gap-2 ${roleTheme.primaryButtonClass}`}
                    >
                      <span>{isEn ? 'Next' : 'Seterusnya'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </form>
              )}

              {/* STEP 3: PRAPAPAR RINGKASAN & PERSETUJUAN PDPA */}
              {step === 3 && (
                <form noValidate onSubmit={handleSubmit} className="space-y-5">
                  <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-300 dark:border-slate-600">
                      <div>
                        <h4 className="text-sm sm:text-[0.9375rem] font-bold text-black dark:text-white">
                          {isEn ? 'Kiosk Application Package Summary' : 'Ringkasan Pakej Permohonan Kiosk'}
                        </h4>
                        <p className="text-[0.875rem] text-black/70 dark:text-white/75">
                          {isEn
                            ? 'Please verify your details before final confirmation'
                            : 'Sila semak maklumat sebelum pengesahan akhir'}
                        </p>
                      </div>
                      <span className={`text-[0.8125rem] font-bold ${roleTheme.accentTextClass}`}>
                        {isEn ? `${durationMonths}-Month Package` : `Pakej ${durationMonths} Bulan`}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm sm:text-[0.9375rem]">
                      <div>
                        <span className="text-black/70 dark:text-white/75 text-sm block font-medium">
                          {isEn ? 'Kiosk Unit:' : 'Premis Kiosk:'}
                        </span>
                        <span className="font-semibold text-black dark:text-white">
                          {currentSlot?.code} - {displaySlot?.name}
                        </span>
                      </div>
                      <div>
                        <span className="text-black/70 dark:text-white/75 text-sm block font-medium">
                          {isEn ? 'Hub Location:' : 'Lokasi Hab:'}
                        </span>
                        <span className="font-semibold text-black dark:text-white">{displaySlot?.hubLocation}</span>
                      </div>
                      <div>
                        <span className="text-black/70 dark:text-white/75 text-sm block font-medium">
                          {isEn ? 'Business Name:' : 'Nama Perniagaan:'}
                        </span>
                        <span className="font-semibold text-black dark:text-white">{businessName}</span>
                      </div>
                      <div>
                        <span className="text-black/70 dark:text-white/75 text-sm block font-medium">
                          {isEn ? 'Business Category:' : 'Kategori Perniagaan:'}
                        </span>
                        <span className="font-medium text-black dark:text-white">
                          {localizeBusinessCategory(businessCategory, language)}
                        </span>
                      </div>
                      <div>
                        <span className="text-black/70 dark:text-white/75 text-sm block font-medium">
                          {isEn ? 'Subsidized Rental Rate:' : 'Kadar Sewa Bersubsidi:'}
                        </span>
                        <span className="font-bold text-black dark:text-white/75 text-base tabular-nums">
                          RM {monthlyRate} {isEn ? 'per month' : 'sebulan'}
                        </span>
                      </div>
                      <div>
                        <span className="text-black/70 dark:text-white/75 text-sm block font-medium">
                          {isEn ? 'Start Date:' : 'Tarikh Mula:'}
                        </span>
                        <span className="font-medium text-black dark:text-white">{startDate}</span>
                      </div>
                    </div>
                  </div>

                  {/* Checkbox */}
                  <label className="flex items-start gap-3 p-4 rounded-xl border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 cursor-pointer hover:border-amber-400 transition-all select-none">
                    <input
                      type="checkbox"
                      checked={pdpaConsent}
                      onChange={(e) => setPdpaConsent(e.target.checked)}
                      className="mt-1 h-4.5 w-4.5 rounded border-slate-300 text-black dark:text-white focus:ring-blue-500/30 cursor-pointer shrink-0"
                    />
                    <div className="text-sm text-black dark:text-white leading-relaxed">
                      <strong className="text-black dark:text-white font-semibold block mb-0.5">
                        {isEn ? 'Declaration & Consent:' : 'Persetujuan:'}
                      </strong>
                      {isEn
                        ? 'I confirm all information above is accurate and consent to its processing for this kiosk application.'
                        : 'Saya mengesahkan semua maklumat di atas adalah benar dan bersetuju ia diproses bagi permohonan kiosk ini.'}
                    </div>
                  </label>

                  {/* Action Buttons Footer */}
                  <div className="flex justify-end items-center gap-3 pt-5 border-t border-slate-300 dark:border-slate-600">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className={`py-2.5 px-5 text-sm sm:text-[0.9375rem] flex items-center gap-2 ${roleTheme.secondaryButtonClass}`}
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>{isEn ? 'Back' : 'Kembali'}</span>
                    </button>
                    <button
                      type="submit"
                      disabled={loading || !pdpaConsent}
                      className={`py-2.5 px-6 text-sm sm:text-[0.9375rem] disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 ${roleTheme.primaryButtonClass}`}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>
                        {loading
                          ? isEn
                            ? 'Submitting application...'
                            : 'Menghantar permohonan...'
                          : isEn
                          ? 'Submit Application'
                          : 'Hantar Permohonan'}
                      </span>
                    </button>
                  </div>
                </form>
              )}
            </DirectionalStepPanel>
          )}
        </div>
      </div>
    </div>
  );
};
