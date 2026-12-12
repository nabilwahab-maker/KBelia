import React, { useState } from 'react';
import { 
  Award, 
  X, 
  CheckCircle2, 
  AlertCircle, 
  DollarSign, 
  Sparkles, 
  Building2, 
  CreditCard,
  Send,
  FileCheck2,
  FileText,
  Check
} from 'lucide-react';
import { BusinessCategory, BusinessListing, GrantApplication, PortalSettings, YouthProgram } from '../types';
import { useAuth } from '../context/AuthContext';
import { createGrantApplication } from '../services/dataService';
import { emitAdminOrMentorNotification } from '../services/notificationStore';
import confetti from 'canvas-confetti';
import { showToast } from './ToastNotification';
import { getDashboardRole, getRoleTheme } from '../utils/roleTheme';
import { useLanguage } from '../context/LanguageContext';
import { localizeBusinessCategory, localizeProgramDisplay } from '../utils/i18nHelpers';
import { useFormValidation, bilingualRules } from '../hooks/useFormValidation';
import { ErrorRetryPanel } from './ErrorRetryPanel';
import { useModalDismiss } from '../hooks/useModalDismiss';
import { isValidRegisteredSsm } from '../utils/securityUtils';

interface GrantModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (grant: GrantApplication) => void;
  initialProgramTitle?: string;
  initialGrantAmount?: string;
  programs?: YouthProgram[];
  portalSettings?: PortalSettings;
  myBusiness?: BusinessListing | null;
  existingGrants?: GrantApplication[];
  onGoToBusinessProfile?: () => void;
}

const CATEGORIES: BusinessCategory[] = [
  'Makanan & Minuman (F&B)',
  'Fesyen, Batik & Kraf Kelantan',
  'Teknologi & Servis Digital',
  'Kecantikan & Kesihatan',
  'Pertanian & Agrotek',
  'Runcit & Gaya Hidup'
];

const BANKS = [
  'Maybank',
  'CIMB Bank',
  'Bank Islam Malaysia',
  'RHB Bank',
  'Bank Simpanan Nasional (BSN)',
  'Public Bank',
  'Bank Muamalat',
  'Hong Leong Bank'
];

export const GrantModal: React.FC<GrantModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  initialProgramTitle,
  initialGrantAmount,
  programs = [],
  portalSettings,
  myBusiness,
  existingGrants = [],
  onGoToBusinessProfile
}) => {
  const { language } = useLanguage();
  const isEn = language === 'en';
  const { user, userProfile, openLoginModal, isAdmin, isMentor } = useAuth();
  const roleTheme = getRoleTheme(getDashboardRole(isAdmin, isMentor));
  const isMaintenanceMode = portalSettings?.systemStatus === 'maintenance';
  const hasPreselectedProgram = Boolean(initialProgramTitle && initialProgramTitle.trim());

  const grantSchemeOptions = React.useMemo(() => {
    const activeGrants = programs
      .filter((p) => p.category === 'Geran & Dana')
      .map((p) => {
        const display = localizeProgramDisplay(p, language);
        return {
          title: display.title,
          amount: display.grantAmount || p.grantAmount || 'RM3,000',
          badge: p.isFeatured ? (isEn ? 'Featured Scheme' : 'Skim Utama') : (isEn ? 'Grant Scheme' : 'Skim Geran'),
          description: display.description
        };
      });

    if (activeGrants.length > 0) return activeGrants;

    return [
      {
        title: isEn
          ? 'Kelantan Youth Kiosk Launch Grant 2026 (Phase 2)'
          : 'Geran Pelancaran Kiosk Belia Kelantan 2026 (Fasa 2)',
        amount: isEn ? 'RM3,000 + Kiosk Rental Subsidy' : 'RM3,000 + Subsidi Sewa Kiosk',
        badge: isEn ? 'Seed Capital' : 'Modal Permulaan',
        description: isEn
          ? 'Up to 50% youth kiosk rental subsidy for the first 6 months and RM3,000 startup micro-financing.'
          : 'Bantuan subsidi sewaan kiosk belia sehingga 50% selama 6 bulan pertama serta pembiayaan mikro permulaan RM3,000.'
      },
      {
        title: isEn
          ? 'Modern Craft & Batik Business Scale Catalyst Fund'
          : 'Dana Pemangkin Skala Niaga Produk Kraf & Batik Moden',
        amount: 'RM5,000',
        badge: isEn ? 'Scale-Up Grant' : 'Dana Pemangkin',
        description: isEn
          ? 'Matching grant for craft, canting batik, and songket entrepreneurs to upgrade workshop equipment and export marketing.'
          : 'Geran padanan khusus untuk usahawan kraf, batik canting dan songket bagi menaik taraf peralatan bengkel serta pemasaran eksport.'
      }
    ];
  }, [programs, language, isEn]);

  const [programTitle, setProgramTitle] = useState(
    initialProgramTitle?.trim() || grantSchemeOptions[0]?.title || ''
  );
  const [grantAmount, setGrantAmount] = useState(
    initialGrantAmount?.trim() || grantSchemeOptions[0]?.amount || 'RM3,000'
  );
  const [businessName, setBusinessName] = useState(userProfile?.businessName || '');
  const [businessCategory, setBusinessCategory] = useState<BusinessCategory>(userProfile?.category || 'Makanan & Minuman (F&B)');
  const [district, setDistrict] = useState(userProfile?.district || 'Kota Bharu');
  const [ssmNumber, setSsmNumber] = useState(userProfile?.ssmNumber || '');
  const [bankName, setBankName] = useState(userProfile?.bankName || 'Maybank');
  const [bankAccountNumber, setBankAccountNumber] = useState(userProfile?.bankAccountNumber || '');
  const [fundPurpose, setFundPurpose] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitFailed, setSubmitFailed] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const {
    errors: fieldErrors,
    handleFieldBlur,
    handleFieldChange,
    validateAll,
    resetValidation,
  } = useFormValidation<{ businessName: string; bankAccountNumber: string; fundPurpose: string }>(
    {
      businessName: bilingualRules.required('nama perniagaan atau jenama anda', 'your business or brand name'),
      bankAccountNumber: bilingualRules.bankAccount(),
      fundPurpose: bilingualRules.required('tujuan penggunaan dana secara ringkas', 'your proposed fund purpose'),
    },
    language
  );

  // Sync selected grant card, business profile, or reset to active schemes when opened
  React.useEffect(() => {
    if (!isOpen) return;
    if (initialProgramTitle && initialProgramTitle.trim()) {
      setProgramTitle(initialProgramTitle.trim());
      setGrantAmount(initialGrantAmount?.trim() || 'RM3,000');
    } else if (grantSchemeOptions.length > 0) {
      setProgramTitle(grantSchemeOptions[0].title);
      setGrantAmount(grantSchemeOptions[0].amount);
    }
    const nextBusinessName = myBusiness?.businessName || userProfile?.businessName;
    const nextSsm = myBusiness?.ssmNumber || userProfile?.ssmNumber;
    const nextBankName = myBusiness?.bankName || userProfile?.bankName;
    const nextBankAcct = myBusiness?.bankAccountNumber || userProfile?.bankAccountNumber;
    const nextDistrict = myBusiness?.district || userProfile?.district;
    if (nextBusinessName && !businessName) setBusinessName(nextBusinessName);
    if (myBusiness?.category) setBusinessCategory(myBusiness.category);
    if (nextSsm && !ssmNumber) setSsmNumber(nextSsm);
    if (nextBankName) setBankName(nextBankName);
    if (nextBankAcct && !bankAccountNumber) setBankAccountNumber(nextBankAcct);
    if (nextDistrict && nextDistrict !== 'Semua Jajahan') setDistrict(nextDistrict);
  }, [isOpen, initialProgramTitle, initialGrantAmount, userProfile, myBusiness, grantSchemeOptions]);

  const { handleBackdropClick } = useModalDismiss(isOpen, () => handleResetAndClose(), loading);

  if (!isOpen) return null;

  const hasBusiness = Boolean(myBusiness);
  const effectiveSsm = (ssmNumber || myBusiness?.ssmNumber || '').trim();
  const hasValidSsm = isValidRegisteredSsm(effectiveSsm);
  const hasDuplicateScheme = existingGrants.some(
    (g) =>
      g.status !== 'cancelled' &&
      g.status !== 'rejected' &&
      g.programTitle.trim().toLowerCase() === programTitle.trim().toLowerCase()
  );
  const noDuplicate = !hasDuplicateScheme;
  const isReadyToSubmit = hasBusiness && hasValidSsm && noDuplicate;

  const executeGrantSubmit = async () => {
    if (!user) {
      setError(
        isEn
          ? 'Please sign in first to submit your grant application.'
          : 'Sila log masuk terlebih dahulu untuk menghantar permohonan geran.'
      );
      return;
    }

    if (isMaintenanceMode) {
      setError(
        isEn
          ? 'The grant application system is temporarily under maintenance.'
          : 'Sistem permohonan geran sedang diselenggara sementara waktu.'
      );
      return;
    }

    if (!hasBusiness) {
      setError(
        isEn
          ? 'Please register your Directory Business Profile before applying for a grant.'
          : 'Sila lengkapkan Profil Perniagaan di Direktori sebelum memohon geran.'
      );
      return;
    }

    if (!hasValidSsm) {
      setError(
        isEn
          ? 'A valid registered SSM number is required.'
          : 'Nombor pendaftaran SSM yang sah diperlukan.'
      );
      return;
    }

    if (hasDuplicateScheme) {
      setError(
        isEn
          ? 'You already have an active application for this grant scheme.'
          : 'Anda sudah mempunyai permohonan aktif bagi skim geran ini.'
      );
      return;
    }

    const nextErrors = validateAll({ businessName, bankAccountNumber, fundPurpose });
    if (Object.keys(nextErrors).length > 0) {
      setError(
        isEn
          ? 'Please complete the highlighted fields below.'
          : 'Sila lengkapkan maklumat bertanda merah di bawah.'
      );
      return;
    }

    try {
      setLoading(true);
      setError(null);
      setSubmitFailed(false);

      const grantData = await createGrantApplication({
        programTitle,
        grantAmount,
        applicantId: user.uid,
        applicantName: userProfile?.fullName || user.displayName || (isEn ? 'Youth Entrepreneur' : 'Usahawan Belia'),
        applicantEmail: user.email || '',
        applicantPhone: userProfile?.phone || '-',
        businessName: businessName.trim(),
        businessCategory,
        district,
        ssmNumber: effectiveSsm,
        bankName,
        bankAccountNumber: bankAccountNumber.replace(/[\s-]/g, ''),
        fundPurpose: `${fundPurpose.trim()} (${isEn ? 'District' : 'Jajahan'}: ${district})`
      });

      confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
      setSubmitted(true);
      emitAdminOrMentorNotification({
        title: isEn ? `New Grant Application: ${grantAmount}` : `Permohonan Geran Baharu: ${grantAmount}`,
        message: isEn
          ? `${businessName.trim()} applied for ${programTitle} in ${district}.`
          : `${businessName.trim()} memohon ${programTitle} bagi jajahan ${district}.`,
        senderRole: 'user',
        targetRole: 'admin',
        targetUserId: '',
        sender: userProfile?.fullName || user.displayName || (isEn ? 'Youth Entrepreneur' : 'Usahawan Belia'),
        type: 'grant',
        actionTab: 'admin'
      });
      showToast({
        type: 'success',
        title: isEn ? 'Grant Application Submitted!' : 'Permohonan Geran Berjaya Dihantar!',
        message: isEn
          ? `Your application for ${programTitle} has been recorded. Review takes up to 3 working days.`
          : `Permohonan bagi ${programTitle} telah direkodkan. Semakan mengambil masa 3 hari bekerja.`
      });
      if (onSuccess) onSuccess(grantData);
    } catch (err: any) {
      console.error(err);
      setSubmitFailed(true);
      setError(
        err?.message ||
          (isEn
            ? 'Failed to submit grant application. Please check your connection and retry.'
            : 'Gagal menghantar permohonan geran. Sila semak sambungan dan cuba semula.')
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await executeGrantSubmit();
  };

  const handleResetAndClose = () => {
    setSubmitted(false);
    setError(null);
    setSubmitFailed(false);
    resetValidation();
    setFundPurpose('');
    onClose();
  };

  return (
    <div
      onClick={handleBackdropClick}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-900/50 backdrop-blur-xs animate-in fade-in duration-200 overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-slate-300 dark:border-slate-600 scale-100 transition-all max-h-[90vh] flex flex-col overflow-hidden my-auto"
        role="dialog"
        aria-modal="true"
      >
        
        {/* Header - STICKY and SHRINK-0 */}
        <div className="border-b border-[#E2DCCB] dark:border-[#24342D] py-4 px-6 sm:px-7 flex items-center justify-between bg-[#FAF8F3] dark:bg-[#101815] shrink-0 sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800/70 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-black dark:text-white tracking-tight">
                {isEn ? 'Grant & Capital Aid Application' : 'Permohonan Geran & Bantuan Modal'}
              </h3>
              <p className="text-[0.9375rem] text-black dark:text-white">
                {isEn ? 'Kelantan Youth Business Capital Aid Scheme' : 'Skim Bantuan Modal Perniagaan Belia Kelantan'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleResetAndClose}
            className={roleTheme.iconButtonClass}
            title={isEn ? 'Close' : 'Tutup'}
            aria-label={isEn ? 'Close' : 'Tutup'}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Modal Content */}
        <div className="p-6 overflow-y-auto flex-1">
          {submitted ? (
            <div className="text-center py-6 space-y-4">
              <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mx-auto border ${roleTheme.activeMiniBtnClass}`}>
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <h4 className="text-xl font-bold text-black dark:text-white">
                {isEn ? 'Grant Application Received!' : 'Permohonan Geran Diterima!'}
              </h4>
              <p className="text-sm text-black dark:text-white max-w-md mx-auto leading-relaxed">
                {isEn ? (
                  <>
                    Thank you, <strong>{userProfile?.fullName || user?.displayName || 'Youth Entrepreneur'}</strong>. Your application for <strong>{programTitle}</strong> valued at <strong>{grantAmount}</strong> has been recorded. Our admin team will contact you via WhatsApp for document verification.
                  </>
                ) : (
                  <>
                    Terima kasih, <strong>{userProfile?.fullName || user?.displayName || 'Usahawan Belia'}</strong>. Permohonan anda bagi <strong>{programTitle}</strong> bernilai <strong>{grantAmount}</strong> telah direkodkan. Pihak pentadbir akan menghubungi anda melalui WhatsApp untuk pengesahan dokumen.
                  </>
                )}
              </p>
              <div className="pt-3">
                <button
                  type="button"
                  onClick={handleResetAndClose}
                  className={`py-2.5 px-6 text-sm sm:text-[0.9375rem] ${roleTheme.primaryButtonClass}`}
                >
                  {isEn ? 'Done' : 'Selesai'}
                </button>
              </div>
            </div>
          ) : (
            <form noValidate onSubmit={handleSubmit} className="space-y-5">
              
              {!user && (
                <div className={`p-4 rounded-xl border flex items-center justify-between gap-3 text-sm sm:text-[0.9375rem] ${roleTheme.surfaceMutedClass} ${roleTheme.dividerClass}`}>
                  <span className="text-black dark:text-white font-medium">
                    {isEn ? 'Please sign in to submit an official grant application.' : 'Sila log masuk untuk menghantar permohonan geran rasmi.'}
                  </span>
                  <button
                    type="button"
                    onClick={() => openLoginModal()}
                    className={`px-4 py-2 text-sm shrink-0 ${roleTheme.primaryButtonClass}`}
                  >
                    {isEn ? 'Sign In' : 'Log Masuk'}
                  </button>
                </div>
              )}

              {error && (
                <ErrorRetryPanel
                  compact
                  message={error}
                  onRetry={submitFailed ? () => void executeGrantSubmit() : undefined}
                  isRetrying={loading}
                />
              )}

              {/* Compact 3-Chip Readiness Gate */}
              {user && (
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    {[
                      { label: isEn ? 'Business Profile' : 'Profil Niaga', ok: hasBusiness },
                      { label: isEn ? 'Valid SSM' : 'No. SSM Sah', ok: hasValidSsm },
                      { label: isEn ? 'No Duplicate' : 'Tiada Tindihan', ok: noDuplicate }
                    ].map((chip) => (
                      <span
                        key={chip.label}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold border ${
                          chip.ok
                            ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                            : 'bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300'
                        }`}
                      >
                        {chip.ok ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : <X className="w-3.5 h-3.5 stroke-[3]" />}
                        <span>{chip.label}</span>
                      </span>
                    ))}
                  </div>
                  {!hasBusiness && onGoToBusinessProfile && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onGoToBusinessProfile();
                      }}
                      className="text-xs font-bold text-blue-700 dark:text-blue-400 hover:underline cursor-pointer shrink-0"
                    >
                      {isEn ? 'Complete Profile →' : 'Lengkapkan Profil →'}
                    </button>
                  )}
                </div>
              )}

              {/* Selected Grant Summary (from card) OR Scheme Picker (standalone) */}
              {hasPreselectedProgram ? (
                <div className="space-y-2">
                  <label className="block text-sm sm:text-[0.9375rem] font-medium text-black dark:text-white">
                    {isEn ? 'Grant Scheme' : 'Skim Geran'}
                  </label>
                  <div
                    aria-readonly="true"
                    className="p-4 rounded-xl border border-slate-300 dark:border-slate-600 bg-slate-100/85 dark:bg-slate-900/75 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4 select-none"
                  >
                    <span className="font-bold text-sm sm:text-[0.9375rem] text-slate-900 dark:text-white leading-snug">
                      {programTitle}
                    </span>
                    <span className="text-base sm:text-lg font-extrabold text-emerald-700 dark:text-emerald-400 tabular-nums shrink-0">
                      {grantAmount}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <label className="block text-sm sm:text-[0.9375rem] font-medium text-black dark:text-white">
                      {isEn ? 'Grant Aid Scheme *' : 'Skim Geran Bantuan *'}
                    </label>
                  </div>

                  <div className="grid grid-cols-1 gap-3">
                    {grantSchemeOptions.map((pkg) => {
                      const isSelected = programTitle === pkg.title;
                      return (
                        <button
                          key={pkg.title}
                          type="button"
                          onClick={() => {
                            setProgramTitle(pkg.title);
                            setGrantAmount(pkg.amount);
                          }}
                          className={`p-4 rounded-xl text-left border transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                            isSelected
                              ? `${roleTheme.activeMiniBtnClass} ring-1 ring-current/20 shadow-xs`
                              : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 hover:border-slate-400 dark:hover:border-slate-500'
                          }`}
                        >
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-bold text-sm sm:text-[0.9375rem] text-black dark:text-white">
                                {pkg.title}
                              </span>
                              <span className="text-xs font-semibold text-black/65 dark:text-white/70">
                                · {pkg.badge}
                              </span>
                            </div>
                            <p className="text-[0.9375rem] text-black dark:text-white/75 leading-snug">
                              {pkg.description}
                            </p>
                          </div>

                          <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-300 dark:border-slate-600">
                            <span className="text-base sm:text-lg font-black text-black dark:text-white/75 tabular-nums">
                              {pkg.amount}
                            </span>
                            <div className={`mt-1 w-4 h-4 rounded-md border flex items-center justify-center ${
                              isSelected
                                ? roleTheme.badgeClass + ' border-transparent'
                                : 'border-slate-300 dark:border-slate-600'
                            }`}>
                              {isSelected && <CheckCircle2 className="w-3.5 h-3.5" />}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Grouped Section: Business Info */}
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm sm:text-[0.9375rem] font-medium text-black dark:text-white mb-2">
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
                        handleFieldChange('businessName', nextVal, { businessName: nextVal, bankAccountNumber, fundPurpose });
                      }}
                      onBlur={(e) => handleFieldBlur('businessName', e.target.value, { businessName: e.target.value, bankAccountNumber, fundPurpose })}
                      className={`w-full px-4 py-2.5 rounded-xl text-sm sm:text-[0.9375rem] bg-slate-50 dark:bg-slate-900 border ${
                        fieldErrors.businessName ? 'border-rose-500 focus:ring-rose-500' : 'border-slate-300 dark:border-slate-600 focus:bg-white dark:focus:bg-slate-800 focus:border-blue-600 focus:ring-blue-500/30 dark:focus:border-blue-500'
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
                    <label className="block text-sm sm:text-[0.9375rem] font-medium text-black dark:text-white mb-2">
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

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm sm:text-[0.9375rem] font-medium text-black dark:text-white mb-2">
                      {isEn ? 'Operating District *' : 'Jajahan Operasi *'}
                    </label>
                    <select
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl text-sm sm:text-[0.9375rem] bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 text-black dark:text-white font-medium focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-600 transition-all cursor-pointer dark:focus:border-blue-500"
                    >
                      <option value="Kota Bharu" className="dark:bg-slate-900">Kota Bharu</option>
                      <option value="Bachok" className="dark:bg-slate-900">Bachok</option>
                      <option value="Pasir Mas" className="dark:bg-slate-900">Pasir Mas</option>
                      <option value="Tumpat" className="dark:bg-slate-900">Tumpat</option>
                      <option value="Tanah Merah" className="dark:bg-slate-900">Tanah Merah</option>
                      <option value="Machang" className="dark:bg-slate-900">Machang</option>
                      <option value="Pasir Puteh" className="dark:bg-slate-900">Pasir Puteh</option>
                      <option value="Kuala Krai" className="dark:bg-slate-900">Kuala Krai</option>
                      <option value="Gua Musang" className="dark:bg-slate-900">Gua Musang</option>
                      <option value="Jeli" className="dark:bg-slate-900">Jeli</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm sm:text-[0.9375rem] font-medium text-black dark:text-white mb-2">
                      {isEn ? 'SSM Registration Number *' : 'Nombor Pendaftaran SSM *'}
                    </label>
                    <input
                      type="text"
                      required
                      placeholder={isEn ? 'e.g. 202401001234 / KT0123456-A' : 'cth. 202401001234 / KT0123456-A'}
                      value={ssmNumber}
                      onChange={(e) => setSsmNumber(e.target.value)}
                      className={`w-full px-4 py-2.5 rounded-xl text-sm sm:text-[0.9375rem] font-mono bg-slate-50 dark:bg-slate-900 border ${
                        ssmNumber.trim() && !hasValidSsm
                          ? 'border-rose-500 focus:ring-rose-500'
                          : 'border-slate-300 dark:border-slate-600 focus:bg-white dark:focus:bg-slate-800 focus:ring-blue-500/30 focus:border-blue-600 dark:focus:border-blue-500'
                      } text-black dark:text-white placeholder:text-black/45 dark:placeholder:text-white/45 focus:outline-none focus:ring-2 transition-all`}
                    />
                  </div>
                </div>

                {/* Banking Details for Grant Disbursement */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm sm:text-[0.9375rem] font-medium text-black dark:text-white mb-2">
                      {isEn ? 'Bank Name *' : 'Nama Bank *'}
                    </label>
                    <select
                      value={bankName}
                      onChange={(e) => setBankName(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl text-sm sm:text-[0.9375rem] bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 text-black dark:text-white font-medium focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-600 transition-all cursor-pointer dark:focus:border-blue-500"
                    >
                      {BANKS.map((bank) => (
                        <option key={bank} value={bank} className="dark:bg-slate-900">{bank}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm sm:text-[0.9375rem] font-medium text-black dark:text-white mb-2">
                      {isEn ? 'Bank Account Number *' : 'Nombor Akaun Bank *'}
                    </label>
                    <input
                      type="text"
                      required
                      aria-invalid={Boolean(fieldErrors.bankAccountNumber)}
                      placeholder={isEn ? 'Enter bank account number' : 'Masukkan nombor akaun bank'}
                      value={bankAccountNumber}
                      onChange={(e) => {
                        const nextVal = e.target.value;
                        setBankAccountNumber(nextVal);
                        handleFieldChange('bankAccountNumber', nextVal, { businessName, bankAccountNumber: nextVal, fundPurpose });
                      }}
                      onBlur={(e) => handleFieldBlur('bankAccountNumber', e.target.value, { businessName, bankAccountNumber: e.target.value, fundPurpose })}
                      className={`w-full px-4 py-2.5 rounded-xl text-sm sm:text-[0.9375rem] font-mono bg-slate-50 dark:bg-slate-900 border ${
                        fieldErrors.bankAccountNumber ? 'border-rose-500 focus:ring-rose-500' : 'border-slate-300 dark:border-slate-600 focus:bg-white dark:focus:bg-slate-800 focus:border-blue-600 focus:ring-blue-500/30 dark:focus:border-blue-500'
                      } text-black dark:text-white placeholder:text-black/45 dark:placeholder:text-white/45 focus:outline-none focus:ring-2 transition-all`}
                    />
                    {fieldErrors.bankAccountNumber && (
                      <p className="mt-1.5 text-[0.875rem] text-rose-700 dark:text-rose-300 flex items-center gap-1 font-medium">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        {fieldErrors.bankAccountNumber}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Fund Purpose */}
              <div>
                <label className="block text-sm sm:text-[0.9375rem] font-medium text-black dark:text-white mb-2">
                  {isEn ? 'Proposed Fund Usage *' : 'Cadangan Penggunaan Dana *'}
                </label>
                <textarea
                  required
                  rows={3}
                  aria-invalid={Boolean(fieldErrors.fundPurpose)}
                  placeholder={isEn ? 'Enter proposed fund purpose' : 'Masukkan cadangan penggunaan dana'}
                  value={fundPurpose}
                  onChange={(e) => {
                    const nextVal = e.target.value;
                    setFundPurpose(nextVal);
                    handleFieldChange('fundPurpose', nextVal, { businessName, bankAccountNumber, fundPurpose: nextVal });
                  }}
                  onBlur={(e) => handleFieldBlur('fundPurpose', e.target.value, { businessName, bankAccountNumber, fundPurpose: e.target.value })}
                  className={`w-full px-4 py-2.5 rounded-xl text-sm sm:text-[0.9375rem] bg-slate-50 dark:bg-slate-900 border ${
                    fieldErrors.fundPurpose ? 'border-rose-500 focus:ring-rose-500' : 'border-slate-300 dark:border-slate-600 focus:bg-white dark:focus:bg-slate-800 focus:border-blue-600 focus:ring-blue-500/30 dark:focus:border-blue-500'
                  } text-black dark:text-white placeholder:text-black/45 dark:placeholder:text-white/45 focus:outline-none focus:ring-2 transition-all`}
                />
                {fieldErrors.fundPurpose && (
                  <p className="mt-1.5 text-[0.875rem] text-rose-700 dark:text-rose-300 flex items-center gap-1 font-medium">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    {fieldErrors.fundPurpose}
                  </p>
                )}
              </div>

              {/* Auto-filled Identity Chip */}
              <div className="p-3.5 bg-slate-50 dark:bg-slate-900 rounded-lg border border-slate-300 dark:border-slate-600 flex items-center justify-between text-sm text-black dark:text-white/75">
                <span>
                  {isEn ? 'Registered Applicant:' : 'Pemohon Berdaftar:'}{' '}
                  <strong className="text-black dark:text-white">
                    {userProfile?.fullName || user?.displayName || (isEn ? 'Youth Entrepreneur' : 'Usahawan Belia')}
                  </strong>
                </span>
                <span>
                  {isEn ? 'Account Email:' : 'Emel Akaun:'}{' '}
                  <strong className="text-black dark:text-white">{user?.email || (isEn ? 'Not specified' : 'Tiada')}</strong>
                </span>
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
                  disabled={loading || !user || !isReadyToSubmit}
                  className={`py-2.5 px-6 text-sm sm:text-[0.9375rem] flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed ${roleTheme.primaryButtonClass}`}
                >
                  <Send className="w-4 h-4" />
                  <span>
                    {loading
                      ? isEn
                        ? 'Submitting application...'
                        : 'Menghantar permohonan...'
                      : isEn
                      ? 'Submit Application'
                      : 'Hantar'}
                  </span>
                </button>
              </div>

            </form>
          )}
        </div>

      </div>
    </div>
  );
};
