import React from 'react';
import { useAnimatedMetric, usePrefersReducedMotion, useScrollReveal } from '../hooks/useMotion';
import { DashboardRole } from '../utils/roleTheme';

export type LivingNumberTone =
  | 'inherit'
  | 'default'
  | 'belia'
  | 'beliaGold'
  | 'mentor'
  | 'mentorTeal'
  | 'admin'
  | 'adminSage'
  | 'emerald'
  | 'blue'
  | 'teal'
  | 'amber';

const TONE_COLOR_CLASSES: Record<LivingNumberTone, string> = {
  inherit: 'text-current',
  default: 'text-slate-900 dark:text-[#F5F3EE]',
  belia: 'text-[#0B6E52] dark:text-[#34D399]',
  beliaGold: 'text-[#925808] dark:text-[#E5B85C]',
  mentor: 'text-[#1D4ED8] dark:text-[#60A5FA]',
  mentorTeal: 'text-[#0F766E] dark:text-[#2DD4BF]',
  admin: 'text-[#9A5628] dark:text-[#D98A4E]',
  adminSage: 'text-[#4D6B57] dark:text-[#96B09A]',
  emerald: 'text-emerald-700 dark:text-emerald-400',
  blue: 'text-blue-700 dark:text-blue-400',
  teal: 'text-teal-700 dark:text-teal-400',
  amber: 'text-amber-800 dark:text-amber-400'
};

export function resolveRoleLivingTone(
  role?: DashboardRole,
  highlight?: 'primary' | 'secondary' | 'neutral' | 'inherit'
): LivingNumberTone {
  if (highlight === 'inherit') return 'inherit';
  if (highlight === 'neutral' || !role) return 'default';
  if (role === 'belia') return highlight === 'secondary' ? 'beliaGold' : 'belia';
  if (role === 'mentor') return highlight === 'secondary' ? 'mentorTeal' : 'mentor';
  return highlight === 'secondary' ? 'adminSage' : 'admin';
}

interface LivingNumberProps {
  value: string | number;
  role?: DashboardRole;
  tone?: LivingNumberTone;
  highlight?: 'primary' | 'secondary' | 'neutral' | 'inherit';
  durationMs?: number;
  revealOnScroll?: boolean;
  className?: string;
}

export const LivingNumber: React.FC<LivingNumberProps> = ({
  value,
  role,
  tone,
  highlight = 'primary',
  durationMs = 540,
  revealOnScroll = false,
  className = ''
}) => {
  const prefersReducedMotion = usePrefersReducedMotion();
  const { ref, isVisible } = useScrollReveal<HTMLSpanElement>({ threshold: 0.08 });
  const isActive = revealOnScroll ? isVisible : true;
  const animated = useAnimatedMetric(value, durationMs, isActive);

  const resolvedTone = tone ?? resolveRoleLivingTone(role, highlight);
  const toneClass = TONE_COLOR_CLASSES[resolvedTone];

  return (
    <span
      ref={revealOnScroll ? ref : undefined}
      className={`tabular-nums transition-colors duration-300 ${
        !prefersReducedMotion ? 'kbelia-living-num-subtle' : ''
      } ${toneClass} ${className}`}
    >
      {animated}
    </span>
  );
};
