import React from 'react';
import { Check, Clock } from 'lucide-react';
import { DashboardRole } from '../utils/roleTheme';

export type ProgressTone = 'role' | 'success' | 'danger' | 'custom';

interface ProgressPalette {
  gradientClass: string;
  badgeClass: string;
  badgeArrowClass: string;
  knobCoreClass: string;
  haloBgClass: string;
  activeRingClass: string;
  activeDotClass: string;
  textAccentClass: string;
  trackClass: string;
  glowShadowClass: string;
}

const ROLE_PROGRESS_PALETTES: Record<DashboardRole, ProgressPalette> = {
  belia: {
    gradientClass:
      'bg-gradient-to-r from-[#095A43] via-[#0B6E52] to-[#10B981] dark:from-[#059669] dark:via-[#10B981] dark:to-[#34D399]',
    badgeClass:
      'bg-[#0B6E52] text-white dark:bg-[#10B981] dark:text-[#07130F] shadow-[0_6px_16px_-4px_rgba(11,110,82,0.45)]',
    badgeArrowClass: 'border-t-[#0B6E52] dark:border-t-[#10B981]',
    knobCoreClass: 'bg-[#0B6E52] dark:bg-[#34D399]',
    haloBgClass: 'bg-[#10B981]/35 dark:bg-[#34D399]/35',
    activeRingClass: 'border-[#0B6E52] dark:border-[#34D399] bg-white dark:bg-[#101815]',
    activeDotClass: 'bg-[#0B6E52] dark:bg-[#34D399]',
    textAccentClass: 'text-[#0B6E52] dark:text-[#34D399]',
    trackClass: 'bg-[#E6E0D0]/85 dark:bg-white/[0.09]',
    glowShadowClass: 'shadow-[0_0_12px_rgba(16,185,129,0.45)]',
  },
  mentor: {
    gradientClass:
      'bg-gradient-to-r from-[#1E40AF] via-[#1D4ED8] to-[#3B82F6] dark:from-[#2563EB] dark:via-[#3B82F6] dark:to-[#60A5FA]',
    badgeClass:
      'bg-[#1D4ED8] text-white dark:bg-[#3B82F6] dark:text-[#081226] shadow-[0_6px_16px_-4px_rgba(29,78,216,0.45)]',
    badgeArrowClass: 'border-t-[#1D4ED8] dark:border-t-[#3B82F6]',
    knobCoreClass: 'bg-[#1D4ED8] dark:bg-[#60A5FA]',
    haloBgClass: 'bg-[#3B82F6]/35 dark:bg-[#60A5FA]/35',
    activeRingClass: 'border-[#1D4ED8] dark:border-[#60A5FA] bg-white dark:bg-[#10161F]',
    activeDotClass: 'bg-[#1D4ED8] dark:bg-[#60A5FA]',
    textAccentClass: 'text-[#1D4ED8] dark:text-[#60A5FA]',
    trackClass: 'bg-[#DCE2EC]/90 dark:bg-white/[0.09]',
    glowShadowClass: 'shadow-[0_0_12px_rgba(59,130,246,0.45)]',
  },
  admin: {
    gradientClass:
      'bg-gradient-to-r from-[#7D451F] via-[#9A5628] to-[#D98A4E] dark:from-[#B86E38] dark:via-[#D98A4E] dark:to-[#E8A972]',
    badgeClass:
      'bg-[#9A5628] text-white dark:bg-[#D98A4E] dark:text-[#141312] shadow-[0_6px_16px_-4px_rgba(154,86,40,0.45)]',
    badgeArrowClass: 'border-t-[#9A5628] dark:border-t-[#D98A4E]',
    knobCoreClass: 'bg-[#9A5628] dark:bg-[#D98A4E]',
    haloBgClass: 'bg-[#D98A4E]/35 dark:bg-[#E8A972]/35',
    activeRingClass: 'border-[#9A5628] dark:border-[#D98A4E] bg-white dark:bg-[#151311]',
    activeDotClass: 'bg-[#9A5628] dark:bg-[#D98A4E]',
    textAccentClass: 'text-[#9A5628] dark:text-[#D98A4E]',
    trackClass: 'bg-[#E5DFD5]/90 dark:bg-white/[0.09]',
    glowShadowClass: 'shadow-[0_0_12px_rgba(217,138,78,0.45)]',
  },
};

const SEMANTIC_PALETTES: Record<'success' | 'danger', ProgressPalette> = {
  success: {
    gradientClass:
      'bg-gradient-to-r from-[#047857] via-[#059669] to-[#10B981] dark:from-[#059669] dark:via-[#10B981] dark:to-[#34D399]',
    badgeClass:
      'bg-[#059669] text-white dark:bg-[#10B981] dark:text-[#07130F] shadow-[0_6px_16px_-4px_rgba(5,150,105,0.45)]',
    badgeArrowClass: 'border-t-[#059669] dark:border-t-[#10B981]',
    knobCoreClass: 'bg-[#059669] dark:bg-[#34D399]',
    haloBgClass: 'bg-[#10B981]/35 dark:bg-[#34D399]/35',
    activeRingClass: 'border-[#059669] dark:border-[#34D399] bg-white dark:bg-[#101815]',
    activeDotClass: 'bg-[#059669] dark:bg-[#34D399]',
    textAccentClass: 'text-[#059669] dark:text-[#34D399]',
    trackClass: 'bg-slate-200/85 dark:bg-white/[0.09]',
    glowShadowClass: 'shadow-[0_0_12px_rgba(16,185,129,0.45)]',
  },
  danger: {
    gradientClass:
      'bg-gradient-to-r from-[#BE123C] via-[#E11D48] to-[#F43F5E] dark:from-[#E11D48] dark:via-[#F43F5E] dark:to-[#FB7185]',
    badgeClass:
      'bg-[#E11D48] text-white dark:bg-[#F43F5E] dark:text-white shadow-[0_6px_16px_-4px_rgba(225,29,72,0.45)]',
    badgeArrowClass: 'border-t-[#E11D48] dark:border-t-[#F43F5E]',
    knobCoreClass: 'bg-[#E11D48] dark:bg-[#FB7185]',
    haloBgClass: 'bg-[#F43F5E]/35 dark:bg-[#FB7185]/35',
    activeRingClass: 'border-[#E11D48] dark:border-[#FB7185] bg-white dark:bg-[#1D1214]',
    activeDotClass: 'bg-[#E11D48] dark:bg-[#FB7185]',
    textAccentClass: 'text-[#E11D48] dark:text-[#FB7185]',
    trackClass: 'bg-slate-200/85 dark:bg-white/[0.09]',
    glowShadowClass: 'shadow-[0_0_12px_rgba(244,63,94,0.45)]',
  },
};

function resolvePalette(role: DashboardRole, tone: ProgressTone): ProgressPalette {
  if (tone === 'success') return SEMANTIC_PALETTES.success;
  if (tone === 'danger') return SEMANTIC_PALETTES.danger;
  return ROLE_PROGRESS_PALETTES[role] || ROLE_PROGRESS_PALETTES.belia;
}

export interface PortalLinearProgressProps {
  /** Percentage value between 0 and 100 */
  value: number;
  /** Portal role theme for unified color tokens */
  role?: DashboardRole;
  /** Override semantic tone or supply a customColor */
  tone?: ProgressTone;
  /** Optional custom hex/CSS color (used when tone === 'custom') */
  customColor?: string;
  /** 'detailed' shows floating callout + glowing endpoint knob; 'compact' fits dense rows cleanly */
  variant?: 'detailed' | 'compact';
  /** Optional top-left title label */
  label?: React.ReactNode;
  /** Optional top-right contextual status/value text */
  valueText?: React.ReactNode;
  /** Show floating pointer percentage callout anchored above the active fill edge (default true in detailed) */
  showFloatingBadge?: boolean;
  /** Show subtle 25% / 50% / 75% checkpoint dots and micro-labels along the track */
  showMilestones?: boolean;
  /** Optional bottom-left metadata (e.g. elapsed / remaining time) */
  leftMeta?: React.ReactNode;
  /** Optional bottom-right metadata (e.g. active lease term / status) */
  rightMeta?: React.ReactNode;
  /** Render a clean Clock icon beside leftMeta */
  showClockIcon?: boolean;
  /** Accessible label for screen readers */
  ariaLabel?: string;
  /** Optional wrapper classes */
  className?: string;
}

export const PortalLinearProgress: React.FC<PortalLinearProgressProps> = ({
  value,
  role = 'belia',
  tone = 'role',
  customColor,
  variant = 'detailed',
  label,
  valueText,
  showFloatingBadge,
  showMilestones = false,
  leftMeta,
  rightMeta,
  showClockIcon = false,
  ariaLabel,
  className = '',
}) => {
  const safeVal = Number.isFinite(value) ? Math.min(100, Math.max(0, Math.round(value))) : 0;
  const palette = resolvePalette(role, tone);
  const isDetailed = variant === 'detailed';
  const renderFloatingBadge = showFloatingBadge ?? isDetailed;
  const isCustom = tone === 'custom' && Boolean(customColor);
  const isActiveProgress = safeVal > 0;
  const isInProgress = safeVal > 0 && safeVal < 100;

  // Clamp floating callout position so it stays cleanly inside card bounds near 0% and 100%
  const badgeLeftPct = Math.min(92, Math.max(8, safeVal));

  return (
    <div className={`w-full ${className}`}>
      {(label || valueText) && (
        <div
          className={`flex items-center justify-between gap-2 ${
            renderFloatingBadge ? 'mb-1.5' : 'mb-1.5'
          }`}
        >
          {label ? (
            <div className="text-xs sm:text-[0.8125rem] font-semibold text-slate-800 dark:text-slate-100 min-w-0 truncate">
              {label}
            </div>
          ) : (
            <span />
          )}
          {valueText && (
            <div className="text-xs font-bold tabular-nums text-slate-700 dark:text-slate-200 shrink-0">
              {valueText}
            </div>
          )}
        </div>
      )}

      {/* Progress Track Assembly */}
      <div className={`relative w-full ${renderFloatingBadge ? 'pt-7' : 'py-1'}`}>
        {/* Floating Pointer Percentage Callout */}
        {renderFloatingBadge && (
          <div
            className="pointer-events-none absolute top-0 z-10 -translate-x-1/2 transition-[left] duration-500 ease-out"
            style={{ left: `${badgeLeftPct}%` }}
          >
            <div
              className={`relative px-2 py-0.5 rounded-md text-[11px] font-mono font-extrabold leading-tight tabular-nums whitespace-nowrap ${
                isCustom ? 'text-white shadow-sm' : palette.badgeClass
              }`}
              style={isCustom ? { backgroundColor: customColor } : undefined}
            >
              {safeVal}%
              <span
                aria-hidden="true"
                className={`absolute left-1/2 -translate-x-1/2 -bottom-[4px] w-0 h-0 border-l-[4px] border-r-[4px] border-t-[4px] border-l-transparent border-r-transparent ${
                  isCustom ? '' : palette.badgeArrowClass
                }`}
                style={isCustom ? { borderTopColor: customColor } : undefined}
              />
            </div>
          </div>
        )}

        {/* Recessed Track + Animated Gradient Fill + Glowing Endpoint Knob */}
        <div
          role="progressbar"
          aria-label={ariaLabel}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={safeVal}
          className={`relative w-full rounded-full shadow-inner ${palette.trackClass} ${
            isDetailed ? 'h-3' : 'h-2'
          }`}
        >
          {/* Subtle Quarter Checkpoint Dots Along Track */}
          {showMilestones && (
            <div className="pointer-events-none absolute inset-0" aria-hidden="true">
              {[25, 50, 75].map((tick) => {
                const passed = safeVal >= tick;
                return (
                  <span
                    key={tick}
                    style={{ left: `${tick}%` }}
                    className={`absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full transition-colors duration-300 z-[1] ${
                      passed
                        ? 'bg-white/65 dark:bg-black/25'
                        : 'bg-slate-400/55 dark:bg-white/25'
                    }`}
                  />
                );
              })}
            </div>
          )}

          {/* Animated Gradient Fill */}
          <div
            className={`relative h-full rounded-full transition-[width] duration-500 ease-out ${
              isActiveProgress ? 'kbelia-progress-shimmer' : ''
            } ${isCustom ? '' : palette.gradientClass}`}
            style={{
              width: `${safeVal}%`,
              ...(isCustom ? { backgroundColor: customColor } : {}),
            }}
          />

          {/* Glowing White-Ringed Endpoint Knob */}
          {isActiveProgress && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 -translate-x-1/2 -translate-y-1/2 z-[2] transition-[left] duration-500 ease-out"
              style={{ left: `${safeVal}%` }}
            >
              {isInProgress && (
                <span
                  className={`absolute inset-0 rounded-full animate-kbelia-progress-halo ${
                    isCustom ? 'opacity-35' : palette.haloBgClass
                  }`}
                  style={isCustom ? { backgroundColor: customColor } : undefined}
                />
              )}
              <span
                className={`relative block rounded-full border-2 border-white dark:border-zinc-900 ${
                  isDetailed ? 'w-4 h-4' : 'w-2.5 h-2.5'
                } ${isCustom ? 'shadow-sm' : `${palette.knobCoreClass} ${palette.glowShadowClass}`}`}
                style={isCustom ? { backgroundColor: customColor } : undefined}
              />
            </div>
          )}
        </div>

        {/* Optional Milestone Tick Labels */}
        {showMilestones && (
          <div
            aria-hidden="true"
            className="relative h-4 mt-1 text-[10px] font-mono font-semibold text-slate-400 dark:text-stone-500 tabular-nums select-none"
          >
            {[25, 50, 75].map((tick) => (
              <span
                key={tick}
                style={{ left: `${tick}%` }}
                className={`absolute -translate-x-1/2 transition-colors ${
                  safeVal >= tick ? 'text-slate-600 dark:text-stone-300' : ''
                }`}
              >
                {tick}%
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Optional Footer Time / Status Row */}
      {(leftMeta || rightMeta) && (
        <div
          className={`flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-600 dark:text-stone-300 tabular-nums ${
            showMilestones ? 'mt-1.5' : 'mt-2'
          }`}
        >
          <span className="inline-flex items-center gap-1.5 min-w-0">
            {showClockIcon && (
              <Clock className={`w-3.5 h-3.5 shrink-0 ${palette.textAccentClass}`} />
            )}
            <span className="truncate">{leftMeta}</span>
          </span>
          {rightMeta && <span className="shrink-0">{rightMeta}</span>}
        </div>
      )}
    </div>
  );
};

export interface MilestoneStepItem {
  id: string | number;
  label: string;
  sublabel?: string;
  status: 'completed' | 'current' | 'upcoming';
}

export interface PortalMilestoneStepperProps {
  steps: MilestoneStepItem[];
  role?: DashboardRole;
  /** Optional index highlighted by user interaction */
  selectedIndex?: number;
  /** Optional click handler to inspect/jump to a step */
  onStepClick?: (index: number) => void;
  size?: 'sm' | 'md';
  className?: string;
}

export const PortalMilestoneStepper: React.FC<PortalMilestoneStepperProps> = ({
  steps,
  role = 'belia',
  selectedIndex,
  onStepClick,
  size = 'md',
  className = '',
}) => {
  const palette = resolvePalette(role, 'role');
  const isSmall = size === 'sm';
  const nodeSizeClass = isSmall ? 'w-7 h-7' : 'w-8 h-8';
  const checkSizeClass = isSmall ? 'w-3.5 h-3.5' : 'w-4 h-4';
  const coreDotSizeClass = isSmall ? 'w-2.5 h-2.5' : 'w-3 h-3';

  return (
    <div className={`w-full ${className}`} role="list">
      <div className="flex items-start justify-between w-full">
        {steps.map((step, index) => {
          const isCompleted = step.status === 'completed';
          const isCurrent = step.status === 'current';
          const isSelected = selectedIndex === index;
          const prevCompleted = index > 0 && steps[index - 1].status === 'completed';
          const nextFilled = isCompleted;
          const interactive = Boolean(onStepClick);

          const Wrapper = interactive ? 'button' : 'div';

          return (
            <Wrapper
              key={step.id}
              role="listitem"
              {...(interactive
                ? {
                    type: 'button' as const,
                    onClick: () => onStepClick?.(index),
                  }
                : {})}
              className={`flex-1 flex flex-col items-center min-w-0 text-center group focus-visible:outline-none ${
                interactive ? 'cursor-pointer' : ''
              }`}
            >
              {/* Horizontal Track + Elevated Circular Node */}
              <div className="flex items-center w-full">
                {/* Left Connector */}
                <div
                  className={`flex-1 h-[3px] rounded-l-full transition-colors duration-300 ${
                    index === 0
                      ? 'opacity-0'
                      : prevCompleted
                        ? `${palette.gradientClass} kbelia-progress-flow`
                        : 'bg-slate-200 dark:bg-white/12'
                  }`}
                />

                {/* Circular Milestone Node */}
                <div className="relative mx-1 shrink-0">
                  {isCurrent && (
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute -inset-1.5 rounded-full animate-kbelia-progress-halo ${palette.haloBgClass}`}
                    />
                  )}
                  <div
                    className={`relative ${nodeSizeClass} rounded-full flex items-center justify-center text-xs font-extrabold tabular-nums transition-all duration-300 ${
                      isCompleted
                        ? `${palette.gradientClass} text-white dark:text-[#07130F] shadow-sm`
                        : isCurrent
                          ? `border-2 ${palette.activeRingClass} ring-4 ring-black/[0.04] dark:ring-white/[0.06] shadow-xs`
                          : 'bg-white dark:bg-zinc-900 border border-slate-300 dark:border-white/20 text-slate-500 dark:text-stone-400'
                    } ${isSelected ? 'scale-105' : ''}`}
                  >
                    {isCompleted ? (
                      <Check className={`${checkSizeClass} stroke-[3]`} />
                    ) : isCurrent ? (
                      <span className={`${coreDotSizeClass} rounded-full ${palette.activeDotClass}`} />
                    ) : (
                      <span>{index + 1}</span>
                    )}
                  </div>
                </div>

                {/* Right Connector */}
                <div
                  className={`flex-1 h-[3px] rounded-r-full transition-colors duration-300 ${
                    index === steps.length - 1
                      ? 'opacity-0'
                      : nextFilled
                        ? `${palette.gradientClass} kbelia-progress-flow`
                        : 'bg-slate-200 dark:bg-white/12'
                  }`}
                />
              </div>

              {/* Step Title & Sublabel */}
              <div className="mt-2 px-1 w-full space-y-0.5">
                <span
                  className={`block leading-tight transition-colors ${
                    isSmall ? 'text-[11px] sm:text-xs' : 'text-xs sm:text-[0.8125rem]'
                  } ${
                    isCurrent || isSelected
                      ? `font-extrabold ${palette.textAccentClass}`
                      : isCompleted
                        ? 'font-bold text-slate-900 dark:text-white'
                        : 'font-semibold text-slate-500 dark:text-stone-400'
                  }`}
                >
                  {step.label}
                </span>
                {step.sublabel && (
                  <span className="block text-[10px] font-medium text-slate-500 dark:text-stone-400 leading-tight truncate">
                    {step.sublabel}
                  </span>
                )}
              </div>
            </Wrapper>
          );
        })}
      </div>
    </div>
  );
};
