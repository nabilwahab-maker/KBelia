import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { DashboardRole } from '../utils/roleTheme';
import { KBeliaLogo } from './KBeliaLogo';
import { Tooltip } from './MotionPrimitives';

interface AuthShowcasePanelProps {
  role: DashboardRole;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  isEn: boolean;
}

export interface AuthFormTheme {
  pageBgClass: string;
  panelBgClass: string;
  tabTrackClass: string;
  tabIdleClass: string;
  inputBaseClass: string;
  checkboxClass: string;
  dividerLineClass: string;
  dividerLabelClass: string;
  secondaryActionClass: string;
  footerBorderClass: string;
  footerNoticeCardClass: string;
  accentLinkClass: string;
}

export const AUTH_FORM_THEMES: Record<DashboardRole, AuthFormTheme> = {
  belia: {
    pageBgClass: 'bg-[#F7F5F0] dark:bg-[#0D1411]',
    panelBgClass: 'bg-[#FDFCF9] dark:bg-[#0D1411]',
    tabTrackClass:
      'bg-[#F5F2EA] dark:bg-[#131E1A] border border-[#DDD5C0] dark:border-[#24342D]',
    tabIdleClass:
      'font-semibold text-[#16221D]/75 dark:text-[#F4F1EA]/75 hover:text-[#16221D] dark:hover:text-[#F4F1EA]',
    inputBaseClass:
      'bg-[#F5F2EA]/75 dark:bg-[#131E1A] border-[#DDD5C0] dark:border-[#24342D] focus:bg-white dark:focus:bg-[#16231E] focus:ring-[#10B981]/25 focus:border-[#0B6E52] dark:focus:border-[#34D399]',
    checkboxClass:
      'border-[#DDD5C0] dark:border-[#2A3C34] focus:ring-[#10B981]/30 accent-[#0B6E52] dark:accent-[#10B981]',
    dividerLineClass: 'border-[#E4DEC9] dark:border-[#24342D]',
    dividerLabelClass: 'bg-[#FDFCF9] dark:bg-[#0D1411]',
    secondaryActionClass:
      'bg-[#F5F2EA]/75 hover:bg-[#EFEADE] dark:bg-[#141F1B] dark:hover:bg-[#1A2823] border border-[#DDD5C0] dark:border-[#2A3C34]',
    footerBorderClass: 'border-[#E4DEC9] dark:border-[#24342D]',
    footerNoticeCardClass:
      'bg-[#F5F2EA]/75 dark:bg-[#131E1A] border border-[#DDD5C0] dark:border-[#24342D]',
    accentLinkClass: 'text-[#0B6E52] dark:text-[#34D399]',
  },
  mentor: {
    pageBgClass: 'bg-[#F4F7FB] dark:bg-[#0B111B]',
    panelBgClass: 'bg-[#FAFBFD] dark:bg-[#0B111B]',
    tabTrackClass:
      'bg-[#F1F4F9] dark:bg-[#111A29] border border-[#DCE2EC] dark:border-[#243244]',
    tabIdleClass:
      'font-semibold text-[#161E29]/75 dark:text-[#F1F5F9]/75 hover:text-[#161E29] dark:hover:text-[#F1F5F9]',
    inputBaseClass:
      'bg-[#F1F4F9]/85 dark:bg-[#111A29] border-[#DCE2EC] dark:border-[#243244] focus:bg-white dark:focus:bg-[#152033] focus:ring-[#3B82F6]/25 focus:border-[#1D4ED8] dark:focus:border-[#60A5FA]',
    checkboxClass:
      'border-[#D4DCE8] dark:border-[#2A394D] focus:ring-[#3B82F6]/30 accent-[#1D4ED8] dark:accent-[#3B82F6]',
    dividerLineClass: 'border-[#DCE2EC] dark:border-[#243244]',
    dividerLabelClass: 'bg-[#FAFBFD] dark:bg-[#0B111B]',
    secondaryActionClass:
      'bg-[#F1F4F9]/85 hover:bg-[#E7ECF5] dark:bg-[#141E2E] dark:hover:bg-[#1B283D] border border-[#D4DCE8] dark:border-[#2A394D]',
    footerBorderClass: 'border-[#DCE2EC] dark:border-[#243244]',
    footerNoticeCardClass:
      'bg-[#F1F4F9]/85 dark:bg-[#111A29] border border-[#DCE2EC] dark:border-[#243244]',
    accentLinkClass: 'text-[#1D4ED8] dark:text-[#60A5FA]',
  },
  admin: {
    pageBgClass: 'bg-[#F7F4EF] dark:bg-[#13110F]',
    panelBgClass: 'bg-[#FCFAF7] dark:bg-[#13110F]',
    tabTrackClass:
      'bg-[#F5F2EC] dark:bg-[#1B1815] border border-[#E3DDD2] dark:border-[#2E2A26]',
    tabIdleClass:
      'font-semibold text-[#231F1C]/75 dark:text-[#F5F2EC]/75 hover:text-[#231F1C] dark:hover:text-[#F5F2EC]',
    inputBaseClass:
      'bg-[#F5F2EC]/85 dark:bg-[#1B1815] border-[#E3DDD2] dark:border-[#2E2A26] focus:bg-white dark:focus:bg-[#221E1A] focus:ring-[#D98A4E]/25 focus:border-[#9A5628] dark:focus:border-[#D98A4E]',
    checkboxClass:
      'border-[#DDD6CA] dark:border-[#37322D] focus:ring-[#D98A4E]/30 accent-[#9A5628] dark:accent-[#D98A4E]',
    dividerLineClass: 'border-[#E3DDD2] dark:border-[#2E2A26]',
    dividerLabelClass: 'bg-[#FCFAF7] dark:bg-[#13110F]',
    secondaryActionClass:
      'bg-[#F5F2EC]/85 hover:bg-[#ECE6DC] dark:bg-[#1E1B18] dark:hover:bg-[#27221E] border border-[#DDD6CA] dark:border-[#37322D]',
    footerBorderClass: 'border-[#E3DDD2] dark:border-[#2E2A26]',
    footerNoticeCardClass:
      'bg-[#F5F2EC]/85 dark:bg-[#1B1815] border border-[#E3DDD2] dark:border-[#2E2A26]',
    accentLinkClass: 'text-[#9A5628] dark:text-[#D98A4E]',
  },
};

interface ShowcasePalette {
  backdropGradient: string;
  borderClass: string;
  gridStroke: string;
  gridDot: string;
  beamGradient: string;
  tileSurfaceClass: string;
  tileSecondaryClass: string;
  tileInnerBorderClass: string;
  nodeDotClass: string;
  nodeBarClass: string;
  crosshairClass: string;
  haloGradientClass: string;
  outerRingClass: string;
  orbitDotClass: string;
  innerRingClass: string;
  emblemCardClass: string;
  toggleHoverClass: string;
}

const SHOWCASE_PALETTES: Record<DashboardRole, ShowcasePalette> = {
  belia: {
    backdropGradient:
      'radial-gradient(circle at 24% 38%, rgba(16, 185, 129, 0.20) 0%, transparent 50%), radial-gradient(circle at 76% 62%, rgba(229, 184, 92, 0.16) 0%, transparent 52%), linear-gradient(160deg, #08110E 0%, #0E1A16 55%, #091310 100%)',
    borderClass: 'border-emerald-950/80 dark:border-emerald-900/45',
    gridStroke: 'rgba(52, 211, 153, 0.12)',
    gridDot: 'rgba(229, 184, 92, 0.30)',
    beamGradient:
      'linear-gradient(90deg, transparent 0%, rgba(16, 185, 129, 0.06) 35%, rgba(229, 184, 92, 0.14) 50%, rgba(16, 185, 129, 0.06) 65%, transparent 100%)',
    tileSurfaceClass:
      'bg-[#0F1E18]/55 border-emerald-400/25 shadow-[0_0_24px_rgba(16,185,129,0.10)]',
    tileSecondaryClass:
      'bg-emerald-500/10 border-[#E5B85C]/25 shadow-[0_0_22px_rgba(229,184,92,0.09)]',
    tileInnerBorderClass: 'border-emerald-300/30',
    nodeDotClass: 'bg-[#E5B85C]/80',
    nodeBarClass: 'bg-emerald-400/35',
    crosshairClass: 'border-emerald-400/60 bg-[#E5B85C]/30',
    haloGradientClass:
      'bg-gradient-to-tr from-emerald-500/25 via-emerald-400/14 to-[#E5B85C]/22',
    outerRingClass: 'border-[#E5B85C]/40',
    orbitDotClass: 'bg-[#E5B85C] shadow-[0_0_10px_rgba(229,184,92,0.85)]',
    innerRingClass: 'border-emerald-300/20 border-t-emerald-400/75',
    emblemCardClass: 'bg-[#0D1713]/85 border-emerald-500/30',
    toggleHoverClass: 'hover:border-emerald-400/50 focus-visible:ring-emerald-400/40',
  },
  mentor: {
    backdropGradient:
      'radial-gradient(circle at 24% 38%, rgba(59, 130, 246, 0.22) 0%, transparent 50%), radial-gradient(circle at 76% 62%, rgba(45, 212, 191, 0.15) 0%, transparent 52%), linear-gradient(160deg, #070E1A 0%, #0D1628 55%, #091120 100%)',
    borderClass: 'border-slate-800/85 dark:border-blue-950/60',
    gridStroke: 'rgba(96, 165, 250, 0.12)',
    gridDot: 'rgba(45, 212, 191, 0.28)',
    beamGradient:
      'linear-gradient(90deg, transparent 0%, rgba(59, 130, 246, 0.06) 35%, rgba(45, 212, 191, 0.14) 50%, rgba(59, 130, 246, 0.06) 65%, transparent 100%)',
    tileSurfaceClass:
      'bg-[#0F192B]/55 border-blue-400/25 shadow-[0_0_24px_rgba(59,130,246,0.11)]',
    tileSecondaryClass:
      'bg-blue-500/10 border-teal-300/25 shadow-[0_0_22px_rgba(45,212,191,0.09)]',
    tileInnerBorderClass: 'border-blue-300/30',
    nodeDotClass: 'bg-teal-300/80',
    nodeBarClass: 'bg-blue-400/35',
    crosshairClass: 'border-blue-400/60 bg-teal-300/30',
    haloGradientClass:
      'bg-gradient-to-tr from-blue-500/25 via-blue-400/14 to-teal-400/20',
    outerRingClass: 'border-blue-400/40',
    orbitDotClass: 'bg-teal-300 shadow-[0_0_10px_rgba(45,212,191,0.85)]',
    innerRingClass: 'border-blue-300/20 border-t-blue-400/80',
    emblemCardClass: 'bg-[#0B1322]/85 border-blue-400/30',
    toggleHoverClass: 'hover:border-blue-400/50 focus-visible:ring-blue-400/40',
  },
  admin: {
    backdropGradient:
      'radial-gradient(circle at 24% 38%, rgba(217, 138, 78, 0.22) 0%, transparent 50%), radial-gradient(circle at 76% 62%, rgba(150, 176, 154, 0.14) 0%, transparent 52%), linear-gradient(160deg, #130F0C 0%, #1C1612 55%, #14100D 100%)',
    borderClass: 'border-[#2E251E] dark:border-[#3A2E25]',
    gridStroke: 'rgba(217, 138, 78, 0.12)',
    gridDot: 'rgba(228, 154, 97, 0.28)',
    beamGradient:
      'linear-gradient(90deg, transparent 0%, rgba(217, 138, 78, 0.06) 35%, rgba(228, 154, 97, 0.14) 50%, rgba(217, 138, 78, 0.06) 65%, transparent 100%)',
    tileSurfaceClass:
      'bg-[#211A15]/55 border-[#D98A4E]/25 shadow-[0_0_24px_rgba(217,138,78,0.10)]',
    tileSecondaryClass:
      'bg-[#D98A4E]/10 border-[#96B09A]/25 shadow-[0_0_22px_rgba(150,176,154,0.09)]',
    tileInnerBorderClass: 'border-[#E49A61]/30',
    nodeDotClass: 'bg-[#E49A61]/80',
    nodeBarClass: 'bg-[#D98A4E]/35',
    crosshairClass: 'border-[#D98A4E]/60 bg-[#96B09A]/30',
    haloGradientClass:
      'bg-gradient-to-tr from-[#D98A4E]/25 via-[#E49A61]/14 to-[#96B09A]/18',
    outerRingClass: 'border-[#D98A4E]/40',
    orbitDotClass: 'bg-[#E49A61] shadow-[0_0_10px_rgba(228,154,97,0.85)]',
    innerRingClass: 'border-[#E49A61]/20 border-t-[#D98A4E]/80',
    emblemCardClass: 'bg-[#18130F]/85 border-[#D98A4E]/30',
    toggleHoverClass: 'hover:border-[#D98A4E]/50 focus-visible:ring-[#D98A4E]/40',
  },
};

export const AuthShowcasePanel: React.FC<AuthShowcasePanelProps> = ({
  role,
  theme,
  toggleTheme,
  isEn,
}) => {
  const palette = SHOWCASE_PALETTES[role] || SHOWCASE_PALETTES.belia;
  const patternId = `auth-grid-${React.useId().replace(/:/g, '')}`;

  return (
    <div
      className={`hidden lg:flex flex-col items-center justify-center p-8 xl:p-12 relative overflow-hidden bg-[#0A110E] text-white select-none lg:col-span-5 xl:col-span-4 order-2 lg:order-1 border-r transition-colors duration-500 ease-out ${palette.borderClass}`}
      style={{ backgroundImage: palette.backdropGradient }}
    >
      {/* ANIMATED ARCHITECTURAL GRID, GENTLE BEAM & FLOATING GLASS GEOMETRY */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* Drifting Architectural Blueprint Grid */}
        <div className="absolute -inset-[60px] animate-login-grid-drift opacity-75">
          <svg
            className="w-full h-full"
            xmlns="http://www.w3.org/2000/svg"
            width="100%"
            height="100%"
          >
            <defs>
              <pattern id={patternId} width="60" height="60" patternUnits="userSpaceOnUse">
                <path
                  d="M 60 0 L 0 0 0 60"
                  fill="none"
                  stroke={palette.gridStroke}
                  strokeWidth="1"
                  className="transition-[stroke] duration-500 ease-out"
                />
                <circle
                  cx="60"
                  cy="60"
                  r="1.4"
                  fill={palette.gridDot}
                  className="transition-[fill] duration-500 ease-out"
                />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill={`url(#${patternId})`} />
          </svg>
        </div>

        {/* Soft Sweeping Luminous Light Beam */}
        <div
          className="absolute -top-1/2 -left-1/2 w-[140%] h-32 animate-login-beam-sweep transition-[background] duration-500 ease-out"
          style={{
            background: palette.beamGradient,
            filter: 'blur(20px)',
          }}
        />

        {/* Floating Translucent Dark-Glass Geometric Shapes & Wireframes */}
        <div
          className={`absolute top-[14%] left-[12%] w-16 h-16 rounded-2xl backdrop-blur-md border animate-login-float-a flex items-center justify-center transition-colors duration-500 ease-out ${palette.tileSurfaceClass}`}
        >
          <div className={`w-6 h-6 rounded-md border rotate-12 transition-colors duration-500 ease-out ${palette.tileInnerBorderClass}`} />
        </div>

        <div
          className={`absolute top-[22%] right-[11%] w-12 h-20 rounded-2xl backdrop-blur-sm border animate-login-float-b transition-colors duration-500 ease-out ${palette.tileSecondaryClass}`}
        />

        <div
          className={`absolute bottom-[22%] left-[14%] w-20 h-12 rounded-2xl backdrop-blur-md border animate-login-float-c flex items-center justify-around px-2.5 transition-colors duration-500 ease-out ${palette.tileSurfaceClass}`}
        >
          <span className={`w-2 h-2 rounded-xs animate-login-node-glow transition-colors duration-500 ease-out ${palette.nodeDotClass}`} />
          <span className={`w-7 h-1 rounded-full transition-colors duration-500 ease-out ${palette.nodeBarClass}`} />
        </div>

        <div
          className={`absolute bottom-[15%] right-[14%] w-14 h-14 rounded-xl backdrop-blur-md border animate-login-float-a transition-colors duration-500 ease-out ${palette.tileSurfaceClass}`}
          style={{ animationDelay: '-3.2s' }}
        >
          <div className={`w-full h-full rounded-xl border border-dashed scale-75 transition-colors duration-500 ease-out ${palette.tileInnerBorderClass}`} />
        </div>

        {/* Subtle Architectural Intersection Crosshairs */}
        <div
          className={`absolute top-[36%] left-[26%] w-2.5 h-2.5 rotate-45 border animate-login-node-glow transition-colors duration-500 ease-out ${palette.crosshairClass}`}
          style={{ animationDelay: '-1.1s' }}
        />
        <div
          className={`absolute bottom-[35%] right-[24%] w-2.5 h-2.5 rotate-45 border animate-login-node-glow transition-colors duration-500 ease-out ${palette.crosshairClass}`}
          style={{ animationDelay: '-2.7s' }}
        />
      </div>

      {/* CENTER BRAND EMBLEM, ORBIT RINGS & MOTTO */}
      <div className="relative z-10 flex flex-col items-center text-center max-w-xs xl:max-w-sm mx-auto">
        <div className="relative flex items-center justify-center mb-6">
          {/* Soft Breathing Radial Glow */}
          <div
            className={`absolute w-40 h-40 rounded-full blur-2xl animate-login-halo-breathe pointer-events-none transition-colors duration-500 ease-out ${palette.haloGradientClass}`}
          />

          {/* Outer Dashed Rotating Orbit Ring */}
          <div
            className={`absolute w-28 h-28 rounded-full border border-dashed animate-login-orbit-spin pointer-events-none transition-colors duration-500 ease-out ${palette.outerRingClass}`}
          >
            <span
              className={`absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full transition-colors duration-500 ease-out ${palette.orbitDotClass}`}
            />
          </div>

          {/* Inner Counter-Rotating Arc Ring */}
          <div
            className={`absolute w-22 h-22 rounded-full border animate-login-orbit-reverse pointer-events-none transition-colors duration-500 ease-out ${palette.innerRingClass}`}
          />

          {/* Brand Mark Lockup */}
          <div
            className={`relative flex items-center px-5 py-3.5 rounded-2xl backdrop-blur-md border shadow-xl shadow-black/50 transition-colors duration-500 ease-out ${palette.emblemCardClass}`}
          >
            <KBeliaLogo size="lg" tone="onDark" />
          </div>
        </div>

        {/* SUBTITLE MOTTO */}
        <p className="text-[0.9375rem] xl:text-sm text-slate-200/90 font-normal leading-relaxed max-w-xs">
          {isEn
            ? 'Official Kelantan Youth Kiosk & Entrepreneurship Portal'
            : 'Portal Rasmi Kiosk & Keusahawanan Belia Kelantan'}
        </p>
      </div>

      {/* FLOATING DARK / LIGHT THEME TOGGLE (BOTTOM LEFT CORNER) */}
      <Tooltip
        side="right"
        content={
          theme === 'dark'
            ? isEn
              ? 'Switch to Light Mode'
              : 'Tukar ke Mod Cerah'
            : isEn
              ? 'Switch to Dark Mode'
              : 'Tukar ke Mod Gelap'
        }
        className="!absolute bottom-6 left-6 z-30"
      >
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={isEn ? 'Toggle Light or Dark Mode' : 'Tukar Mod Cerah atau Gelap'}
          className={`w-11 h-11 rounded-full bg-white/10 hover:bg-white/18 text-white border border-white/20 flex items-center justify-center shadow-lg shadow-black/40 backdrop-blur-md transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${palette.toggleHoverClass}`}
        >
          {theme === 'dark' ? (
            <Sun className="w-5 h-5 text-amber-300" />
          ) : (
            <Moon className="w-5 h-5 text-slate-100" />
          )}
        </button>
      </Tooltip>
    </div>
  );
};

export default AuthShowcasePanel;
