import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { DashboardRole, getRoleTheme } from '../utils/roleTheme';
import { AcronymText } from './TypographyPrimitives';
import { useLanguage } from '../context/LanguageContext';
import { LivingNumber } from './LivingNumber';
import {
  MetricMicroSvg,
  MetricVisualKind,
  inferMetricVisualKind
} from './PortalSvgArtwork';

export interface EditorialMetricItem {
  id: string;
  label: string;
  value: string | number;
  summary?: string | null;
  highlightTone?: 'primary' | 'secondary' | 'neutral';
  visualKind?: MetricVisualKind;
  onClick?: () => void;
}

interface EditorialMetricStripProps {
  role: DashboardRole;
  items: EditorialMetricItem[];
}

const MetricCell: React.FC<{
  item: EditorialMetricItem;
  role: DashboardRole;
  index: number;
}> = ({ item, role, index }) => {
  const visualKind = item.visualKind ?? inferMetricVisualKind(item.id);
  const resolvedHighlight =
    item.highlightTone === 'neutral'
      ? index % 2 === 0
        ? 'primary'
        : 'secondary'
      : item.highlightTone ?? 'primary';

  const summaryText = item.summary?.trim() || '';
  const Tag = item.onClick ? 'button' : 'div';

  return (
    <Tag
      type={item.onClick ? 'button' : undefined}
      onClick={item.onClick}
      style={
        {
          '--stagger': index,
          '--kbelia-sheen-delay': `${index * 2.2}s`,
          '--kbelia-sheen-duration': '11s'
        } as React.CSSProperties
      }
      className={`animate-dashboard-card kbelia-motion-sheen-card group relative px-4 py-3.5 text-left transition-colors duration-200 flex flex-col justify-start gap-2 min-w-0 ${
        item.onClick
          ? 'cursor-pointer hover:bg-black/[0.025] dark:hover:bg-white/[0.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-current'
          : ''
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span
          title={item.label}
          className="text-xs font-semibold text-slate-600 dark:text-stone-300/90 leading-normal truncate"
        >
          <AcronymText text={item.label} />
        </span>
        {item.onClick && (
          <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 dark:text-stone-500 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
        )}
      </div>

      <div className="flex items-center justify-between gap-2.5">
        <div className="font-display text-xl sm:text-2xl font-bold font-mono tabular-nums tracking-tight leading-snug break-words min-w-0">
          <LivingNumber
            value={item.value}
            role={role}
            highlight={resolvedHighlight}
            durationMs={520}
          />
        </div>
        <MetricMicroSvg
          kind={visualKind}
          role={role}
          className="w-9 h-9 shrink-0 transition-transform duration-200 group-hover:scale-105"
        />
      </div>

      {summaryText && (
        <p className="text-xs text-slate-500 dark:text-stone-400 leading-normal truncate kbelia-prose">
          <AcronymText text={summaryText} />
        </p>
      )}
    </Tag>
  );
};

export const EditorialMetricStrip: React.FC<EditorialMetricStripProps> = ({ role, items }) => {
  const { language } = useLanguage();
  const isEn = language === 'en';
  const theme = getRoleTheme(role);

  return (
    <section
      aria-label={isEn ? 'Key Summary' : 'Ringkasan Utama'}
      className={`rounded-2xl border backdrop-blur-xs overflow-hidden transition-colors ${theme.surfaceClass}`}
    >
      <div
        className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 lg:divide-x ${theme.dividerClass}`}
      >
        {items.map((item, idx) => (
          <MetricCell key={item.id} item={item} role={role} index={idx} />
        ))}
      </div>
    </section>
  );
};
