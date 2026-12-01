import { useEffect, useRef } from 'react';
import type React from 'react';

/**
 * Standardizes modal dismissal across the portal:
 * - Closes on Escape key press (unless disabled, e.g. while saving).
 * - Returns an outer-backdrop click handler that closes when clicking outside the dialog.
 */
export function useModalDismiss(
  isOpen: boolean,
  onClose: () => void,
  disabled: boolean = false
) {
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!isOpen || disabled) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCloseRef.current();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, disabled]);

  const handleBackdropClick = (e: React.MouseEvent<HTMLElement>) => {
    if (!disabled && e.target === e.currentTarget) {
      onCloseRef.current();
    }
  };

  return { handleBackdropClick };
}
