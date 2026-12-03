import { useEffect, useRef, useState } from 'react';

export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReduced(media.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  return reduced;
}

interface UseScrollRevealOptions {
  threshold?: number;
  rootMargin?: string;
}

export function useScrollReveal<T extends HTMLElement = HTMLDivElement>(
  options: UseScrollRevealOptions = {}
) {
  const { threshold = 0.05, rootMargin = '80px 0px 80px 0px' } = options;
  const prefersReducedMotion = usePrefersReducedMotion();
  const ref = useRef<T | null>(null);
  const [isVisible, setIsVisible] = useState<boolean>(prefersReducedMotion);

  useEffect(() => {
    if (prefersReducedMotion) {
      setIsVisible(true);
      return;
    }

    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }

    const rect = node.getBoundingClientRect();
    if (rect.top <= window.innerHeight * 1.15) {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold, rootMargin }
    );

    observer.observe(node);
    const safetyTimer = window.setTimeout(() => {
      setIsVisible(true);
      observer.disconnect();
    }, 900);

    return () => {
      window.clearTimeout(safetyTimer);
      observer.disconnect();
    };
  }, [prefersReducedMotion, threshold, rootMargin]);

  return { ref, isVisible };
}

export function useCountUp(
  target: number,
  isActive: boolean,
  durationMs = 700
): number {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [value, setValue] = useState<number>(() => (prefersReducedMotion ? target : 0));

  useEffect(() => {
    if (prefersReducedMotion || target <= 0) {
      setValue(target);
      return;
    }
    if (!isActive) return;

    let frameId = 0;
    let startTime: number | null = null;

    const tick = (timestamp: number) => {
      if (startTime === null) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(eased * target));

      if (progress < 1) {
        frameId = window.requestAnimationFrame(tick);
      } else {
        setValue(target);
      }
    };

    frameId = window.requestAnimationFrame(tick);
    return () => {
      if (frameId) window.cancelAnimationFrame(frameId);
    };
  }, [target, isActive, durationMs, prefersReducedMotion]);

  return value;
}

// Supports: "RM 4,850", "RM345K", "RM 68.4K", "+85", "78%", "128", "42 Unit"
const METRIC_PATTERN = /^([+\-−]?\s*(?:RM\s*)?)(\d[\d,]*(?:\.\d+)?)(.*)$/i;

function parseMetricTarget(rawValue: string | number): {
  valid: boolean;
  prefix: string;
  target: number;
  decimalPlaces: number;
  useCommas: boolean;
  suffix: string;
} {
  if (typeof rawValue === 'number') {
    if (!Number.isFinite(rawValue)) {
      return { valid: false, prefix: '', target: 0, decimalPlaces: 0, useCommas: false, suffix: '' };
    }
    const str = String(rawValue);
    const dec = str.split('.')[1];
    return {
      valid: true,
      prefix: '',
      target: rawValue,
      decimalPlaces: dec ? dec.length : 0,
      useCommas: false,
      suffix: ''
    };
  }

  const trimmed = String(rawValue ?? '').trim();
  // Do not animate dates, kiosk codes, phone numbers, or multi-number strings like "12/05" or "A-01"
  if (!trimmed || /[\/:]/.test(trimmed) || /^[A-Za-z]-\d+/.test(trimmed)) {
    return { valid: false, prefix: '', target: 0, decimalPlaces: 0, useCommas: false, suffix: '' };
  }

  const match = trimmed.match(METRIC_PATTERN);
  if (!match) {
    return { valid: false, prefix: '', target: 0, decimalPlaces: 0, useCommas: false, suffix: '' };
  }

  const prefix = match[1] ?? '';
  const numStr = match[2];
  const suffix = match[3] ?? '';
  // Reject suffixes containing another digit (e.g., "18 Mei 2026" or "09-771 2000")
  if (/\d/.test(suffix)) {
    return { valid: false, prefix: '', target: 0, decimalPlaces: 0, useCommas: false, suffix: '' };
  }

  const cleanNumStr = numStr.replace(/,/g, '');
  const target = parseFloat(cleanNumStr);
  if (!Number.isFinite(target)) {
    return { valid: false, prefix: '', target: 0, decimalPlaces: 0, useCommas: false, suffix: '' };
  }

  const decimalMatch = cleanNumStr.split('.')[1];
  return {
    valid: true,
    prefix,
    target,
    decimalPlaces: decimalMatch ? decimalMatch.length : 0,
    useCommas: numStr.includes(','),
    suffix
  };
}

export function useAnimatedMetric(
  rawValue: string | number,
  durationMs = 540,
  isActive = true
): string | number {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [displayValue, setDisplayValue] = useState<string | number>(rawValue);
  const previousNumberRef = useRef<number | null>(null);

  useEffect(() => {
    if (prefersReducedMotion) {
      setDisplayValue(rawValue);
      return;
    }

    const parsed = parseMetricTarget(rawValue);
    if (!parsed.valid || parsed.target === 0) {
      setDisplayValue(rawValue);
      if (parsed.valid) previousNumberRef.current = parsed.target;
      return;
    }

    if (!isActive) {
      return;
    }

    const startVal =
      previousNumberRef.current !== null && Math.abs(previousNumberRef.current - parsed.target) > 0.0001
        ? previousNumberRef.current
        : 0;

    if (previousNumberRef.current === parsed.target) {
      setDisplayValue(rawValue);
      return;
    }

    let frameId = 0;
    let startTime: number | null = null;

    const formatNumber = (val: number) => {
      const fixed = val.toFixed(parsed.decimalPlaces);
      if (!parsed.useCommas) return fixed;
      const [intPart, decPart] = fixed.split('.');
      const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
      return decPart !== undefined ? `${formattedInt}.${decPart}` : formattedInt;
    };

    const tick = (timestamp: number) => {
      if (startTime === null) startTime = timestamp;
      const progress = Math.min(1, (timestamp - startTime) / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = startVal + (parsed.target - startVal) * eased;

      if (progress < 1) {
        if (typeof rawValue === 'number') {
          setDisplayValue(parsed.decimalPlaces > 0 ? Number(current.toFixed(parsed.decimalPlaces)) : Math.round(current));
        } else {
          setDisplayValue(`${parsed.prefix}${formatNumber(current)}${parsed.suffix}`);
        }
        frameId = window.requestAnimationFrame(tick);
      } else {
        previousNumberRef.current = parsed.target;
        setDisplayValue(rawValue);
      }
    };

    frameId = window.requestAnimationFrame(tick);
    return () => {
      if (frameId) window.cancelAnimationFrame(frameId);
    };
  }, [rawValue, durationMs, isActive, prefersReducedMotion]);

  return prefersReducedMotion ? rawValue : displayValue;
}
