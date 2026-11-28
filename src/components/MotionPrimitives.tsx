import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState
} from 'react';
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue
} from 'motion/react';
import { usePrefersReducedMotion } from '../hooks/useMotion';

// ============================================================================
// 1. SMART TOOLTIP GROUP (Rule 8: Delay only the first; instant once open)
// ============================================================================
interface TooltipGroupContextValue {
  hasOpenOrWarm: () => boolean;
  markOpened: () => void;
  markClosed: () => void;
}

const TooltipGroupContext = createContext<TooltipGroupContextValue>({
  hasOpenOrWarm: () => false,
  markOpened: () => {},
  markClosed: () => {}
});

export const TooltipGroupProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const openCountRef = useRef(0);
  const warmUntilRef = useRef(0);
  const cooldownTimerRef = useRef<number | null>(null);

  const hasOpenOrWarm = useCallback(() => {
    return openCountRef.current > 0 || Date.now() < warmUntilRef.current;
  }, []);

  const markOpened = useCallback(() => {
    if (cooldownTimerRef.current !== null) {
      window.clearTimeout(cooldownTimerRef.current);
      cooldownTimerRef.current = null;
    }
    openCountRef.current += 1;
    warmUntilRef.current = Date.now() + 500;
  }, []);

  const markClosed = useCallback(() => {
    openCountRef.current = Math.max(0, openCountRef.current - 1);
    warmUntilRef.current = Date.now() + 380;
    if (cooldownTimerRef.current !== null) {
      window.clearTimeout(cooldownTimerRef.current);
    }
    cooldownTimerRef.current = window.setTimeout(() => {
      if (openCountRef.current === 0) {
        warmUntilRef.current = 0;
      }
      cooldownTimerRef.current = null;
    }, 390);
  }, []);

  useEffect(() => {
    return () => {
      if (cooldownTimerRef.current !== null) {
        window.clearTimeout(cooldownTimerRef.current);
      }
    };
  }, []);

  return (
    <TooltipGroupContext.Provider value={{ hasOpenOrWarm, markOpened, markClosed }}>
      {children}
    </TooltipGroupContext.Provider>
  );
};

interface TooltipProps {
  content: React.ReactNode;
  children: React.ReactElement<any>;
  side?: 'top' | 'bottom' | 'left' | 'right';
  delayMs?: number;
  disabled?: boolean;
  className?: string;
}

export const Tooltip: React.FC<TooltipProps> = ({
  content,
  children,
  side = 'top',
  delayMs = 360,
  disabled = false,
  className = ''
}) => {
  const { hasOpenOrWarm, markOpened, markClosed } = useContext(TooltipGroupContext);
  const prefersReducedMotion = usePrefersReducedMotion();
  const [isVisible, setIsVisible] = useState(false);
  const [wasInstant, setWasInstant] = useState(false);
  const timerRef = useRef<number | null>(null);
  const isMountedOpenRef = useRef(false);

  const clearPending = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const openNow = useCallback(
    (instant: boolean) => {
      if (disabled || !content) return;
      clearPending();
      if (!isMountedOpenRef.current) {
        isMountedOpenRef.current = true;
        markOpened();
      }
      setWasInstant(instant);
      setIsVisible(true);
    },
    [clearPending, content, disabled, markOpened]
  );

  const handleEnter = useCallback(() => {
    if (disabled || !content) return;
    clearPending();
    if (hasOpenOrWarm()) {
      openNow(true);
    } else {
      timerRef.current = window.setTimeout(() => {
        timerRef.current = null;
        openNow(false);
      }, delayMs);
    }
  }, [clearPending, content, delayMs, disabled, hasOpenOrWarm, openNow]);

  const handleLeave = useCallback(() => {
    clearPending();
    if (isMountedOpenRef.current) {
      isMountedOpenRef.current = false;
      markClosed();
    }
    setIsVisible(false);
  }, [clearPending, markClosed]);

  useEffect(() => {
    return () => {
      clearPending();
      if (isMountedOpenRef.current) {
        isMountedOpenRef.current = false;
        markClosed();
      }
    };
  }, [clearPending, markClosed]);

  const posClasses: Record<'top' | 'bottom' | 'left' | 'right', string> = {
    top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
    bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
    left: 'right-full top-1/2 -translate-y-1/2 mr-2',
    right: 'left-full top-1/2 -translate-y-1/2 ml-2'
  };

  const originClasses: Record<'top' | 'bottom' | 'left' | 'right', string> = {
    top: 'origin-bottom',
    bottom: 'origin-top',
    left: 'origin-right',
    right: 'origin-left'
  };

  return (
    <span
      className={`relative inline-flex shrink-0 ${className}`}
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      onFocus={handleEnter}
      onBlur={handleLeave}
      onKeyDown={(e) => {
        if (e.key === 'Escape') handleLeave();
      }}
    >
      {children}
      <AnimatePresence>
        {isVisible && content && (
          <motion.span
            role="tooltip"
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.97 }
            }
            animate={{ opacity: 1, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.97 }
            }
            transition={{
              duration: prefersReducedMotion ? 0.08 : wasInstant ? 0.08 : 0.14,
              ease: 'easeOut'
            }}
            className={`pointer-events-none absolute z-[120] whitespace-nowrap rounded-lg bg-slate-900 dark:bg-zinc-100 px-2.5 py-1.5 text-[11px] font-semibold text-white dark:text-zinc-950 shadow-lg border border-slate-700/80 dark:border-zinc-300 ${posClasses[side]} ${originClasses[side]}`}
          >
            {content}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
};

// ============================================================================
// 2. DIRECTIONAL STEPPER (Rule 4: Slide next step in from direction of travel)
// ============================================================================
interface DirectionalStepPanelProps {
  stepKey: string | number;
  orderIndex?: number;
  children: React.ReactNode;
  className?: string;
}

export const DirectionalStepPanel: React.FC<DirectionalStepPanelProps> = ({
  stepKey,
  orderIndex,
  children,
  className = ''
}) => {
  const prefersReducedMotion = usePrefersReducedMotion();
  const numericOrder = typeof orderIndex === 'number'
    ? orderIndex
    : typeof stepKey === 'number'
      ? stepKey
      : 0;
  const prevOrderRef = useRef(numericOrder);
  const directionRef = useRef<1 | -1>(1);

  if (numericOrder !== prevOrderRef.current) {
    directionRef.current = numericOrder > prevOrderRef.current ? 1 : -1;
    prevOrderRef.current = numericOrder;
  }

  const direction = directionRef.current;

  return (
    <div className={`overflow-hidden ${className}`}>
      <AnimatePresence mode="wait" custom={direction} initial={false}>
        <motion.div
          key={String(stepKey)}
          custom={direction}
          variants={{
            enter: (dir: number) =>
              prefersReducedMotion
                ? { opacity: 0 }
                : { x: dir > 0 ? 36 : -36, opacity: 0, scale: 0.99 },
            center: { x: 0, opacity: 1, scale: 1 },
            exit: (dir: number) =>
              prefersReducedMotion
                ? { opacity: 0 }
                : { x: dir > 0 ? -24 : 24, opacity: 0, scale: 0.99 }
          }}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{
            duration: prefersReducedMotion ? 0.1 : 0.22,
            ease: [0.22, 1, 0.36, 1]
          }}
        >
          {children}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

// ============================================================================
// 3. ELASTIC EDGE-RESISTANCE CAROUSEL (Rule 10 + Rule 9 velocity spring)
// ============================================================================
interface ElasticCarouselProps {
  currentIndex: number;
  totalSlides: number;
  onIndexChange: (nextIndex: number) => void;
  children: React.ReactNode;
  className?: string;
}

export const ElasticCarousel: React.FC<ElasticCarouselProps> = ({
  currentIndex,
  totalSlides,
  onIndexChange,
  children,
  className = ''
}) => {
  const prefersReducedMotion = usePrefersReducedMotion();
  const x = useMotionValue(0);
  const dragStateRef = useRef<{
    active: boolean;
    pointerId: number | null;
    startX: number;
    startY: number;
    lastX: number;
    lastTime: number;
    velocityX: number;
    isHorizontalLock: boolean;
    hasMoved: boolean;
  }>({
    active: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastTime: 0,
    velocityX: 0,
    isHorizontalLock: false,
    hasMoved: false
  });

  const applyRubberbandResistance = (rawDx: number): number => {
    const atStart = currentIndex <= 0 && rawDx > 0;
    const atEnd = currentIndex >= totalSlides - 1 && rawDx < 0;
    if (!atStart && !atEnd) {
      return Math.max(-180, Math.min(180, rawDx * 0.72));
    }
    // Progressive resistance past either end: grows stiffer the further you pull
    const maxPull = 62;
    const absDx = Math.abs(rawDx);
    const resisted = maxPull * (1 - Math.exp(-absDx / 145));
    return Math.sign(rawDx) * resisted;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || totalSlides <= 1) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const target = e.target as HTMLElement | null;
    if (target && target.closest('button, a, input, select, textarea')) return;

    x.stop();
    const now = performance.now();
    dragStateRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastTime: now,
      velocityX: 0,
      isHorizontalLock: false,
      hasMoved: false
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = dragStateRef.current;
    if (!st.active || e.pointerId !== st.pointerId) return;

    const dx = e.clientX - st.startX;
    const dy = e.clientY - st.startY;

    if (!st.isHorizontalLock) {
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
      if (Math.abs(dy) > Math.abs(dx)) {
        st.active = false;
        return;
      }
      st.isHorizontalLock = true;
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // ignore pointer capture issues in synthetic tests
      }
    }

    st.hasMoved = true;
    const now = performance.now();
    const dt = Math.max(8, now - st.lastTime);
    const instVelocity = ((e.clientX - st.lastX) / dt) * 1000;
    st.velocityX = st.velocityX * 0.45 + instVelocity * 0.55;
    st.lastX = e.clientX;
    st.lastTime = now;

    x.set(applyRubberbandResistance(dx));
  };

  const finishDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = dragStateRef.current;
    if (!st.active || e.pointerId !== st.pointerId) return;
    st.active = false;

    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // ignore
    }

    const rawDx = e.clientX - st.startX;
    const velocity = st.velocityX;
    const threshold = 48;
    const flickThreshold = 340;

    if (st.hasMoved) {
      if ((rawDx < -threshold || velocity < -flickThreshold) && currentIndex < totalSlides - 1) {
        onIndexChange(currentIndex + 1);
      } else if ((rawDx > threshold || velocity > flickThreshold) && currentIndex > 0) {
        onIndexChange(currentIndex - 1);
      }
    }

    animate(x, 0, {
      type: 'spring',
      duration: 0.5,
      bounce: 0,
      velocity
    });
  };

  return (
    <motion.div
      style={{ x, touchAction: 'pan-y' }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
      className={`select-none ${totalSlides > 1 && !prefersReducedMotion ? 'cursor-grab active:cursor-grabbing' : ''} ${className}`}
    >
      {children}
    </motion.div>
  );
};

// ============================================================================
// 4. VELOCITY-HANDOFF DRAG DRAWER PANEL (Rule 9: animate(x, 0, spring velocity))
// ============================================================================
interface DraggableDrawerPanelProps {
  dismissDirection: 'left' | 'right';
  onDismiss: () => void;
  children: React.ReactNode;
  className?: string;
}

export const DraggableDrawerPanel: React.FC<DraggableDrawerPanelProps> = ({
  dismissDirection,
  onDismiss,
  children,
  className = ''
}) => {
  const prefersReducedMotion = usePrefersReducedMotion();
  const x = useMotionValue(0);
  const dragRef = useRef<{
    active: boolean;
    pointerId: number | null;
    startX: number;
    startY: number;
    lastX: number;
    lastTime: number;
    velocityX: number;
    locked: boolean;
  }>({
    active: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastTime: 0,
    velocityX: 0,
    locked: false
  });

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const target = e.target as HTMLElement | null;
    if (target && target.closest('input, select, textarea')) return;

    x.stop();
    const now = performance.now();
    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastTime: now,
      velocityX: 0,
      locked: false
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = dragRef.current;
    if (!st.active || e.pointerId !== st.pointerId) return;

    const dx = e.clientX - st.startX;
    const dy = e.clientY - st.startY;

    if (!st.locked) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      if (Math.abs(dy) > Math.abs(dx)) {
        st.active = false;
        return;
      }
      st.locked = true;
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    }

    const now = performance.now();
    const dt = Math.max(8, now - st.lastTime);
    const instVel = ((e.clientX - st.lastX) / dt) * 1000;
    st.velocityX = st.velocityX * 0.45 + instVel * 0.55;
    st.lastX = e.clientX;
    st.lastTime = now;

    // Allow pulling toward dismissDirection; elastic resistance opposite way
    const isTowardDismiss = dismissDirection === 'left' ? dx < 0 : dx > 0;
    if (isTowardDismiss) {
      x.set(dx);
    } else {
      x.set(Math.sign(dx) * Math.min(24, Math.abs(dx) * 0.22));
    }
  };

  const handlePointerRelease = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = dragRef.current;
    if (!st.active || e.pointerId !== st.pointerId) return;
    st.active = false;

    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // ignore
    }

    const currentX = x.get();
    const velocity = st.velocityX;
    const shouldDismiss =
      dismissDirection === 'left'
        ? currentX < -95 || velocity < -420
        : currentX > 95 || velocity > 420;

    if (shouldDismiss) {
      const targetOut = dismissDirection === 'left' ? -320 : 320;
      animate(x, targetOut, {
        type: 'spring',
        duration: 0.36,
        bounce: 0,
        velocity,
        onComplete: onDismiss
      });
    } else {
      animate(x, 0, {
        type: 'spring',
        duration: 0.5,
        bounce: 0,
        velocity
      });
    }
  };

  return (
    <motion.div
      style={{ x, touchAction: 'pan-y' }}
      initial={
        prefersReducedMotion
          ? { opacity: 0 }
          : { opacity: 0, x: dismissDirection === 'left' ? -24 : 24, scale: 0.97 }
      }
      animate={{ opacity: 1, x: 0, scale: 1 }}
      transition={{
        type: 'spring',
        duration: prefersReducedMotion ? 0.1 : 0.35,
        bounce: 0
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerRelease}
      onPointerCancel={handlePointerRelease}
      className={className}
    >
      {children}
    </motion.div>
  );
};

// ============================================================================
// 5. WRONG-PASSWORD SHAKE HELPER (Rule 3: 360ms horizontal shake + red field)
// ============================================================================
export function usePasswordErrorShake() {
  const [hasError, setHasError] = useState(false);
  const [shakeTick, setShakeTick] = useState(0);
  const [isShaking, setIsShaking] = useState(false);
  const timerRef = useRef<number | null>(null);

  const triggerError = useCallback(() => {
    setHasError(true);
    setIsShaking(false);
    setShakeTick((n) => n + 1);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    window.requestAnimationFrame(() => {
      setIsShaking(true);
      timerRef.current = window.setTimeout(() => {
        setIsShaking(false);
        timerRef.current = null;
      }, 380);
    });
  }, []);

  const clearError = useCallback(() => {
    setHasError(false);
    setIsShaking(false);
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  return {
    hasError,
    isShaking,
    shakeTick,
    triggerError,
    clearError
  };
}
