import React, { useState, useEffect } from 'react';
import { 
  Store, 
  ChevronLeft, 
  CheckCircle2, 
  Eye, 
  EyeOff, 
  ShieldCheck, 
  LogIn, 
  GraduationCap,
  HelpCircle,
  X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { UMKTab } from './UMKHeader';
import { KBeliaLogo } from './KBeliaLogo';
import { DashboardRole, getRoleTheme } from '../utils/roleTheme';
import { AuthShowcasePanel, AUTH_FORM_THEMES } from './AuthShowcasePanel';
import { TabLabel } from './TypographyPrimitives';
import { DirectionalStepPanel, Tooltip, usePasswordErrorShake } from './MotionPrimitives';
import { useFormValidation, bilingualRules } from '../hooks/useFormValidation';
import { ErrorRetryPanel } from './ErrorRetryPanel';
import { useModalDismiss } from '../hooks/useModalDismiss';

interface LoginPageProps {
  setActiveTab: (tab: UMKTab) => void;
  onOpenBooking?: () => void;
}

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

export const LoginPage: React.FC<LoginPageProps> = ({ setActiveTab }) => {
  const { 
    user, 
    userProfile,
    isAdmin, 
    loginInitialTab,
    loginWithGoogle, 
    loginWithCredentials, 
    registerNewUser,
    loginAsDemoUser,
    logout, 
    authError, 
    clearAuthError 
  } = useAuth();
  const isMentor = userProfile?.role === 'mentor';

  const { theme, toggleTheme } = useTheme();
  const { language } = useLanguage();
  const isEn = language === 'en';

  // Role: 'user' | 'mentor' | 'admin'
  const [activeRole, setActiveRole] = useState<'user' | 'admin' | 'mentor'>('user');
  const activeDashboardRole: DashboardRole =
    activeRole === 'admin' ? 'admin' : activeRole === 'mentor' ? 'mentor' : 'belia';
  const activeRoleTheme = getRoleTheme(activeDashboardRole);
  const activeFormTheme = AUTH_FORM_THEMES[activeDashboardRole];
  const activeRoleOrder = activeRole === 'user' ? 0 : activeRole === 'mentor' ? 1 : 2;

  // Login Form
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [keepLoggedIn, setKeepLoggedIn] = useState(true);

  // Password wrong-input shake controllers (Rule 3)
  const loginPassShake = usePasswordErrorShake();

  // States
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionAction, setSubmissionAction] = useState<'login' | 'google' | null>(null);
  const [lastFailedAction, setLastFailedAction] = useState<'login' | 'google' | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [showForgotModal, setShowForgotModal] = useState(false);
  const { handleBackdropClick: handleForgotBackdropClick } = useModalDismiss(
    showForgotModal,
    () => setShowForgotModal(false)
  );

  const loginValidation = useFormValidation(
    {
      email: bilingualRules.email(),
      password: bilingualRules.password(1),
    },
    language
  );

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, []);

  useEffect(() => {
    if (loginInitialTab) {
      setActiveRole(loginInitialTab);
    }
    clearAuthError();
    setLastFailedAction(null);
    loginValidation.resetValidation();
    loginPassShake.clearError();
    setSuccessMsg(null);
  }, [loginInitialTab]);

  // Handle Login Submit
  const executeLogin = async () => {
    setSuccessMsg(null);
    clearAuthError();
    setLastFailedAction(null);

    const validationErrors = loginValidation.validateAll({ email, password });
    if (Object.keys(validationErrors).length > 0) {
      if (validationErrors.password) {
        loginPassShake.triggerError();
      }
      return;
    }

    const cleanEmail = email.trim();
    const cleanPass = password.trim();

    setIsSubmitting(true);
    setSubmissionAction('login');
    try {
      const result = await loginWithCredentials(cleanEmail, cleanPass, activeRole);
      if (result.success) {
        loginPassShake.clearError();
        setLastFailedAction(null);
        setSuccessMsg(isEn ? 'Sign in successful! Loading Dashboard...' : 'Log masuk berjaya! Membuka Dashboard...');
        setTimeout(() => {
          if (activeRole === 'admin') setActiveTab('admin');
          else if (activeRole === 'mentor') setActiveTab('mentor');
          else setActiveTab('merchant');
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

  // Google Login Handler (role-aware redirect)
  const handleGoogleLogin = async () => {
    setIsSubmitting(true);
    setSubmissionAction('google');
    setLastFailedAction(null);
    clearAuthError();
    try {
      const res = await loginWithGoogle();
      if (res.success) {
        setSuccessMsg(isEn ? 'Google sign in successful!' : 'Log masuk Google berjaya!');
        const targetTab: UMKTab =
          res.role === 'admin' ? 'admin' : res.role === 'mentor' ? 'mentor' : 'merchant';
        setTimeout(() => setActiveTab(targetTab), 500);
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

  // 1-Click Demo Login Handlers for all 3 isolated roles
  const handleDemoBelia = () => {
    setActiveRole('user');
    clearAuthError();
    loginAsDemoUser('merchant_faizul');
    setSuccessMsg(isEn ? 'Logged in as Youth Entrepreneur (Ahmad Faizul)!' : 'Log masuk sebagai Usahawan Belia (Ahmad Faizul) berjaya!');
    setTimeout(() => setActiveTab('merchant'), 500);
  };

  const handleDemoAdmin = () => {
    setActiveRole('admin');
    clearAuthError();
    loginAsDemoUser('admin');
    setSuccessMsg(isEn ? 'Logged in as Demo Admin!' : 'Log masuk sebagai Pentadbir Demo berjaya!');
    setTimeout(() => setActiveTab('admin'), 500);
  };

  const handleDemoMentor = () => {
    setActiveRole('mentor');
    clearAuthError();
    loginAsDemoUser('mentor_wanazhar');
    setSuccessMsg(isEn ? 'Logged in as Demo Mentor (Dr. Wan Azhar)!' : 'Log masuk sebagai Mentor Demo (Dr. Wan Azhar) berjaya!');
    setTimeout(() => setActiveTab('mentor'), 500);
  };

  return (
    <div 
      id="kbelia-login-page" 
      className={`min-h-screen w-full text-black dark:text-white transition-colors duration-300 ${activeFormTheme.pageBgClass}`}
    >
      <main className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-12 relative">
        
        {/* ======================================================== */}
        {/* RIGHT COLUMN (DESKTOP): EXPANDED AUTHENTICATION FORM     */}
        {/* ======================================================== */}
        <div className={`flex flex-col justify-between p-6 sm:p-10 lg:p-14 xl:p-16 w-full min-h-screen z-10 lg:col-span-7 xl:col-span-8 order-1 lg:order-2 transition-colors duration-300 ${activeFormTheme.panelBgClass}`}>
          
          {/* TOP BAR: BACK TO DASHBOARD */}
          <div className="w-full flex items-center justify-between pt-2 pb-6">
            <button
              type="button"
              onClick={() => setActiveTab('landing')}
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

          {/* ACTIVE USER SESSION BANNER IF ALREADY LOGGED IN */}
          {user && (
            <div className="mb-6 p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 rounded-2xl flex items-center justify-between text-sm">
              <div>
                <div className="font-bold text-black dark:text-white flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-black dark:text-white/75 shrink-0" />
                  <span>{isEn ? 'Active Session:' : 'Sesi Aktif:'} {user.email}</span>
                </div>
                <div className="text-[0.8125rem] text-black dark:text-white/75 mt-0.5">
                  {isEn ? 'Role:' : 'Peranan:'}{' '}
                  {isAdmin
                    ? (isEn ? 'K-Belia Administrator' : 'Pentadbir K-Belia')
                    : isMentor
                      ? (isEn ? 'K-Belia Mentor' : 'Mentor K-Belia')
                      : (isEn ? 'Youth Entrepreneur' : 'Usahawan Belia')}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab(isAdmin ? 'admin' : isMentor ? 'mentor' : 'merchant')}
                  className={`px-3.5 py-2 text-sm ${getRoleTheme(isAdmin ? 'admin' : isMentor ? 'mentor' : 'belia').primaryButtonClass}`}
                >
                  Portal &rarr;
                </button>
                <button
                  type="button"
                  onClick={() => logout()}
                  className={`px-3 py-2 text-[0.8125rem] ${getRoleTheme(isAdmin ? 'admin' : isMentor ? 'mentor' : 'belia').secondaryButtonClass}`}
                >
                  {isEn ? 'Logout' : 'Log Keluar'}
                </button>
              </div>
            </div>
          )}

          {/* CENTER FORM CONTAINER (LARGER & MORE PROMINENT) */}
          <div className="w-full max-w-[500px] lg:max-w-[540px] xl:max-w-[560px] mx-auto my-auto py-6">
            
            {/* HEADING & SUBTITLE */}
            <div className="mb-6 sm:mb-8 text-left">
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-black dark:text-white tracking-tight">
                {isEn ? 'Sign In' : 'Log Masuk'}
              </h1>
              <p className="text-[0.9375rem] lg:text-base text-black/70 dark:text-white/75 mt-2 font-normal leading-relaxed">
                {isEn
                  ? 'Enter your email and password to sign in!'
                  : 'Masukkan emel dan kata laluan anda untuk log masuk!'}
              </p>
            </div>

            {/* ALERT NOTICES: ERROR & SUCCESS */}
            {authError && (
              <ErrorRetryPanel
                compact
                className="mb-4 animate-fade-slide-up"
                title={isEn ? 'Sign-in failed' : 'Log masuk tidak berjaya'}
                message={authError}
                isRetrying={isSubmitting}
                onRetry={
                  lastFailedAction === 'google'
                    ? handleGoogleLogin
                    : executeLogin
                }
              />
            )}

            {successMsg && (
              <div className="mb-4 p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/60 rounded-xl text-black dark:text-white text-sm flex items-center gap-2.5 animate-fade-slide-up">
                <CheckCircle2 className="w-4 h-4 text-black dark:text-white shrink-0" />
                <span className="font-bold flex-1 leading-relaxed">{successMsg}</span>
              </div>
            )}

            <DirectionalStepPanel stepKey={activeRole} orderIndex={activeRoleOrder}>
            {/* FORM 1: LOGIN MODE */}
              <form noValidate onSubmit={handleLoginSubmit} className="space-y-4">
                
                {/* ROLE PILLS (Usahawan / Mentor / Pentadbir) */}
                <div className={`p-1 rounded-xl flex items-center gap-1 transition-colors duration-300 ${activeFormTheme.tabTrackClass}`} role="tablist" aria-label={isEn ? 'Portal role' : 'Peranan portal'}>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeRole === 'user'}
                    onClick={() => {
                      setActiveRole('user');
                      clearAuthError();
                      loginPassShake.clearError();
                    }}
                    className={`flex-1 py-2 px-2 rounded-xl text-[0.8125rem] transition-all flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
                      activeRole === 'user'
                        ? `${getRoleTheme('belia').segmentedActiveClass} font-bold shadow-xs`
                        : activeFormTheme.tabIdleClass
                    }`}
                  >
                    <Store className="w-3.5 h-3.5 shrink-0" />
                    <TabLabel text={isEn ? 'Entrepreneur' : 'Usahawan'} />
                  </button>

                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeRole === 'mentor'}
                    onClick={() => {
                      setActiveRole('mentor');
                      clearAuthError();
                      loginPassShake.clearError();
                    }}
                    className={`flex-1 py-2 px-2 rounded-xl text-[0.8125rem] transition-all flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
                      activeRole === 'mentor'
                        ? `${getRoleTheme('mentor').segmentedActiveClass} font-bold shadow-xs`
                        : activeFormTheme.tabIdleClass
                    }`}
                  >
                    <GraduationCap className="w-3.5 h-3.5 shrink-0" />
                    <TabLabel text="Mentor" />
                  </button>

                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeRole === 'admin'}
                    onClick={() => {
                      setActiveRole('admin');
                      clearAuthError();
                      loginPassShake.clearError();
                    }}
                    className={`flex-1 py-2 px-2 rounded-xl text-[0.8125rem] transition-all flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
                      activeRole === 'admin'
                        ? `${getRoleTheme('admin').segmentedActiveClass} font-bold shadow-xs`
                        : activeFormTheme.tabIdleClass
                    }`}
                  >
                    <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                    <TabLabel text={isEn ? 'Admin' : 'Pentadbir'} />
                  </button>
                </div>

                {/* EMAIL INPUT */}
                <div>
                  <label className="block text-sm font-semibold text-black dark:text-white mb-1.5">
                    {isEn ? 'Email *' : 'Emel *'}
                  </label>
                  <div className="relative">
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
                      className={`w-full px-4 py-3 text-sm rounded-xl text-black dark:text-white placeholder:text-black/45 dark:placeholder:text-white/45 focus:outline-none focus:ring-2 transition-all font-medium border ${
                        loginValidation.errors.email
                          ? 'bg-rose-50/75 dark:bg-rose-950/35 border-rose-500 dark:border-rose-500 ring-2 ring-rose-500/20 focus:border-rose-600'
                          : activeFormTheme.inputBaseClass
                      }`}
                    />
                  </div>
                  {loginValidation.errors.email && (
                    <p className="mt-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400">
                      {loginValidation.errors.email}
                    </p>
                  )}
                </div>

                {/* PASSWORD INPUT WITH SHOW/HIDE EYE & WRONG PASSWORD SHAKE */}
                <div>
                  <label className="block text-sm font-semibold text-black dark:text-white mb-1.5">
                    {isEn ? 'Password *' : 'Kata Laluan *'}
                  </label>
                  <div
                    key={loginPassShake.shakeTick}
                    className={`relative ${loginPassShake.isShaking ? 'animate-password-shake' : ''}`}
                  >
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
                      placeholder={isEn ? 'Enter password' : 'Masukkan kata laluan'}
                      className={`w-full pl-4 pr-11 py-3 text-sm rounded-xl text-black dark:text-white placeholder:text-black/45 dark:placeholder:text-white/45 focus:outline-none focus:ring-2 transition-all font-medium border ${
                        loginPassShake.hasError || loginValidation.errors.password
                          ? 'bg-rose-50/75 dark:bg-rose-950/35 border-rose-500 dark:border-rose-500 ring-2 ring-rose-500/25 focus:border-rose-600 focus:ring-rose-500/35'
                          : activeFormTheme.inputBaseClass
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
                  {loginValidation.errors.password && (
                    <p className="mt-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400">
                      {loginValidation.errors.password}
                    </p>
                  )}
                </div>

                {/* REMEMBER ME & FORGOT PASSWORD ROW */}
                <div className="flex items-center justify-between text-sm pt-1">
                  <label className="flex items-center gap-2 text-black dark:text-white/75 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={keepLoggedIn}
                      onChange={(e) => setKeepLoggedIn(e.target.checked)}
                      className={`w-4 h-4 rounded cursor-pointer transition-colors ${activeFormTheme.checkboxClass}`}
                    />
                    <span>{isEn ? 'Keep me logged in' : 'Kekal log masuk'}</span>
                  </label>

                  <button
                    type="button"
                    onClick={() => setShowForgotModal(true)}
                    className="font-semibold text-black dark:text-white/75 hover:text-black transition-colors cursor-pointer dark:hover:text-white"
                  >
                    {isEn ? 'Forgot password?' : 'Lupa kata laluan?'}
                  </button>
                </div>

                {/* SUBMIT BUTTON */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={`w-full mt-2.5 py-3.5 px-6 text-sm sm:text-base flex items-center justify-center gap-2 shadow-sm hover:shadow-md disabled:opacity-60 disabled:cursor-not-allowed ${activeRoleTheme.primaryButtonClass}`}
                >
                  <LogIn className="w-4 h-4" />
                  <span>
                    {submissionAction === 'login'
                      ? isEn
                        ? 'Signing in...'
                        : 'Sedang log masuk...'
                      : isEn
                        ? 'Sign In'
                        : 'Log Masuk'}
                  </span>
                </button>

                {/* GOOGLE SIGN IN - HANYA UNTUK PERANAN USAHAWAN */}
                {activeRole === 'user' && (
                  <div className="pt-1">
                    {/* DIVIDER: ATAU / OR */}
                    <div className="relative my-4 text-center">
                      <div className="absolute inset-0 flex items-center">
                        <div className={`w-full border-t transition-colors duration-300 ${activeFormTheme.dividerLineClass}`}></div>
                      </div>
                      <span className={`relative px-3.5 text-sm text-black/70 dark:text-white/75 font-medium transition-colors duration-300 ${activeFormTheme.dividerLabelClass}`}>
                        {isEn ? 'Or sign in with' : 'Atau log masuk dengan'}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={handleGoogleLogin}
                      disabled={isSubmitting}
                      className={`w-full py-3 px-4 rounded-xl text-black dark:text-white text-sm sm:text-[0.9375rem] font-semibold transition-all flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${activeFormTheme.secondaryActionClass}`}
                    >
                      <GoogleIcon className="w-4 h-4 shrink-0" />
                      <span>
                        {submissionAction === 'google'
                          ? isEn
                            ? 'Connecting Google...'
                            : 'Menghubungkan Google...'
                          : isEn
                            ? 'Google Sign-In'
                            : 'Akaun Google'}
                      </span>
                    </button>
                  </div>
                )}

                {/* BOTTOM TOGGLE TO SIGN UP */}
                {activeRole === 'user' && (
                  <div className="pt-2 text-center text-sm text-black/70 dark:text-white/75">
                    <span>{isEn ? 'Don’t have an account? ' : 'Belum ada akaun? '}</span>
                    <button
                      type="button"
                      onClick={() => {
                        window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
                        clearAuthError();
                        setActiveTab('register');
                      }}
                      className={`font-bold hover:underline cursor-pointer ${activeFormTheme.accentLinkClass}`}
                    >
                      {isEn ? 'Sign Up' : 'Daftar Sekarang'}
                    </button>
                  </div>
                )}

              </form>
            </DirectionalStepPanel>

          </div>

          {/* BOTTOM LIVE FIREBASE DEMO PRESENTATION FOOTER */}
          <div className={`w-full pt-4 border-t space-y-2.5 transition-colors duration-300 ${activeFormTheme.footerBorderClass}`}>
            <div className="flex items-center justify-between text-[0.8125rem] font-semibold text-black/70 dark:text-white/75">
              <span>{isEn ? 'Live Firebase Demo Presentation Mode:' : 'Mod Demo Data Langsung Firebase:'}</span>
              <span className="text-[0.8125rem] font-semibold text-emerald-700 dark:text-emerald-300">
                {isEn ? 'Live Firebase Data' : 'Data Langsung Firebase'}
              </span>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                type="button"
                onClick={handleDemoBelia}
                className={`p-2.5 rounded-xl text-left transition-colors cursor-pointer group hover:bg-[#0B6E52]/10 dark:hover:bg-[#10B981]/15 ${activeFormTheme.footerNoticeCardClass}`}
              >
                <div className="flex items-center gap-1.5 font-bold text-sm text-black dark:text-white">
                  <Store className="w-3.5 h-3.5 text-[#0B6E52] dark:text-[#34D399] shrink-0" />
                  <span>{isEn ? 'Youth Demo' : 'Demo Belia'}</span>
                </div>
                <div className="text-[0.8125rem] text-black/70 dark:text-white/75 truncate mt-0.5">
                  Ahmad Faizul
                </div>
              </button>

              <button
                type="button"
                onClick={handleDemoMentor}
                className={`p-2.5 rounded-xl text-left transition-colors cursor-pointer group hover:bg-[#1D4ED8]/10 dark:hover:bg-[#3B82F6]/15 ${activeFormTheme.footerNoticeCardClass}`}
              >
                <div className="flex items-center gap-1.5 font-bold text-sm text-black dark:text-white">
                  <GraduationCap className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-[#60A5FA] shrink-0" />
                  <span>{isEn ? 'Mentor Demo' : 'Demo Mentor'}</span>
                </div>
                <div className="text-[0.8125rem] text-black/70 dark:text-white/75 truncate mt-0.5">
                  {isEn ? 'Dr. Wan Azhar (Internal Mentor)' : 'Dr. Wan Azhar (Mentor Dalaman)'}
                </div>
              </button>

              <button
                type="button"
                onClick={handleDemoAdmin}
                className={`p-2.5 rounded-xl text-left transition-colors cursor-pointer group hover:bg-[#9A5628]/10 dark:hover:bg-[#D98A4E]/15 ${activeFormTheme.footerNoticeCardClass}`}
              >
                <div className="flex items-center gap-1.5 font-bold text-sm text-black dark:text-white">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#9A5628] dark:text-[#D98A4E] shrink-0" />
                  <span>{isEn ? 'Admin Demo' : 'Demo Pentadbir'}</span>
                </div>
                <div className="text-[0.8125rem] text-black/70 dark:text-white/75 truncate mt-0.5">
                  {isEn ? 'K-Belia Administrator' : 'Pentadbir K-Belia'}
                </div>
              </button>
            </div>

            <div className="text-center text-[0.8125rem] text-black/70 dark:text-white/75 pt-1">
              {isEn ? 'Copyright © 2026 K-Belia Kelantan Portal' : 'Hak Cipta Terpelihara © 2026 Portal K-Belia Kelantan'}
            </div>
          </div>

        </div>

        {/* ======================================================== */}
        {/* LEFT COLUMN (DESKTOP): ROLE-SYNCED ANIMATED SHOWCASE     */}
        {/* ======================================================== */}
        <AuthShowcasePanel
          role={activeDashboardRole}
          theme={theme}
          toggleTheme={toggleTheme}
          isEn={isEn}
        />

      </main>

      {/* FORGOT PASSWORD MODAL */}
      {showForgotModal && (
        <div
          onClick={handleForgotBackdropClick}
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-xs p-4 animate-fade-slide-up"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-md rounded-2xl border shadow-2xl overflow-hidden ${activeFormTheme.panelBgClass} ${activeRoleTheme.dividerClass}`}
          >
            <div className={`px-6 pt-5 pb-3.5 flex items-center justify-between border-b ${activeRoleTheme.surfaceMutedClass} ${activeRoleTheme.dividerClass}`}>
              <div className="flex items-center gap-2 text-black dark:text-white/85 font-bold text-sm">
                <HelpCircle className={`w-4 h-4 ${activeRoleTheme.accentTextClass}`} />
                <span>{isEn ? 'Password Reset Assistance' : 'Tetapan Semula Kata Laluan'}</span>
              </div>
              <button
                type="button"
                onClick={() => setShowForgotModal(false)}
                aria-label={isEn ? 'Close' : 'Tutup'}
                className={activeRoleTheme.iconButtonClass}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <p className="text-[0.9375rem] text-black dark:text-white leading-relaxed">
                {isEn
                  ? 'For registered entrepreneur account security, please contact the Kelantan K-Belia Administrator or email our official administrator desk:'
                  : 'Untuk keselamatan akaun usahawan berdaftar, sila hubungi pihak Pentadbir K-Belia Kelantan atau hantar permohonan ke emel rasmi pentadbir:'}
              </p>

              <div className={`p-3 rounded-xl text-sm ${activeFormTheme.footerNoticeCardClass}`}>
                <div className="font-bold text-black dark:text-white">
                  {isEn ? 'Kelantan K-Belia Administrator' : 'Pentadbir K-Belia Kelantan'}
                </div>
                <div className="text-black dark:text-white/75 mt-0.5">
                  {isEn ? 'Email:' : 'Emel:'} urusetia@kbelia.kelantan.gov.my
                </div>
                <div className="text-black dark:text-white/75">
                  {isEn
                    ? 'Hotline: +60 9-748 1957 (State Administration Center)'
                    : 'Talian: +60 9-748 1957 (Pusat Pentadbiran Negeri)'}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowForgotModal(false)}
                className={`w-full py-2.5 text-sm ${activeRoleTheme.primaryButtonClass}`}
              >
                {isEn ? 'Close' : 'Tutup'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LoginPage;
