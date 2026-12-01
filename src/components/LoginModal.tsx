import React, { useState, useEffect } from 'react';
import { 
  X, 
  Store, 
  ShieldCheck, 
  LogIn, 
  AlertCircle, 
  Lock, 
  Mail, 
  Eye, 
  EyeOff, 
  User, 
  Phone, 
  CheckCircle2, 
  UserPlus,
  GraduationCap
} from 'lucide-react';
import { useAuth, ADMIN_EMAIL } from '../context/AuthContext';
import { KelantanDistrict } from '../types';
import { getRoleTheme } from '../utils/roleTheme';
import { useLanguage } from '../context/LanguageContext';
import { DirectionalStepPanel, usePasswordErrorShake } from './MotionPrimitives';
import { useFormValidation, bilingualRules } from '../hooks/useFormValidation';
import { ErrorRetryPanel } from './ErrorRetryPanel';
import { useModalDismiss } from '../hooks/useModalDismiss';

const DISTRICT_LIST: KelantanDistrict[] = [
  'Kota Bharu', 'Bachok', 'Pasir Mas', 'Tumpat', 'Pasir Puteh',
  'Machang', 'Tanah Merah', 'Jeli', 'Kuala Krai', 'Gua Musang'
];

export const LoginModal: React.FC = () => {
  const { 
    isLoginModalOpen, 
    closeLoginModal, 
    loginInitialTab,
    loginWithGoogle,
    loginWithCredentials,
    registerNewUser,
    loginAsDemoUser, 
    authError, 
    clearAuthError 
  } = useAuth();

  // Role: 'user' | 'mentor' | 'admin'
  const [activeRoleTab, setActiveRoleTab] = useState<'user' | 'admin' | 'mentor'>('user');
  const modalRoleTheme = getRoleTheme(
    activeRoleTab === 'admin' ? 'admin' : activeRoleTab === 'mentor' ? 'mentor' : 'belia'
  );
  
  // Mode: 'login' | 'register'
  const [userMode, setUserMode] = useState<'login' | 'register'>('login');

  // Login inputs
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Register inputs
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regDistrict, setRegDistrict] = useState<KelantanDistrict>('Kota Bharu');
  const [regPassword, setRegPassword] = useState('');
  const [regBusiness, setRegBusiness] = useState('');

  // Wrong password shake controllers
  const loginPassShake = usePasswordErrorShake();
  const regPassShake = usePasswordErrorShake();

  const { language } = useLanguage();
  const isEn = language === 'en';

  // Status
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionAction, setSubmissionAction] = useState<'login' | 'register' | 'google' | null>(null);
  const [lastFailedAction, setLastFailedAction] = useState<'login' | 'register' | 'google' | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);

  const loginValidation = useFormValidation(
    {
      email: bilingualRules.email(),
      password: bilingualRules.password(1),
    },
    language
  );

  const registerValidation = useFormValidation(
    {
      name: bilingualRules.required('nama penuh', 'your full name'),
      email: bilingualRules.email(),
      phone: bilingualRules.required('nombor telefon', 'your phone number'),
      password: bilingualRules.password(6),
    },
    language
  );

  useEffect(() => {
    if (isLoginModalOpen) {
      setActiveRoleTab(loginInitialTab || 'user');
      setSuccessNotice(null);
      setLastFailedAction(null);
      clearAuthError();
      loginValidation.resetValidation();
      registerValidation.resetValidation();
      loginPassShake.clearError();
      regPassShake.clearError();
    }
  }, [isLoginModalOpen, loginInitialTab]);

  const { handleBackdropClick } = useModalDismiss(isLoginModalOpen, closeLoginModal, isSubmitting);

  if (!isLoginModalOpen) return null;

  // Handle Login
  const executeLogin = async () => {
    setSuccessNotice(null);
    clearAuthError();
    setLastFailedAction(null);

    const validationErrors = loginValidation.validateAll({ email, password });
    if (Object.keys(validationErrors).length > 0) {
      if (validationErrors.password) {
        loginPassShake.triggerError();
      }
      return;
    }

    setIsSubmitting(true);
    setSubmissionAction('login');
    try {
      const res = await loginWithCredentials(email.trim(), password.trim(), activeRoleTab);
      if (res.success) {
        loginPassShake.clearError();
        setLastFailedAction(null);
        setSuccessNotice(isEn ? 'Sign in successful! Opening Dashboard...' : 'Log masuk berjaya! Membuka Dashboard...');
        setTimeout(() => {
          closeLoginModal();
        }, 500);
      } else {
        setLastFailedAction('login');
        loginPassShake.triggerError();
      }
    } catch {
      setLastFailedAction('login');
      loginPassShake.triggerError();
    } finally {
      setIsSubmitting(false);
      setSubmissionAction(null);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await executeLogin();
  };

  // Handle Register
  const executeRegister = async () => {
    setSuccessNotice(null);
    clearAuthError();
    setLastFailedAction(null);

    const validationErrors = registerValidation.validateAll({
      name: regName,
      email: regEmail,
      phone: regPhone,
      password: regPassword,
    });
    if (Object.keys(validationErrors).length > 0) {
      if (validationErrors.password) {
        regPassShake.triggerError();
      }
      return;
    }

    setIsSubmitting(true);
    setSubmissionAction('register');
    try {
      const res = await registerNewUser(
        regName.trim(),
        regEmail.trim(),
        regDistrict,
        regPhone.trim(),
        regBusiness.trim() || undefined,
        regPassword.trim()
      );

      if (res.success) {
        regPassShake.clearError();
        setLastFailedAction(null);
        setSuccessNotice(isEn ? 'Registration successful! Active session created.' : 'Pendaftaran berjaya! Sesi aktif dicipta terus.');
        setTimeout(() => {
          closeLoginModal();
        }, 700);
      } else {
        setLastFailedAction('register');
        if ((res.error || '').toLowerCase().includes('kata laluan') || (res.error || '').toLowerCase().includes('password')) {
          regPassShake.triggerError();
        }
      }
    } catch {
      setLastFailedAction('register');
    } finally {
      setIsSubmitting(false);
      setSubmissionAction(null);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await executeRegister();
  };

  const handleGoogleLogin = async () => {
    setIsSubmitting(true);
    setSubmissionAction('google');
    setLastFailedAction(null);
    setSuccessNotice(null);
    clearAuthError();
    try {
      const res = await loginWithGoogle();
      if (res.success) {
        setSuccessNotice(isEn ? 'Google sign in successful!' : 'Log masuk Google berjaya!');
        setTimeout(() => closeLoginModal(), 500);
      } else {
        setLastFailedAction('google');
      }
    } catch {
      setLastFailedAction('google');
    } finally {
      setIsSubmitting(false);
      setSubmissionAction(null);
    }
  };

  return (
    <div
      id="kbelia-login-modal-overlay"
      onClick={handleBackdropClick}
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-fade-in"
    >
      <div
        id="kbelia-login-card"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        className="relative w-full max-w-md bg-white dark:bg-slate-800 rounded-3xl shadow-2xl border border-slate-300 dark:border-slate-600 overflow-hidden flex flex-col transition-colors animate-in"
      >
        {/* Header */}
        <div className={`p-4 ${modalRoleTheme.surfaceMutedClass} text-black dark:text-white flex items-center justify-between border-b ${modalRoleTheme.dividerClass}`}>
          <div className="flex items-center gap-2.5">
            <div className={`w-9 h-9 rounded-xl border flex items-center justify-center font-black ${modalRoleTheme.activeMiniBtnClass}`}>
              {activeRoleTab === 'admin' ? <ShieldCheck className="w-4 h-4" /> : activeRoleTab === 'mentor' ? <GraduationCap className="w-4 h-4" /> : <Store className="w-4 h-4" />}
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-black dark:text-white">
                {activeRoleTab === 'admin'
                  ? (isEn ? 'Admin Portal' : 'Portal Pentadbir')
                  : activeRoleTab === 'mentor'
                  ? (isEn ? 'Mentor Portal' : 'Portal Mentor')
                  : (isEn ? 'Entrepreneur Sign In' : 'Log Masuk Usahawan')}
              </h3>
              <p className="text-[0.875rem] text-black/70 dark:text-white/75">KBelia Kelantan</p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeLoginModal}
            aria-label={isEn ? 'Close' : 'Tutup'}
            className={modalRoleTheme.iconButtonClass}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Role Tabs */}
        <div className="p-1.5 bg-slate-50 dark:bg-slate-900 grid grid-cols-3 gap-1 border-b border-slate-300 dark:border-slate-600 text-sm">
          <button
            type="button"
            onClick={() => {
              setActiveRoleTab('user');
              clearAuthError();
            }}
            className={`py-1.5 px-2 rounded-xl font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeRoleTab === 'user' ? `${getRoleTheme('belia').segmentedActiveClass} shadow-xs` : 'text-black dark:text-white/75 hover:text-black dark:hover:text-white'
            }`}
          >
            {isEn ? 'Entrepreneur' : 'Usahawan'}
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveRoleTab('mentor');
              setUserMode('login');
              clearAuthError();
            }}
            className={`py-1.5 px-2 rounded-xl font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeRoleTab === 'mentor' ? `${getRoleTheme('mentor').segmentedActiveClass} shadow-xs` : 'text-black dark:text-white/75 hover:text-black dark:hover:text-white'
            }`}
          >
            Mentor
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveRoleTab('admin');
              setUserMode('login');
              clearAuthError();
            }}
            className={`py-1.5 px-2 rounded-xl font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeRoleTab === 'admin' ? `${getRoleTheme('admin').segmentedActiveClass} shadow-xs` : 'text-black dark:text-white/75 hover:text-black dark:hover:text-white'
            }`}
          >
            {isEn ? 'Admin' : 'Pentadbir'}
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4 max-h-[80vh] overflow-y-auto">
          {activeRoleTab === 'user' && (
            <div className="flex border-b border-slate-300 dark:border-slate-600 pb-2 gap-4 text-sm font-bold">
              <button
                type="button"
                onClick={() => {
                  setUserMode('login');
                  clearAuthError();
                }}
                className={`pb-1 cursor-pointer transition-colors border-b-2 ${
                  userMode === 'login'
                    ? modalRoleTheme.tabActiveUnderlineClass
                    : modalRoleTheme.tabIdleUnderlineClass
                }`}
              >
                {isEn ? 'Sign In' : 'Log Masuk'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setUserMode('register');
                  clearAuthError();
                }}
                className={`pb-1 cursor-pointer transition-colors border-b-2 ${
                  userMode === 'register'
                    ? modalRoleTheme.tabActiveUnderlineClass
                    : modalRoleTheme.tabIdleUnderlineClass
                }`}
              >
                {isEn ? 'Register' : 'Daftar'}
              </button>
            </div>
          )}

          {authError && (
            <ErrorRetryPanel
              compact
              title={isEn ? 'Authentication error' : 'Pengesahan gagal'}
              message={authError}
              isRetrying={isSubmitting}
              onRetry={
                lastFailedAction === 'google'
                  ? handleGoogleLogin
                  : lastFailedAction === 'register'
                    ? executeRegister
                    : executeLogin
              }
            />
          )}

          {successNotice && (
            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 rounded-xl text-black dark:text-white text-sm flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-black dark:text-white/75 shrink-0" />
              <span className="font-bold flex-1">{successNotice}</span>
            </div>
          )}

          <DirectionalStepPanel stepKey={userMode} orderIndex={userMode === 'login' ? 0 : 1}>
          {userMode === 'login' && (
            <form noValidate onSubmit={handleLoginSubmit} className="space-y-3.5">
              <div>
                <label className="block text-sm font-semibold text-black dark:text-white mb-1.5">
                  {isEn ? 'Email' : 'Emel'}
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-black/70 dark:text-white/75 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    aria-invalid={Boolean(loginValidation.errors.email)}
                    value={email}
                    onChange={(e) => {
                      const val = e.target.value;
                      setEmail(val);
                      loginValidation.handleFieldChange('email', val, { email: val, password });
                    }}
                    onBlur={() => loginValidation.handleFieldBlur('email', email, { email, password })}
                    placeholder={isEn ? 'Enter email address' : 'Masukkan alamat emel'}
                    className={`w-full pl-9 pr-3 py-2.5 text-sm rounded-xl text-black dark:text-white placeholder:text-black/45 dark:placeholder:text-white/45 focus:outline-none focus:ring-2 border ${
                      loginValidation.errors.email
                        ? 'bg-rose-50/75 dark:bg-rose-950/35 border-rose-500 ring-2 ring-rose-500/20'
                        : 'bg-slate-50 dark:bg-slate-900 border-slate-300 dark:border-slate-600 focus:bg-white dark:focus:bg-slate-900 focus:ring-blue-500/30 focus:border-blue-600 dark:focus:border-blue-500'
                    }`}
                  />
                </div>
                {loginValidation.errors.email && (
                  <p className="mt-1 text-xs font-semibold text-rose-600 dark:text-rose-400">
                    {loginValidation.errors.email}
                  </p>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-sm font-semibold text-black dark:text-white">
                    {activeRoleTab === 'mentor'
                      ? (isEn ? 'Mentor Password' : 'Kata Laluan Mentor')
                      : (isEn ? 'Password' : 'Kata Laluan')}
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="kbelia-hit-target text-[0.8125rem] text-black/70 dark:text-white/75 hover:text-black dark:hover:text-white cursor-pointer"
                  >
                    {showPassword ? (isEn ? 'Hide' : 'Sembunyi') : (isEn ? 'Show' : 'Papar')}
                  </button>
                </div>
                <div
                  key={loginPassShake.shakeTick}
                  className={`relative ${loginPassShake.isShaking ? 'animate-password-shake' : ''}`}
                >
                  <Lock className={`w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 ${loginPassShake.hasError || loginValidation.errors.password ? 'text-rose-600 dark:text-rose-400' : 'text-black/70 dark:text-white/75'}`} />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    aria-invalid={loginPassShake.hasError || Boolean(loginValidation.errors.password)}
                    value={password}
                    onChange={(e) => {
                      const val = e.target.value;
                      setPassword(val);
                      if (loginPassShake.hasError) loginPassShake.clearError();
                      loginValidation.handleFieldChange('password', val, { email, password: val });
                    }}
                    onBlur={() => loginValidation.handleFieldBlur('password', password, { email, password })}
                    placeholder={activeRoleTab === 'mentor' ? (isEn ? 'Enter mentor password' : 'Masukkan kata laluan mentor') : (isEn ? 'Enter password' : 'Masukkan kata laluan')}
                    className={`w-full pl-9 pr-10 py-2.5 text-sm rounded-xl text-black dark:text-white placeholder:text-black/45 dark:placeholder:text-white/45 focus:outline-none focus:ring-2 border transition-colors ${
                      loginPassShake.hasError || loginValidation.errors.password
                        ? 'bg-rose-50/75 dark:bg-rose-950/35 border-rose-500 dark:border-rose-500 ring-2 ring-rose-500/25 focus:border-rose-600 focus:ring-rose-500/35'
                        : 'bg-slate-50 dark:bg-slate-900 border-slate-300 dark:border-slate-600 focus:bg-white dark:focus:bg-slate-900 focus:ring-blue-500/30 focus:border-blue-600 dark:focus:border-blue-500'
                    }`}
                  />
                </div>
                {loginValidation.errors.password && (
                  <p className="mt-1 text-xs font-semibold text-rose-600 dark:text-rose-400">
                    {loginValidation.errors.password}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className={`w-full py-2.5 text-sm flex items-center justify-center gap-2 shadow-xs disabled:opacity-60 disabled:cursor-not-allowed ${modalRoleTheme.primaryButtonClass}`}
              >
                <LogIn className="w-4 h-4" />
                <span>
                  {submissionAction === 'login'
                    ? (isEn ? 'Signing in...' : 'Sedang log masuk...')
                    : (isEn ? 'Sign In' : 'Log Masuk')}
                </span>
              </button>

              {activeRoleTab === 'user' ? (
                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  disabled={isSubmitting}
                  className="w-full py-2.5 px-3 rounded-xl bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-300 dark:border-slate-600 text-black dark:text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.66v3.05h3.87c2.27-2.09 3.67-5.17 3.67-9.15z" />
                    <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.87-3.05c-1.08.72-2.45 1.16-4.06 1.16-3.13 0-5.78-2.11-6.73-4.96H1.26v3.15C3.25 21.36 7.35 24 12 24z" />
                    <path fill="#FBBC05" d="M5.27 14.24c-.25-.72-.38-1.49-.38-2.24s.13-1.52.38-2.24V6.61H1.26C.46 8.23 0 10.06 0 12s.46 3.77 1.26 5.39l4.01-3.15z" />
                    <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.35 0 3.25 2.64 1.26 6.61l4.01 3.15c.95-2.85 3.6-4.96 6.73-4.96z" />
                  </svg>
                  <span>
                    {submissionAction === 'google'
                      ? (isEn ? 'Connecting Google...' : 'Menghubungkan Google...')
                      : (isEn ? 'Google Account' : 'Akaun Google')}
                  </span>
                </button>
              ) : (
                <p className="text-center text-xs text-black/65 dark:text-white/65 leading-relaxed">
                  {activeRoleTab === 'mentor'
                    ? (isEn
                        ? 'Mentor accounts are registered and issued passwords by the KBelia Administrator.'
                        : 'Akaun Mentor didaftarkan dan diberi kata laluan oleh Pentadbir KBelia.')
                    : (isEn
                        ? 'Administrator accounts are managed internally with no public sign-up.'
                        : 'Akaun Pentadbir diurus secara dalaman tanpa pendaftaran awam.')}
                </p>
              )}
            </form>
          )}

          {userMode === 'register' && activeRoleTab === 'user' && (
            <form noValidate onSubmit={handleRegisterSubmit} className="space-y-3">
              <div>
                <label className="block text-sm font-semibold text-black dark:text-white mb-1.5">
                  {isEn ? 'Full Name *' : 'Nama Penuh *'}
                </label>
                <input
                  type="text"
                  required
                  aria-invalid={Boolean(registerValidation.errors.name)}
                  value={regName}
                  onChange={(e) => {
                    const val = e.target.value;
                    setRegName(val);
                    registerValidation.handleFieldChange('name', val, {
                      name: val,
                      email: regEmail,
                      phone: regPhone,
                      password: regPassword,
                    });
                  }}
                  onBlur={() =>
                    registerValidation.handleFieldBlur('name', regName, {
                      name: regName,
                      email: regEmail,
                      phone: regPhone,
                      password: regPassword,
                    })
                  }
                  placeholder={isEn ? 'Enter full name' : 'Masukkan nama penuh'}
                  className={`w-full px-3.5 py-2 text-sm rounded-xl text-black dark:text-white placeholder:text-black/45 dark:placeholder:text-white/45 focus:outline-none focus:ring-2 border ${
                    registerValidation.errors.name
                      ? 'bg-rose-50/75 dark:bg-rose-950/35 border-rose-500 ring-2 ring-rose-500/20'
                      : 'bg-slate-50 dark:bg-slate-900 border-slate-300 dark:border-slate-600 focus:bg-white dark:focus:bg-slate-900 focus:ring-blue-500/30 focus:border-blue-600 dark:focus:border-blue-500'
                  }`}
                />
                {registerValidation.errors.name && (
                  <p className="mt-1 text-xs font-semibold text-rose-600 dark:text-rose-400">
                    {registerValidation.errors.name}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold text-black dark:text-white mb-1.5">
                  {isEn ? 'Email *' : 'Emel *'}
                </label>
                <input
                  type="email"
                  required
                  aria-invalid={Boolean(registerValidation.errors.email)}
                  value={regEmail}
                  onChange={(e) => {
                    const val = e.target.value;
                    setRegEmail(val);
                    registerValidation.handleFieldChange('email', val, {
                      name: regName,
                      email: val,
                      phone: regPhone,
                      password: regPassword,
                    });
                  }}
                  onBlur={() =>
                    registerValidation.handleFieldBlur('email', regEmail, {
                      name: regName,
                      email: regEmail,
                      phone: regPhone,
                      password: regPassword,
                    })
                  }
                  placeholder={isEn ? 'Enter email address' : 'Masukkan alamat emel'}
                  className={`w-full px-3.5 py-2 text-sm rounded-xl text-black dark:text-white placeholder:text-black/45 dark:placeholder:text-white/45 focus:outline-none focus:ring-2 border ${
                    registerValidation.errors.email
                      ? 'bg-rose-50/75 dark:bg-rose-950/35 border-rose-500 ring-2 ring-rose-500/20'
                      : 'bg-slate-50 dark:bg-slate-900 border-slate-300 dark:border-slate-600 focus:bg-white dark:focus:bg-slate-900 focus:ring-blue-500/30 focus:border-blue-600 dark:focus:border-blue-500'
                  }`}
                />
                {registerValidation.errors.email && (
                  <p className="mt-1 text-xs font-semibold text-rose-600 dark:text-rose-400">
                    {registerValidation.errors.email}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-sm font-semibold text-black dark:text-white mb-1.5">
                    {isEn ? 'Phone Number *' : 'Nombor Telefon *'}
                  </label>
                  <input
                    type="tel"
                    required
                    aria-invalid={Boolean(registerValidation.errors.phone)}
                    value={regPhone}
                    onChange={(e) => {
                      const val = e.target.value;
                      setRegPhone(val);
                      registerValidation.handleFieldChange('phone', val, {
                        name: regName,
                        email: regEmail,
                        phone: val,
                        password: regPassword,
                      });
                    }}
                    onBlur={() =>
                      registerValidation.handleFieldBlur('phone', regPhone, {
                        name: regName,
                        email: regEmail,
                        phone: regPhone,
                        password: regPassword,
                      })
                    }
                    placeholder={isEn ? 'Enter phone number' : 'Masukkan nombor telefon'}
                    className={`w-full px-3.5 py-2 text-sm rounded-xl text-black dark:text-white placeholder:text-black/45 dark:placeholder:text-white/45 focus:outline-none focus:ring-2 border ${
                      registerValidation.errors.phone
                        ? 'bg-rose-50/75 dark:bg-rose-950/35 border-rose-500 ring-2 ring-rose-500/20'
                        : 'bg-slate-50 dark:bg-slate-900 border-slate-300 dark:border-slate-600 focus:bg-white dark:focus:bg-slate-900 focus:ring-blue-500/30 focus:border-blue-600 dark:focus:border-blue-500'
                    }`}
                  />
                  {registerValidation.errors.phone && (
                    <p className="mt-1 text-xs font-semibold text-rose-600 dark:text-rose-400">
                      {registerValidation.errors.phone}
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-semibold text-black dark:text-white mb-1.5">
                    {isEn ? 'District *' : 'Jajahan *'}
                  </label>
                  <select
                    value={regDistrict}
                    onChange={(e) => setRegDistrict(e.target.value as KelantanDistrict)}
                    className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-xl text-black dark:text-white focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-600 dark:focus:border-blue-500"
                  >
                    {DISTRICT_LIST.map(d => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-black dark:text-white mb-1.5">
                  {isEn ? 'Password *' : 'Kata Laluan *'}
                </label>
                <div
                  key={regPassShake.shakeTick}
                  className={regPassShake.isShaking ? 'animate-password-shake' : ''}
                >
                  <input
                    type="password"
                    required
                    aria-invalid={regPassShake.hasError || Boolean(registerValidation.errors.password)}
                    value={regPassword}
                    onChange={(e) => {
                      const val = e.target.value;
                      setRegPassword(val);
                      if (regPassShake.hasError) regPassShake.clearError();
                      registerValidation.handleFieldChange('password', val, {
                        name: regName,
                        email: regEmail,
                        phone: regPhone,
                        password: val,
                      });
                    }}
                    onBlur={() =>
                      registerValidation.handleFieldBlur('password', regPassword, {
                        name: regName,
                        email: regEmail,
                        phone: regPhone,
                        password: regPassword,
                      })
                    }
                    placeholder={isEn ? 'Enter password' : 'Masukkan kata laluan'}
                    className={`w-full px-3.5 py-2 text-sm rounded-xl text-black dark:text-white placeholder:text-black/45 dark:placeholder:text-white/45 focus:outline-none focus:ring-2 border transition-colors ${
                      regPassShake.hasError || registerValidation.errors.password
                        ? 'bg-rose-50/75 dark:bg-rose-950/35 border-rose-500 dark:border-rose-500 ring-2 ring-rose-500/25 focus:border-rose-600 focus:ring-rose-500/35'
                        : 'bg-slate-50 dark:bg-slate-900 border-slate-300 dark:border-slate-600 focus:bg-white dark:focus:bg-slate-900 focus:ring-blue-500/30 focus:border-blue-600 dark:focus:border-blue-500'
                    }`}
                  />
                </div>
                {registerValidation.errors.password && (
                  <p className="mt-1 text-xs font-semibold text-rose-600 dark:text-rose-400">
                    {registerValidation.errors.password}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className={`w-full py-2.5 text-sm flex items-center justify-center gap-1.5 shadow-xs disabled:opacity-60 disabled:cursor-not-allowed ${modalRoleTheme.primaryButtonClass}`}
              >
                <UserPlus className="w-4 h-4" />
                <span>
                  {submissionAction === 'register'
                    ? (isEn ? 'Creating account...' : 'Sedang mendaftar...')
                    : (isEn ? 'Register' : 'Daftar')}
                </span>
              </button>
            </form>
          )}
          </DirectionalStepPanel>

          {/* Isolated Development Demo Mode Buttons */}
          <div className="pt-3 border-t border-slate-300 dark:border-slate-600 space-y-2">
            <div className="text-[0.8125rem] text-black/70 dark:text-white/75 kbelia-small-caps text-center">
              {isEn ? 'Development Demo Mode (Isolated)' : 'Mod Demo Pembangunan (Terasing)'}
            </div>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => {
                  loginAsDemoUser('merchant_faizul');
                  setSuccessNotice(isEn ? 'Youth Demo Mode sign in successful!' : 'Log masuk Mod Demo Belia berjaya!');
                  setTimeout(() => closeLoginModal(), 400);
                }}
                className="p-2 bg-slate-50 dark:bg-slate-900 hover:bg-[#0B6E52]/10 dark:hover:bg-[#10B981]/15 border border-slate-300 dark:border-slate-600 rounded-xl text-left cursor-pointer transition-colors"
              >
                <div className="text-[0.8125rem] font-bold text-black dark:text-white flex items-center gap-1">
                  <Store className="w-3.5 h-3.5 text-[#0B6E52] dark:text-[#34D399] shrink-0" />
                  <span>{isEn ? 'Youth' : 'Belia'}</span>
                </div>
                <div className="text-[0.8125rem] text-black/70 dark:text-white/75 truncate">Ahmad Faizul</div>
              </button>

              <button
                type="button"
                onClick={() => {
                  loginAsDemoUser('mentor_wanazhar');
                  setSuccessNotice(isEn ? 'Mentor Demo Mode sign in successful!' : 'Log masuk Mod Demo Mentor berjaya!');
                  setTimeout(() => closeLoginModal(), 400);
                }}
                className="p-2 bg-slate-50 dark:bg-slate-900 hover:bg-[#1D4ED8]/10 dark:hover:bg-[#0EA5E9]/15 border border-slate-300 dark:border-slate-600 rounded-xl text-left cursor-pointer transition-colors"
              >
                <div className="text-[0.8125rem] font-bold text-black dark:text-white flex items-center gap-1">
                  <GraduationCap className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-[#38BDF8] shrink-0" />
                  <span>Mentor</span>
                </div>
                <div className="text-[0.8125rem] text-black/70 dark:text-white/75 truncate">Dr. Wan Azhar</div>
              </button>

              <button
                type="button"
                onClick={() => {
                  loginAsDemoUser('admin');
                  setSuccessNotice(isEn ? 'Admin Demo Mode sign in successful!' : 'Log masuk Mod Demo Admin berjaya!');
                  setTimeout(() => closeLoginModal(), 400);
                }}
                className="p-2 bg-slate-50 dark:bg-slate-900 hover:bg-[#9A5628]/10 dark:hover:bg-[#D98A4E]/15 border border-slate-300 dark:border-slate-600 rounded-xl text-left cursor-pointer transition-colors"
              >
                <div className="text-[0.8125rem] font-bold text-black dark:text-white flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#9A5628] dark:text-[#D98A4E] shrink-0" />
                  <span>Admin</span>
                </div>
                <div className="text-[0.8125rem] text-black/70 dark:text-white/75 truncate">Admin KBelia</div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
