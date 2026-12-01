import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  Store, 
  ChevronLeft, 
  CheckCircle2, 
  AlertCircle, 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  User, 
  ShieldCheck, 
  LogIn, 
  UserPlus, 
  Phone,
  MapPin,
  Sparkles,
  Sun,
  Moon,
  HelpCircle,
  X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { UMKTab } from './UMKHeader';
import { KBeliaLogo } from './KBeliaLogo';
import { KelantanDistrict } from '../types';
import { getRoleTheme } from '../utils/roleTheme';
import { Tooltip, usePasswordErrorShake } from './MotionPrimitives';
import { useFormValidation, bilingualRules } from '../hooks/useFormValidation';
import { ErrorRetryPanel } from './ErrorRetryPanel';
import { useModalDismiss } from '../hooks/useModalDismiss';

interface RegisterPageProps {
  setActiveTab: (tab: UMKTab) => void;
  onOpenBooking?: () => void;
}

const DISTRICT_LIST: KelantanDistrict[] = [
  'Kota Bharu', 'Bachok', 'Pasir Mas', 'Tumpat', 'Pasir Puteh',
  'Machang', 'Tanah Merah', 'Jeli', 'Kuala Krai', 'Gua Musang'
];

// Clean Google Multi-color G Icon
const GoogleIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg className={className} viewBox="0 0 24 24">
    <path
      fill="#4285F4"
      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.66v3.05h3.87c2.27-2.09 3.67-5.17 3.67-9.15z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.87-3.05c-1.08.72-2.45 1.16-4.06 1.16-3.13 0-5.78-2.11-6.73-4.96H1.26v3.15C3.25 21.36 7.35 24 12 24z"
    />
    <path
      fill="#FBBC05"
      d="M5.27 14.24c-.25-.72-.38-1.49-.38-2.24s.13-1.52.38-2.24V6.61H1.26C.46 8.23 0 10.06 0 12s.46 3.77 1.26 5.39l4.01-3.15z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.35 0 3.25 2.64 1.26 6.61l4.01 3.15c.95-2.85 3.6-4.96 6.73-4.96z"
    />
  </svg>
);

export const RegisterPage: React.FC<RegisterPageProps> = ({ setActiveTab }) => {
  const { 
    registerNewUser, 
    loginWithGoogle, 
    authError, 
    clearAuthError 
  } = useAuth();

  const { theme, toggleTheme } = useTheme();
  const { language } = useLanguage();
  const isEn = language === 'en';

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, []);

  // Form Fields matching screenshot
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [phone, setPhone] = useState('');
  const [district, setDistrict] = useState<KelantanDistrict>('Kota Bharu');
  const [agreeTerms, setAgreeTerms] = useState(true);

  // Wrong password shake
  const passShake = usePasswordErrorShake();

  // States
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionAction, setSubmissionAction] = useState<'register' | 'google' | null>(null);
  const [lastFailedAction, setLastFailedAction] = useState<'register' | 'google' | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [showTermsModal, setShowTermsModal] = useState(false);
  const { handleBackdropClick: handleTermsBackdropClick } = useModalDismiss(
    showTermsModal,
    () => setShowTermsModal(false)
  );

  const registerValidation = useFormValidation(
    {
      firstName: bilingualRules.required('nama pertama', 'your first name'),
      lastName: bilingualRules.required('nama akhir', 'your last name'),
      email: bilingualRules.email(),
      password: bilingualRules.password(6),
    },
    language
  );

  const executeRegister = async () => {
    setErrorMessage(null);
    setSuccessMessage(null);
    setLastFailedAction(null);
    clearAuthError();

    const validationErrors = registerValidation.validateAll({
      firstName,
      lastName,
      email,
      password,
    });
    if (Object.keys(validationErrors).length > 0) {
      if (validationErrors.password) {
        passShake.triggerError();
      }
      return;
    }

    if (!agreeTerms) {
      setErrorMessage(isEn ? 'You must agree to the Terms and Conditions & Privacy Policy.' : 'Sila bersetuju dengan Terma & Syarat serta Dasar Privasi.');
      return;
    }

    const fullName = `${firstName.trim()} ${lastName.trim()}`.trim() || firstName.trim() || lastName.trim();

    setIsSubmitting(true);
    setSubmissionAction('register');

    try {
      const res = await registerNewUser(
        fullName,
        email.trim(),
        district,
        phone.trim() || '+60110000000',
        `${fullName} Enterprise`,
        password.trim()
      );

      if (res.success) {
        passShake.clearError();
        setLastFailedAction(null);
        setSuccessMessage(isEn ? 'Registration successful! Launching your entrepreneur dashboard...' : 'Pendaftaran berjaya! Membuka papan pemuka usahawan belia anda...');
        setTimeout(() => {
          setActiveTab('merchant');
        }, 800);
      } else {
        setLastFailedAction('register');
        if ((res.error || '').toLowerCase().includes('kata laluan') || (res.error || '').toLowerCase().includes('password')) {
          passShake.triggerError();
        }
        setErrorMessage(res.error || (isEn ? 'Registration failed. Please try again.' : 'Pendaftaran gagal. Sila cuba lagi.'));
      }
    } catch (err: any) {
      setLastFailedAction('register');
      setErrorMessage(err?.message || (isEn ? 'Error processing registration.' : 'Ralat semasa memproses pendaftaran.'));
    } finally {
      setIsSubmitting(false);
      setSubmissionAction(null);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await executeRegister();
  };

  const handleGoogleSignup = async () => {
    setErrorMessage(null);
    setSuccessMessage(null);
    setLastFailedAction(null);
    setIsSubmitting(true);
    setSubmissionAction('google');
    try {
      const res = await loginWithGoogle();
      if (res.success) {
        setSuccessMessage(isEn ? 'Google sign up successful! Redirecting...' : 'Pendaftaran Google berjaya! Mengalihkan ke papan pemuka...');
        setTimeout(() => {
          setActiveTab('merchant');
        }, 600);
      } else {
        setLastFailedAction('google');
        setErrorMessage(res.error || (isEn ? 'Google sign up was unsuccessful.' : 'Pendaftaran Google tidak berjaya.'));
      }
    } catch (err: any) {
      setLastFailedAction('google');
      setErrorMessage(err?.message || (isEn ? 'Error connecting to Google.' : 'Ralat menyambung ke akaun Google.'));
    } finally {
      setIsSubmitting(false);
      setSubmissionAction(null);
    }
  };

  return (
    <div 
      id="kbelia-register-page" 
      className="min-h-screen w-full bg-slate-50 dark:bg-slate-900 text-black dark:text-white transition-colors duration-200"
    >
      <main className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-12 relative">
        
        {/* ======================================================== */}
        {/* RIGHT COLUMN (DESKTOP): EXPANDED SIGN UP FORM            */}
        {/* ======================================================== */}
        <div className="flex flex-col justify-between p-6 sm:p-10 lg:p-14 xl:p-16 w-full min-h-screen z-10 lg:col-span-7 xl:col-span-8 order-1 lg:order-2 bg-white dark:bg-slate-900">
          
          {/* TOP BAR: BACK TO DASHBOARD */}
          <div className="w-full flex items-center justify-between pt-2 pb-6">
            <button
              type="button"
              onClick={() => {
                window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
                setActiveTab('landing');
              }}
              className="inline-flex items-center gap-1.5 text-sm sm:text-[0.9375rem] font-semibold text-black/70 dark:text-white/75 hover:text-black dark:hover:text-white transition-colors cursor-pointer group"
            >
              <ChevronLeft className="w-4 h-4 text-black/70 dark:text-white/75 group-hover:text-black dark:group-hover:text-white group-hover:-translate-x-0.5 transition-transform" />
              <span>{isEn ? 'Back' : 'Kembali'}</span>
            </button>

            {/* Mobile-only official brand logo */}
            <div className="lg:hidden">
              <KBeliaLogo size="sm" />
            </div>
          </div>

          {/* CENTER FORM CONTAINER */}
          <div className="w-full max-w-[500px] lg:max-w-[540px] xl:max-w-[560px] mx-auto my-auto py-6">
            
            {/* HEADING & SUBTITLE */}
            <div className="mb-6 sm:mb-8 text-left">
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-black dark:text-white tracking-tight">
                {isEn ? 'Youth Entrepreneur Registration' : 'Daftar Akaun Usahawan Belia'}
              </h1>
              <p className="text-[0.9375rem] lg:text-base text-black/70 dark:text-white/75 mt-2 font-normal leading-relaxed">
                {isEn
                  ? 'Registration is exclusively for Kelantan Youth Entrepreneurs (Mentor and Administrator accounts are provisioned internally).'
                  : 'Pendaftaran khusus untuk Usahawan Belia Kelantan sahaja (akaun Mentor dan Pentadbir diuruskan secara dalaman).'}
              </p>
            </div>

            {/* SOCIAL / QUICK ACTION BUTTONS (GOOGLE & YOUTH PRESET) */}
            <div className="grid grid-cols-2 gap-3 mb-5">
              <button
                type="button"
                onClick={handleGoogleSignup}
                disabled={isSubmitting}
                className="flex items-center justify-center gap-2.5 py-2.5 px-3 rounded-xl bg-slate-50 hover:bg-amber-50/70 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-600 text-black dark:text-white text-sm font-semibold transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <GoogleIcon className="w-4 h-4 shrink-0" />
                <span className="truncate">
                  {submissionAction === 'google'
                    ? (isEn ? 'Connecting...' : 'Menyambung...')
                    : (isEn ? 'Google Sign-Up' : 'Akaun Google')}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setFirstName('Usahawan');
                  setLastName('Belia');
                  setEmail('usahawan.belia@gmail.com');
                  setPassword('kbelia123');
                }}
                className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-slate-50 hover:bg-amber-50/70 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-600 text-black dark:text-white text-sm font-semibold transition-all cursor-pointer"
              >
                <Store className="w-4 h-4 text-black dark:text-white/75 shrink-0" />
                <span className="truncate">{isEn ? 'Youth Preset' : 'Isi Automatik'}</span>
              </button>
            </div>

            {/* DIVIDER: OR / ATAU */}
            <div className="relative my-6 text-center">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-300 dark:border-slate-600"></div>
              </div>
              <span className="relative bg-white dark:bg-slate-900 px-3.5 text-sm text-black/70 dark:text-white/75 font-medium">
                {isEn ? 'Or' : 'Atau'}
              </span>
            </div>

            {/* ALERT NOTICES: ERROR & SUCCESS */}
            {(errorMessage || authError) && (
              <ErrorRetryPanel
                compact
                className="mb-4 animate-fade-slide-up"
                title={isEn ? 'Registration error' : 'Pendaftaran gagal'}
                message={errorMessage || authError || ''}
                isRetrying={isSubmitting}
                onRetry={lastFailedAction === 'google' ? handleGoogleSignup : executeRegister}
              />
            )}

            {successMessage && (
              <div className="mb-4 p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/60 rounded-xl text-black dark:text-white text-sm flex items-center gap-2.5 animate-fade-slide-up">
                <CheckCircle2 className="w-4 h-4 text-black dark:text-white shrink-0" />
                <span className="font-bold flex-1 leading-relaxed">{successMessage}</span>
              </div>
            )}

            {/* FORM: SIGN UP */}
            <form noValidate onSubmit={handleRegisterSubmit} className="space-y-4">
              
              {/* FIRST NAME & LAST NAME */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-black dark:text-white mb-1.5">
                    {isEn ? 'First Name *' : 'Nama Pertama *'}
                  </label>
                  <input
                    type="text"
                    required
                    aria-invalid={Boolean(registerValidation.errors.firstName)}
                    value={firstName}
                    onChange={(e) => {
                      const val = e.target.value;
                      setFirstName(val);
                      registerValidation.handleFieldChange('firstName', val, {
                        firstName: val,
                        lastName,
                        email,
                        password,
                      });
                    }}
                    onBlur={() =>
                      registerValidation.handleFieldBlur('firstName', firstName, {
                        firstName,
                        lastName,
                        email,
                        password,
                      })
                    }
                    placeholder={isEn ? 'Enter first name' : 'Masukkan nama pertama'}
                    className={`w-full px-3.5 py-2.5 text-sm sm:text-[0.9375rem] rounded-xl text-black dark:text-white placeholder:text-black/45 dark:placeholder:text-white/45 focus:outline-none focus:ring-2 transition-all border ${
                      registerValidation.errors.firstName
                        ? 'bg-rose-50/75 dark:bg-rose-950/35 border-rose-500 ring-2 ring-rose-500/20'
                        : 'bg-slate-50 dark:bg-slate-800 border-slate-300 dark:border-slate-600 focus:bg-white dark:focus:bg-slate-800 focus:ring-blue-500/30 focus:border-blue-600 dark:focus:border-blue-500'
                    }`}
                  />
                  {registerValidation.errors.firstName && (
                    <p className="mt-1 text-xs font-semibold text-rose-600 dark:text-rose-400">
                      {registerValidation.errors.firstName}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-black dark:text-white mb-1.5">
                    {isEn ? 'Last Name *' : 'Nama Akhir *'}
                  </label>
                  <input
                    type="text"
                    required
                    aria-invalid={Boolean(registerValidation.errors.lastName)}
                    value={lastName}
                    onChange={(e) => {
                      const val = e.target.value;
                      setLastName(val);
                      registerValidation.handleFieldChange('lastName', val, {
                        firstName,
                        lastName: val,
                        email,
                        password,
                      });
                    }}
                    onBlur={() =>
                      registerValidation.handleFieldBlur('lastName', lastName, {
                        firstName,
                        lastName,
                        email,
                        password,
                      })
                    }
                    placeholder={isEn ? 'Enter last name' : 'Masukkan nama akhir'}
                    className={`w-full px-3.5 py-2.5 text-sm sm:text-[0.9375rem] rounded-xl text-black dark:text-white placeholder:text-black/45 dark:placeholder:text-white/45 focus:outline-none focus:ring-2 transition-all border ${
                      registerValidation.errors.lastName
                        ? 'bg-rose-50/75 dark:bg-rose-950/35 border-rose-500 ring-2 ring-rose-500/20'
                        : 'bg-slate-50 dark:bg-slate-800 border-slate-300 dark:border-slate-600 focus:bg-white dark:focus:bg-slate-800 focus:ring-blue-500/30 focus:border-blue-600 dark:focus:border-blue-500'
                    }`}
                  />
                  {registerValidation.errors.lastName && (
                    <p className="mt-1 text-xs font-semibold text-rose-600 dark:text-rose-400">
                      {registerValidation.errors.lastName}
                    </p>
                  )}
                </div>
              </div>

              {/* EMAIL */}
              <div>
                <label className="block text-sm font-semibold text-black dark:text-white mb-1.5">
                  {isEn ? 'Email *' : 'Emel *'}
                </label>
                <input
                  type="email"
                  required
                  aria-invalid={Boolean(registerValidation.errors.email)}
                  value={email}
                  onChange={(e) => {
                    const val = e.target.value;
                    setEmail(val);
                    registerValidation.handleFieldChange('email', val, {
                      firstName,
                      lastName,
                      email: val,
                      password,
                    });
                  }}
                  onBlur={() =>
                    registerValidation.handleFieldBlur('email', email, {
                      firstName,
                      lastName,
                      email,
                      password,
                    })
                  }
                  placeholder={isEn ? 'Enter email address' : 'Masukkan alamat emel'}
                  className={`w-full px-3.5 py-2.5 text-sm sm:text-[0.9375rem] rounded-xl text-black dark:text-white placeholder:text-black/45 dark:placeholder:text-white/45 focus:outline-none focus:ring-2 transition-all border ${
                    registerValidation.errors.email
                      ? 'bg-rose-50/75 dark:bg-rose-950/35 border-rose-500 ring-2 ring-rose-500/20'
                      : 'bg-slate-50 dark:bg-slate-800 border-slate-300 dark:border-slate-600 focus:bg-white dark:focus:bg-slate-800 focus:ring-blue-500/30 focus:border-blue-600 dark:focus:border-blue-500'
                  }`}
                />
                {registerValidation.errors.email && (
                  <p className="mt-1 text-xs font-semibold text-rose-600 dark:text-rose-400">
                    {registerValidation.errors.email}
                  </p>
                )}
              </div>

              {/* PASSWORD WITH SHOW/HIDE EYE */}
              <div>
                <label className="block text-sm font-semibold text-black dark:text-white mb-1.5">
                  {isEn ? 'Password *' : 'Kata Laluan *'}
                </label>
                <div
                  key={passShake.shakeTick}
                  className={`relative ${passShake.isShaking ? 'animate-password-shake' : ''}`}
                >
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    aria-invalid={passShake.hasError || Boolean(registerValidation.errors.password)}
                    value={password}
                    onChange={(e) => {
                      const val = e.target.value;
                      setPassword(val);
                      if (passShake.hasError) passShake.clearError();
                      registerValidation.handleFieldChange('password', val, {
                        firstName,
                        lastName,
                        email,
                        password: val,
                      });
                    }}
                    onBlur={() =>
                      registerValidation.handleFieldBlur('password', password, {
                        firstName,
                        lastName,
                        email,
                        password,
                      })
                    }
                    placeholder={isEn ? 'Enter password' : 'Masukkan kata laluan'}
                    className={`w-full pl-3.5 pr-11 py-2.5 text-sm sm:text-[0.9375rem] rounded-xl text-black dark:text-white placeholder:text-black/45 dark:placeholder:text-white/45 focus:outline-none focus:ring-2 transition-all border ${
                      passShake.hasError || registerValidation.errors.password
                        ? 'bg-rose-50/75 dark:bg-rose-950/35 border-rose-500 dark:border-rose-500 ring-2 ring-rose-500/25 focus:border-rose-600 focus:ring-rose-500/35'
                        : 'bg-slate-50 dark:bg-slate-800 border-slate-300 dark:border-slate-600 focus:bg-white dark:focus:bg-slate-800 focus:ring-blue-500/30 focus:border-blue-600 dark:focus:border-blue-500'
                    }`}
                  />
                  <Tooltip
                    side="left"
                    content={showPassword ? (isEn ? 'Hide password' : 'Sembunyi kata laluan') : (isEn ? 'Show password' : 'Papar kata laluan')}
                    className="!absolute right-3.5 top-1/2 -translate-y-1/2"
                  >
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? (isEn ? 'Hide password' : 'Sembunyi kata laluan') : (isEn ? 'Show password' : 'Papar kata laluan')}
                      className="kbelia-hit-target text-black/70 dark:text-white/75 hover:text-black dark:hover:text-white transition-colors cursor-pointer flex items-center justify-center"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </Tooltip>
                </div>
                {registerValidation.errors.password && (
                  <p className="mt-1 text-xs font-semibold text-rose-600 dark:text-rose-400">
                    {registerValidation.errors.password}
                  </p>
                )}
              </div>

              {/* OPTIONAL KELANTAN DISTRICT & PHONE */}
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-sm font-semibold text-black dark:text-white mb-1.5">
                    {isEn ? 'District' : 'Jajahan'}
                  </label>
                  <select
                    value={district}
                    onChange={(e) => setDistrict(e.target.value as KelantanDistrict)}
                    className="w-full px-3 py-2.5 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-xl text-black dark:text-white focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-600 cursor-pointer dark:focus:border-blue-500"
                  >
                    {DISTRICT_LIST.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-black dark:text-white mb-1.5">
                    {isEn ? 'Phone Number' : 'Nombor Telefon'}
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder={isEn ? 'Enter phone number' : 'Masukkan nombor telefon'}
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-xl text-black dark:text-white placeholder:text-black/45 dark:placeholder:text-white/45 focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-600 dark:focus:border-blue-500"
                  />
                </div>
              </div>

              {/* TERMS & PRIVACY CHECKBOX */}
              <div className="pt-1">
                <label className="flex items-start gap-2.5 text-sm text-black dark:text-white/75 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    required
                    checked={agreeTerms}
                    onChange={(e) => setAgreeTerms(e.target.checked)}
                    className="w-4 h-4 mt-0.5 rounded border-slate-300 text-black dark:text-white focus:ring-blue-500/30 cursor-pointer accent-blue-600 shrink-0"
                  />
                  <span className="leading-snug">
                    {isEn ? (
                      <>
                        By creating an account means you agree to the{' '}
                        <button 
                          type="button" 
                          onClick={(e) => { e.preventDefault(); setShowTermsModal(true); }}
                          className="font-bold text-black dark:text-white hover:underline inline"
                        >
                          Terms and Conditions
                        </button>
                        , and our{' '}
                        <button 
                          type="button" 
                          onClick={(e) => { e.preventDefault(); setShowTermsModal(true); }}
                          className="font-bold text-black dark:text-white hover:underline inline"
                        >
                          Privacy Policy
                        </button>
                      </>
                    ) : (
                      <>
                        Dengan mendaftar akaun, anda bersetuju dengan{' '}
                        <button 
                          type="button" 
                          onClick={(e) => { e.preventDefault(); setShowTermsModal(true); }}
                          className="font-bold text-black dark:text-white hover:underline inline"
                        >
                          Terma dan Syarat
                        </button>
                        , serta{' '}
                        <button 
                          type="button" 
                          onClick={(e) => { e.preventDefault(); setShowTermsModal(true); }}
                          className="font-bold text-black dark:text-white hover:underline inline"
                        >
                          Dasar Privasi
                        </button>{' '}
                        KBelia Kelantan.
                      </>
                    )}
                  </span>
                </label>
              </div>

              {/* SUBMIT BUTTON */}
              <button
                type="submit"
                disabled={isSubmitting}
                className={`w-full mt-2 py-3.5 px-4 text-sm sm:text-[0.9375rem] flex items-center justify-center gap-2 shadow-sm hover:shadow-md disabled:opacity-60 disabled:cursor-not-allowed ${getRoleTheme('belia').primaryButtonClass}`}
              >
                <UserPlus className="w-4 h-4" />
                <span>
                  {submissionAction === 'register'
                    ? (isEn ? 'Creating account...' : 'Sedang mendaftar...')
                    : (isEn ? 'Sign Up' : 'Daftar')}
                </span>
              </button>

              {/* BOTTOM TOGGLE TO SIGN IN */}
              <div className="pt-2 text-center text-sm text-black/70 dark:text-white/75">
                <span>{isEn ? 'Already have an account? ' : 'Sudah ada akaun? '}</span>
                <button
                  type="button"
                  onClick={() => {
                    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
                    setActiveTab('login');
                  }}
                  className="font-bold text-black dark:text-white/75 hover:underline cursor-pointer"
                >
                  {isEn ? 'Sign In' : 'Log Masuk'}
                </button>
              </div>

            </form>

          </div>

          {/* BOTTOM PORTAL ROLE NOTICE & LOGIN REDIRECT */}
          <div className="w-full pt-4 border-t border-slate-300 dark:border-slate-600 space-y-2.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-[0.8125rem]">
              <span className="text-black/75 dark:text-white/80 font-medium">
                {isEn
                  ? 'Signing in as Mentor or System Administrator?'
                  : 'Pengguna Mentor atau Pentadbir Sistem?'}
              </span>
              <button
                type="button"
                onClick={() => {
                  window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
                  setActiveTab('login');
                }}
                className={`inline-flex items-center gap-1.5 font-bold hover:underline cursor-pointer shrink-0 ${getRoleTheme('belia').accentTextClass}`}
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>{isEn ? 'Sign In →' : 'Log Masuk →'}</span>
              </button>
            </div>

            <div className="text-center text-[0.8125rem] text-black/70 dark:text-white/75 pt-1">
              {isEn ? 'Copyright © 2026 KBelia Kelantan Portal' : 'Hak Cipta Terpelihara © 2026 Portal KBelia Kelantan'}
            </div>
          </div>

        </div>

        {/* ======================================================== */}
        {/* LEFT COLUMN (DESKTOP): CRISP WHITE + TOP-LEFT SKY GLOW   */}
        {/* ======================================================== */}
        <div className="hidden lg:flex flex-col items-center justify-center p-8 xl:p-12 relative overflow-hidden kbelia-canvas-belia select-none lg:col-span-5 xl:col-span-4 order-2 lg:order-1 border-r border-[#E2DCCB] dark:border-[#24342D]">
          
          {/* SOFT GEOMETRIC ACCENT PATTERN */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            <svg 
              className="w-full h-full opacity-35" 
              xmlns="http://www.w3.org/2000/svg"
              width="100%" 
              height="100%"
            >
              <defs>
                <pattern id="register-grid-pattern" width="60" height="60" patternUnits="userSpaceOnUse">
                  <path d="M 60 0 L 0 0 0 60" fill="none" stroke="rgba(14, 165, 233, 0.14)" strokeWidth="0.75" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#register-grid-pattern)" />
            </svg>

            {/* Moving Animated Soft Sky & Slate Accent Squares */}
            <div className="absolute top-[18%] right-[20%] w-[52px] h-[52px] bg-amber-100/50 border border-amber-300/70 rounded-lg animate-hero-float-slow"></div>
            <div className="absolute top-[34%] right-[10%] w-[48px] h-[48px] bg-amber-50/70 border border-amber-300/60 rounded-lg animate-hero-float-reverse"></div>
            <div className="absolute bottom-[26%] left-[14%] w-[54px] h-[54px] bg-slate-100 border border-slate-300 rounded-lg animate-hero-float-fast"></div>
            <div className="absolute bottom-[12%] right-[24%] w-[46px] h-[46px] bg-amber-50/60 border border-amber-300/60 rounded-lg animate-hero-float-slow"></div>
          </div>

          {/* CENTER BRAND EMBLEM & TYPOGRAPHY */}
          <div className="relative z-10 flex flex-col items-center text-center max-w-xs xl:max-w-sm mx-auto">
            
            {/* BRAND EMBLEM */}
            <div className="animate-hero-float-slow mb-3.5">
              <KBeliaLogo size="xl" />
            </div>

            {/* SUBTITLE MOTTO */}
            <p className="text-[0.9375rem] xl:text-sm text-black dark:text-white font-normal leading-relaxed max-w-xs mt-1">
              {isEn
                ? 'Official Kelantan Youth Kiosk & Entrepreneurship Portal'
                : 'Portal Rasmi Kiosk & Keusahawanan Belia Kelantan'}
            </p>

            {/* WELCOME BADGE */}
            <div className="mt-6 inline-flex items-center gap-2 px-4 py-2 rounded-lg text-[0.8125rem] font-semibold bg-amber-50 border border-amber-300 text-black shadow-xs">
              <Sparkles className="w-3.5 h-3.5 text-black" />
              <span>{isEn ? 'Welcome to KBelia' : 'Selamat Datang ke KBelia'}</span>
            </div>

          </div>

          {/* FLOATING DARK / LIGHT THEME TOGGLE (BOTTOM LEFT CORNER) */}
          <Tooltip
            side="right"
            content={
              theme === 'dark'
                ? isEn ? 'Switch to Light Mode' : 'Tukar ke Mod Cerah'
                : isEn ? 'Switch to Dark Mode' : 'Tukar ke Mod Gelap'
            }
            className="!absolute bottom-6 left-6 z-30"
          >
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isEn ? 'Toggle Light/Dark Mode' : 'Tukar Mod Cerah/Gelap'}
              className="w-11 h-11 rounded-full bg-white hover:bg-amber-50 text-black border border-slate-300 flex items-center justify-center shadow-sm transition-colors cursor-pointer interactive-lift"
            >
              {theme === 'dark' ? (
                <Sun className="w-5 h-5 text-black/70 dark:text-white/75" />
              ) : (
                <Moon className="w-5 h-5 text-black dark:text-white" />
              )}
            </button>
          </Tooltip>

        </div>

      </main>

      {/* TERMS & PRIVACY MODAL */}
      {showTermsModal && (
        <div
          onClick={handleTermsBackdropClick}
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-xs p-4 animate-fade-slide-up"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-white dark:bg-slate-800 rounded-2xl border border-slate-300 dark:border-slate-600 shadow-2xl max-h-[85vh] overflow-y-auto"
          >
            <div className="bg-[#FAF8F3] dark:bg-[#101815] px-6 pt-5 pb-3.5 flex items-center justify-between border-b border-[#E2DCCB] dark:border-[#24342D]">
              <div className="flex items-center gap-2 text-black dark:text-white/75 font-bold text-sm">
                <ShieldCheck className="w-4 h-4" />
                <span>{isEn ? 'KBelia Registration Terms & Conditions' : 'Terma & Syarat Pendaftaran KBelia'}</span>
              </div>
              <button
                type="button"
                onClick={() => setShowTermsModal(false)}
                aria-label={isEn ? 'Close' : 'Tutup'}
                className={getRoleTheme('belia').iconButtonClass}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="space-y-3 text-sm text-black dark:text-white leading-relaxed">
                {isEn ? (
                  <>
                    <p>
                      <strong>1. Applicant Eligibility:</strong> Open to Malaysian citizens aged 18 to 40 years who reside or operate a business in Kelantan.
                    </p>
                    <p>
                      <strong>2. Kiosk & Grant Usage:</strong> Registered applicants may apply for youth kiosks and grant funding subject to administrator review.
                    </p>
                    <p>
                      <strong>3. Privacy Policy (PDPA 2010):</strong> Submitted details are confidential and used solely for administering state youth business programs.
                    </p>
                  </>
                ) : (
                  <>
                    <p>
                      <strong>1. Kelayakan Pemohon:</strong> Terbuka kepada warganegara Malaysia berumur 18 hingga 40 tahun yang menetap atau beroperasi di Negeri Kelantan.
                    </p>
                    <p>
                      <strong>2. Penggunaan Kiosk & Geran:</strong> Pemohon berdaftar layak memohon kiosk belia dan bantuan geran tertakluk kepada semakan pentadbir.
                    </p>
                    <p>
                      <strong>3. Dasar Privasi (PDPA 2010):</strong> Maklumat yang dikemukakan adalah sulit dan hanya digunakan bagi pengurusan program belia negeri.
                    </p>
                  </>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  setAgreeTerms(true);
                  setShowTermsModal(false);
                }}
                className={`w-full py-2.5 text-sm shadow-xs ${getRoleTheme('belia').primaryButtonClass}`}
              >
                {isEn ? 'Agree & Close' : 'Setuju & Tutup'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RegisterPage;
