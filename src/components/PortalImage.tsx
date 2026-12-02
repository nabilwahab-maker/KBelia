import React, { useEffect, useState } from 'react';
import { Building2, Calendar, Award, Store, Megaphone, User } from 'lucide-react';
import { resolveMediaUrl, subscribePortalMediaCache } from '../utils/visualAssets';

interface PortalImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackType?: 'kiosk' | 'program' | 'event' | 'business' | 'b2b' | 'avatar';
  fallbackLabel?: string;
  aspectRatio?: string;
  width?: number | string;
  height?: number | string;
}

const DEFAULT_ASPECT_RATIOS: Record<NonNullable<PortalImageProps['fallbackType']>, string> = {
  avatar: '1 / 1',
  program: '4 / 3',
  b2b: '4 / 3',
  event: '16 / 10',
  business: '16 / 10',
  kiosk: '16 / 10',
};

export const PortalImage: React.FC<PortalImageProps> = ({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackType = 'kiosk',
  fallbackLabel,
  aspectRatio,
  width,
  height,
}) => {
  const [hasError, setHasError] = useState(false);
  const [mediaRevision, setMediaRevision] = useState(0);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  useEffect(() => {
    return subscribePortalMediaCache(() => {
      setMediaRevision((prev) => prev + 1);
    });
  }, []);

  void mediaRevision;
  const resolvedSrc = src ? resolveMediaUrl(src) : '';

  const resolvedAspectRatio =
    aspectRatio ?? (width && height ? undefined : DEFAULT_ASPECT_RATIOS[fallbackType]);

  const sizeStyle: React.CSSProperties | undefined = resolvedAspectRatio
    ? { aspectRatio: resolvedAspectRatio }
    : undefined;

  if (!resolvedSrc || hasError) {
    const Icon =
      fallbackType === 'program'
        ? Award
        : fallbackType === 'event'
          ? Calendar
          : fallbackType === 'business'
            ? Store
            : fallbackType === 'b2b'
              ? Megaphone
              : fallbackType === 'avatar'
                ? User
                : Building2;

    return (
      <div
        className={`bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900 flex flex-col items-center justify-center text-slate-500 dark:text-slate-400 p-2 text-center select-none ${className}`}
        style={sizeStyle}
        role="img"
        aria-label={alt}
      >
        <Icon className="w-5 h-5 opacity-70 shrink-0" />
        {fallbackLabel && (
          <span className="text-[0.8125rem] font-semibold leading-tight line-clamp-2 opacity-80">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      width={width}
      height={height}
      style={sizeStyle}
      decoding="async"
      draggable={false}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
};
