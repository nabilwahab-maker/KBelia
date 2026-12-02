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
  | 'communityNodes';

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
            <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            {!reduced && (
              <animateTransform
                attributeName="gradientTransform"
                type="translate"
                from="-1 0"
                to="2 0"
                dur="3.6s"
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
          <linearGradient id={`mentor-ring-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#0D9488" />
          </linearGradient>
          <linearGradient id={`mentor-shield-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3B82F6" />
            <stop offset="100%" stopColor="#0F766E" />
          </linearGradient>
        </defs>

        {/* Lapisan 1: Arka Orbit Bimbingan Sepusat */}
        <g transform="translate(178, 84)">
          <ellipse cx="0" cy="14" rx="112" ry="44" stroke="#2563EB" strokeOpacity="0.22" strokeWidth="2" />
          <ellipse
            cx="0"
            cy="14"
            rx="112"
            ry="44"
            stroke="#38BDF8"
            strokeOpacity="0.72"
            strokeWidth="2.2"
            strokeDasharray="18 20"
            className={reduced ? '' : 'animate-svg-dash'}
          />
          <ellipse cx="0" cy="4" rx="82" ry="30" stroke="#0D9488" strokeOpacity="0.34" strokeWidth="1.8" />
          <ellipse
            cx="0"
            cy="4"
            rx="82"
            ry="30"
            stroke="#2DD4BF"
            strokeOpacity="0.88"
            strokeWidth="2"
            strokeDasharray="12 16"
            className={reduced ? '' : 'animate-svg-dash'}
          />
        </g>

        {/* Lapisan 2: Garisan Konstelasi Mentor - Belia */}
        <path
          d="M54 112 Q112 48 178 72 T294 94"
          stroke={`url(#mentor-ring-${uid})`}
          strokeWidth="2.2"
          strokeOpacity="0.45"
          fill="none"
        />
        <path
          d="M54 112 Q112 48 178 72 T294 94"
          stroke="#60A5FA"
          strokeWidth="2"
          strokeDasharray="8 12"
          strokeLinecap="round"
          className={reduced ? '' : 'animate-svg-dash'}
        />

        {/* Lapisan 3: Teras Mentor & Usahawan Belia */}
        <g transform="translate(178, 72)" className={reduced ? '' : 'animate-float-gentle'}>
          <circle cx="0" cy="0" r="26" fill={palette.glow} />
          <circle cx="0" cy="0" r="21" fill={`url(#mentor-ring-${uid})`} stroke="#BFDBFE" strokeOpacity="0.6" strokeWidth="1.5" />
          {/* Siluet Mentor (kiri) & Belia (kanan) */}
          <circle cx="-5" cy="-5" r="5" fill="#FFFFFF" />
          <path d="M-13 11 C-13 4, 3 4, 3 11" fill="#FFFFFF" />
          <circle cx="7" cy="-2" r="4" fill="#99F6E4" />
          <path d="M1 11 C1 6, 13 6, 13 11" fill="#99F6E4" />
        </g>

        {/* Lapisan 4: Nod Usahawan Sekitar Orbit */}
        <g>
          <circle cx="76" cy="92" r="8" fill="#1D4ED8" stroke="#DBEAFE" strokeWidth="1.6" />
          <circle cx="76" cy="92" r="3" fill="#FFFFFF" className={reduced ? '' : 'animate-svg-node-pulse'} />

          <circle cx="114" cy="48" r="7" fill="#0D9488" stroke="#CCFBF1" strokeWidth="1.6" />
          <circle cx="114" cy="48" r="2.6" fill="#FFFFFF" className={reduced ? '' : 'animate-svg-node-pulse'} />

          <circle cx="248" cy="52" r="7.5" fill="#2563EB" stroke="#DBEAFE" strokeWidth="1.6" />
          <circle cx="248" cy="52" r="2.8" fill="#FFFFFF" className={reduced ? '' : 'animate-svg-node-pulse'} />

          <circle cx="286" cy="96" r="8" fill="#0F766E" stroke="#99F6E4" strokeWidth="1.6" />
          <circle cx="286" cy="96" r="3" fill="#FFFFFF" className={reduced ? '' : 'animate-svg-node-pulse'} />
        </g>

        {/* Lapisan 5: Perisai Pengesahan Sokongan Geran */}
        <g transform="translate(306, 22)" className={reduced ? '' : 'animate-float-gentle-alt'}>
          <path
            d="M18 0 L34 6 V19 C34 29 26 36 18 40 C10 36 2 29 2 19 V6 Z"
            fill={`url(#mentor-shield-${uid})`}
            stroke="#93C5FD"
            strokeWidth="1.4"
          />
          <path
            d="M11 20 L16 25 L26 14"
            stroke="#FFFFFF"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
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
    case 'sales':
    case 'rent': {
      const c1 = kind === 'rent' ? '#C26D2E' : '#059669';
      const c2 = kind === 'rent' ? '#EA9D66' : '#34D399';
      return (
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" className={`w-10 h-10 shrink-0 ${className}`}>
          <defs>
            <linearGradient id={`m-sales-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={c1} stopOpacity="0.32" />
              <stop offset="100%" stopColor={c1} stopOpacity="0.02" />
            </linearGradient>
          </defs>
          <rect x="4" y="6" width="40" height="36" rx="10" fill={c1} fillOpacity="0.08" stroke={c1} strokeOpacity="0.22" />
          <path d="M9 34 L17 26 L24 30 L34 16 L39 19 L39 36 L9 36 Z" fill={`url(#m-sales-${uid})`} />
          <path d="M9 34 L17 26 L24 30 L34 16 L39 19" stroke={c1} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path
            d="M9 34 L17 26 L24 30 L34 16 L39 19"
            stroke={c2}
            strokeWidth="2.2"
            strokeDasharray="6 8"
            strokeLinecap="round"
            className={reduced ? '' : 'animate-svg-dash'}
          />
          <circle cx="34" cy="16" r="3" fill={c2} stroke={c1} strokeWidth="1.5" className={reduced ? '' : 'animate-svg-node-pulse'} />
        </svg>
      );
    }

    case 'kiosk': {
      const roof = role === 'admin' ? '#647A68' : '#059669';
      const body = '#D97706';
      return (
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" className={`w-10 h-10 shrink-0 ${className}`}>
          <rect x="4" y="6" width="40" height="36" rx="10" fill={body} fillOpacity="0.09" stroke={body} strokeOpacity="0.24" />
          {/* Lapisan bumbung kiosk */}
          <path d="M11 19 L15 12 H33 L37 19 Z" fill={roof} />
          <path d="M13 19 H35 V34 H13 Z" fill="#FEF3C7" stroke={body} strokeWidth="1.5" />
          <rect x="13" y="25" width="22" height="9" fill={body} fillOpacity="0.88" />
          <line x1="18" y1="19" x2="18" y2="25" stroke={body} strokeWidth="1.6" />
          <line x1="30" y1="19" x2="30" y2="25" stroke={body} strokeWidth="1.6" />
          <circle cx="34" cy="13" r="2.6" fill="#10B981" className={reduced ? '' : 'animate-svg-node-pulse'} />
        </svg>
      );
    }

    case 'grant':
    case 'review': {
      const shieldMain = kind === 'review' ? '#C26D2E' : '#0D9488';
      const shieldAccent = kind === 'review' ? '#F59E0B' : '#34D399';
      return (
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" className={`w-10 h-10 shrink-0 ${className}`}>
          <rect x="4" y="6" width="40" height="36" rx="10" fill={shieldMain} fillOpacity="0.09" stroke={shieldMain} strokeOpacity="0.22" />
          <path
            d="M24 11 L35 15 V23.5 C35 30.2 30.2 34.8 24 37.5 C17.8 34.8 13 30.2 13 23.5 V15 Z"
            fill={shieldMain}
            fillOpacity="0.18"
            stroke={shieldMain}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M19 24 L22.5 27.5 L29.5 20"
            stroke={shieldAccent}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="34" cy="14" r="2.2" fill={shieldAccent} className={reduced ? '' : 'animate-svg-node-pulse'} />
        </svg>
      );
    }

    case 'mentor':
    case 'sessions': {
      const orbitColor = role === 'belia' ? '#059669' : '#2563EB';
      const nodeColor = '#0D9488';
      return (
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" className={`w-10 h-10 shrink-0 ${className}`}>
          <rect x="4" y="6" width="40" height="36" rx="10" fill={orbitColor} fillOpacity="0.08" stroke={orbitColor} strokeOpacity="0.22" />
          <circle cx="24" cy="24" r="11" stroke={orbitColor} strokeOpacity="0.35" strokeWidth="1.6" strokeDasharray="4 4" className={reduced ? '' : 'animate-svg-orbit-slow'} />
          <circle cx="24" cy="24" r="5" fill={orbitColor} />
          <circle cx="24" cy="13" r="2.5" fill={nodeColor} className={reduced ? '' : 'animate-svg-node-pulse'} />
          <circle cx="33.5" cy="29.5" r="2.5" fill={nodeColor} />
          <circle cx="14.5" cy="29.5" r="2.5" fill={orbitColor} />
        </svg>
      );
    }

    case 'notes':
    case 'community':
    default: {
      const strokeMain = palette.primary;
      const strokeSub = palette.secondary;
      return (
        <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" className={`w-10 h-10 shrink-0 ${className}`}>
          <rect x="4" y="6" width="40" height="36" rx="10" fill={strokeMain} fillOpacity="0.08" stroke={strokeMain} strokeOpacity="0.22" />
          <rect x="13" y="13" width="22" height="22" rx="5" fill="#FFFFFF" fillOpacity="0.7" stroke={strokeMain} strokeWidth="1.8" />
          <line x1="18" y1="20" x2="30" y2="20" stroke={strokeMain} strokeWidth="2" strokeLinecap="round" />
          <line x1="18" y1="25" x2="27" y2="25" stroke={strokeSub} strokeWidth="2" strokeLinecap="round" />
          <circle cx="32" cy="30" r="3" fill={strokeSub} className={reduced ? '' : 'animate-svg-node-pulse'} />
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

      {(variant === 'documents' || variant === 'grant') && (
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
 * 4. SITE-WIDE SECTION MOTIF SVG ARTWORK
 * ============================================================================ */
export const SectionMotifSvgArtwork: React.FC<{
  variant: SectionMotifVariant;
  className?: string;
}> = ({ variant, className = '' }) => {
  const uid = useId().replace(/:/g, '');
  const reduced = usePrefersReducedMotion();

  if (variant === 'songketCrest') {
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
          <polygon points="0,-52 15,-36 37,-37 36,-15 52,0 36,15 37,37 15,36 0,52 -15,36 -37,37 -36,15 -52,0 -36,-15 -37,-37 -15,-36" fill={`url(#crest-em-${uid})`} fillOpacity="0.14" stroke={`url(#crest-gd-${uid})`} strokeWidth="1.6" />
        </g>
        <g transform="translate(60, 60)" className={reduced ? '' : 'animate-svg-orbit-counter'}>
          <polygon points="0,-34 24,-24 34,0 24,24 0,34 -24,24 -34,0 -24,-24" fill={`url(#crest-em-${uid})`} fillOpacity="0.22" stroke="#10B981" strokeWidth="1.5" />
        </g>
        <polygon points="60,38 78,60 60,82 42,60" fill={`url(#crest-gd-${uid})`} fillOpacity="0.92" />
        <circle cx="60" cy="60" r="6" fill="#FFFFFF" />
      </svg>
    );
  }

  if (variant === 'kioskNetwork') {
    return (
      <svg viewBox="0 0 140 100" fill="none" aria-hidden="true" className={`select-none ${className}`}>
        <polygon points="70,88 128,58 70,28 12,58" fill="#059669" fillOpacity="0.08" stroke="#059669" strokeOpacity="0.28" />
        <path d="M70 54 L28 54 M70 54 L112 54 M70 54 L70 22 M70 54 L70 80" stroke="#D97706" strokeWidth="1.8" strokeDasharray="6 6" className={reduced ? '' : 'animate-svg-dash'} />
        <circle cx="28" cy="54" r="6" fill="#059669" />
        <circle cx="112" cy="54" r="6" fill="#059669" />
        <circle cx="70" cy="22" r="6" fill="#D97706" />
        <circle cx="70" cy="80" r="6" fill="#D97706" />
        <polygon points="70,66 88,58 70,48 52,58" fill="#D97706" />
        <polygon points="70,56 88,48 70,38 52,48" fill="#059669" />
        <circle cx="70" cy="48" r="4" fill="#FEF3C7" className={reduced ? '' : 'animate-svg-node-pulse'} />
      </svg>
    );
  }

  if (variant === 'ecosystemFlow') {
    return (
      <svg viewBox="0 0 140 80" fill="none" aria-hidden="true" className={`select-none ${className}`}>
        <path d="M12 56 C42 56, 48 24, 78 24 C104 24, 110 48, 130 22" stroke="#059669" strokeOpacity="0.3" strokeWidth="3" strokeLinecap="round" />
        <path d="M12 56 C42 56, 48 24, 78 24 C104 24, 110 48, 130 22" stroke="#D97706" strokeWidth="2.4" strokeDasharray="8 10" strokeLinecap="round" className={reduced ? '' : 'animate-svg-dash'} />
        <circle cx="16" cy="56" r="5" fill="#059669" />
        <circle cx="76" cy="24" r="5.5" fill="#D97706" className={reduced ? '' : 'animate-svg-node-pulse'} />
        <circle cx="128" cy="22" r="5" fill="#059669" />
      </svg>
    );
  }

  // communityNodes
  return (
    <svg viewBox="0 0 120 96" fill="none" aria-hidden="true" className={`select-none ${className}`}>
      <circle cx="60" cy="48" r="34" stroke="#2563EB" strokeOpacity="0.22" strokeWidth="1.5" strokeDasharray="5 5" className={reduced ? '' : 'animate-svg-orbit-slow'} />
      <line x1="28" y1="62" x2="60" y2="30" stroke="#0D9488" strokeWidth="1.8" strokeDasharray="5 6" className={reduced ? '' : 'animate-svg-dash'} />
      <line x1="60" y1="30" x2="92" y2="60" stroke="#2563EB" strokeWidth="1.8" strokeDasharray="5 6" className={reduced ? '' : 'animate-svg-dash'} />
      <line x1="28" y1="62" x2="92" y2="60" stroke="#D97706" strokeWidth="1.5" strokeOpacity="0.5" />
      <circle cx="60" cy="30" r="8" fill="#2563EB" />
      <circle cx="28" cy="62" r="7" fill="#0D9488" />
      <circle cx="92" cy="60" r="7" fill="#D97706" className={reduced ? '' : 'animate-svg-node-pulse'} />
    </svg>
  );
};
