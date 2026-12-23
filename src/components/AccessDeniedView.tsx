import React from 'react';
import { KBeliaLogo } from './KBeliaLogo';
import { useLanguage } from '../context/LanguageContext';
import { RbacGuardRole, RbacGuardStatusCode } from '../utils/rbacRouteGuard';

interface AccessDeniedViewProps {
  statusCode: RbacGuardStatusCode;
  role: RbacGuardRole;
  requestedPath: string;
  userEmail?: string | null;
  onPrimaryAction: () => void;
  onSecondaryAction: () => void;
}

const ShieldLockIcon: React.FC<{ className?: string }> = ({ className = 'w-7 h-7' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M12 2.5 5 5.2v5.6c0 4.6 3 8.8 7 10.7 4-1.9 7-6.1 7-10.7V5.2L12 2.5Z" />
    <rect x="9.25" y="10.75" width="5.5" height="4.5" rx="1" />
    <path d="M10.5 10.75V9.3a1.5 1.5 0 0 1 3 0v1.45" />
  </svg>
);

export const AccessDeniedView: React.FC<AccessDeniedViewProps> = ({
  statusCode,
  role,
  requestedPath,
  onPrimaryAction,
  onSecondaryAction,
}) => {
  const { language } = useLanguage();
  const isEn = language === 'en';
  const isForbidden = statusCode === 403;

  const roleDisplay =
    role === 'mentor'
      ? isEn
        ? 'Industry Mentor'
        : 'Mentor Industri'
      : role === 'youth'
        ? isEn
          ? 'Youth Entrepreneur'
          : 'Usahawan Belia'
        : isEn
          ? 'Not Signed In'
          : 'Belum Log Masuk';

  const heading = isForbidden
    ? isEn
      ? 'Access Denied (403)'
      : 'Akses Ditolak (403)'
    : isEn
      ? 'Authentication Required (401)'
      : 'Pengesahan Diperlukan (401)';

  const descriptionLine1 = isEn
    ? `The ${requestedPath} route is reserved for K-Belia Primary Administrators only.`
    : `Laluan ${requestedPath} dikhaskan untuk Pentadbir Utama K-Belia sahaja.`;

  const descriptionLine2 = isForbidden
    ? isEn
      ? 'Your active session does not have permission to open this area.'
      : 'Sesi anda tidak mempunyai kebenaran untuk membuka kawasan ini.'
    : isEn
      ? 'Please sign in with an authorized Administrator account to continue.'
      : 'Sila log masuk dengan akaun Pentadbir yang sah untuk meneruskan.';

  const statusText = isForbidden ? '403 Forbidden' : '401 Unauthorized';

  const primaryLabel =
    !isForbidden
      ? isEn
        ? 'Sign In'
        : 'Log Masuk'
      : role === 'mentor'
        ? isEn
          ? 'Return to Mentor Hub'
          : 'Kembali ke Hub Mentor Industri'
        : isEn
          ? 'Return to Youth Dashboard'
          : 'Kembali ke Dashboard Usahawan Belia';

  const secondaryLabel =
    isForbidden && role === 'mentor'
      ? isEn
        ? 'Sign In with Another Account'
        : 'Log Masuk Akaun Lain'
      : isEn
        ? 'Return to Home'
        : 'Kembali ke Laman Utama';

  return (
    <div
      lang={isEn ? 'en' : 'ms'}
      className="min-h-screen flex flex-col bg-[#F7F6F2] dark:bg-[#0D1110] text-[#18211E] dark:text-[#F2F0EA] font-sans antialiased transition-colors duration-200"
    >
      {/* Minimal clean brand header matching K-Belia editorial aesthetic */}
      <header className="w-full h-16 px-6 sm:px-8 flex items-center justify-between border-b border-[#E5E1D8] dark:border-[#1E2724] bg-white/85 dark:bg-[#111614]/90 backdrop-blur-sm">
        <button
          type="button"
          onClick={onSecondaryAction}
          className="cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#144536]/40 dark:focus-visible:ring-[#34D399]/40 rounded-lg"
          aria-label={isEn ? 'K-Belia Home' : 'Laman Utama K-Belia'}
        >
          <KBeliaLogo size="sm" />
        </button>
      </header>

      {/* Centered single-elevation RBAC block card */}
      <main className="flex-1 flex items-center justify-center px-4 py-12 sm:px-6">
        <section
          role="alert"
          aria-live="assertive"
          data-rbac-status={statusCode}
          data-rbac-path={requestedPath}
          data-rbac-role={role}
          className="w-full max-w-[540px] rounded-2xl border border-[#E4E0D8] dark:border-[#24302C] bg-white dark:bg-[#151B19] px-6 py-10 sm:px-10 sm:py-12 text-center shadow-[0_2px_18px_-8px_rgba(16,24,20,0.08)] dark:shadow-none"
        >
          <div className="w-14 h-14 mx-auto mb-6 rounded-2xl bg-[#FBF0F0] dark:bg-[#2F1D1E] text-[#8F2D33] dark:text-[#E58A8E] flex items-center justify-center">
            <ShieldLockIcon className="w-7 h-7" />
          </div>

          <h1 className="text-[1.75rem] sm:text-[2rem] leading-tight font-bold tracking-tight text-[#141A18] dark:text-[#F5F3EE] tabular-nums [text-wrap:balance]">
            {heading}
          </h1>

          <p className="mt-3 text-[0.9375rem] sm:text-[0.96875rem] leading-relaxed text-[#46514C] dark:text-[#B4BEB9] max-w-md mx-auto">
            <span>{descriptionLine1}</span>
            <br className="hidden sm:inline" />{' '}
            <span>{descriptionLine2}</span>
          </p>

          {/* Unboxed metadata row with hairline dividers (zero-pill discipline) */}
          <div className="mt-7 py-3.5 border-y border-[#E6E2DA] dark:border-[#25312D] flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-[0.8125rem] text-[#4E5A54] dark:text-[#9FA9A4] tabular-nums">
            <span>
              {isEn ? 'Active Role' : 'Peranan Aktif'}:{' '}
              <strong className="font-semibold text-[#1E2723] dark:text-[#EAE7E0]">
                {roleDisplay}
              </strong>
            </span>
            <span aria-hidden="true" className="text-[#B8B4AC] dark:text-[#4C5853]">
              ·
            </span>
            <span>
              {isEn ? 'Route' : 'Laluan'}:{' '}
              <strong className="font-semibold font-mono text-[0.78125rem] text-[#1E2723] dark:text-[#EAE7E0]">
                {requestedPath}
              </strong>
            </span>
            <span aria-hidden="true" className="text-[#B8B4AC] dark:text-[#4C5853]">
              ·
            </span>
            <span>
              Status:{' '}
              <strong className="font-semibold text-[#1E2723] dark:text-[#EAE7E0]">
                {statusText}
              </strong>
            </span>
          </div>

          {/* Role-appropriate primary & secondary actions */}
          <div
            className={`mt-7 flex gap-3 ${
              role === 'mentor' && isForbidden
                ? 'flex-col'
                : 'flex-col sm:flex-row sm:items-center sm:justify-center'
            }`}
          >
            <button
              type="button"
              onClick={onPrimaryAction}
              className="min-h-[44px] px-6 py-2.5 rounded-xl bg-[#144536] hover:bg-[#0F362A] dark:bg-[#1D5A47] dark:hover:bg-[#246D56] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#144536]/45 dark:focus-visible:ring-[#34D399]/50"
            >
              {primaryLabel}
            </button>
            <button
              type="button"
              onClick={onSecondaryAction}
              className="min-h-[44px] px-6 py-2.5 rounded-xl border border-[#DDD8CE] dark:border-[#2C3834] bg-[#F4F1EB] hover:bg-[#EAE5DC] dark:bg-[#19211E] dark:hover:bg-[#212C28] text-[#1F2724] dark:text-[#EBE8E1] text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#144536]/30 dark:focus-visible:ring-[#34D399]/35"
            >
              {secondaryLabel}
            </button>
          </div>
        </section>
      </main>
    </div>
  );
};
