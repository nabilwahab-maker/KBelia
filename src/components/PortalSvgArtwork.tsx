import React, { useId } from 'react';
import { usePrefersReducedMotion } from '../hooks/useMotion';
import { DashboardRole } from '../utils/roleTheme';

export type MetricVisualKind =
  | 'sales'
  | 'kiosk'
  | 'grant'
  | 'mentor'
  | 'sessions'
  | 'notes'
  | 'rent'
  | 'review'
  | 'community';

export type EmptyStateVariant =
  | 'ledger'
  | 'kiosk'
  | 'support'
  | 'documents'
  | 'community'
  | 'grant';

export type SectionMotifVariant =
  | 'songketCrest'
  | 'kioskNetwork'
  | 'ecosystemFlow'
  | 'communityNodes'
  | 'batikCanting'
  | 'gerbangKiosk'
  | 'wauBulan'
  | 'bungaTanjung'
  | 'komunitiKelarai'
  | 'layarKolek';

const ROLE_PALETTES: Record<
  DashboardRole,
  {
    primary: string;
    primarySoft: string;
    secondary: string;
    secondarySoft: string;
    accent: string;
    glow: string;
  }
> = {
  belia: {
    primary: '#059669',
    primarySoft: '#34D399',
    secondary: '#D97706',
    secondarySoft: '#FBBF24',
    accent: '#0B6E52',
    glow: 'rgba(16, 185, 129, 0.28)'
  },
  mentor: {
    primary: '#2563EB',
    primarySoft: '#60A5FA',
    secondary: '#0D9488',
    secondarySoft: '#2DD4BF',
    accent: '#1D4ED8',
    glow: 'rgba(37, 99, 235, 0.28)'
  },
  admin: {
    primary: '#C26D2E',
    primarySoft: '#EA9D66',
    secondary: '#647A68',
    secondarySoft: '#96AE9A',
    accent: '#9A5628',
    glow: 'rgba(194, 109, 46, 0.28)'
  }
};

/* ============================================================================
 * 1. MULTI-LAYERED HERO SVG ARTWORK (BELIA / MENTOR / ADMIN)
 * ============================================================================ */
export const DashboardHeroSvgArtwork: React.FC<{
  role: DashboardRole;
  className?: string;
}> = ({ role, className = '' }) => {
  const uid = useId().replace(/:/g, '');
  const reduced = usePrefersReducedMotion();
  const palette = ROLE_PALETTES[role];

  if (role === 'belia') {
    return (
      <svg
        viewBox="0 0 360 156"
        fill="none"
        aria-hidden="true"
        className={`select-none ${className}`}
      >
        <defs>
          <linearGradient id={`belia-roof-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#059669" />
            <stop offset="100%" stopColor="#065F46" />
          </linearGradient>
          <linearGradient id={`belia-gold-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FBBF24" />
            <stop offset="100%" stopColor="#B45309" />
          </linearGradient>
          <linearGradient id={`belia-plinth-${uid}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#D97706" stopOpacity="0.88" />
            <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.65" />
          </linearGradient>
          <linearGradient id={`belia-beam-${uid}`} x1="0" y1="0" x2="1" y2="0" gradientTransform="translate(-1 0)">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
            <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            {!reduced && (
              <animateTransform
                attributeName="gradientTransform"
                type="translate"
                from="-1 0"
                to="2 0"
                dur="5.6s"
                repeatCount="indefinite"
              />
            )}
          </linearGradient>
        </defs>

        {/* Lapisan 1: Latar Geometri Songket Halus & Garisan Aliran */}
        <path
          d="M16 126 C84 126, 114 96, 178 96 C236 96, 266 56, 340 46"
          stroke="#10B981"
          strokeOpacity="0.22"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M16 126 C84 126, 114 96, 178 96 C236 96, 266 56, 340 46"
          stroke="#FBBF24"
          strokeOpacity="0.85"
          strokeWidth="2.2"
          strokeDasharray="10 14"
          strokeLinecap="round"
          className={reduced ? '' : 'animate-svg-dash'}
        />

        {/* Lapisan 2: Tangga Bar Pertumbuhan & Anak Panah Zamrud/Emas */}
        <g transform="translate(22, 26)">
          <rect x="0" y="64" width="16" height="36" rx="4" fill="#059669" fillOpacity="0.28" stroke="#059669" strokeOpacity="0.45" />
          <rect x="22" y="48" width="16" height="52" rx="4" fill="#059669" fillOpacity="0.48" stroke="#059669" strokeOpacity="0.65" />
          <rect x="44" y="30" width="16" height="70" rx="4" fill={`url(#belia-roof-${uid})`} />
          <rect x="66" y="14" width="16" height="86" rx="4" fill={`url(#belia-gold-${uid})`} />
          <path
            d="M4 58 L28 38 L46 44 L76 6"
            stroke={`url(#belia-gold-${uid})`}
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M4 58 L28 38 L46 44 L76 6"
            stroke="#FFFBEB"
            strokeOpacity="0.7"
            strokeWidth="1.5"
            strokeDasharray="6 10"
            strokeLinecap="round"
            className={reduced ? '' : 'animate-svg-dash'}
          />
          <polygon points="79,1 67,5 77,14" fill="#F59E0B" />
        </g>

        {/* Lapisan 3: Kiosk Modular Isometrik K-BeliA */}
        <g transform="translate(136, 18)" className={reduced ? '' : 'animate-float-gentle'}>
          {/* Tapak Isometrik */}
          <polygon points="72,116 140,84 72,52 4,84" fill={`url(#belia-plinth-${uid})`} stroke="#92400E" strokeOpacity="0.45" strokeWidth="1.2" />
          <polygon points="72,124 140,92 140,84 72,116" fill="#B45309" fillOpacity="0.82" />
          <polygon points="72,124 4,92 4,84 72,116" fill="#D97706" fillOpacity="0.9" />

          {/* Kaunter & Dinding Kiosk */}
          <polygon points="72,108 118,86 118,54 72,76" fill="#D97706" />
          <polygon points="72,108 26,86 26,54 72,76" fill="#059669" />
          <polygon points="72,76 118,54 72,32 26,54" fill="#ECFDF5" fillOpacity="0.88" />
          {/* Tiang Sokongan */}
          <rect x="29" y="34" width="5" height="36" rx="1.5" fill="#FBBF24" />
          <rect x="70" y="54" width="5" height="34" rx="1.5" fill="#F59E0B" />
          <rect x="111" y="34" width="5" height="36" rx="1.5" fill="#D97706" />

          {/* Bumbung Isometrik Berlapis */}
          <polygon points="72,56 130,28 72,0 14,28" fill={`url(#belia-roof-${uid})`} stroke="#A7F3D0" strokeOpacity="0.45" strokeWidth="1" />
          {!reduced && (
            <polygon points="72,56 130,28 72,0 14,28" fill={`url(#belia-beam-${uid})`} />
          )}
          <polygon points="72,64 130,36 130,28 72,56" fill="#065F46" />
          <polygon points="72,64 14,36 14,28 72,56" fill="#047857" />
          {/* Panel Dalam Bumbung */}
          <polygon points="72,44 108,27 72,10 36,27" fill="none" stroke="#FBBF24" strokeOpacity="0.65" strokeWidth="1.4" />
        </g>

        {/* Lapisan 4: Syiling Aliran Tunai */}
        <g transform="translate(114, 112)">
          <ellipse cx="14" cy="18" rx="12" ry="5" fill="#B45309" />
          <ellipse cx="14" cy="14" rx="12" ry="5" fill="#F59E0B" />
          <ellipse cx="14" cy="10" rx="12" ry="5" fill="#FBBF24" stroke="#92400E" strokeOpacity="0.35" />
          <ellipse cx="36" cy="20" rx="10" ry="4.2" fill="#D97706" />
          <ellipse cx="36" cy="16.5" rx="10" ry="4.2" fill="#FCD34D" />
        </g>

        {/* Lapisan 5: Motif Bunga Ketupat Songket Kelantan & Nod Rangkaian */}
        <g transform="translate(306, 44)" className={reduced ? '' : 'animate-svg-orbit-slow'}>
          <polygon points="0,-24 14,-14 24,0 14,14 0,24 -14,14 -24,0 -14,-14" fill="none" stroke="#F59E0B" strokeOpacity="0.65" strokeWidth="1.8" />
          <polygon points="0,-16 11,0 0,16 -11,0" fill="#D97706" fillOpacity="0.24" stroke="#FBBF24" strokeWidth="1.4" />
          <circle cx="0" cy="0" r="4.5" fill="#10B981" />
        </g>

        {/* Nod Berdenyut Halus */}
        <circle cx="318" cy="106" r="4.5" fill="#10B981" className={reduced ? '' : 'animate-svg-node-pulse'} />
        <circle cx="292" cy="122" r="3" fill="#FBBF24" className={reduced ? '' : 'animate-svg-node-pulse'} />
        <line x1="292" y1="122" x2="318" y2="106" stroke="#34D399" strokeOpacity="0.55" strokeWidth="1.5" strokeDasharray="3 4" />
      </svg>
    );
  }

  if (role === 'mentor') {
    return (
      <svg
        viewBox="0 0 360 156"
        fill="none"
        aria-hidden="true"
        className={`select-none ${className}`}
      >
        <defs>
          <linearGradient id={`mentor-blazer-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#1D4ED8" />
            <stop offset="100%" stopColor="#1E3A8A" />
          </linearGradient>
          <linearGradient id={`mentor-teal-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0D9488" />
            <stop offset="100%" stopColor="#0F766E" />
          </linearGradient>
          <linearGradient id={`mentor-board-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#EFF6FF" stopOpacity="0.96" />
            <stop offset="100%" stopColor="#DBEAFE" stopOpacity="0.88" />
          </linearGradient>
          <linearGradient id={`mentor-shield-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3B82F6" />
            <stop offset="100%" stopColor="#0D9488" />
          </linearGradient>
        </defs>

        {/* Lapisan 1: Aura Latar & Papan Strategi Prestasi Perniagaan */}
        <ellipse cx="182" cy="84" rx="134" ry="58" fill="#2563EB" fillOpacity="0.08" />
        <g transform="translate(124, 14)">
          <rect
            x="0"
            y="0"
            width="112"
            height="64"
            rx="10"
            fill={`url(#mentor-board-${uid})`}
            stroke="#60A5FA"
            strokeOpacity="0.6"
            strokeWidth="1.4"
          />
          {/* Carta bar pertumbuhan perniagaan & garisan aliran */}
          <rect x="14" y="38" width="12" height="16" rx="3" fill="#93C5FD" />
          <rect x="32" y="30" width="12" height="24" rx="3" fill="#3B82F6" />
          <rect x="50" y="21" width="12" height="33" rx="3" fill="#0D9488" />
          <rect x="68" y="14" width="12" height="40" rx="3" fill="#0F766E" />
          <path
            d="M16 32 L38 22 L56 26 L88 10"
            stroke="#2563EB"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M16 32 L38 22 L56 26 L88 10"
            stroke="#5EEAD4"
            strokeWidth="1.6"
            strokeDasharray="6 8"
            strokeLinecap="round"
            className={reduced ? '' : 'animate-svg-dash'}
          />
          <polyline points="82,9 90,9 90,17" stroke="#0D9488" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="96" cy="46" r="6" fill="#0D9488" fillOpacity="0.18" stroke="#0D9488" strokeWidth="1.4" />
          <circle cx="96" cy="46" r="2.2" fill="#0D9488" className={reduced ? '' : 'animate-svg-node-pulse'} />
        </g>

        {/* Lapisan 2: Mentor Industri (Kiri) Memberi Bimbingan Strategik */}
        <g transform="translate(76, 42)" className={reduced ? '' : 'animate-float-gentle'}>
          {/* Kepala & Rambut Kemas */}
          <circle cx="24" cy="18" r="12" fill="#FDE68A" stroke="#1E3A8A" strokeWidth="1.4" />
          <path d="M12 16 C12 7, 36 7, 36 16 C32 11, 16 11, 12 16 Z" fill="#1E293B" />
          {/* Blazer Korporat Mentor & Lapel */}
          <path
            d="M4 76 V52 C4 39, 14 34, 24 34 C34 34, 44 39, 44 52 V76 Z"
            fill={`url(#mentor-blazer-${uid})`}
          />
          <polygon points="24,35 18,52 24,58 30,52" fill="#FFFFFF" fillOpacity="0.92" />
          {/* Tangan memegang tablet & memberi panduan */}
          <path d="M40 48 L60 56" stroke="#1D4ED8" strokeWidth="7" strokeLinecap="round" />
          <rect x="48" y="44" width="20" height="26" rx="3.5" fill="#F8FAFC" stroke="#0D9488" strokeWidth="1.6" />
          <line x1="52" y1="51" x2="64" y2="51" stroke="#3B82F6" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="52" y1="57" x2="62" y2="57" stroke="#0D9488" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="52" y1="63" x2="59" y2="63" stroke="#93C5FD" strokeWidth="1.8" strokeLinecap="round" />
        </g>

        {/* Lapisan 3: Usahawan Belia (Kanan) Di Meja Rundingan & Komputer Riba */}
        <g transform="translate(216, 56)" className={reduced ? '' : 'animate-float-gentle-alt'}>
          <circle cx="30" cy="16" r="11" fill="#FED7AA" stroke="#0F766E" strokeWidth="1.4" />
          <path d="M19 14 C20 6, 40 6, 41 14 C36 10, 24 10, 19 14 Z" fill="#0F172A" />
          <path
            d="M10 62 V44 C10 34, 19 30, 30 30 C41 30, 50 34, 50 44 V62 Z"
            fill={`url(#mentor-teal-${uid})`}
          />
          <path d="M14 44 L-4 54" stroke="#0D9488" strokeWidth="6" strokeLinecap="round" />
        </g>

        {/* Komputer Riba Terbuka Di Atas Meja */}
        <g transform="translate(178, 92)">
          <polygon points="8,26 42,26 48,4 14,4" fill="#1E293B" stroke="#60A5FA" strokeWidth="1.3" />
          <polygon points="12,23 39,23 43,7 16,7" fill="#38BDF8" fillOpacity="0.28" />
          <rect x="4" y="25" width="44" height="4" rx="2" fill="#475569" />
        </g>

        {/* Gelombang Dialog Bimbingan Antara Mentor & Usahawan */}
        <path
          d="M146 72 C164 58, 192 58, 210 72"
          stroke="#2563EB"
          strokeOpacity="0.32"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M146 72 C164 58, 192 58, 210 72"
          stroke="#2DD4BF"
          strokeWidth="2"
          strokeDasharray="6 8"
          strokeLinecap="round"
          className={reduced ? '' : 'animate-svg-dash'}
        />

        {/* Lapisan 4: Meja Studio Konsultasi Moden & Pokok Meja */}
        <g>
          <rect x="46" y="121" width="268" height="7" rx="3.5" fill="#1E3A8A" fillOpacity="0.88" />
          <rect x="64" y="128" width="12" height="16" rx="2" fill="#2563EB" fillOpacity="0.35" />
          <rect x="284" y="128" width="12" height="16" rx="2" fill="#0D9488" fillOpacity="0.35" />
          {/* Pasu Pokok Mini Di Sudut Meja */}
          <path d="M58 108 H72 L70 121 H60 Z" fill="#0D9488" />
          <path d="M65 108 C59 101, 56 94, 62 92 C66 91, 66 100, 65 108 Z" fill="#34D399" />
          <path d="M65 108 C71 101, 75 95, 69 92 C65 91, 65 100, 65 108 Z" fill="#10B981" />
        </g>

        {/* Lapisan 5: Perisai Pengesahan Sokongan Geran */}
        <g transform="translate(298, 20)" className={reduced ? '' : 'animate-float-gentle'}>
          <path
            d="M20 0 L38 7 V21 C38 32 29 40 20 44 C11 40 2 32 2 21 V7 Z"
            fill={`url(#mentor-shield-${uid})`}
            stroke="#BAE6FD"
            strokeWidth="1.5"
          />
          <path
            d="M12 22 L17.5 27.5 L28 16"
            stroke="#FFFFFF"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="42" cy="8" r="2.2" fill="#2DD4BF" className={reduced ? '' : 'animate-svg-node-pulse'} />
          <circle cx="-3" cy="14" r="1.8" fill="#60A5FA" className={reduced ? '' : 'animate-svg-node-pulse'} />
        </g>
      </svg>
    );
  }

  // ADMIN (GANGSA TEMBAGA & HIJAU SAGE)
  return (
    <svg
      viewBox="0 0 360 156"
      fill="none"
      aria-hidden="true"
      className={`select-none ${className}`}
    >
      <defs>
        <linearGradient id={`admin-bronze-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#D98A4E" />
          <stop offset="100%" stopColor="#9A5628" />
        </linearGradient>
        <linearGradient id={`admin-sage-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#78907C" />
          <stop offset="100%" stopColor="#4F6353" />
        </linearGradient>
      </defs>

      {/* Lapisan 1: Tapak Grid Rangkaian Hab Daerah Kelantan */}
      <polygon
        points="182,138 308,82 182,26 56,82"
        fill="#C26D2E"
        fillOpacity="0.06"
        stroke="#C26D2E"
        strokeOpacity="0.22"
        strokeWidth="1.2"
      />

      {/* Lapisan 2: Laluan Penghubung Isometrik & Paket Data Bergerak */}
      <g strokeLinecap="round">
        <path d="M182 82 L82 64" stroke="#C26D2E" strokeOpacity="0.28" strokeWidth="3" />
        <path d="M182 82 L82 64" stroke="#EA9D66" strokeWidth="2" strokeDasharray="8 12" className={reduced ? '' : 'animate-svg-dash'} />

        <path d="M182 82 L94 114" stroke="#78907C" strokeOpacity="0.28" strokeWidth="3" />
        <path d="M182 82 L94 114" stroke="#96AE9A" strokeWidth="2" strokeDasharray="8 12" className={reduced ? '' : 'animate-svg-dash'} />

        <path d="M182 82 L268 56" stroke="#78907C" strokeOpacity="0.28" strokeWidth="3" />
        <path d="M182 82 L268 56" stroke="#96AE9A" strokeWidth="2" strokeDasharray="8 12" className={reduced ? '' : 'animate-svg-dash'} />

        <path d="M182 82 L274 112" stroke="#C26D2E" strokeOpacity="0.28" strokeWidth="3" />
        <path d="M182 82 L274 112" stroke="#EA9D66" strokeWidth="2" strokeDasharray="8 12" className={reduced ? '' : 'animate-svg-dash'} />
      </g>

      {/* Lapisan 3: Pod Kiosk Daerah Sekitar */}
      {[
        { x: 64, y: 48, fill: `url(#admin-bronze-${uid})` },
        { x: 76, y: 98, fill: `url(#admin-sage-${uid})` },
        { x: 252, y: 40, fill: `url(#admin-sage-${uid})` },
        { x: 258, y: 96, fill: `url(#admin-bronze-${uid})` }
      ].map((pod, idx) => (
        <g key={idx} transform={`translate(${pod.x}, ${pod.y})`}>
          <polygon points="18,28 36,20 18,12 0,20" fill="#78716C" fillOpacity="0.22" />
          <polygon points="18,24 32,18 32,6 18,12" fill="#57534E" fillOpacity="0.85" />
          <polygon points="18,24 4,18 4,6 18,12" fill={pod.fill} />
          <polygon points="18,12 32,6 18,0 4,6" fill="#FDE68A" fillOpacity="0.72" />
          <circle cx="18" cy="6" r="2.2" fill="#FFFFFF" className={reduced ? '' : 'animate-svg-node-pulse'} />
        </g>
      ))}

      {/* Lapisan 4: Hab Pusat Pentadbiran K-BeliA (Tengah) */}
      <g transform="translate(142, 34)" className={reduced ? '' : 'animate-float-gentle'}>
        <polygon points="40,68 80,50 40,32 0,50" fill="#C26D2E" fillOpacity="0.22" stroke="#C26D2E" strokeOpacity="0.48" />
        <polygon points="40,60 68,46 68,20 40,34" fill="#647A68" />
        <polygon points="40,60 12,46 12,20 40,34" fill={`url(#admin-bronze-${uid})`} />
        <polygon points="40,34 68,20 40,6 12,20" fill="#FEF3C7" fillOpacity="0.92" stroke="#9A5628" strokeOpacity="0.4" />
        {/* Menara isyarat kecil di atas bumbung hab */}
        <line x1="40" y1="20" x2="40" y2="3" stroke="#9A5628" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="40" cy="3" r="3.6" fill="#EA9D66" className={reduced ? '' : 'animate-svg-node-pulse'} />
      </g>

      {/* Lapisan 5: Lambang Tadbir Urus Kelantan */}
      <g transform="translate(310, 22)" className={reduced ? '' : 'animate-svg-orbit-slow'}>
        <circle cx="18" cy="18" r="16" stroke="#C26D2E" strokeOpacity="0.45" strokeWidth="1.5" strokeDasharray="5 4" />
        <polygon points="18,5 22,14 31,18 22,22 18,31 14,22 5,18 14,14" fill="#C26D2E" fillOpacity="0.22" stroke="#D98A4E" strokeWidth="1.2" />
      </g>
    </svg>
  );
};

/* ============================================================================
 * 2. METRIC MICRO SVG FOR EDITORIAL KPI STRIP CELLS
 * ============================================================================ */
export const MetricMicroSvg: React.FC<{
  kind: MetricVisualKind;
  role: DashboardRole;
  className?: string;
}> = ({ kind, role, className = '' }) => {
  const uid = useId().replace(/:/g, '');
  const reduced = usePrefersReducedMotion();
  const palette = ROLE_PALETTES[role];

  switch (kind) {
    case 'sales': {
      const c1 = '#059669';
      const c2 = '#D97706';
      return (
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" className={`w-10 h-10 shrink-0 ${className}`}>
          <defs>
            <linearGradient id={`m-sales-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={c1} stopOpacity="0.32" />
              <stop offset="100%" stopColor={c1} stopOpacity="0.02" />
            </linearGradient>
          </defs>
          <rect x="4" y="6" width="40" height="36" rx="10" fill={c1} fillOpacity="0.08" stroke={c1} strokeOpacity="0.22" />
          <path d="M9 34 L17 26 L24 30 L34 15 L39 18 L39 36 L9 36 Z" fill={`url(#m-sales-${uid})`} />
          <path d="M9 34 L17 26 L24 30 L34 15 L39 18" stroke={c1} strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
          <polyline points="29,14 34,15 33,20" stroke={c2} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="34" cy="15" r="2.8" fill={c2} className={reduced ? '' : 'animate-svg-node-pulse'} />
        </svg>
      );
    }

    case 'rent': {
      const c1 = '#C26D2E';
      const c2 = '#647A68';
      return (
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" className={`w-10 h-10 shrink-0 ${className}`}>
          <rect x="4" y="6" width="40" height="36" rx="10" fill={c1} fillOpacity="0.09" stroke={c1} strokeOpacity="0.24" />
          {/* Resit & Cop Kutipan Sewa Bulanan */}
          <path
            d="M14 12 H34 V35 L30.5 32.5 L27 35 L24 32.5 L21 35 L17.5 32.5 L14 35 Z"
            fill="#FFFBEB"
            fillOpacity="0.9"
            stroke={c1}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <line x1="18" y1="18" x2="30" y2="18" stroke={c1} strokeWidth="2" strokeLinecap="round" />
          <line x1="18" y1="23" x2="26" y2="23" stroke={c2} strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="30.5" cy="27.5" r="4.5" fill={c2} />
          <path d="M28.6 27.5 L30 29 L32.6 26.2" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    }

    case 'kiosk': {
      const roof = role === 'admin' ? '#647A68' : '#059669';
      const body = '#D97706';
      return (
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" className={`w-10 h-10 shrink-0 ${className}`}>
          <rect x="4" y="6" width="40" height="36" rx="10" fill={body} fillOpacity="0.09" stroke={body} strokeOpacity="0.24" />
          <path d="M11 19 L15 12 H33 L37 19 Z" fill={roof} />
          <path d="M13 19 H35 V34 H13 Z" fill="#FEF3C7" stroke={body} strokeWidth="1.5" />
          <rect x="13" y="25" width="22" height="9" fill={body} fillOpacity="0.88" />
          <line x1="18" y1="19" x2="18" y2="25" stroke={body} strokeWidth="1.6" />
          <line x1="30" y1="19" x2="30" y2="25" stroke={body} strokeWidth="1.6" />
          <circle cx="34" cy="13" r="2.6" fill="#10B981" className={reduced ? '' : 'animate-svg-node-pulse'} />
        </svg>
      );
    }

    case 'grant': {
      const main = role === 'belia' ? '#059669' : '#0D9488';
      const gold = '#D97706';
      return (
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" className={`w-10 h-10 shrink-0 ${className}`}>
          <rect x="4" y="6" width="40" height="36" rx="10" fill={main} fillOpacity="0.09" stroke={main} strokeOpacity="0.22" />
          {/* Reben & Meterai Sijil Geran */}
          <path d="M19 27 L16 37 L21.5 34.5 L24 37 V28" fill={gold} fillOpacity="0.85" />
          <path d="M29 27 L32 37 L26.5 34.5 L24 37 V28" fill={main} fillOpacity="0.85" />
          <circle cx="24" cy="21" r="9.5" fill={main} fillOpacity="0.16" stroke={main} strokeWidth="2" />
          <circle cx="24" cy="21" r="6" fill={gold} fillOpacity="0.22" stroke={gold} strokeWidth="1.4" />
          <path d="M20.8 21.2 L23 23.4 L27.5 18.8" stroke={main} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    }

    case 'review': {
      const c1 = '#C26D2E';
      const c2 = '#647A68';
      return (
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" className={`w-10 h-10 shrink-0 ${className}`}>
          <rect x="4" y="6" width="40" height="36" rx="10" fill={c1} fillOpacity="0.09" stroke={c1} strokeOpacity="0.22" />
          {/* Papan Klip Semakan & Kanta Pembesar */}
          <rect x="13" y="13" width="18" height="23" rx="3.5" fill="#FFFFFF" fillOpacity="0.85" stroke={c1} strokeWidth="1.6" />
          <rect x="18" y="10.5" width="8" height="4" rx="1.5" fill={c2} />
          <line x1="17" y1="20" x2="25" y2="20" stroke={c1} strokeWidth="1.8" strokeLinecap="round" />
          <line x1="17" y1="25" x2="23" y2="25" stroke={c2} strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="30" cy="28" r="5.5" fill="#FFFBEB" stroke={c2} strokeWidth="2" />
          <line x1="34" y1="32" x2="37.5" y2="35.5" stroke={c1} strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    }

    case 'mentor': {
      const main = role === 'belia' ? '#059669' : '#2563EB';
      const sub = role === 'belia' ? '#D97706' : '#0D9488';
      return (
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" className={`w-10 h-10 shrink-0 ${className}`}>
          <rect x="4" y="6" width="40" height="36" rx="10" fill={main} fillOpacity="0.08" stroke={main} strokeOpacity="0.22" />
          {/* Duo Konsultasi Mentor & Usahawan Di Meja */}
          <circle cx="17.5" cy="18.5" r="4" fill={main} />
          <path d="M11 30 C11 25.5, 24 25.5, 24 30" fill={main} fillOpacity="0.88" />
          <circle cx="30.5" cy="19.5" r="3.5" fill={sub} />
          <path d="M24.5 30 C24.5 26, 36.5 26, 36.5 30" fill={sub} fillOpacity="0.88" />
          <rect x="10" y="30" width="28" height="3.2" rx="1.5" fill={main} fillOpacity="0.72" />
          <path d="M20 13.5 C22.5 11.5, 25.5 11.5, 28 13.5" stroke={sub} strokeWidth="1.8" strokeLinecap="round" className={reduced ? '' : 'animate-svg-node-pulse'} />
        </svg>
      );
    }

    case 'sessions': {
      const main = '#2563EB';
      const sub = '#0D9488';
      return (
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" className={`w-10 h-10 shrink-0 ${className}`}>
          <rect x="4" y="6" width="40" height="36" rx="10" fill={main} fillOpacity="0.08" stroke={main} strokeOpacity="0.22" />
          {/* Kalendar Janji Temu & Lencana Jam */}
          <rect x="11" y="14" width="21" height="19" rx="3.5" fill="#FFFFFF" fillOpacity="0.86" stroke={main} strokeWidth="1.7" />
          <line x1="11" y1="20" x2="32" y2="20" stroke={main} strokeWidth="1.6" />
          <line x1="16.5" y1="11.5" x2="16.5" y2="15.5" stroke={sub} strokeWidth="2" strokeLinecap="round" />
          <line x1="26.5" y1="11.5" x2="26.5" y2="15.5" stroke={sub} strokeWidth="2" strokeLinecap="round" />
          <circle cx="32" cy="30" r="6" fill={sub} stroke="#FFFFFF" strokeWidth="1.4" />
          <path d="M32 27.2 V30 L34 31.2" stroke="#FFFFFF" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    }

    case 'notes': {
      const main = palette.primary;
      const sub = palette.secondary;
      return (
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" className={`w-10 h-10 shrink-0 ${className}`}>
          <rect x="4" y="6" width="40" height="36" rx="10" fill={main} fillOpacity="0.08" stroke={main} strokeOpacity="0.22" />
          {/* Buku Log Berlingkar & Pena */}
          <rect x="13" y="12" width="19" height="24" rx="3.5" fill="#FFFFFF" fillOpacity="0.86" stroke={main} strokeWidth="1.7" />
          <line x1="11.5" y1="17" x2="14.5" y2="17" stroke={sub} strokeWidth="2" strokeLinecap="round" />
          <line x1="11.5" y1="23" x2="14.5" y2="23" stroke={sub} strokeWidth="2" strokeLinecap="round" />
          <line x1="11.5" y1="29" x2="14.5" y2="29" stroke={sub} strokeWidth="2" strokeLinecap="round" />
          <line x1="18" y1="19" x2="27" y2="19" stroke={main} strokeWidth="1.8" strokeLinecap="round" />
          <line x1="18" y1="24" x2="25" y2="24" stroke={main} strokeOpacity="0.55" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M29 31 L36.5 18 L39 19.6 L31.5 32.6 L28.5 33.4 Z" fill={sub} />
        </svg>
      );
    }

    case 'community':
    default: {
      const main = palette.primary;
      const sub = palette.secondary;
      return (
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" className={`w-10 h-10 shrink-0 ${className}`}>
          <rect x="4" y="6" width="40" height="36" rx="10" fill={main} fillOpacity="0.08" stroke={main} strokeOpacity="0.22" />
          {/* Tiga Nod Rangkaian Komuniti Niaga */}
          <line x1="24" y1="15.5" x2="15" y2="30.5" stroke={main} strokeWidth="1.9" strokeLinecap="round" />
          <line x1="24" y1="15.5" x2="33" y2="30.5" stroke={sub} strokeWidth="1.9" strokeLinecap="round" />
          <line x1="15" y1="30.5" x2="33" y2="30.5" stroke={main} strokeOpacity="0.5" strokeWidth="1.7" strokeDasharray="3 3" />
          <circle cx="24" cy="15.5" r="4.5" fill={main} />
          <circle cx="15" cy="30.5" r="4" fill={sub} />
          <circle cx="33" cy="30.5" r="4" fill={main} fillOpacity="0.82" className={reduced ? '' : 'animate-svg-node-pulse'} />
        </svg>
      );
    }
  }
};

export function inferMetricVisualKind(id: string): MetricVisualKind {
  const key = id.toLowerCase();
  if (key.includes('rent')) return 'rent';
  if (key.includes('sales')) return 'sales';
  if (key.includes('space') || key.includes('kiosk')) return 'kiosk';
  if (key.includes('review')) return 'review';
  if (key.includes('support') || key.includes('endorsement') || key.includes('grant')) return 'grant';
  if (key.includes('session')) return 'sessions';
  if (key.includes('note') || key.includes('log')) return 'notes';
  if (key.includes('community')) return 'community';
  return 'mentor';
}

/* ============================================================================
 * 3. LAYERED EMPTY STATE SVG ILLUSTRATION
 * ============================================================================ */
export const EmptyStateSvgArtwork: React.FC<{
  variant: EmptyStateVariant;
  role?: DashboardRole;
  className?: string;
}> = ({ variant, role = 'belia', className = '' }) => {
  const uid = useId().replace(/:/g, '');
  const reduced = usePrefersReducedMotion();
  const palette = ROLE_PALETTES[role];

  return (
    <svg
      viewBox="0 0 180 112"
      fill="none"
      aria-hidden="true"
      className={`w-36 h-[90px] mx-auto select-none ${className}`}
    >
      <defs>
        <radialGradient id={`empty-sun-${uid}`} cx="50%" cy="55%" r="55%">
          <stop offset="0%" stopColor={palette.secondarySoft} stopOpacity="0.28" />
          <stop offset="100%" stopColor={palette.primary} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Pancaran Latar Lembut */}
      <ellipse cx="90" cy="64" rx="78" ry="44" fill={`url(#empty-sun-${uid})`} />
      <line x1="22" y1="94" x2="158" y2="94" stroke={palette.primary} strokeOpacity="0.22" strokeWidth="1.5" strokeLinecap="round" />

      {variant === 'ledger' && (
        <g>
          {/* Buku Lejar Terbuka */}
          <path d="M36 42 L88 48 V88 L36 82 Z" fill="#FFFFFF" fillOpacity="0.92" stroke={palette.primary} strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M140 42 L88 48 V88 L140 82 Z" fill="#F8FAFC" fillOpacity="0.92" stroke={palette.primary} strokeWidth="1.6" strokeLinejoin="round" />
          <line x1="46" y1="54" x2="78" y2="58" stroke={palette.primary} strokeOpacity="0.55" strokeWidth="2" strokeLinecap="round" />
          <line x1="46" y1="63" x2="78" y2="67" stroke={palette.primary} strokeOpacity="0.35" strokeWidth="2" strokeLinecap="round" />
          <line x1="46" y1="72" x2="70" y2="75" stroke={palette.primary} strokeOpacity="0.35" strokeWidth="2" strokeLinecap="round" />
          {/* Lengkung aliran hidup pada halaman kanan */}
          <path
            d="M98 74 L108 66 L118 70 L132 54"
            stroke={palette.secondary}
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M98 74 L108 66 L118 70 L132 54"
            stroke="#FFFFFF"
            strokeWidth="1.6"
            strokeDasharray="6 8"
            className={reduced ? '' : 'animate-svg-dash'}
          />
          <circle cx="132" cy="54" r="3.2" fill={palette.secondary} className={reduced ? '' : 'animate-svg-node-pulse'} />
        </g>
      )}

      {variant === 'kiosk' && (
        <g className={reduced ? '' : 'animate-float-gentle'}>
          <path d="M58 40 L64 28 H116 L122 40 Z" fill={palette.primary} />
          <rect x="62" y="40" width="56" height="50" rx="3" fill="#FFFFFF" fillOpacity="0.9" stroke={palette.primary} strokeWidth="1.6" />
          <rect x="62" y="64" width="56" height="26" fill={palette.secondary} fillOpacity="0.86" />
          <line x1="75" y1="40" x2="75" y2="64" stroke={palette.secondary} strokeWidth="2" />
          <line x1="105" y1="40" x2="105" y2="64" stroke={palette.secondary} strokeWidth="2" />
          <circle cx="128" cy="24" r="4" fill={palette.secondarySoft} className={reduced ? '' : 'animate-svg-node-pulse'} />
        </g>
      )}

      {variant === 'support' && (
        <g>
          <circle cx="90" cy="56" r="30" stroke={palette.primary} strokeOpacity="0.28" strokeWidth="1.8" strokeDasharray="5 4" className={reduced ? '' : 'animate-svg-orbit-slow'} />
          <path
            d="M90 30 L112 38 V54 C112 68 102 77 90 83 C78 77 68 68 68 54 V38 Z"
            fill={palette.primary}
            fillOpacity="0.16"
            stroke={palette.primary}
            strokeWidth="2"
          />
          <path d="M81 56 L87 62 L100 48" stroke={palette.secondary} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}

      {variant === 'documents' && (
        <g>
          <rect x="52" y="28" width="56" height="62" rx="6" fill="#FFFFFF" fillOpacity="0.92" stroke={palette.primary} strokeWidth="1.6" />
          <rect x="64" y="22" width="58" height="64" rx="6" fill="#F8FAFC" fillOpacity="0.95" stroke={palette.secondary} strokeWidth="1.6" />
          <line x1="74" y1="38" x2="110" y2="38" stroke={palette.primary} strokeWidth="2.2" strokeLinecap="round" />
          <line x1="74" y1="48" x2="104" y2="48" stroke={palette.primary} strokeOpacity="0.45" strokeWidth="2" strokeLinecap="round" />
          <line x1="74" y1="58" x2="96" y2="58" stroke={palette.primary} strokeOpacity="0.45" strokeWidth="2" strokeLinecap="round" />
          <circle cx="112" cy="72" r="10" fill={palette.primary} />
          <path d="M107.5 72 L110.8 75.2 L117 69" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}

      {variant === 'grant' && (
        <g className={reduced ? '' : 'animate-float-gentle'}>
          <path d="M68 28 H112 V42 C112 56 102 65 90 67 C78 65 68 56 68 42 Z" fill={palette.primary} fillOpacity="0.16" stroke={palette.primary} strokeWidth="2" strokeLinejoin="round" />
          <path d="M68 33 H58 C56 42 60 49 68 50" stroke={palette.secondary} strokeWidth="2" strokeLinecap="round" />
          <path d="M112 33 H122 C124 42 120 49 112 50" stroke={palette.secondary} strokeWidth="2" strokeLinecap="round" />
          <line x1="90" y1="67" x2="90" y2="80" stroke={palette.primary} strokeWidth="2.4" />
          <rect x="74" y="80" width="32" height="8" rx="3" fill={palette.secondary} />
          <circle cx="90" cy="46" r="6" fill={palette.secondary} />
        </g>
      )}

      {variant === 'community' && (
        <g>
          <rect x="42" y="30" width="56" height="36" rx="8" fill={palette.primary} fillOpacity="0.16" stroke={palette.primary} strokeWidth="1.8" />
          <rect x="82" y="48" width="56" height="36" rx="8" fill={palette.secondary} fillOpacity="0.18" stroke={palette.secondary} strokeWidth="1.8" />
          <line x1="54" y1="44" x2="86" y2="44" stroke={palette.primary} strokeWidth="2" strokeLinecap="round" />
          <line x1="94" y1="62" x2="124" y2="62" stroke={palette.secondary} strokeWidth="2" strokeLinecap="round" />
          <circle cx="136" cy="34" r="3.5" fill={palette.primarySoft} className={reduced ? '' : 'animate-svg-node-pulse'} />
        </g>
      )}
    </svg>
  );
};

/* ============================================================================
 * 3b. HERO LUXURY SILK AURORA & PERIMETER SONGKET HALO (CLEAR CENTER ZONE)
 * ============================================================================ */
export const HeroLuxuryWaveBackdrop: React.FC<{
  isDark: boolean;
  className?: string;
}> = ({ isDark, className = '' }) => {
  const uid = useId().replace(/:/g, '');
  const reduced = usePrefersReducedMotion();

  const emeraldMistA = isDark ? 'rgba(16, 185, 129, 0.24)' : 'rgba(11, 110, 82, 0.14)';
  const emeraldMistB = isDark ? 'rgba(5, 150, 105, 0.16)' : 'rgba(16, 118, 86, 0.08)';
  const goldMistA = isDark ? 'rgba(229, 184, 92, 0.22)' : 'rgba(201, 141, 38, 0.15)';
  const goldMistB = isDark ? 'rgba(243, 206, 122, 0.12)' : 'rgba(180, 123, 25, 0.08)';
  const accentGold = isDark ? '#F5D37E' : '#B47B1E';
  const accentEmerald = isDark ? '#34D399' : '#0B6E52';

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-x-0 top-0 h-[440px] sm:h-[500px] overflow-hidden select-none ${className}`}
    >
      {/* Left Perimeter Silk Aurora Glow (never obscures center text) */}
      <div
        className={`absolute -top-28 -left-[12%] sm:-left-[6%] w-[460px] sm:w-[560px] h-[320px] rounded-full blur-3xl ${
          reduced ? '' : 'animate-hero-aurora-left'
        }`}
        style={{
          background: `radial-gradient(ellipse at 35% 40%, ${emeraldMistA} 0%, ${emeraldMistB} 46%, transparent 74%)`
        }}
      />

      {/* Right Perimeter Songket Gold Aurora Glow */}
      <div
        className={`absolute -top-24 -right-[12%] sm:-right-[5%] w-[440px] sm:w-[540px] h-[300px] rounded-full blur-3xl ${
          reduced ? '' : 'animate-hero-aurora-right'
        }`}
        style={{
          background: `radial-gradient(ellipse at 65% 40%, ${goldMistA} 0%, ${goldMistB} 46%, transparent 74%)`
        }}
      />

      {/* Soft Upper Horizon Rim Wash (Masked clear in center reading corridor) */}
      <div
        className={`absolute inset-x-0 top-0 h-[210px] ${
          reduced ? '' : 'animate-hero-perimeter-breath'
        }`}
        style={{
          background: isDark
            ? 'radial-gradient(ellipse 68% 75% at 50% -15%, rgba(229, 184, 92, 0.12) 0%, rgba(16, 185, 129, 0.08) 42%, transparent 78%)'
            : 'radial-gradient(ellipse 68% 75% at 50% -15%, rgba(201, 141, 38, 0.11) 0%, rgba(11, 110, 82, 0.06) 42%, transparent 78%)'
        }}
      />

      {/* Outer Far-Left Margin Architectural Corner Accent (Desktop only, outside text column) */}
      <svg
        viewBox="0 0 180 180"
        fill="none"
        className={`hidden xl:block absolute top-6 left-4 w-36 h-36 opacity-55 ${
          reduced ? '' : 'animate-hero-perimeter-breath'
        }`}
      >
        <defs>
          <radialGradient id={`corner-l-${uid}`} cx="0%" cy="0%" r="100%">
            <stop offset="0%" stopColor={accentEmerald} stopOpacity="0.28" />
            <stop offset="100%" stopColor={accentEmerald} stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="24" cy="24" r="68" fill={`url(#corner-l-${uid})`} />
        <path
          d="M12 46L46 12M12 68L68 12"
          stroke={accentEmerald}
          strokeOpacity="0.24"
          strokeWidth="1"
          strokeLinecap="round"
        />
        <rect
          x="22"
          y="22"
          width="10"
          height="10"
          transform="rotate(45 27 27)"
          fill={accentGold}
          fillOpacity="0.32"
        />
      </svg>

      {/* Outer Far-Right Margin Architectural Corner Accent (Desktop only, outside text column) */}
      <svg
        viewBox="0 0 180 180"
        fill="none"
        className={`hidden xl:block absolute top-6 right-4 w-36 h-36 opacity-55 ${
          reduced ? '' : 'animate-hero-perimeter-breath'
        }`}
        style={{ animationDelay: '-4s' }}
      >
        <defs>
          <radialGradient id={`corner-r-${uid}`} cx="100%" cy="0%" r="100%">
            <stop offset="0%" stopColor={accentGold} stopOpacity="0.28" />
            <stop offset="100%" stopColor={accentGold} stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="156" cy="24" r="68" fill={`url(#corner-r-${uid})`} />
        <path
          d="M168 46L134 12M168 68L112 12"
          stroke={accentGold}
          strokeOpacity="0.26"
          strokeWidth="1"
          strokeLinecap="round"
        />
        <rect
          x="148"
          y="22"
          width="10"
          height="10"
          transform="rotate(45 153 27)"
          fill={accentEmerald}
          fillOpacity="0.32"
        />
      </svg>
    </div>
  );
};

/* ============================================================================
 * 4. SITE-WIDE SECTION MOTIF SVG ARTWORK (UNIQUE KELANTAN HERITAGE PER SECTOR)
 * ============================================================================ */
export const SectionMotifSvgArtwork: React.FC<{
  variant: SectionMotifVariant;
  className?: string;
}> = ({ variant, className = '' }) => {
  const uid = useId().replace(/:/g, '');
  const reduced = usePrefersReducedMotion();

  // 1. Inisiatif / Facilities: Batik Canting & Pucuk Rebung Organic Scroll
  if (variant === 'batikCanting' || variant === 'ecosystemFlow') {
    return (
      <svg viewBox="0 0 148 92" fill="none" aria-hidden="true" className={`select-none ${className}`}>
        <defs>
          <linearGradient id={`canting-em-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0B6E52" />
            <stop offset="100%" stopColor="#34D399" />
          </linearGradient>
          <linearGradient id={`canting-gd-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#E5B85C" />
            <stop offset="100%" stopColor="#B47B1E" />
          </linearGradient>
        </defs>
        {/* Pucuk Rebung & Flowing Batik Wax Trail */}
        <path
          d="M14 70 C36 70, 44 48, 66 54 C84 59, 90 76, 114 66 C128 60, 134 46, 136 32"
          stroke={`url(#canting-em-${uid})`}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M14 70 C36 70, 44 48, 66 54 C84 59, 90 76, 114 66"
          stroke={`url(#canting-gd-${uid})`}
          strokeWidth="1.8"
          strokeDasharray="7 9"
          strokeLinecap="round"
          className={reduced ? '' : 'animate-svg-dash'}
        />
        {/* Batik leaf curls */}
        <path
          d="M36 62 C30 46, 44 34, 54 44 C60 50, 52 60, 44 56"
          stroke={`url(#canting-em-${uid})`}
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        <path
          d="M78 56 C74 38, 92 28, 102 40 C108 48, 96 58, 88 52"
          stroke={`url(#canting-gd-${uid})`}
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        {/* Sculpted Canting Nib Reservoir */}
        <g transform="translate(84, 14) rotate(-26)" className={reduced ? '' : 'animate-float-gentle'}>
          <path
            d="M8 22 C8 12, 16 6, 26 8 L38 11 L34 25 L20 26 C12 26, 8 25, 8 22 Z"
            fill={`url(#canting-gd-${uid})`}
            fillOpacity="0.22"
            stroke={`url(#canting-gd-${uid})`}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d="M8 22 L0 26 L7 25" stroke={`url(#canting-gd-${uid})`} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M36 16 L54 19" stroke={`url(#canting-em-${uid})`} strokeWidth="2.4" strokeLinecap="round" />
        </g>
        <circle cx="14" cy="70" r="3.4" fill="#34D399" className={reduced ? '' : 'animate-svg-node-pulse'} />
      </svg>
    );
  }

  // 2. Kiosk Belia: Traditional Kelantan Curved Pavilion Roofline & Kekisi Arch
  if (variant === 'gerbangKiosk' || variant === 'kioskNetwork') {
    return (
      <svg viewBox="0 0 148 104" fill="none" aria-hidden="true" className={`select-none ${className}`}>
        <defs>
          <linearGradient id={`gerbang-em-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#10B981" />
            <stop offset="100%" stopColor="#065F46" />
          </linearGradient>
          <linearGradient id={`gerbang-gd-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F3CE7A" />
            <stop offset="100%" stopColor="#B47B1E" />
          </linearGradient>
        </defs>
        {/* Curved Kelantan Timber Eaves Roofline */}
        <path
          d="M16 42 C40 38, 56 26, 74 12 C92 26, 108 38, 132 42 C112 46, 98 44, 74 34 C50 44, 36 46, 16 42 Z"
          fill={`url(#gerbang-em-${uid})`}
          fillOpacity="0.2"
          stroke={`url(#gerbang-gd-${uid})`}
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        <path
          d="M28 45 C50 41, 62 32, 74 22 C86 32, 98 41, 120 45"
          stroke={`url(#gerbang-em-${uid})`}
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        {/* Graceful Archway & Kekisi Lattice Side Bays */}
        <path
          d="M34 46 V86 M114 46 V86 M22 86 H126"
          stroke={`url(#gerbang-em-${uid})`}
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M52 86 V64 C52 51, 96 51, 96 64 V86"
          fill={`url(#gerbang-gd-${uid})`}
          fillOpacity="0.12"
          stroke={`url(#gerbang-gd-${uid})`}
          strokeWidth="2"
        />
        {/* Delicate Kekisi Lattice Cross Lines */}
        <path
          d="M34 56 L52 70 M52 56 L34 70 M96 56 L114 70 M114 56 L96 70"
          stroke={`url(#gerbang-em-${uid})`}
          strokeOpacity="0.55"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        {/* Puncak Finial Spark */}
        <path d="M74 6 V12" stroke={`url(#gerbang-gd-${uid})`} strokeWidth="2" strokeLinecap="round" />
        <circle cx="74" cy="68" r="3" fill="#E5B85C" className={reduced ? '' : 'animate-svg-node-pulse'} />
      </svg>
    );
  }

  // 3. Direktori Usahawan: Iconic Kelantan Wau Bulan Crescent & Wing Filigree
  if (variant === 'wauBulan') {
    return (
      <svg viewBox="0 0 144 112" fill="none" aria-hidden="true" className={`select-none ${className}`}>
        <defs>
          <linearGradient id={`wau-em-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#34D399" />
            <stop offset="100%" stopColor="#0B6E52" />
          </linearGradient>
          <linearGradient id={`wau-gd-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F3CE7A" />
            <stop offset="100%" stopColor="#B47B1E" />
          </linearGradient>
        </defs>
        <g className={reduced ? '' : 'animate-float-gentle'}>
          {/* Central Spine & Crown */}
          <path d="M72 10 V76" stroke={`url(#wau-gd-${uid})`} strokeWidth="2" strokeLinecap="round" />
          <path d="M68 20 L72 10 L76 20" stroke={`url(#wau-gd-${uid})`} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          {/* Sculpted Wau Wings */}
          <path
            d="M72 26 C52 24, 30 32, 16 44 C32 54, 52 56, 72 52 C92 56, 112 54, 128 44 C114 32, 92 24, 72 26 Z"
            fill={`url(#wau-em-${uid})`}
            fillOpacity="0.16"
            stroke={`url(#wau-em-${uid})`}
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          {/* Inner Wing Sobek Filigree Curves */}
          <path
            d="M32 43 C44 37, 56 39, 64 43 M112 43 C100 37, 88 39, 80 43"
            stroke={`url(#wau-gd-${uid})`}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          {/* Crescent Moon Tail (Bulan) */}
          <path
            d="M42 64 C32 82, 46 98, 72 98 C98 98, 112 82, 102 64 C94 78, 84 82, 72 82 C60 82, 50 78, 42 64 Z"
            fill={`url(#wau-gd-${uid})`}
            fillOpacity="0.2"
            stroke={`url(#wau-gd-${uid})`}
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <circle cx="72" cy="64" r="3.4" fill="#E5B85C" className={reduced ? '' : 'animate-svg-node-pulse'} />
        </g>
      </svg>
    );
  }

  // 4. CTA & Pendaftaran: Unboxed Open-Petal Bunga Tanjung & Songket Heritage Medallion
  if (variant === 'bungaTanjung') {
    return (
      <svg viewBox="0 0 88 88" fill="none" aria-hidden="true" className={`select-none ${className}`}>
        <defs>
          <linearGradient id={`tanjung-gd-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F3CE7A" />
            <stop offset="100%" stopColor="#B47B1E" />
          </linearGradient>
          <linearGradient id={`tanjung-em-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#34D399" />
            <stop offset="100%" stopColor="#0B6E52" />
          </linearGradient>
        </defs>
        <g transform="translate(44, 44)" className={reduced ? '' : 'animate-svg-orbit-slow'}>
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <path
              key={deg}
              transform={`rotate(${deg})`}
              d="M0 -10 C6 -20, 7 -30, 0 -36 C-7 -30, -6 -20, 0 -10 Z"
              fill={deg % 90 === 0 ? `url(#tanjung-gd-${uid})` : `url(#tanjung-em-${uid})`}
              fillOpacity="0.2"
              stroke={deg % 90 === 0 ? `url(#tanjung-gd-${uid})` : `url(#tanjung-em-${uid})`}
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
          ))}
        </g>
        <circle cx="44" cy="44" r="9.5" stroke={`url(#tanjung-gd-${uid})`} strokeWidth="1.6" fill={`url(#tanjung-em-${uid})`} fillOpacity="0.22" />
        <circle cx="44" cy="44" r="3.8" fill="#E5B85C" className={reduced ? '' : 'animate-svg-node-pulse'} />
      </svg>
    );
  }

  // 5. Komuniti: Interlocking Kelarai Woven Dialogue Ribbons
  if (variant === 'komunitiKelarai' || variant === 'communityNodes') {
    return (
      <svg viewBox="0 0 136 96" fill="none" aria-hidden="true" className={`select-none ${className}`}>
        <path
          d="M22 48 C22 28, 42 18, 62 28 C78 36, 78 60, 62 68 C42 78, 22 68, 22 48 Z"
          fill="#0B6E52"
          fillOpacity="0.14"
          stroke="#10B981"
          strokeWidth="1.9"
        />
        <path
          d="M114 48 C114 28, 94 18, 74 28 C58 36, 58 60, 74 68 C94 78, 114 68, 114 48 Z"
          fill="#D97706"
          fillOpacity="0.14"
          stroke="#E5B85C"
          strokeWidth="1.9"
        />
        <path
          d="M44 48 C54 38, 82 38, 92 48 C82 58, 54 58, 44 48 Z"
          stroke="#34D399"
          strokeWidth="1.6"
          strokeDasharray="4 4"
          className={reduced ? '' : 'animate-svg-dash'}
        />
        <circle cx="68" cy="48" r="4" fill="#E5B85C" className={reduced ? '' : 'animate-svg-node-pulse'} />
      </svg>
    );
  }

  // 6. UMKHomeFeed: Kelantan Coastal Perahu Kolek Sail & Gentle Wave
  if (variant === 'layarKolek') {
    return (
      <svg viewBox="0 0 140 92" fill="none" aria-hidden="true" className={`select-none ${className}`}>
        <path
          d="M20 68 C44 60, 68 74, 92 66 C108 61, 120 66, 128 68"
          stroke="#10B981"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M26 58 C56 64, 90 64, 116 54 C108 64, 96 68, 70 68 C46 68, 34 64, 26 58 Z"
          fill="#D97706"
          fillOpacity="0.22"
          stroke="#E5B85C"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path
          d="M66 56 C62 38, 66 22, 74 12 C84 26, 94 40, 102 52 C88 54, 76 55, 66 56 Z"
          fill="#059669"
          fillOpacity="0.2"
          stroke="#34D399"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <circle cx="74" cy="12" r="2.6" fill="#E5B85C" className={reduced ? '' : 'animate-svg-node-pulse'} />
      </svg>
    );
  }

  // 7. ProgramsSection: Songket Bunga Bintang 8-Kelopak
  return (
    <svg viewBox="0 0 120 120" fill="none" aria-hidden="true" className={`select-none ${className}`}>
      <defs>
        <linearGradient id={`crest-em-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#059669" />
          <stop offset="100%" stopColor="#065F46" />
        </linearGradient>
        <linearGradient id={`crest-gd-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FBBF24" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
      </defs>
      <g transform="translate(60, 60)" className={reduced ? '' : 'animate-svg-orbit-slow'}>
        <path
          d="M0 -48 Q12 -20 34 -34 Q20 -12 48 0 Q20 12 34 34 Q12 20 0 48 Q-12 20 -34 34 Q-20 12 -48 0 Q-20 -12 -34 -34 Q-12 -20 0 -48 Z"
          fill={`url(#crest-em-${uid})`}
          fillOpacity="0.16"
          stroke={`url(#crest-gd-${uid})`}
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
      </g>
      <g transform="translate(60, 60)" className={reduced ? '' : 'animate-svg-orbit-counter'}>
        <circle cx="0" cy="0" r="22" stroke="#10B981" strokeOpacity="0.55" strokeWidth="1.5" strokeDasharray="5 4" />
      </g>
      <circle cx="60" cy="60" r="9" fill={`url(#crest-gd-${uid})`} fillOpacity="0.9" />
      <circle cx="60" cy="60" r="3.5" fill="#FAF8F3" />
    </svg>
  );
};

/* ============================================================================
 * 5. CALM LAYERED CARD & SECTION HEADER SVG EMBLEMS (SITE-WIDE)
 * ============================================================================ */
export type CardHeaderEmblemKind =
  | 'salesChart'
  | 'walletMix'
  | 'netProfit'
  | 'cashSummary'
  | 'kioskStatus'
  | 'mentorProgress'
  | 'sessionsDone'
  | 'youthAchievement'
  | 'adminStats'
  | 'rentIncome'
  | 'approvalFunnel'
  | 'roleReport'
  | 'communityImpact'
  | 'grantSupport'
  | 'eventsCalendar'
  | 'newsBulletin'
  | 'b2bTrade'
  | 'mentorDirectory'
  | 'settingsGear'
  | 'announcementBell'
  | 'helpdesk'
  | 'inboxAction'
  | 'productCatalog'
  | 'operationsSummary'
  | 'businessProfile';

export const CardHeaderSvgEmblem: React.FC<{
  kind: CardHeaderEmblemKind;
  role?: DashboardRole;
  className?: string;
}> = ({ kind, role = 'belia', className = 'w-9 h-9' }) => {
  const reduced = usePrefersReducedMotion();
  const palette = ROLE_PALETTES[role];
  const primary = palette.primary;
  const secondary = palette.secondary;

  const renderShape = () => {
    switch (kind) {
      case 'salesChart':
        return (
          <>
            <rect x="10" y="22" width="5" height="10" rx="1.8" fill={primary} fillOpacity="0.48" />
            <rect x="17.5" y="16" width="5" height="16" rx="1.8" fill={primary} />
            <rect x="25" y="12" width="5" height="20" rx="1.8" fill={secondary} />
            <path
              d="M11 19 L19 13 L27.5 9.5"
              stroke={secondary}
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeDasharray="4 4"
              className={reduced ? '' : 'animate-svg-dash'}
            />
            <circle cx="27.5" cy="9.5" r="2.2" fill={primary} className={reduced ? '' : 'animate-svg-node-pulse'} />
          </>
        );

      case 'adminStats':
        return (
          <>
            <rect x="10" y="10" width="9" height="9" rx="2.4" fill={primary} fillOpacity="0.82" />
            <rect x="21" y="10" width="9" height="9" rx="2.4" fill={secondary} fillOpacity="0.32" stroke={secondary} strokeWidth="1.4" />
            <rect x="10" y="21" width="9" height="9" rx="2.4" fill={secondary} fillOpacity="0.24" stroke={primary} strokeWidth="1.4" />
            <rect x="21" y="21" width="9" height="9" rx="2.4" fill={secondary} />
            <circle cx="25.5" cy="14.5" r="2" fill={primary} className={reduced ? '' : 'animate-svg-node-pulse'} />
          </>
        );

      case 'mentorProgress':
        return (
          <>
            {/* Tangga pencapaian & bendera puncak */}
            <path d="M10 30 H16 V24 H22 V18 H29 V30" fill={primary} fillOpacity="0.18" stroke={primary} strokeWidth="1.7" strokeLinejoin="round" />
            <line x1="25" y1="18" x2="25" y2="9.5" stroke={secondary} strokeWidth="1.9" strokeLinecap="round" />
            <polygon points="25,9.5 32,12 25,14.8" fill={secondary} />
            <circle cx="13" cy="21" r="1.8" fill={secondary} className={reduced ? '' : 'animate-svg-node-pulse'} />
          </>
        );

      case 'walletMix':
        return (
          <>
            {/* Cincin pecahan dwitona */}
            <circle cx="20" cy="20" r="9.5" stroke={primary} strokeOpacity="0.22" strokeWidth="4" />
            <path d="M20 10.5 A9.5 9.5 0 0 1 29.5 20" stroke={primary} strokeWidth="4" strokeLinecap="round" />
            <path d="M29.5 20 A9.5 9.5 0 1 1 20 10.5" stroke={secondary} strokeWidth="4" strokeLinecap="round" />
            <circle cx="20" cy="20" r="3" fill={primary} className={reduced ? '' : 'animate-svg-node-pulse'} />
          </>
        );

      case 'cashSummary':
        return (
          <>
            {/* 3 bar mendatar perbandingan jualan/belanja/untung */}
            <rect x="10" y="11" width="20" height="4.5" rx="2.2" fill={primary} />
            <rect x="10" y="17.8" width="14" height="4.5" rx="2.2" fill={secondary} />
            <rect x="10" y="24.6" width="17" height="4.5" rx="2.2" fill={primary} fillOpacity="0.58" />
            <circle cx="28.5" cy="26.8" r="2.1" fill={secondary} className={reduced ? '' : 'animate-svg-node-pulse'} />
          </>
        );

      case 'rentIncome':
        return (
          <>
            <rect x="9" y="13" width="22" height="16" rx="4" fill={primary} fillOpacity="0.16" stroke={primary} strokeWidth="1.7" />
            <path d="M11 13 C11 10.8 12.8 9.5 15 9.5 H26 C27.2 9.5 28 10.3 28 11.5 V13" stroke={secondary} strokeWidth="1.7" strokeLinecap="round" />
            <rect x="21" y="18.5" width="11" height="6" rx="2.5" fill={secondary} />
            <circle cx="24.5" cy="21.5" r="1.4" fill="#FFFFFF" className={reduced ? '' : 'animate-svg-node-pulse'} />
          </>
        );

      case 'netProfit':
        return (
          <>
            <path d="M9 28 L16 20 L22 23 L30 12" stroke={primary} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M9 28 L16 20 L22 23 L30 12" stroke={secondary} strokeWidth="1.8" strokeDasharray="5 6" strokeLinecap="round" className={reduced ? '' : 'animate-svg-dash'} />
            <polyline points="24,12 30,12 30,18" stroke={secondary} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="30" cy="12" r="2.2" fill={secondary} className={reduced ? '' : 'animate-svg-node-pulse'} />
          </>
        );

      case 'communityImpact':
        return (
          <>
            {/* Gelombang impak sepusat & nod teras */}
            <circle cx="20" cy="20" r="11" stroke={primary} strokeOpacity="0.3" strokeWidth="1.4" strokeDasharray="4 4" className={reduced ? '' : 'animate-svg-orbit-slow'} />
            <circle cx="20" cy="20" r="6.8" fill={secondary} fillOpacity="0.18" stroke={secondary} strokeWidth="1.6" />
            <polygon points="20,15.2 24.5,20 20,24.8 15.5,20" fill={primary} />
            <circle cx="29.5" cy="11.5" r="2" fill={secondary} className={reduced ? '' : 'animate-svg-node-pulse'} />
          </>
        );

      case 'kioskStatus':
        return (
          <>
            <path d="M10 17 L13 11 H27 L30 17 Z" fill={primary} />
            <rect x="11.5" y="17" width="17" height="12" rx="1.8" fill="#FFFFFF" fillOpacity="0.88" stroke={primary} strokeWidth="1.5" />
            <rect x="11.5" y="23" width="17" height="6" fill={secondary} fillOpacity="0.86" />
            <circle cx="28.5" cy="11.5" r="2.2" fill={secondary} className={reduced ? '' : 'animate-svg-node-pulse'} />
          </>
        );

      case 'grantSupport':
        return (
          <>
            <path
              d="M20 9.5 L29 13 V20 C29 25.5 25.2 29.4 20 31.5 C14.8 29.4 11 25.5 11 20 V13 Z"
              fill={primary}
              fillOpacity="0.18"
              stroke={primary}
              strokeWidth="1.7"
              strokeLinejoin="round"
            />
            <path d="M15.8 20.2 L18.8 23.2 L24.6 17" stroke={secondary} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="28" cy="12" r="2" fill={secondary} className={reduced ? '' : 'animate-svg-node-pulse'} />
          </>
        );

      case 'approvalFunnel':
        return (
          <>
            {/* Corong kelulusan bertingkat */}
            <polygon points="10,11 30,11 26.5,16.5 13.5,16.5" fill={primary} fillOpacity="0.86" />
            <polygon points="14,18.5 26,18.5 23.2,23.8 16.8,23.8" fill={secondary} fillOpacity="0.88" />
            <rect x="17.8" y="25.8" width="4.4" height="5" rx="1.5" fill={primary} />
            <circle cx="29" cy="27" r="2.1" fill={secondary} className={reduced ? '' : 'animate-svg-node-pulse'} />
          </>
        );

      case 'sessionsDone':
        return (
          <>
            {/* Jam randik sesi selesai */}
            <line x1="17" y1="9" x2="23" y2="9" stroke={secondary} strokeWidth="2" strokeLinecap="round" />
            <circle cx="20" cy="21" r="9.5" fill={primary} fillOpacity="0.14" stroke={primary} strokeWidth="1.7" />
            <path d="M16 21.2 L18.8 24 L24.6 17.8" stroke={secondary} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </>
        );

      case 'inboxAction':
        return (
          <>
            {/* Dulang peti tindakan segera */}
            <path d="M10.5 21 H16 L17.8 24 H22.2 L24 21 H29.5 V29 H10.5 Z" fill={primary} fillOpacity="0.2" stroke={primary} strokeWidth="1.7" strokeLinejoin="round" />
            <rect x="13.5" y="10.5" width="13" height="8" rx="2" fill="#FFFFFF" fillOpacity="0.9" stroke={secondary} strokeWidth="1.5" />
            <line x1="16.5" y1="14.5" x2="23.5" y2="14.5" stroke={primary} strokeWidth="1.7" strokeLinecap="round" />
            <circle cx="29" cy="12" r="2.2" fill={secondary} className={reduced ? '' : 'animate-svg-node-pulse'} />
          </>
        );

      case 'youthAchievement':
        return (
          <>
            {/* Trofi pencapaian belia */}
            <path d="M14 11 H26 V17 C26 20.8 23.4 23.2 20 23.8 C16.6 23.2 14 20.8 14 17 Z" fill={primary} fillOpacity="0.22" stroke={primary} strokeWidth="1.7" strokeLinejoin="round" />
            <path d="M14 13 H11 C10.4 16 11.6 18 14 18.4" stroke={secondary} strokeWidth="1.5" strokeLinecap="round" />
            <path d="M26 13 H29 C29.6 16 28.4 18 26 18.4" stroke={secondary} strokeWidth="1.5" strokeLinecap="round" />
            <line x1="20" y1="23.8" x2="20" y2="27.5" stroke={primary} strokeWidth="1.9" />
            <rect x="15" y="27.5" width="10" height="3" rx="1.5" fill={secondary} />
          </>
        );

      case 'mentorDirectory':
        return (
          <>
            <circle cx="16.5" cy="16" r="4.2" fill={primary} />
            <path d="M9.5 28.5 C9.5 23.8 23.5 23.8 23.5 28.5" fill={primary} fillOpacity="0.88" />
            <circle cx="25.5" cy="17.2" r="3.2" fill={secondary} />
            <path d="M21 28.5 C21 24.8 30 24.8 30 28.5" fill={secondary} fillOpacity="0.88" />
            <circle cx="28.5" cy="11.5" r="2" fill={secondary} className={reduced ? '' : 'animate-svg-node-pulse'} />
          </>
        );

      case 'roleReport':
        return (
          <>
            {/* Fail laporan berindeks */}
            <path d="M10 13 C10 11.3 11.3 10 13 10 H18 L20.2 12.8 H28 C29.1 12.8 30 13.7 30 14.8 V28 C30 29.1 29.1 30 28 30 H12 C10.9 30 10 29.1 10 28 Z" fill={primary} fillOpacity="0.16" stroke={primary} strokeWidth="1.7" strokeLinejoin="round" />
            <line x1="14" y1="19" x2="26" y2="19" stroke={primary} strokeWidth="1.9" strokeLinecap="round" />
            <line x1="14" y1="24" x2="22" y2="24" stroke={secondary} strokeWidth="1.9" strokeLinecap="round" />
            <circle cx="26.5" cy="24" r="2" fill={secondary} className={reduced ? '' : 'animate-svg-node-pulse'} />
          </>
        );

      case 'newsBulletin':
        return (
          <>
            {/* Buletin akhbar dua lajur */}
            <rect x="10" y="11" width="20" height="18" rx="3" fill={primary} fillOpacity="0.12" stroke={primary} strokeWidth="1.7" />
            <rect x="13" y="14" width="14" height="3.2" rx="1" fill={secondary} />
            <rect x="13" y="19.5" width="6.5" height="6" rx="1.2" fill={primary} fillOpacity="0.55" />
            <line x1="21.5" y1="20.5" x2="27" y2="20.5" stroke={primary} strokeWidth="1.7" strokeLinecap="round" />
            <line x1="21.5" y1="24.2" x2="26" y2="24.2" stroke={secondary} strokeWidth="1.7" strokeLinecap="round" />
          </>
        );

      case 'eventsCalendar':
        return (
          <>
            <rect x="10.5" y="12" width="19" height="17" rx="3.5" fill={primary} fillOpacity="0.14" stroke={primary} strokeWidth="1.7" />
            <line x1="10.5" y1="17.5" x2="29.5" y2="17.5" stroke={primary} strokeWidth="1.5" />
            <line x1="15" y1="9.5" x2="15" y2="13.5" stroke={secondary} strokeWidth="2" strokeLinecap="round" />
            <line x1="25" y1="9.5" x2="25" y2="13.5" stroke={secondary} strokeWidth="2" strokeLinecap="round" />
            <circle cx="20" cy="23.2" r="2.5" fill={secondary} className={reduced ? '' : 'animate-svg-node-pulse'} />
          </>
        );

      case 'b2bTrade':
        return (
          <>
            <polygon points="20,10 29,15 20,20 11,15" fill={primary} fillOpacity="0.86" />
            <polygon points="20,20 29,15 29,25 20,30" fill={secondary} />
            <polygon points="20,20 11,15 11,25 20,30" fill={primary} />
            <circle cx="28" cy="11.5" r="2" fill={secondary} className={reduced ? '' : 'animate-svg-node-pulse'} />
          </>
        );

      case 'productCatalog':
        return (
          <>
            {/* Tag produk & susunan stok */}
            <path d="M12 12 H21.5 L29.5 20 L20 29.5 L12 21.5 Z" fill={primary} fillOpacity="0.18" stroke={primary} strokeWidth="1.7" strokeLinejoin="round" />
            <circle cx="16.5" cy="16.5" r="2.1" fill={secondary} />
            <circle cx="26.5" cy="26.5" r="3" fill={secondary} fillOpacity="0.9" className={reduced ? '' : 'animate-svg-node-pulse'} />
          </>
        );

      case 'operationsSummary':
        return (
          <>
            {/* Kawalan operasi & pelaras */}
            <line x1="11" y1="14.5" x2="29" y2="14.5" stroke={primary} strokeWidth="1.9" strokeLinecap="round" />
            <circle cx="17" cy="14.5" r="2.8" fill={secondary} />
            <line x1="11" y1="20.5" x2="29" y2="20.5" stroke={primary} strokeOpacity="0.6" strokeWidth="1.9" strokeLinecap="round" />
            <circle cx="24" cy="20.5" r="2.8" fill={primary} />
            <line x1="11" y1="26.5" x2="29" y2="26.5" stroke={secondary} strokeWidth="1.9" strokeLinecap="round" />
            <circle cx="15" cy="26.5" r="2.8" fill={secondary} className={reduced ? '' : 'animate-svg-node-pulse'} />
          </>
        );

      case 'businessProfile':
        return (
          <>
            {/* Kad identiti & lencana perniagaan */}
            <rect x="9.5" y="11.5" width="21" height="17" rx="3.2" fill={primary} fillOpacity="0.14" stroke={primary} strokeWidth="1.7" />
            <circle cx="16" cy="18.5" r="2.6" fill={secondary} />
            <path d="M12.5 25 C12.5 22.8 19.5 22.8 19.5 25" fill={secondary} />
            <line x1="21.5" y1="17.5" x2="27.5" y2="17.5" stroke={primary} strokeWidth="1.9" strokeLinecap="round" />
            <line x1="21.5" y1="22.5" x2="26.5" y2="22.5" stroke={secondary} strokeWidth="1.9" strokeLinecap="round" />
          </>
        );

      case 'announcementBell':
        return (
          <>
            <path d="M20 10.5 C15.8 10.5 13.5 13.4 13.5 17.5 V22.5 L11.2 25 H28.8 L26.5 22.5 V17.5 C26.5 13.4 24.2 10.5 20 10.5 Z" fill={primary} fillOpacity="0.2" stroke={primary} strokeWidth="1.7" strokeLinejoin="round" />
            <circle cx="20" cy="27.2" r="2" fill={secondary} />
            <circle cx="27.5" cy="12" r="2.2" fill={secondary} className={reduced ? '' : 'animate-svg-node-pulse'} />
          </>
        );

      case 'helpdesk':
        return (
          <>
            <path d="M12 22 V19 C12 14.6 15.6 11 20 11 C24.4 11 28 14.6 28 19 V22" stroke={primary} strokeWidth="2" strokeLinecap="round" />
            <rect x="10.5" y="20" width="4" height="7" rx="1.8" fill={secondary} />
            <rect x="25.5" y="20" width="4" height="7" rx="1.8" fill={secondary} />
            <path d="M26 27.5 C24.5 29.5 22.2 30 20 30" stroke={primary} strokeWidth="1.8" strokeLinecap="round" />
            <circle cx="20" cy="30" r="1.8" fill={primary} className={reduced ? '' : 'animate-svg-node-pulse'} />
          </>
        );

      case 'settingsGear':
      default:
        return (
          <>
            <circle cx="20" cy="20" r="8.5" stroke={primary} strokeWidth="1.8" strokeDasharray="4 3" className={reduced ? '' : 'animate-svg-orbit-slow'} />
            <circle cx="20" cy="20" r="4" fill={secondary} />
          </>
        );
    }
  };

  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 select-none ${className}`}
    >
      <rect
        x="2"
        y="2"
        width="36"
        height="36"
        rx="10"
        fill={primary}
        fillOpacity="0.09"
        stroke={primary}
        strokeOpacity="0.22"
        strokeWidth="1.2"
      />
      {renderShape()}
    </svg>
  );
};
