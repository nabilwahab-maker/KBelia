import React, { useId } from 'react';
import { LucideIcon } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { usePrefersReducedMotion } from '../hooks/useMotion';
import { Donut3DFilterDef, DonutShimmerRing } from './AnimatedShimmerBar';
import { DashboardRole, getRoleTheme } from '../utils/roleTheme';
import { useLanguage } from '../context/LanguageContext';
import { LivingNumber } from './LivingNumber';
import {
  CardHeaderEmblemKind,
  CardHeaderSvgEmblem,
  EmptyStateSvgArtwork,
  EmptyStateVariant
} from './PortalSvgArtwork';

export interface RoleDonutSegment {
  name: string;
  value: number;
  color: string;
  secondaryLabel?: string;
}

export interface RoleDonutSummaryPair {
  label: string;
  value: string;
  dotColor?: string;
}

export interface RoleDonutEmptyState {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

interface RoleDonutCardProps {
  role?: DashboardRole;
  title: string;
  subtitle?: string;
  icon?: LucideIcon;
  emblemKind?: CardHeaderEmblemKind;
  accentBarClass?: string;
  headerRight?: React.ReactNode;
  segments: RoleDonutSegment[];
  centerValue: string | number;
  centerLabel: string;
  summaryPairs?: [RoleDonutSummaryPair, RoleDonutSummaryPair];
  valueUnit?: string;
  emptyState: RoleDonutEmptyState;
  emptyVariant?: EmptyStateVariant;
  staggerIndex?: number;
  className?: string;
}

export const RoleDonutCard: React.FC<RoleDonutCardProps> = ({
  role = 'belia',
  title,
  subtitle,
  emblemKind,
  headerRight,
  segments,
  centerValue,
  centerLabel,
  summaryPairs,
  valueUnit,
  emptyState,
  emptyVariant = 'ledger',
  staggerIndex = 5,
  className = ''
}) => {
  const { language } = useLanguage();
  const isEn = language === 'en';
  const resolvedUnit = valueUnit ?? (isEn ? 'records' : 'rekod');
  const numLocale = isEn ? 'en-MY' : 'ms-MY';
  const prefersReducedMotion = usePrefersReducedMotion();
  const donutFilterId = `kbelia-role-donut-3d-${useId().replace(/:/g, '')}`;
  const theme = getRoleTheme(role);
  const visibleSegments = segments.filter((seg) => seg.value > 0);
  const totalValue = visibleSegments.reduce((sum, seg) => sum + seg.value, 0);
  const hasData = visibleSegments.length > 0 && totalValue > 0;
  const resolvedEmblem: CardHeaderEmblemKind =
    emblemKind ??
    (emptyVariant === 'support'
      ? 'grantSupport'
      : emptyVariant === 'kiosk'
      ? 'kioskStatus'
      : 'walletMix');

  return (
    <div
      style={{ '--stagger': staggerIndex } as React.CSSProperties}
      className={`animate-dashboard-card w-full rounded-2xl border backdrop-blur-xs overflow-hidden transition-all duration-200 flex flex-col justify-between min-w-0 ${theme.surfaceClass} ${className}`}
    >
      {/* Header */}
      <div className={`border-b py-3.5 px-5 flex items-center justify-between gap-2.5 ${theme.dividerClass}`}>
        <div className="min-w-0">
          <div className="flex items-center gap-2.5">
            <CardHeaderSvgEmblem kind={resolvedEmblem} role={role} className="w-8 h-8" />
            <h4 className="font-display text-base sm:text-[1.0625rem] font-bold text-slate-900 dark:text-[#F5F3EE] leading-snug tracking-tight truncate">
              {title}
            </h4>
          </div>
          {subtitle && (
            <p className="text-[0.8125rem] text-slate-500 dark:text-stone-400 mt-1.5 leading-relaxed">
              {subtitle}
            </p>
          )}
        </div>
        {headerRight && <div className="shrink-0">{headerRight}</div>}
      </div>

      {/* Body: Donut Chart + Centered KPI + Legend */}
      <div className="p-5 sm:p-6 flex-1 flex flex-col justify-center gap-5 min-w-0">
        {hasData ? (
          <>
            <div className="relative h-[208px] w-full min-w-0 flex items-center justify-center">
              <div className="w-full h-full">
                <ResponsiveContainer width="100%" height={208} minWidth={0} initialDimension={{ width: 280, height: 208 }}>
                  <PieChart key={`${role}-${visibleSegments.length}-${totalValue}`}>
                    <defs>
                      <Donut3DFilterDef id={donutFilterId} />
                    </defs>
                    <Pie
                      data={visibleSegments}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      startAngle={90}
                      endAngle={-270}
                      innerRadius={62}
                      outerRadius={84}
                      paddingAngle={visibleSegments.length > 1 ? 3 : 0}
                      cornerRadius={6}
                      stroke="rgba(255,255,255,0.2)"
                      strokeWidth={1}
                      filter={`url(#${donutFilterId})`}
                      isAnimationActive={!prefersReducedMotion}
                      animationDuration={720}
                      animationEasing="ease-out"
                    >
                      {visibleSegments.map((seg) => (
                        <Cell key={seg.name} fill={seg.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <DonutShimmerRing
                innerRadius={62}
                outerRadius={84}
                reducedMotion={prefersReducedMotion}
              />

              {/* Centered Summary inside Donut Hole */}
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-1 px-4 text-center">
                <span className="font-mono tabular-nums text-base sm:text-lg font-extrabold leading-snug tracking-tight">
                  <LivingNumber value={centerValue} role={role} highlight="primary" />
                </span>
                <span className="text-[0.75rem] font-medium text-slate-500 dark:text-stone-400 leading-snug max-w-[112px]">
                  {centerLabel}
                </span>
              </div>
            </div>

            {/* Clean Legend List */}
            <div className="space-y-3 pt-2">
              {visibleSegments.slice(0, 5).map((seg) => (
                <div
                  key={seg.name}
                  className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[0.8125rem] leading-relaxed"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: seg.color }}
                      aria-hidden="true"
                    />
                    <span className="font-medium text-slate-800 dark:text-stone-200 truncate">
                      {seg.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 shrink-0 font-mono tabular-nums text-slate-600 dark:text-stone-300">
                    {seg.secondaryLabel && (
                      <span className="text-[0.8125rem] text-slate-500 dark:text-stone-400">
                        {seg.secondaryLabel}
                      </span>
                    )}
                    <span className="font-bold text-slate-900 dark:text-[#F5F3EE] text-right">
                      {resolvedUnit === 'RM'
                        ? `RM ${seg.value.toLocaleString(numLocale)}`
                        : `${seg.value.toLocaleString(numLocale)} ${resolvedUnit}`}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center py-4 px-3 gap-2.5">
            <EmptyStateSvgArtwork variant={emptyVariant} role={role} />
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-[#F5F3EE]">{emptyState.title}</p>
              <p className="text-[0.8125rem] text-slate-600 dark:text-stone-400 mt-1 max-w-[240px] leading-relaxed">
                {emptyState.description}
              </p>
            </div>
            {emptyState.actionLabel && emptyState.onAction && (
              <button
                type="button"
                onClick={emptyState.onAction}
                className={`mt-1 px-3.5 py-2 rounded-xl text-[0.8125rem] font-semibold transition-colors cursor-pointer ${theme.primaryButtonClass}`}
              >
                {emptyState.actionLabel}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Optional Footer Summary Strip */}
      {summaryPairs && summaryPairs.length > 0 && (
        <div className={`px-5 py-3.5 border-t grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2.5 text-[0.8125rem] leading-relaxed ${theme.surfaceMutedClass} ${theme.dividerClass}`}>
          {summaryPairs.map((pair, idx) => (
            <div
              key={pair.label}
              className={`flex items-center justify-between gap-3 min-w-0 ${
                idx === 1 ? `pt-2.5 sm:pt-0 sm:pl-4 border-t sm:border-t-0 sm:border-l ${theme.dividerClass}` : 'sm:pr-2'
              }`}
            >
              <span className="inline-flex items-center gap-2 text-slate-600 dark:text-stone-300 font-medium min-w-0 truncate">
                {pair.dotColor && (
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: pair.dotColor }}
                    aria-hidden="true"
                  />
                )}
                <span className="truncate">{pair.label}</span>
              </span>
              <span className="font-mono font-bold tabular-nums text-slate-900 dark:text-[#F5F3EE] shrink-0">
                {pair.value}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
