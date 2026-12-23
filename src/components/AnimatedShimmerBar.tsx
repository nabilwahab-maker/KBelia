import React, { useId } from 'react';

export interface AnimatedShimmerBarProps {
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  fill?: string;
  opacity?: number;
  index?: number;
  radius?: number | [number, number, number, number];
  orientation?: 'vertical' | 'horizontal';
  className?: string;
  reducedMotion?: boolean;
}

/**
 * Deterministic hex color luminance shifter for soft satin bar gradients.
 * Positive `amount` (0..1) lightens toward white; negative (-1..0) deepens gently.
 */
function shiftHexColor(color: string, amount: number): string {
  const cleaned = color.trim();
  if (!cleaned.startsWith('#')) return color;

  let hex = cleaned.slice(1);
  if (hex.length === 3) {
    hex = hex
      .split('')
      .map((ch) => ch + ch)
      .join('');
  }
  if (hex.length !== 6) return color;

  const num = parseInt(hex, 16);
  if (Number.isNaN(num)) return color;

  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;

  const adjust = (channel: number) => {
    if (amount >= 0) {
      return Math.round(channel + (255 - channel) * amount);
    }
    return Math.round(channel * (1 + amount));
  };

  const nr = Math.max(0, Math.min(255, adjust(r)));
  const ng = Math.max(0, Math.min(255, adjust(g)));
  const nb = Math.max(0, Math.min(255, adjust(b)));

  return `#${((1 << 24) + (nr << 16) + (ng << 8) + nb).toString(16).slice(1)}`;
}

function buildRoundedTopBarPath(
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): string {
  if (w <= 0 || h <= 0) return '';
  const radius = Math.max(0, Math.min(r, w / 2, h));
  if (radius === 0) {
    return `M ${x} ${y} H ${x + w} V ${y + h} H ${x} Z`;
  }
  return [
    `M ${x} ${y + h}`,
    `V ${y + radius}`,
    `Q ${x} ${y} ${x + radius} ${y}`,
    `H ${x + w - radius}`,
    `Q ${x + w} ${y} ${x + w} ${y + radius}`,
    `V ${y + h}`,
    'Z'
  ].join(' ');
}

function buildRoundedBottomBarPath(
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): string {
  if (w <= 0 || h <= 0) return '';
  const radius = Math.max(0, Math.min(r, w / 2, h));
  if (radius === 0) {
    return `M ${x} ${y} H ${x + w} V ${y + h} H ${x} Z`;
  }
  return [
    `M ${x} ${y}`,
    `H ${x + w}`,
    `V ${y + h - radius}`,
    `Q ${x + w} ${y + h} ${x + w - radius} ${y + h}`,
    `H ${x + radius}`,
    `Q ${x} ${y + h} ${x} ${y + h - radius}`,
    'Z'
  ].join(' ');
}

function buildRoundedRightBarPath(
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): string {
  if (w <= 0 || h <= 0) return '';
  const radius = Math.max(0, Math.min(r, h / 2, w));
  if (radius === 0) {
    return `M ${x} ${y} H ${x + w} V ${y + h} H ${x} Z`;
  }
  return [
    `M ${x} ${y}`,
    `H ${x + w - radius}`,
    `Q ${x + w} ${y} ${x + w} ${y + radius}`,
    `V ${y + h - radius}`,
    `Q ${x + w} ${y + h} ${x + w - radius} ${y + h}`,
    `H ${x}`,
    'Z'
  ].join(' ');
}

/**
 * Soft Rounded Subtle-3D Bar for all Recharts BarCharts (vertical & horizontal).
 * Renders:
 *  - Softly rounded corners (6px–8px on the open end)
 *  - Whisper-soft ambient drop shadow (subtle elevation without blocky facets)
 *  - Smooth satin gradient + ultra-thin inner specular lip
 *  - Calm GPU-accelerated sheen sweep (respects reducedMotion)
 */
export const AnimatedShimmerBar: React.FC<AnimatedShimmerBarProps> = ({
  x = 0,
  y = 0,
  width = 0,
  height = 0,
  fill = '#2563EB',
  opacity = 1,
  index = 0,
  radius = 8,
  orientation = 'vertical',
  className,
  reducedMotion = false
}) => {
  const uid = useId().replace(/:/g, '');
  const safeId = `${uid}-${index}`;
  const fillGradId = `kbelia-soft-bar-fill-${safeId}`;
  const sheenGradId = `kbelia-soft-bar-sheen-${safeId}`;
  const shadowFilterId = `kbelia-soft-bar-shadow-${safeId}`;
  const clipId = `kbelia-soft-bar-clip-${safeId}`;

  const normX = width < 0 ? x + width : x;
  const normY = height < 0 ? y + height : y;
  const normW = Math.abs(width);
  const normH = Math.abs(height);
  const isNegative = height < 0;

  if (normW <= 0 || normH <= 0) {
    return null;
  }

  const baseColor = fill || '#2563EB';
  const satinLight = shiftHexColor(baseColor, 0.16);
  const satinMid = baseColor;
  const satinDeep = shiftHexColor(baseColor, -0.07);

  const rawRadius = Array.isArray(radius) ? Math.max(...radius) : radius;
  const cornerRadius = Math.max(4, Math.min(rawRadius || 8, 8));
  const primarySpan = orientation === 'horizontal' ? normW : normH;
  const showShimmer = !reducedMotion && primarySpan > 12;
  const showShadow = (orientation === 'horizontal' ? normH >= 8 : normW >= 8) && primarySpan >= 4;
  const delaySec = `${(((index || 0) % 8) * 0.36).toFixed(2)}s`;

  // Horizontal soft rounded bar
  if (orientation === 'horizontal') {
    const barPath = buildRoundedRightBarPath(normX, normY, normW, normH, cornerRadius);
    const sheenSpan = Math.max(26, normW * 0.4);
    const innerEdgeInset = Math.min(cornerRadius * 0.65, normW * 0.25);

    return (
      <g className={className}>
        <defs>
          <linearGradient id={fillGradId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={satinDeep} />
            <stop offset="52%" stopColor={satinMid} />
            <stop offset="100%" stopColor={satinLight} />
          </linearGradient>
          {showShadow && (
            <filter id={shadowFilterId} x="-18%" y="-40%" width="136%" height="190%">
              <feGaussianBlur in="SourceAlpha" stdDeviation="2.4" result="blur" />
              <feOffset in="blur" dx="0" dy="2.2" result="offset" />
              <feComponentTransfer in="offset" result="softShadow">
                <feFuncA type="linear" slope="0.14" />
              </feComponentTransfer>
              <feMerge>
                <feMergeNode in="softShadow" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          )}
          <clipPath id={clipId}>
            <path d={barPath} />
          </clipPath>
          {showShimmer && (
            <linearGradient id={sheenGradId} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0} />
              <stop offset="35%" stopColor="#FFFFFF" stopOpacity={0.08} />
              <stop offset="50%" stopColor="#FFFFFF" stopOpacity={0.2} />
              <stop offset="65%" stopColor="#FFFFFF" stopOpacity={0.08} />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity={0} />
            </linearGradient>
          )}
        </defs>

        {/* Soft rounded satin bar with whisper-soft elevation shadow */}
        <path
          d={barPath}
          fill={`url(#${fillGradId})`}
          fillOpacity={opacity}
          filter={showShadow ? `url(#${shadowFilterId})` : undefined}
          className="transition-opacity duration-200 hover:opacity-90"
        />

        {/* Delicate inner specular top highlight */}
        <g clipPath={`url(#${clipId})`} pointerEvents="none">
          {normH >= 8 && (
            <line
              x1={normX}
              y1={normY + 1}
              x2={normX + Math.max(0, normW - innerEdgeInset)}
              y2={normY + 1}
              stroke="#FFFFFF"
              strokeOpacity={0.3 * opacity}
              strokeWidth={1.15}
              strokeLinecap="round"
            />
          )}

          {/* Subtle horizontal gloss shimmer */}
          {showShimmer && (
            <rect
              x={normX}
              y={normY}
              width={sheenSpan}
              height={normH}
              fill={`url(#${sheenGradId})`}
              className="kbelia-chart-prism-sheen-h"
              style={{
                animationDelay: delaySec,
                ['--kbelia-prism-span' as string]: `${Math.round(normW + sheenSpan)}px`
              }}
            />
          )}
        </g>
      </g>
    );
  }

  // Vertical soft rounded bar
  const barPath = isNegative
    ? buildRoundedBottomBarPath(normX, normY, normW, normH, cornerRadius)
    : buildRoundedTopBarPath(normX, normY, normW, normH, cornerRadius);
  const sheenSpan = Math.max(24, normH * 0.42);
  const topHighlightInset = Math.min(cornerRadius * 0.72, normW * 0.28);

  return (
    <g className={className}>
      <defs>
        <linearGradient id={fillGradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={satinLight} />
          <stop offset="48%" stopColor={satinMid} />
          <stop offset="100%" stopColor={satinDeep} />
        </linearGradient>
        {showShadow && (
          <filter id={shadowFilterId} x="-35%" y="-18%" width="170%" height="142%">
            <feGaussianBlur in="SourceAlpha" stdDeviation="2.6" result="blur" />
            <feOffset in="blur" dx="0" dy="2.5" result="offset" />
            <feComponentTransfer in="offset" result="softShadow">
              <feFuncA type="linear" slope="0.14" />
            </feComponentTransfer>
            <feMerge>
              <feMergeNode in="softShadow" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        )}
        <clipPath id={clipId}>
          <path d={barPath} />
        </clipPath>
        {showShimmer && (
          <linearGradient id={sheenGradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0} />
            <stop offset="32%" stopColor="#FFFFFF" stopOpacity={0.07} />
            <stop offset="50%" stopColor="#FFFFFF" stopOpacity={0.19} />
            <stop offset="68%" stopColor="#FFFFFF" stopOpacity={0.07} />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity={0} />
          </linearGradient>
        )}
      </defs>

      {/* Soft rounded satin bar with whisper-soft ambient shadow */}
      <path
        d={barPath}
        fill={`url(#${fillGradId})`}
        fillOpacity={opacity}
        filter={showShadow ? `url(#${shadowFilterId})` : undefined}
        className="transition-opacity duration-200 hover:opacity-92"
      />

      {/* Clipped inner specular lip & gentle sheen */}
      <g clipPath={`url(#${clipId})`} pointerEvents="none">
        {!isNegative && normW >= 8 && normH >= 6 && (
          <>
            <line
              x1={normX + topHighlightInset}
              y1={normY + 1}
              x2={normX + normW - topHighlightInset}
              y2={normY + 1}
              stroke="#FFFFFF"
              strokeOpacity={0.34 * opacity}
              strokeWidth={1.2}
              strokeLinecap="round"
            />
            <line
              x1={normX + 1}
              y1={normY + cornerRadius}
              x2={normX + 1}
              y2={normY + normH - 2}
              stroke="#FFFFFF"
              strokeOpacity={0.11 * opacity}
              strokeWidth={1}
            />
          </>
        )}

        {/* Calm vertical sheen sweep */}
        {showShimmer && (
          <rect
            x={normX}
            y={normY + normH}
            width={normW}
            height={sheenSpan}
            fill={`url(#${sheenGradId})`}
            className="kbelia-chart-prism-sheen-v"
            style={{
              animationDelay: delaySec,
              ['--kbelia-prism-span' as string]: `${Math.round(normH + sheenSpan)}px`
            }}
          />
        )}
      </g>
    </g>
  );
};

/**
 * Soft Ambient Elevation `<filter>` for Recharts `<Pie>` donut charts.
 * Uses only a light diffused drop shadow (no thick dark extruded wall)
 * so the donut feels gently lifted and comfortable to read.
 */
export const Donut3DFilterDef: React.FC<{ id: string }> = ({ id }) => (
  <filter id={id} x="-18%" y="-18%" width="136%" height="142%">
    <feGaussianBlur in="SourceAlpha" stdDeviation="3.4" result="blurShadow" />
    <feOffset in="blurShadow" dx="0" dy="3" result="offsetShadow" />
    <feComponentTransfer in="offsetShadow" result="softShadow">
      <feFuncA type="linear" slope="0.13" />
    </feComponentTransfer>
    <feMerge>
      <feMergeNode in="softShadow" />
      <feMergeNode in="SourceGraphic" />
    </feMerge>
  </filter>
);

export interface DonutShimmerRingProps {
  innerRadius: number;
  outerRadius: number;
  reducedMotion?: boolean;
}

/**
 * Subtle Satin Lighting & Gentle Orbit Glint overlay for Donut Charts.
 * Adds a delicate upper highlight, faint rim definition, and a calm
 * CSS-animated luminous arc (respects prefers-reduced-motion).
 */
export const DonutShimmerRing: React.FC<DonutShimmerRingProps> = ({
  innerRadius,
  outerRadius,
  reducedMotion = false
}) => {
  const uid = useId().replace(/:/g, '');
  if (outerRadius <= innerRadius) {
    return null;
  }

  const bevelGradId = `kbelia-donut-bevel-${uid}`;
  const orbitGradId = `kbelia-donut-orbit-${uid}`;
  const midRadius = (innerRadius + outerRadius) / 2;
  const ringThickness = Math.max(1, outerRadius - innerRadius);
  const circumference = 2 * Math.PI * midRadius;
  const glintArc = Math.max(24, circumference * 0.18);

  return (
    <svg
      className="pointer-events-none absolute inset-0 w-full h-full overflow-visible"
      aria-hidden="true"
    >
      <defs>
        {/* Whisper-soft curved top-to-bottom lighting */}
        <linearGradient id={bevelGradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.16} />
          <stop offset="38%" stopColor="#FFFFFF" stopOpacity={0.03} />
          <stop offset="72%" stopColor="#0F172A" stopOpacity={0.015} />
          <stop offset="100%" stopColor="#0F172A" stopOpacity={0.08} />
        </linearGradient>

        {/* Calm rotating highlight arc */}
        <linearGradient id={orbitGradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.01} />
          <stop offset="48%" stopColor="#FFFFFF" stopOpacity={0.22} />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity={0.02} />
        </linearGradient>
      </defs>

      {/* Soft dome sheen across ring body */}
      <circle
        cx="50%"
        cy="50%"
        r={midRadius}
        fill="none"
        stroke={`url(#${bevelGradId})`}
        strokeWidth={ringThickness}
      />

      {/* Light outer and inner edge polish */}
      <circle
        cx="50%"
        cy="50%"
        r={Math.max(1, outerRadius - 0.75)}
        fill="none"
        stroke="#FFFFFF"
        strokeOpacity={0.18}
        strokeWidth={0.9}
      />
      <circle
        cx="50%"
        cy="50%"
        r={innerRadius + 0.75}
        fill="none"
        stroke="#0F172A"
        strokeOpacity={0.07}
        strokeWidth={0.9}
      />

      {/* Gentle orbiting sheen arc */}
      {!reducedMotion && (
        <circle
          cx="50%"
          cy="50%"
          r={midRadius}
          fill="none"
          stroke={`url(#${orbitGradId})`}
          strokeWidth={Math.max(2, ringThickness * 0.56)}
          strokeLinecap="round"
          strokeDasharray={`${glintArc.toFixed(1)} ${(circumference - glintArc).toFixed(1)}`}
          className="kbelia-donut-3d-orbit"
        />
      )}
    </svg>
  );
};
