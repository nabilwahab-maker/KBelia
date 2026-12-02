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
  const gradId = `kbelia-bar-shimmer-${uid}-${index}`;

  const normX = width < 0 ? x + width : x;
  const normY = height < 0 ? y + height : y;
  const normW = Math.abs(width);
  const normH = Math.abs(height);
  const isNegative = height < 0;

  if (normW <= 0 || normH <= 0) {
    return null;
  }

  const cornerRadius = Array.isArray(radius) ? Math.max(...radius) : radius;
  const barPath =
    orientation === 'horizontal'
      ? buildRoundedRightBarPath(normX, normY, normW, normH, cornerRadius)
      : isNegative
        ? buildRoundedBottomBarPath(normX, normY, normW, normH, cornerRadius)
        : buildRoundedTopBarPath(normX, normY, normW, normH, cornerRadius);

  const delaySec = (((index || 0) % 8) * 0.22).toFixed(2);
  const primarySpan = orientation === 'horizontal' ? normW : normH;
  const showShimmer = !reducedMotion && primarySpan > 6;

  return (
    <g className={className}>
      {showShimmer && (
        <defs>
          <linearGradient
            id={gradId}
            x1="0"
            y1="0"
            x2={orientation === 'horizontal' ? '1' : '0'}
            y2={orientation === 'horizontal' ? '0' : '1'}
            gradientUnits="objectBoundingBox"
            gradientTransform={orientation === 'horizontal' ? 'translate(-1 0)' : 'translate(0 1)'}
          >
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0} />
            <stop offset="28%" stopColor="#FFFFFF" stopOpacity={0.08} />
            <stop offset="50%" stopColor="#FFFFFF" stopOpacity={0.34} />
            <stop offset="72%" stopColor="#FFFFFF" stopOpacity={0.08} />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity={0} />
            <animateTransform
              attributeName="gradientTransform"
              type="translate"
              from={orientation === 'horizontal' ? '-1 0' : '0 1'}
              to={orientation === 'horizontal' ? '1 0' : '0 -1'}
              dur="2.8s"
              begin={`${delaySec}s`}
              repeatCount="indefinite"
            />
          </linearGradient>
        </defs>
      )}

      <path
        d={barPath}
        fill={fill}
        fillOpacity={opacity}
        className="transition-opacity duration-200 hover:opacity-90"
      />

      {showShimmer && (
        <path
          d={barPath}
          fill={`url(#${gradId})`}
          fillOpacity={opacity}
          pointerEvents="none"
        />
      )}
    </g>
  );
};

export interface DonutShimmerRingProps {
  innerRadius: number;
  outerRadius: number;
  reducedMotion?: boolean;
}

export const DonutShimmerRing: React.FC<DonutShimmerRingProps> = ({
  innerRadius,
  outerRadius,
  reducedMotion = false
}) => {
  const uid = useId().replace(/:/g, '');
  if (reducedMotion || outerRadius <= innerRadius) {
    return null;
  }

  const gradId = `kbelia-donut-sheen-${uid}`;
  const midRadius = (innerRadius + outerRadius) / 2;
  const ringThickness = Math.max(1, outerRadius - innerRadius);

  return (
    <svg
      className="pointer-events-none absolute inset-0 w-full h-full"
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id={gradId}
          x1="0"
          y1="0"
          x2="1"
          y2="1"
          gradientUnits="objectBoundingBox"
          gradientTransform="translate(-1 0)"
        >
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0} />
          <stop offset="32%" stopColor="#FFFFFF" stopOpacity={0.06} />
          <stop offset="50%" stopColor="#FFFFFF" stopOpacity={0.28} />
          <stop offset="68%" stopColor="#FFFFFF" stopOpacity={0.06} />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity={0} />
          <animateTransform
            attributeName="gradientTransform"
            type="translate"
            from="-1 0"
            to="1 0"
            dur="3.2s"
            repeatCount="indefinite"
          />
        </linearGradient>
      </defs>
      <circle
        cx="50%"
        cy="50%"
        r={midRadius}
        fill="none"
        stroke={`url(#${gradId})`}
        strokeWidth={ringThickness}
      />
    </svg>
  );
};
