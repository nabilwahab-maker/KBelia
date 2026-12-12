import React, { useEffect, useRef, useState } from 'react';
import { animate, motion, useMotionValue, useTransform } from 'motion/react';
import { usePrefersReducedMotion } from '../hooks/useMotion';
import { useLanguage } from '../context/LanguageContext';

interface BudgetSliderProps {
  value: number;
  min?: number;
  max?: number;
  step?: number;
  onChange: (val: number) => void;
  label?: string;
}

export const BudgetSlider: React.FC<BudgetSliderProps> = ({
  value,
  min = 100,
  max = 500,
  step = 25,
  onChange,
  label
}) => {
  const { language } = useLanguage();
  const isEn = language === 'en';
  const resolvedLabel = label || (isEn ? 'Rent Budget Limit' : 'Had Bajet Sewa');
  const prefersReducedMotion = usePrefersReducedMotion();
  const [isDragging, setIsDragging] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);
  const [trackWidth, setTrackWidth] = useState(280);

  const knobDiameter = 18;
  const usableWidth = Math.max(1, trackWidth - knobDiameter);
  const safeRange = Math.max(1, max - min);
  const clampedValue = Math.max(min, Math.min(max, value));
  const ratio = (clampedValue - min) / safeRange;

  const x = useMotionValue(ratio * usableWidth);
  const lastDragValRef = useRef(clampedValue);
  const dragMetaRef = useRef<{
    active: boolean;
    pointerId: number | null;
    lastPx: number;
    lastTime: number;
    velocity: number;
  }>({
    active: false,
    pointerId: null,
    lastPx: 0,
    lastTime: 0,
    velocity: 0
  });

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const updateWidth = () => {
      const nextWidth = el.getBoundingClientRect().width;
      if (nextWidth > 0) setTrackWidth(nextWidth);
    };
    updateWidth();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(updateWidth);
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  useEffect(() => {
    lastDragValRef.current = clampedValue;
    if (dragMetaRef.current.active) return;
    const targetPx = ((clampedValue - min) / safeRange) * usableWidth;
    if (prefersReducedMotion) {
      x.set(targetPx);
    } else {
      animate(x, targetPx, { type: 'spring', duration: 0.35, bounce: 0 });
    }
  }, [clampedValue, min, safeRange, usableWidth, prefersReducedMotion, x]);

  const progressScaleX = useTransform(x, (latestX) =>
    Math.max(0, Math.min(1, (latestX + knobDiameter / 2) / Math.max(1, trackWidth)))
  );
  const bubbleX = useTransform(x, (latestX) => latestX + knobDiameter / 2);

  const snapFromPx = (rawPx: number): number => {
    const clampedPx = Math.max(0, Math.min(usableWidth, rawPx));
    const rawVal = min + (clampedPx / usableWidth) * safeRange;
    const stepped = Math.round((rawVal - min) / step) * step + min;
    return Math.max(min, Math.min(max, stepped));
  };

  const clientXToPx = (clientX: number): number => {
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect) return ratio * usableWidth;
    return Math.max(0, Math.min(usableWidth, clientX - rect.left - knobDiameter / 2));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    x.stop();
    const px = clientXToPx(e.clientX);
    const now = performance.now();
    dragMetaRef.current = {
      active: true,
      pointerId: e.pointerId,
      lastPx: px,
      lastTime: now,
      velocity: 0
    };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore synthetic event limitation
    }
    setIsDragging(true);
    x.set(px);

    const nextVal = snapFromPx(px);
    if (nextVal !== lastDragValRef.current) {
      lastDragValRef.current = nextVal;
      onChange(nextVal);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const meta = dragMetaRef.current;
    if (!meta.active || e.pointerId !== meta.pointerId) return;

    const px = clientXToPx(e.clientX);
    const now = performance.now();
    const dt = Math.max(8, now - meta.lastTime);
    const instVelocity = ((px - meta.lastPx) / dt) * 1000;
    meta.velocity = meta.velocity * 0.4 + instVelocity * 0.6;
    meta.lastPx = px;
    meta.lastTime = now;

    x.set(px);
    const nextVal = snapFromPx(px);
    if (nextVal !== lastDragValRef.current) {
      lastDragValRef.current = nextVal;
      onChange(nextVal);
    }
  };

  const finishDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const meta = dragMetaRef.current;
    if (!meta.active || e.pointerId !== meta.pointerId) return;
    meta.active = false;
    setIsDragging(false);

    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // ignore
    }

    const finalPx = clientXToPx(e.clientX);
    const snappedVal = snapFromPx(finalPx);
    if (snappedVal !== lastDragValRef.current) {
      lastDragValRef.current = snappedVal;
      onChange(snappedVal);
    }
    const targetPx = ((snappedVal - min) / safeRange) * usableWidth;

    if (prefersReducedMotion) {
      x.set(targetPx);
    } else {
      animate(x, targetPx, {
        type: 'spring',
        duration: 0.5,
        bounce: 0,
        velocity: meta.velocity
      });
    }
  };

  return (
    <div className="relative pt-6 pb-1.5 w-full max-w-xs select-none">
      {/* Header Label and Current Value */}
      <div className="flex items-center justify-between text-sm font-bold text-black dark:text-white mb-2">
        <span>{resolvedLabel}:</span>
        <span className="font-extrabold text-black dark:text-emerald-100 bg-amber-100 dark:bg-emerald-900/90 border border-amber-300 dark:border-emerald-700 px-2 py-0.5 rounded font-mono tabular-nums">
          RM {clampedValue} {isEn ? '/mo' : '/bulan'}
        </span>
      </div>

      {/* Slider Track and Knob Container */}
      <div
        ref={trackRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        style={{ touchAction: 'none' }}
        className="relative flex items-center h-6 w-full cursor-pointer"
      >
        {/* Floating Bubble Value Indicator (transform-only translate3d) */}
        <motion.div
          style={{ x: bubbleX }}
          className="absolute left-0 -top-7 pointer-events-none z-30"
        >
          <div
            className={`-translate-x-1/2 relative px-2 py-0.5 rounded-lg bg-emerald-700 text-white border border-emerald-500/80 text-[0.8125rem] font-black font-mono tabular-nums shadow-md whitespace-nowrap transition-transform duration-150 ${
              isDragging ? 'scale-110' : 'scale-100'
            }`}
          >
            RM {clampedValue}
            <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-emerald-700" />
          </div>
        </motion.div>

        {/* Track Bar (transform scaleX fill — no layout repaint) */}
        <div className="relative w-full h-2.5 bg-slate-100 border border-slate-300 dark:border-slate-600 dark:bg-slate-700 rounded-full overflow-hidden">
          <motion.div
            style={{ scaleX: progressScaleX, transformOrigin: 'left center' }}
            className="w-full h-full bg-gradient-to-r from-emerald-500 via-teal-500 to-blue-600 rounded-full"
          />
        </div>

        {/* Accessible Range Input for Keyboard & Screen Readers */}
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={clampedValue}
          aria-label={resolvedLabel}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          onChange={(e) => onChange(Number(e.target.value))}
          className="sr-only"
        />

        {/* Custom Visible Knob (transform-only translate3d) */}
        <motion.div
          style={{
            x,
            y: '-50%',
            width: `${knobDiameter}px`,
            height: `${knobDiameter}px`
          }}
          className={`absolute left-0 top-1/2 rounded-full bg-white dark:bg-slate-100 border-2 border-amber-400 shadow-md pointer-events-none z-10 ${
            isFocused ? 'ring-2 ring-emerald-500 ring-offset-2 dark:ring-offset-zinc-900' : ''
          }`}
        />
      </div>

      {/* Min/Max Labels perfectly aligned with track edges */}
      <div className="flex justify-between text-[0.8125rem] text-black/65 dark:text-white/70 mt-1 font-medium tabular-nums">
        <span>RM {min}</span>
        <span>RM {max}</span>
      </div>
    </div>
  );
};

