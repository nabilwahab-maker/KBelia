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
 * Deterministic hex color luminance shifter for 3D prism facets.
 * Positive `amount` (0..1) lightens toward white; negative (-1..0) deepens toward slate-black.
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
 * Subtle 3D Sculpted Prism Bar for all Recharts BarCharts (vertical & horizontal).
 * Renders:
 *  - Soft grounded floor shadow
 *  - Sculpted 3D top lit bevel facet + darkened side depth facet
 *  - Satin front face gradient + crisp specular rim highlight
 *  - Continuous GPU-accelerated gloss sweep shimmer (respects reducedMotion)
 */
export const AnimatedShimmerBar: React.FC<AnimatedShimmerBarProps> = ({
  x = 0,
  y = 0,
  width = 0,
  height = 0,
  fill = '#2563EB',
  opacity = 1,
  index = 0,
  radius = 6,
  orientation = 'vertical',
  className,
  reducedMotion = false
}) => {
  const uid = useId().replace(/:/g, '');
  const safeId = `${uid}-${index}`;
  const frontGradId = `kbelia-prism-front-${safeId}`;
  const topGradId = `kbelia-prism-top-${safeId}`;
  const sideGradId = `kbelia-prism-side-${safeId}`;
  const sheenGradId = `kbelia-prism-sheen-${safeId}`;
  const clipId = `kbelia-prism-clip-${safeId}`;

  const normX = width < 0 ? x + width : x;
  const normY = height < 0 ? y + height : y;
  const normW = Math.abs(width);
  const normH = Math.abs(height);
  const isNegative = height < 0;

  if (normW <= 0 || normH <= 0) {
    return null;
  }

  const baseColor = fill || '#2563EB';
  const topLight = shiftHexColor(baseColor, 0.34);
  const topMid = shiftHexColor(baseColor, 0.18);
  const frontLight = shiftHexColor(baseColor, 0.11);
  const frontDeep = shiftHexColor(baseColor, -0.11);
  const sideTop = shiftHexColor(baseColor, -0.2);
  const sideBottom = shiftHexColor(baseColor, -0.36);

  const rawRadius = Array.isArray(radius) ? Math.max(...radius) : radius;
  const cornerRadius = Math.min(rawRadius, 4);
  const primarySpan = orientation === 'horizontal' ? normW : normH;
  const showShimmer = !reducedMotion && primarySpan > 8;
  const delaySec = `${(((index || 0) % 8) * 0.28).toFixed(2)}s`;

  // Horizontal 3D sculpted prism bar
  if (orientation === 'horizontal') {
    const canExtrude = normH >= 9 && normW >= 6;
    const depthY = canExtrude ? Math.max(3, Math.min(5.5, normH * 0.22)) : 0;
    const depthX = canExtrude ? Math.max(3.5, Math.min(6.5, depthY * 1.12)) : 0;
    const frontPath = buildRoundedRightBarPath(
      normX,
      normY,
      normW,
      normH,
      canExtrude ? Math.min(cornerRadius, 3) : cornerRadius
    );
    const sheenSpan = Math.max(24, normW * 0.42);

    return (
      <g className={className}>
        <defs>
          <linearGradient id={frontGradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={frontDeep} />
            <stop offset="48%" stopColor={baseColor} />
            <stop offset="100%" stopColor={frontLight} />
          </linearGradient>
          <linearGradient id={topGradId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={topMid} />
            <stop offset="100%" stopColor={topLight} />
          </linearGradient>
          <linearGradient id={sideGradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={sideTop} />
            <stop offset="100%" stopColor={sideBottom} />
          </linearGradient>
          {showShimmer && (
            <>
              <clipPath id={clipId}>
                <path d={frontPath} />
              </clipPath>
              <linearGradient id={sheenGradId} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0} />
                <stop offset="35%" stopColor="#FFFFFF" stopOpacity={0.14} />
                <stop offset="50%" stopColor="#FFFFFF" stopOpacity={0.34} />
                <stop offset="65%" stopColor="#FFFFFF" stopOpacity={0.14} />
                <stop offset="100%" stopColor="#FFFFFF" stopOpacity={0} />
              </linearGradient>
            </>
          )}
        </defs>

        {/* Soft floor drop shadow */}
        {canExtrude && (
          <path
            d={`M ${normX + 2} ${normY + normH + 1} H ${normX + normW + depthX * 0.65} L ${normX + normW + depthX * 0.25} ${normY + normH + 4.5} H ${normX + 2} Z`}
            fill="#0F172A"
            fillOpacity={0.11 * opacity}
            pointerEvents="none"
          />
        )}

        {/* Top lit 3D bevel facet */}
        {canExtrude && (
          <polygon
            points={`${normX},${normY} ${normX + depthX},${normY - depthY} ${normX + normW + depthX - 1.5},${normY - depthY} ${normX + normW - 1.5},${normY}`}
            fill={`url(#${topGradId})`}
            fillOpacity={opacity}
          />
        )}

        {/* Right darkened 3D end-cap facet */}
        {canExtrude && (
          <polygon
            points={`${normX + normW - 1.5},${normY} ${normX + normW + depthX - 1.5},${normY - depthY} ${normX + normW + depthX - 1.5},${normY + normH - depthY} ${normX + normW - 1.5},${normY + normH}`}
            fill={`url(#${sideGradId})`}
            fillOpacity={opacity}
          />
        )}

        {/* Satin front face */}
        <path
          d={frontPath}
          fill={`url(#${frontGradId})`}
          fillOpacity={opacity}
          className="transition-opacity duration-200 hover:opacity-90"
        />

        {/* Crisp top specular ridge */}
        {canExtrude && (
          <line
            x1={normX + 1}
            y1={normY + 0.75}
            x2={normX + normW - 2}
            y2={normY + 0.75}
            stroke="#FFFFFF"
            strokeOpacity={0.44 * opacity}
            strokeWidth={1}
            pointerEvents="none"
          />
        )}

        {/* Continuous horizontal gloss shimmer */}
        {showShimmer && (
          <g clipPath={`url(#${clipId})`} pointerEvents="none">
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
          </g>
        )}
      </g>
    );
  }

  // Vertical 3D sculpted prism bar
  const canExtrude = normW >= 9 && normH >= 4;
  const depthX = canExtrude ? Math.max(3.5, Math.min(7, normW * 0.22)) : 0;
  const depthY = canExtrude ? Math.max(2.5, Math.min(5, depthX * 0.72)) : 0;
  const frontPath = isNegative
    ? buildRoundedBottomBarPath(normX, normY, normW, normH, canExtrude ? Math.min(cornerRadius, 3) : cornerRadius)
    : buildRoundedTopBarPath(normX, normY, normW, normH, canExtrude ? Math.min(cornerRadius, 3) : cornerRadius);
  const sheenSpan = Math.max(22, normH * 0.44);

  return (
    <g className={className}>
      <defs>
        <linearGradient id={frontGradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={frontLight} />
          <stop offset="52%" stopColor={baseColor} />
          <stop offset="100%" stopColor={frontDeep} />
        </linearGradient>
        <linearGradient id={topGradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={topLight} />
          <stop offset="100%" stopColor={topMid} />
        </linearGradient>
        <linearGradient id={sideGradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={sideTop} />
          <stop offset="100%" stopColor={sideBottom} />
        </linearGradient>
        {showShimmer && (
          <>
            <clipPath id={clipId}>
              <path d={frontPath} />
            </clipPath>
            <linearGradient id={sheenGradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0} />
              <stop offset="32%" stopColor="#FFFFFF" stopOpacity={0.14} />
              <stop offset="50%" stopColor="#FFFFFF" stopOpacity={0.34} />
              <stop offset="68%" stopColor="#FFFFFF" stopOpacity={0.14} />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity={0} />
            </linearGradient>
          </>
        )}
      </defs>

      {/* Soft grounded floor shadow beneath bar */}
      {canExtrude && !isNegative && (
        <polygon
          points={`${normX + 2},${normY + normH} ${normX + normW + depthX + 2},${normY + normH - depthY + 2} ${normX + normW + depthX - 1},${normY + normH + 4} ${normX + 2},${normY + normH + 4}`}
          fill="#0F172A"
          fillOpacity={0.13 * opacity}
          pointerEvents="none"
        />
      )}

      {/* Top lit 3D bevel cap */}
      {canExtrude && !isNegative && (
        <polygon
          points={`${normX + 1},${normY + 0.5} ${normX + depthX + 1},${normY - depthY + 0.5} ${normX + normW + depthX},${normY - depthY + 0.5} ${normX + normW},${normY + 0.5}`}
          fill={`url(#${topGradId})`}
          fillOpacity={opacity}
        />
      )}

      {/* Right darkened 3D depth facet */}
      {canExtrude && (
        <polygon
          points={
            isNegative
              ? `${normX + normW},${normY} ${normX + normW + depthX},${normY - depthY} ${normX + normW + depthX},${normY + normH - depthY - 1} ${normX + normW},${normY + normH - 1}`
              : `${normX + normW},${normY + 0.5} ${normX + normW + depthX},${normY - depthY + 0.5} ${normX + normW + depthX},${normY + normH - depthY} ${normX + normW},${normY + normH}`
          }
          fill={`url(#${sideGradId})`}
          fillOpacity={opacity}
        />
      )}

      {/* Front satin gradient face */}
      <path
        d={frontPath}
        fill={`url(#${frontGradId})`}
        fillOpacity={opacity}
        className="transition-opacity duration-200 hover:opacity-92"
      />

      {/* Crisp top & left specular bevel highlights */}
      {canExtrude && !isNegative && (
        <>
          <line
            x1={normX + 1.5}
            y1={normY + 0.75}
            x2={normX + normW - 0.5}
            y2={normY + 0.75}
            stroke="#FFFFFF"
            strokeOpacity={0.5 * opacity}
            strokeWidth={1}
            pointerEvents="none"
          />
          <line
            x1={normX + 0.8}
            y1={normY + 1.5}
            x2={normX + 0.8}
            y2={normY + normH - 1}
            stroke="#FFFFFF"
            strokeOpacity={0.2 * opacity}
            strokeWidth={1}
            pointerEvents="none"
          />
        </>
      )}

      {/* Continuous vertical gloss shimmer sweep */}
      {showShimmer && (
        <g clipPath={`url(#${clipId})`} pointerEvents="none">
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
        </g>
      )}
    </g>
  );
};

/**
 * Reusable SVG `<filter>` definition that gives any Recharts `<Pie>` donut
 * a true 3D sculpted extruded thickness wall (darkened per-segment color offset)
 * plus a soft grounded ambient floor shadow.
 */
export const Donut3DFilterDef: React.FC<{ id: string }> = ({ id }) => (
  <filter id={id} x="-22%" y="-22%" width="144%" height="156%">
    {/* Ambient floor drop shadow */}
    <feGaussianBlur in="SourceAlpha" stdDeviation="4.5" result="blurShadow" />
    <feOffset in="blurShadow" dx="0" dy="8.5" result="offsetShadow" />
    <feComponentTransfer in="offsetShadow" result="softShadow">
      <feFuncA type="linear" slope="0.22" />
    </feComponentTransfer>

    {/* 3D extruded sculpted base rim preserving each slice's darkened hue */}
    <feOffset in="SourceGraphic" dx="0" dy="4.2" result="extrudeOffset" />
    <feColorMatrix
      in="extrudeOffset"
      type="matrix"
      values="0.58 0 0 0 0  0 0.58 0 0 0  0 0 0.58 0 0  0 0 0 0.92 0"
      result="extrudeDark"
    />

    <feMerge>
      <feMergeNode in="softShadow" />
      <feMergeNode in="extrudeDark" />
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
 * 3D Bevel Lighting & Continuous Luminous Orbit Glint overlay for Donut Charts.
 * Adds upper satin dome highlight, subtle inner/outer specular bevels, and a smooth
 * CSS-animated orbiting specular arc (respects prefers-reduced-motion).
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
  const glintArc = Math.max(24, circumference * 0.2);

  return (
    <svg
      className="pointer-events-none absolute inset-0 w-full h-full overflow-visible"
      aria-hidden="true"
    >
      <defs>
        {/* Top-to-bottom 3D curved dome lighting */}
        <linearGradient id={bevelGradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.32} />
          <stop offset="34%" stopColor="#FFFFFF" stopOpacity={0.07} />
          <stop offset="68%" stopColor="#0F172A" stopOpacity={0.03} />
          <stop offset="100%" stopColor="#0F172A" stopOpacity={0.22} />
        </linearGradient>

        {/* Luminous rotating specular glint */}
        <linearGradient id={orbitGradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.02} />
          <stop offset="45%" stopColor="#FFFFFF" stopOpacity={0.44} />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity={0.04} />
        </linearGradient>
      </defs>

      {/* Curved dome sheen across ring body */}
      <circle
        cx="50%"
        cy="50%"
        r={midRadius}
        fill="none"
        stroke={`url(#${bevelGradId})`}
        strokeWidth={ringThickness}
      />

      {/* Crisp outer and inner specular rim edges */}
      <circle
        cx="50%"
        cy="50%"
        r={Math.max(1, outerRadius - 0.75)}
        fill="none"
        stroke="#FFFFFF"
        strokeOpacity={0.28}
        strokeWidth={1.1}
      />
      <circle
        cx="50%"
        cy="50%"
        r={innerRadius + 0.75}
        fill="none"
        stroke="#0F172A"
        strokeOpacity={0.14}
        strokeWidth={1.1}
      />

      {/* Continuous orbiting luminous glint arc */}
      {!reducedMotion && (
        <circle
          cx="50%"
          cy="50%"
          r={midRadius}
          fill="none"
          stroke={`url(#${orbitGradId})`}
          strokeWidth={Math.max(2, ringThickness * 0.72)}
          strokeLinecap="round"
          strokeDasharray={`${glintArc.toFixed(1)} ${(circumference - glintArc).toFixed(1)}`}
          className="kbelia-donut-3d-orbit"
        />
      )}
    </svg>
  );
};
