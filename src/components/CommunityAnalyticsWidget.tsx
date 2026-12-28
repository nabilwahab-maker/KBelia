import React, { useState } from 'react';
import {
  TrendingUp,
  Store,
  Coins,
  Users,
  PieChart as PieChartIcon,
  BarChart3,
  ArrowUpRight,
  ShieldCheck,
  Award
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  LabelList
} from 'recharts';

import { BusinessListing, CapsuleSlot, GrantApplication, YouthProgram } from '../types';
import { usePrefersReducedMotion } from '../hooks/useMotion';
import { AnimatedShimmerBar, AnimatedShimmerBarProps, Donut3DFilterDef, DonutShimmerRing } from './AnimatedShimmerBar';
import { useAuth } from '../context/AuthContext';
import { getDashboardRole, getRoleTheme } from '../utils/roleTheme';
import { useLanguage } from '../context/LanguageContext';
import { LivingNumber } from './LivingNumber';
import { CardHeaderSvgEmblem } from './PortalSvgArtwork';
import { PortalLinearProgress } from './PortalProgressBar';

interface SectorData {
  name: string;
  shortName: string;
  descriptionMs: string;
  descriptionEn: string;
  percentage: number;
  entrepreneurs: number;
  color: string;
  darkColor: string;
}

interface CommunityAnalyticsWidgetProps {
  slots?: CapsuleSlot[];
  businesses?: BusinessListing[];
  programs?: YouthProgram[];
  grantApplications?: GrantApplication[];
}

const getSectorBreakdown = (isEn: boolean): SectorData[] => [
  {
    name: isEn ? 'Food & Beverages (F&B)' : 'Makanan & Minuman',
    shortName: isEn ? 'Food & Beverages' : 'Makanan & Minuman',
    descriptionMs: 'Sektor ini menghimpunkan 48 usahawan belia aktif di Kelantan dengan sokongan pembiayaan geran permulaan dan bimbingan pensijilan Halal.',
    descriptionEn: 'This sector brings together 48 active youth entrepreneurs in Kelantan, backed by startup grant financing and Halal certification coaching.',
    percentage: 38,
    entrepreneurs: 48,
    color: '#D97706',
    darkColor: '#F59E0B'
  },
  {
    name: isEn ? 'Fashion, Batik & Kelantan Crafts' : 'Fesyen, Batik & Kraf Kelantan',
    shortName: isEn ? 'Batik & Crafts' : 'Batik & Kraf',
    descriptionMs: 'Sektor ini menghimpunkan 31 usahawan belia aktif di Kelantan dengan tumpuan kepada pemasaran digital dan rekaan warisan moden.',
    descriptionEn: 'This sector includes 31 active Kelantan youth entrepreneurs, focusing on digital marketing and contemporary heritage craft design.',
    percentage: 24,
    entrepreneurs: 31,
    color: '#E11D48',
    darkColor: '#FB7185'
  },
  {
    name: isEn ? 'Technology & Digital Services' : 'Teknologi & Servis Digital',
    shortName: isEn ? 'Digital Tech' : 'Teknologi Digital',
    descriptionMs: 'Sektor ini menghimpunkan 23 usahawan belia aktif di Kelantan merangkumi studio kreatif, e-dagang dan perkhidmatan digital.',
    descriptionEn: 'This sector includes 23 active Kelantan youth entrepreneurs, spanning creative studios, e-commerce, and digital services.',
    percentage: 18,
    entrepreneurs: 23,
    color: '#2563EB',
    darkColor: '#60A5FA'
  },
  {
    name: isEn ? 'Youth Agriculture & Agrotech' : 'Pertanian & Agrotek Belia',
    shortName: isEn ? 'Agrotech' : 'Pertanian & Agrotek',
    descriptionMs: 'Sektor ini menghimpunkan 15 usahawan belia aktif di Kelantan dengan integrasi pembungkusan moden dan rantaian bekalan setempat.',
    descriptionEn: 'This sector includes 15 active Kelantan youth entrepreneurs, integrating modern food packaging and local supply chains.',
    percentage: 12,
    entrepreneurs: 15,
    color: '#059669',
    darkColor: '#34D399'
  },
  {
    name: isEn ? 'Retail & Lifestyle' : 'Runcit & Gaya Hidup',
    shortName: isEn ? 'Retail & Lifestyle' : 'Runcit & Gaya Hidup',
    descriptionMs: 'Sektor ini menghimpunkan 11 usahawan belia aktif di Kelantan melalui kiosk modular di lokasi tumpuan komuniti.',
    descriptionEn: 'This sector includes 11 active Kelantan youth entrepreneurs operating modular kiosks at high-footfall community hubs.',
    percentage: 8,
    entrepreneurs: 11,
    color: '#0D9488',
    darkColor: '#2DD4BF'
  }
];

const getBaseQuarterlyData = (isEn: boolean) => [
  { quarter: isEn ? 'Q1 2026' : 'S1 2026', grants: 'RM 65K', grantsAmount: 65, kiosks: 18, businesses: 42 },
  { quarter: isEn ? 'Q2 2026' : 'S2 2026', grants: 'RM 120K', grantsAmount: 120, kiosks: 24, businesses: 68 },
  { quarter: isEn ? 'Q3 2026' : 'S3 2026', grants: 'RM 210K', grantsAmount: 210, kiosks: 32, businesses: 94 },
  { quarter: isEn ? 'Q4 2026 (Now)' : 'S4 2026 (Kini)', grants: 'RM 345K', grantsAmount: 345, kiosks: 38, businesses: 128 }
];

export const CommunityAnalyticsWidget: React.FC<CommunityAnalyticsWidgetProps> = ({
  slots = [],
  businesses = [],
  grantApplications = []
}) => {
  const { language } = useLanguage();
  const isEn = language === 'en';
  const prefersReducedMotion = usePrefersReducedMotion();
  const { isAdmin, isMentor } = useAuth();
  const roleTheme = getRoleTheme(getDashboardRole(isAdmin, isMentor));
  const sectorBreakdown = getSectorBreakdown(isEn);
  const [activeSectorIndex, setActiveSectorIndex] = useState(0);
  const activeSector = sectorBreakdown[activeSectorIndex] || sectorBreakdown[0];
  const [chartTab, setChartTab] = useState<'sectors' | 'growth'>('growth');

  const liveBusinessesTotal = 128 + Math.max(0, businesses.length - 6);
  const liveKiosksOccupied = 38 + slots.filter(s => s.status === 'occupied' || s.status === 'reserved').length;
  const approvedGrantsBonusK = Math.round(
    grantApplications
      .filter(g => g.status === 'approved')
      .reduce((sum, g) => sum + (Number((g.grantAmount || g.amount || '0').replace(/[^0-9.]/g, '')) || 0), 0) / 1000
  );
  const currentGrantAmountK = 345 + approvedGrantsBonusK;

  const baseQuarterlyData = getBaseQuarterlyData(isEn);
  const quarterlyData = baseQuarterlyData.map((item, idx) =>
    idx === baseQuarterlyData.length - 1
      ? {
          ...item,
          grantsAmount: currentGrantAmountK,
          grants: `RM ${currentGrantAmountK}K`,
          kiosks: liveKiosksOccupied,
          businesses: liveBusinessesTotal
        }
      : item
  );

  const totalEntrepreneurs = sectorBreakdown.reduce((sum, sec) => sum + sec.entrepreneurs, 0);

  return (
    <div className="rounded-2xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 p-6 md:p-8 shadow-2xs w-full min-w-0 transition-colors">
      {/* Header */}
      <div className="relative overflow-hidden rounded-xl -m-2 p-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-300 dark:border-slate-600">
        <div className="kbelia-motion-aurora-drift" aria-hidden="true" />
        <div className="relative z-10 flex items-center gap-3.5 min-w-0">
          <CardHeaderSvgEmblem kind="communityImpact" role="belia" className="w-11 h-11" />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="inline-flex items-center gap-1.5 text-[0.8125rem] sm:text-sm kbelia-small-caps text-black dark:text-white/85">
                {isEn ? 'Kelantan Youth Economic Impact' : 'Impak Ekonomi Belia Negeri Kelantan'}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-black dark:text-white tracking-tight">
              {isEn ? 'Youth Entrepreneur Community Analytics' : 'Statistik & Analitik Komuniti Usahawan Belia'}
            </h2>
          </div>
        </div>

        {/* Chart View Toggle */}
        <div className="relative z-10 flex items-center gap-1 p-1 bg-slate-50 dark:bg-slate-900 rounded-xl self-start sm:self-auto border border-slate-300 dark:border-slate-600">
          <button
            type="button"
            onClick={() => setChartTab('growth')}
            className={`px-3.5 py-2 rounded-xl text-sm font-semibold transition-all cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap ${
              chartTab === 'growth'
                ? `${roleTheme.segmentedActiveClass} shadow-xs`
                : 'text-black dark:text-white/80 hover:text-black dark:hover:text-white'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            <span>{isEn ? 'Growth Trend' : 'Trend Pertumbuhan'}</span>
          </button>
          <button
            type="button"
            onClick={() => setChartTab('sectors')}
            className={`px-3.5 py-2 rounded-xl text-sm font-semibold transition-all cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap ${
              chartTab === 'sectors'
                ? `${roleTheme.segmentedActiveClass} shadow-xs`
                : 'text-black dark:text-white/80 hover:text-black dark:hover:text-white'
            }`}
          >
            <PieChartIcon className="w-4 h-4" />
            <span>{isEn ? 'Sector Breakdown' : 'Pecahan Sektor'}</span>
          </button>
        </div>
      </div>

      {/* 4 Tabular Metric KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 my-6 w-full min-w-0">
        {/* Metric 1 */}
        <div className="rounded-xl p-4 sm:p-5 bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 transition-all hover:-translate-y-0.5">
          <div className="flex items-center justify-between mb-2.5 gap-2">
            <span className="text-base sm:text-[1.0625rem] font-extrabold text-black dark:text-white tracking-tight">
              {isEn ? 'Operating Kiosks' : 'Kiosk Beroperasi'}
            </span>
            <CardHeaderSvgEmblem kind="kioskStatus" role="mentor" className="w-9 h-9" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-[1.75rem] font-extrabold font-mono tracking-tight">
              <LivingNumber value={liveKiosksOccupied} tone="blue" revealOnScroll />
            </span>
            <span className="text-sm font-medium text-black/75 dark:text-white/80">
              {isEn ? 'Units' : 'Unit'}
            </span>
          </div>
          <span className="inline-flex items-center gap-1 text-[0.8125rem] sm:text-sm font-medium text-black/80 dark:text-white/80 mt-1.5">
            <ArrowUpRight className="w-3.5 h-3.5" />
            {liveKiosksOccupied} {isEn ? 'kiosks actively operating' : 'kiosk sedang beroperasi aktif'}
          </span>
        </div>

        {/* Metric 2 */}
        <div className="rounded-xl p-4 sm:p-5 bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 transition-all hover:-translate-y-0.5">
          <div className="flex items-center justify-between mb-2.5 gap-2">
            <span className="text-base sm:text-[1.0625rem] font-extrabold text-black dark:text-white tracking-tight">
              {isEn ? 'Grants Disbursed' : 'Dana Geran Disalurkan'}
            </span>
            <CardHeaderSvgEmblem kind="grantSupport" role="belia" className="w-9 h-9" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-[1.75rem] font-extrabold font-mono tracking-tight">
              <LivingNumber value={`RM ${currentGrantAmountK}K`} tone="belia" revealOnScroll />
            </span>
          </div>
          <span className="inline-flex items-center gap-1 text-[0.8125rem] sm:text-sm font-medium text-black/80 dark:text-white/80 mt-1.5">
            <ShieldCheck className="w-3.5 h-3.5" />
            {isEn ? 'Transparent & Audited' : 'Telus & Beraudit'}
          </span>
        </div>

        {/* Metric 3 */}
        <div className="rounded-xl p-4 sm:p-5 bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 transition-all hover:-translate-y-0.5">
          <div className="flex items-center justify-between mb-2.5 gap-2">
            <span className="text-base sm:text-[1.0625rem] font-extrabold text-black dark:text-white tracking-tight">
              {isEn ? 'Active Youth Founders' : 'Usahawan Belia Aktif'}
            </span>
            <CardHeaderSvgEmblem kind="mentorDirectory" role="mentor" className="w-9 h-9" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-[1.75rem] font-extrabold font-mono tracking-tight">
              <LivingNumber value={liveBusinessesTotal} tone="teal" revealOnScroll />
            </span>
            <span className="text-sm font-medium text-black/75 dark:text-white/80">
              {isEn ? 'Merchants' : 'Peniaga'}
            </span>
          </div>
          <span className="inline-flex items-center gap-1 text-[0.8125rem] sm:text-sm font-medium text-black/80 dark:text-white/80 mt-1.5">
            <ArrowUpRight className="w-3.5 h-3.5" />
            {isEn ? '+34 founders this quarter' : '+34 usahawan suku ini'}
          </span>
        </div>

        {/* Metric 4 */}
        <div className="rounded-xl p-4 sm:p-5 bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 transition-all hover:-translate-y-0.5">
          <div className="flex items-center justify-between mb-2.5 gap-2">
            <span className="text-base sm:text-[1.0625rem] font-extrabold text-black dark:text-white tracking-tight">
              {isEn ? 'Rental Subsidy Savings' : 'Penjimatan Subsidi Sewa'}
            </span>
            <CardHeaderSvgEmblem kind="rentIncome" role="admin" className="w-9 h-9" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-[1.75rem] font-extrabold font-mono tracking-tight">
              <LivingNumber value="RM 68.4K" tone="beliaGold" revealOnScroll />
            </span>
            <span className="text-sm font-medium text-black/75 dark:text-white/80">
              {isEn ? 'per year' : 'setahun'}
            </span>
          </div>
          <span className="inline-flex items-center gap-1 text-[0.8125rem] sm:text-sm font-medium text-black/80 dark:text-white/80 mt-1.5">
            {isEn ? 'Sponsored by State Government' : 'Tajaan Kerajaan Negeri'}
          </span>
        </div>
      </div>

      {/* Visual Chart Area */}
      {chartTab === 'sectors' ? (
        <div className="space-y-6 pt-2 w-full min-w-0">
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch w-full min-w-0">
            {/* Left (7 Cols): Segmented Distribution Bars */}
            <div className="xl:col-span-7 flex flex-col gap-3 w-full min-w-0">
              <span className="text-base sm:text-lg font-extrabold text-black dark:text-white tracking-tight block mb-1">
                {isEn ? 'Entrepreneur Distribution by Business Sector' : 'Taburan Usahawan Mengikut Bidang Niaga'}
              </span>

              {sectorBreakdown.map((sec, idx) => (
                <div
                  key={sec.name}
                  onClick={() => setActiveSectorIndex(idx)}
                  className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                    activeSectorIndex === idx
                      ? 'bg-blue-50/80 dark:bg-blue-950/40 border-blue-500 dark:border-blue-500/70 shadow-xs'
                      : 'bg-slate-50 dark:bg-slate-900 border-slate-300 dark:border-slate-600 hover:bg-blue-50/40 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-center justify-between text-[0.9375rem] mb-2 gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="w-3 h-3 rounded-sm shrink-0"
                        style={{ backgroundColor: sec.color }}
                      />
                      <span className="font-semibold text-black dark:text-white truncate">
                        {sec.name}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-bold font-mono text-[0.9375rem] text-black dark:text-white tabular-nums">
                        {sec.entrepreneurs} {isEn ? 'Merchants' : 'Peniaga'}
                      </span>
                    </div>
                  </div>

                  <PortalLinearProgress
                    value={sec.percentage}
                    tone="custom"
                    customColor={sec.color}
                    variant="compact"
                    ariaLabel={sec.name}
                  />
                </div>
              ))}
            </div>

            {/* Right (5 Cols): Added Clean Percentage Donut Chart */}
            <div className="xl:col-span-5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 p-5 sm:p-6 flex flex-col justify-between w-full min-w-0">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-300 dark:border-slate-700">
                <div>
                  <h3 className="text-base sm:text-lg font-extrabold text-black dark:text-white tracking-tight">
                    {isEn ? 'Merchants by Sector' : 'Pecahan Peniaga Mengikut Sektor'}
                  </h3>
                </div>
                <span className="text-[0.8125rem] font-mono font-bold px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 text-black dark:text-white tabular-nums">
                  {totalEntrepreneurs} {isEn ? 'Merchants' : 'Peniaga'}
                </span>
              </div>

              <div className="relative h-[272px] min-h-[272px] w-full min-w-0 my-2">
                <ResponsiveContainer width="100%" height={272} minWidth={0} initialDimension={{ width: 420, height: 272 }}>
                  <PieChart>
                    <defs>
                      <Donut3DFilterDef id="kbelia-community-sector-donut-3d" />
                    </defs>
                    <Pie
                      data={sectorBreakdown}
                      dataKey="percentage"
                      nameKey="shortName"
                      cx="50%"
                      cy="50%"
                      startAngle={90}
                      endAngle={-270}
                      innerRadius={64}
                      outerRadius={98}
                      paddingAngle={2.5}
                      cornerRadius={6}
                      strokeWidth={1}
                      stroke="rgba(255,255,255,0.24)"
                      filter="url(#kbelia-community-sector-donut-3d)"
                      isAnimationActive={!prefersReducedMotion}
                      animationDuration={720}
                      animationEasing="ease-out"
                      onClick={(_, index) => {
                        if (sectorBreakdown[index]) {
                          setActiveSectorIndex(index);
                        }
                      }}
                      className="cursor-pointer outline-none"
                    >
                      {sectorBreakdown.map((sec, idx) => (
                        <Cell
                          key={sec.name}
                          fill={sec.color}
                          opacity={activeSectorIndex === idx ? 1 : 0.76}
                        />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <DonutShimmerRing
                  innerRadius={64}
                  outerRadius={98}
                  reducedMotion={prefersReducedMotion}
                />

                {/* Center Percentage Readout */}
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-1 text-center px-5">
                  <span className="text-[0.8125rem] font-semibold text-black/75 dark:text-white/80 truncate max-w-[120px] leading-snug">
                    {activeSector.shortName}
                  </span>
                  <span className="text-2xl sm:text-3xl font-extrabold font-mono leading-snug">
                    <LivingNumber value={activeSector.entrepreneurs} tone="belia" />
                  </span>
                  <span className="text-[0.8125rem] font-medium text-black/75 dark:text-white/80 tabular-nums leading-snug">
                    {isEn ? 'Merchants' : 'Peniaga'}
                  </span>
                </div>
              </div>

              {/* Compact Tidy Legend */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2.5 pt-4 border-t border-slate-300 dark:border-slate-700">
                {sectorBreakdown.map((sec, idx) => (
                  <button
                    key={sec.name}
                    type="button"
                    onClick={() => setActiveSectorIndex(idx)}
                    className={`flex items-center justify-between gap-3 text-left text-[0.8125rem] font-medium px-3 py-2 rounded-xl border transition-colors cursor-pointer ${
                      activeSectorIndex === idx
                        ? `${roleTheme.activeMiniBtnClass} font-bold`
                        : 'border-transparent text-black/80 dark:text-white/80 hover:text-black dark:hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-xs shrink-0"
                        style={{ backgroundColor: sec.color }}
                      />
                      <span className="truncate">{sec.shortName}</span>
                    </span>
                    <span className="font-mono font-bold tabular-nums shrink-0">{sec.entrepreneurs} {isEn ? 'ppl' : 'org'}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Active Sector Highlight Spotlight (Preserved & Tidied Full-Width Card) */}
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5 w-full min-w-0">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-[0.8125rem] kbelia-small-caps text-black dark:text-white bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/70 mb-2.5">
                <PieChartIcon className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                {isEn ? 'Selected Sector Spotlight' : 'Sorotan Sektor Terpilih'}
              </div>

              <h4 className="text-lg sm:text-xl font-bold text-black dark:text-white mb-1.5">
                {activeSector.name}
              </h4>
              <p className="text-[0.9375rem] text-black/85 dark:text-white/90 leading-relaxed kbelia-prose">
                {isEn ? activeSector.descriptionEn : activeSector.descriptionMs}
              </p>
            </div>

            <div className="flex items-center gap-6 sm:gap-8 pt-4 lg:pt-0 border-t lg:border-t-0 lg:border-l border-slate-300 dark:border-slate-600 lg:pl-8 shrink-0">
              <div>
                <span className="text-[0.8125rem] kbelia-small-caps text-black/75 dark:text-white/80 block">
                  {isEn ? 'Total Founders' : 'Jumlah Usahawan'}
                </span>
                <span className="text-2xl font-extrabold font-mono mt-0.5 block">
                  <LivingNumber value={`${activeSector.entrepreneurs} ${isEn ? 'Founders' : 'Orang'}`} tone="belia" />
                </span>
              </div>
              <div>
                <span className="text-[0.8125rem] kbelia-small-caps text-black/75 dark:text-white/80 block">
                  {isEn ? 'Out of Total' : 'Daripada Keseluruhan'}
                </span>
                <span className="text-2xl font-extrabold font-mono mt-0.5 block">
                  <LivingNumber value={`${totalEntrepreneurs} ${isEn ? 'Merchants' : 'Peniaga'}`} tone="blue" />
                </span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Growth Trend Chart: Upgraded to Full Taller Tightly-Spaced Recharts BarChart with Dual Y-Axis */
        <div className="pt-4 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
            <span className="text-base sm:text-lg font-extrabold text-black dark:text-white tracking-tight">
              {isEn ? 'Quarterly Youth Economy Growth Performance' : 'Prestasi Pertumbuhan Suku Tahunan Ekonomi Belia'}
            </span>
          </div>

          <div className="h-80 min-h-[320px] w-full min-w-0 rounded-xl bg-slate-50/70 dark:bg-slate-900/60 border border-slate-300 dark:border-slate-600 p-4 [&_.recharts-cartesian-axis-tick_text]:fill-slate-700 dark:[&_.recharts-cartesian-axis-tick_text]:fill-slate-200">
            <ResponsiveContainer width="100%" height={288} minWidth={0} initialDimension={{ width: 640, height: 288 }}>
              <BarChart
                key="community-quarterly-growth"
                data={quarterlyData}
                barCategoryGap="18%"
                barGap={8}
                margin={{ top: 26, right: 12, left: 4, bottom: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148, 163, 184, 0.25)" />
                <XAxis
                  dataKey="quarter"
                  tick={{ fontSize: 13.5, fontWeight: 600 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  yAxisId="left"
                  domain={[0, (dataMax: number) => Math.max(dataMax, 100)]}
                  tick={{ fontSize: 12.5, fontWeight: 500 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(val) => `RM ${val}K`}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  domain={[0, (dataMax: number) => Math.max(dataMax, 20)]}
                  allowDecimals={false}
                  tick={{ fontSize: 12.5, fontWeight: 500 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(val) => `${val} ${isEn ? 'Pax' : 'Org'}`}
                />
                <Bar
                  yAxisId="left"
                  dataKey="grantsAmount"
                  name={isEn ? 'Grant Funding' : 'Dana Geran'}
                  fill="#2563EB"
                  radius={[8, 8, 0, 0]}
                  maxBarSize={72}
                  isAnimationActive={!prefersReducedMotion}
                  animationDuration={680}
                  shape={(barProps: unknown) => (
                    <AnimatedShimmerBar
                      {...(barProps as AnimatedShimmerBarProps)}
                      radius={8}
                      reducedMotion={prefersReducedMotion}
                    />
                  )}
                >
                  <LabelList
                    dataKey="grants"
                    position="top"
                    className="fill-slate-900 dark:fill-white font-mono"
                    style={{ fontSize: 12.5, fontWeight: 700 }}
                  />
                </Bar>
                <Bar
                  yAxisId="right"
                  dataKey="businesses"
                  name={isEn ? 'Active Founders' : 'Usahawan Aktif'}
                  fill="#059669"
                  radius={[8, 8, 0, 0]}
                  maxBarSize={72}
                  isAnimationActive={!prefersReducedMotion}
                  animationDuration={760}
                  shape={(barProps: unknown) => (
                    <AnimatedShimmerBar
                      {...(barProps as AnimatedShimmerBarProps)}
                      radius={8}
                      reducedMotion={prefersReducedMotion}
                    />
                  )}
                >
                  <LabelList
                    dataKey="businesses"
                    position="top"
                    formatter={(val: unknown) => `${val} ${isEn ? 'Pax' : 'Org'}`}
                    className="fill-slate-800 dark:fill-slate-200 font-mono"
                    style={{ fontSize: 12.5, fontWeight: 600 }}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="flex items-center justify-end gap-2 text-sm text-black/75 dark:text-white/80 pt-3.5">
            <span className="font-bold text-black dark:text-white">
              {isEn ? '+85 New Founders This Year' : '+85 Usahawan Baharu Tahun Ini'}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
