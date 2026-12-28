import React, { useEffect, useState } from 'react';
import { DashboardRole, getRoleTheme } from '../utils/roleTheme';
import { useLanguage } from '../context/LanguageContext';
import { DashboardLiveClock } from './DashboardLiveHeaderBar';
import { DashboardHeroSvgArtwork } from './PortalSvgArtwork';
import { resolveMediaUrl } from '../utils/visualAssets';

export const DASHBOARD_BANNER_STORAGE_PREFIX = 'kbelia_dashboard_banner_enabled_v1_';
export const DASHBOARD_BANNER_EVENT = 'kbelia_dashboard_banner_updated';

export interface RoleBannerThemeConfig {
  altMs: string;
  altEn: string;
  baseBgClass: string;
  borderClass: string;
  accentHighlightClass: string;
  fadeGradientStyle: string;
  mobileFadeGradientStyle: string;
}

export const DASHBOARD_BANNER_CONFIG: Record<DashboardRole, RoleBannerThemeConfig> = {
  belia: {
    altMs: 'Banner foto papan pemuka usahawan belia',
    altEn: 'Youth entrepreneur dashboard banner photo',
    baseBgClass: 'bg-[#08533E] dark:bg-[#073B2C]',
    borderClass: 'border-[#0D7C5D]/40 dark:border-emerald-500/25',
    accentHighlightClass: 'text-[#F5D07B]',
    fadeGradientStyle:
      'linear-gradient(90deg, rgba(8,83,62,0.96) 0%, rgba(11,110,82,0.88) 30%, rgba(11,110,82,0.52) 56%, rgba(8,52,40,0.14) 82%, rgba(8,52,40,0.24) 100%)',
    mobileFadeGradientStyle:
      'linear-gradient(105deg, rgba(8,83,62,0.95) 0%, rgba(11,110,82,0.82) 52%, rgba(8,52,40,0.38) 100%)'
  },
  mentor: {
    altMs: 'Banner foto papan pemuka mentor bimbingan',
    altEn: 'Business mentor dashboard banner photo',
    baseBgClass: 'bg-[#17357E] dark:bg-[#102454]',
    borderClass: 'border-[#2563EB]/40 dark:border-blue-400/25',
    accentHighlightClass: 'text-[#93C5FD]',
    fadeGradientStyle:
      'linear-gradient(90deg, rgba(23,53,126,0.96) 0%, rgba(29,78,216,0.86) 30%, rgba(29,78,216,0.5) 56%, rgba(15,35,84,0.14) 82%, rgba(15,35,84,0.24) 100%)',
    mobileFadeGradientStyle:
      'linear-gradient(105deg, rgba(23,53,126,0.95) 0%, rgba(29,78,216,0.8) 52%, rgba(15,35,84,0.38) 100%)'
  },
  admin: {
    altMs: 'Banner foto papan pemuka urusetia portal',
    altEn: 'Portal secretariat dashboard banner photo',
    baseBgClass: 'bg-[#6F3B19] dark:bg-[#492712]',
    borderClass: 'border-[#B46835]/40 dark:border-[#D98A4E]/30',
    accentHighlightClass: 'text-[#F6C89F]',
    fadeGradientStyle:
      'linear-gradient(90deg, rgba(111,59,25,0.96) 0%, rgba(154,86,40,0.86) 30%, rgba(154,86,40,0.5) 56%, rgba(58,31,15,0.14) 82%, rgba(58,31,15,0.26) 100%)',
    mobileFadeGradientStyle:
      'linear-gradient(105deg, rgba(111,59,25,0.95) 0%, rgba(154,86,40,0.8) 52%, rgba(58,31,15,0.4) 100%)'
  }
};

export function getDashboardBannerEnabled(role: DashboardRole): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const raw = window.localStorage.getItem(`${DASHBOARD_BANNER_STORAGE_PREFIX}${role}`);
    if (raw === null) return true;
    return raw === 'true';
  } catch {
    return true;
  }
}

export function setDashboardBannerEnabled(role: DashboardRole, enabled: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(`${DASHBOARD_BANNER_STORAGE_PREFIX}${role}`, enabled ? 'true' : 'false');
    window.dispatchEvent(
      new CustomEvent(DASHBOARD_BANNER_EVENT, {
        detail: { role, enabled }
      })
    );
  } catch {
    // ignore storage errors
  }
}

export function useDashboardBannerPreference(role: DashboardRole): [boolean, (enabled: boolean) => void] {
  const [enabled, setEnabledState] = useState<boolean>(() => getDashboardBannerEnabled(role));

  useEffect(() => {
    setEnabledState(getDashboardBannerEnabled(role));

    const handleCustomEvent = (event: Event) => {
      const detail = (event as CustomEvent<{ role?: DashboardRole; enabled?: boolean }>)?.detail;
      if (detail && detail.role === role && typeof detail.enabled === 'boolean') {
        setEnabledState(detail.enabled);
      }
    };

    const handleStorageEvent = (event: StorageEvent) => {
      if (event.key === `${DASHBOARD_BANNER_STORAGE_PREFIX}${role}`) {
        setEnabledState(event.newValue !== 'false');
      }
    };

    window.addEventListener(DASHBOARD_BANNER_EVENT, handleCustomEvent);
    window.addEventListener('storage', handleStorageEvent);
    return () => {
      window.removeEventListener(DASHBOARD_BANNER_EVENT, handleCustomEvent);
      window.removeEventListener('storage', handleStorageEvent);
    };
  }, [role]);

  const updateEnabled = (nextValue: boolean) => {
    setEnabledState(nextValue);
    setDashboardBannerEnabled(role, nextValue);
  };

  return [enabled, updateEnabled];
}

export interface DashboardHeroBannerProps {
  id?: string;
  role: DashboardRole;
  bannerUrl?: string;
  kicker: React.ReactNode;
  titlePrefix: string;
  titleAccent: string;
  greetingName: string;
  className?: string;
}

export const DashboardHeroBanner: React.FC<DashboardHeroBannerProps> = ({
  id,
  role,
  bannerUrl,
  kicker,
  titlePrefix,
  titleAccent,
  greetingName,
  className = ''
}) => {
  const { language } = useLanguage();
  const isMs = language === 'ms';
  const roleTheme = getRoleTheme(role);
  const bannerMeta = DASHBOARD_BANNER_CONFIG[role];
  const [bannerEnabled] = useDashboardBannerPreference(role);
  const resolvedBannerUrl = bannerUrl && bannerUrl.trim() ? resolveMediaUrl(bannerUrl.trim()) : '';
  const [imgFailed, setImgFailed] = useState<boolean>(false);

  useEffect(() => {
    setImgFailed(false);
  }, [resolvedBannerUrl]);

  // Render clean minimal role-themed header when turned OFF, empty/deleted, or failed to load
  if (!bannerEnabled || !resolvedBannerUrl || imgFailed) {
    return (
      <div
        id={id}
        className={`relative overflow-hidden kbelia-ambient-sheen-soft rounded-2xl border backdrop-blur-xs p-5 sm:p-6 transition-all duration-300 ${roleTheme.surfaceClass} ${className}`}
      >
        {role === 'belia' && (
          <>
            <div className="kbelia-motion-aurora-drift" aria-hidden="true" />
            <div className="pointer-events-none absolute -top-16 -left-10 w-56 h-56 rounded-full bg-emerald-500/12 dark:bg-emerald-500/16 blur-3xl" aria-hidden="true" />
            <div className="pointer-events-none absolute -bottom-16 right-6 w-52 h-52 rounded-full bg-amber-400/14 dark:bg-[#E5B85C]/12 blur-3xl" aria-hidden="true" />
          </>
        )}
        {role === 'mentor' && (
          <>
            <div className="pointer-events-none absolute -top-14 -left-10 w-52 h-52 rounded-full bg-[#2563EB]/10 blur-3xl animate-ambient-orb-a" aria-hidden="true" />
            <div className="pointer-events-none absolute -bottom-16 right-8 w-48 h-48 rounded-full bg-[#0D9488]/10 blur-3xl animate-ambient-orb-b" aria-hidden="true" />
          </>
        )}
        {role === 'admin' && (
          <>
            <div className="pointer-events-none absolute -top-14 -left-10 w-52 h-52 rounded-full bg-[#D98A4E]/10 blur-3xl animate-ambient-orb-a" aria-hidden="true" />
            <div className="pointer-events-none absolute -bottom-16 right-8 w-48 h-48 rounded-full bg-[#78907C]/10 blur-3xl animate-ambient-orb-b" aria-hidden="true" />
          </>
        )}

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-stone-400 mb-1.5">
              {kicker}
            </div>
            <h1 className="font-display text-fluid-portal font-bold text-slate-900 dark:text-[#F4F1EA] tracking-tight leading-tight kbelia-trim">
              {titlePrefix}
              <span className={roleTheme.accentTextClass}>{titleAccent}</span>
            </h1>
            <p className="text-[0.9375rem] text-slate-600 dark:text-stone-300 mt-1.5 max-w-2xl leading-relaxed">
              {isMs ? (
                <>
                  Selamat kembali,{' '}
                  <span className="font-semibold text-slate-900 dark:text-[#F4F1EA]">{greetingName}</span>
                </>
              ) : (
                <>
                  Welcome back,{' '}
                  <span className="font-semibold text-slate-900 dark:text-[#F4F1EA]">{greetingName}</span>
                </>
              )}
            </p>
          </div>
          <div className="flex flex-col items-start md:items-end justify-between gap-2.5 shrink-0 mt-1 md:-my-1">
            <DashboardLiveClock role={role} />
            <DashboardHeroSvgArtwork
              role={role}
              className="w-[210px] sm:w-[250px] md:w-[270px] lg:w-[320px] h-auto self-center md:self-end"
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      id={id}
      style={{ '--kbelia-sheen-duration': '14s' } as React.CSSProperties}
      className={`kbelia-motion-sheen-card relative overflow-hidden rounded-2xl border shadow-sm min-h-[158px] sm:min-h-[176px] p-5 sm:p-6 flex items-center transition-all duration-300 ${bannerMeta.baseBgClass} ${bannerMeta.borderClass} ${className}`}
    >
      {/* Full-Width User Banner Photograph */}
      <img
        src={resolvedBannerUrl}
        alt={isMs ? bannerMeta.altMs : bannerMeta.altEn}
        referrerPolicy="no-referrer"
        loading="eager" decoding="sync"
        onError={() => setImgFailed(true)}
        className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover object-center"
      />

      {/* Smooth Left-Side Role-Theme Gradient Fade (Desktop) */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden md:block absolute inset-0"
        style={{ background: bannerMeta.fadeGradientStyle }}
      />

      {/* Smooth Role-Theme Contrast Scrim (Mobile) */}
      <div
        aria-hidden="true"
        className="pointer-events-none md:hidden absolute inset-0"
        style={{ background: bannerMeta.mobileFadeGradientStyle }}
      />

      {/* Subtle Top-Right Vignette for Live Clock Legibility */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-bl from-black/35 via-transparent to-transparent"
      />

      {/* Foreground Clean Content */}
      <div className="relative z-10 w-full flex flex-col md:flex-row md:items-start justify-between gap-4">
        <div className="min-w-0 max-w-xl">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-white/85 mb-1.5 drop-shadow-[0_1px_2px_rgba(0,0,0,0.28)]">
            {kicker}
          </div>
          <h1 className="font-display text-fluid-portal font-bold text-white tracking-tight leading-tight kbelia-trim drop-shadow-[0_2px_8px_rgba(0,0,0,0.22)]">
            {titlePrefix}
            <span className={bannerMeta.accentHighlightClass}>{titleAccent}</span>
          </h1>
          <p className="text-[0.9375rem] text-white/90 mt-1.5 max-w-lg leading-relaxed drop-shadow-[0_1px_3px_rgba(0,0,0,0.22)]">
            {isMs ? (
              <>
                Selamat kembali, <span className="font-bold text-white">{greetingName}</span>
              </>
            ) : (
              <>
                Welcome back, <span className="font-bold text-white">{greetingName}</span>
              </>
            )}
          </p>
        </div>

        <div className="shrink-0 self-start md:self-start">
          <DashboardLiveClock role={role} surface="banner" />
        </div>
      </div>
    </div>
  );
};
