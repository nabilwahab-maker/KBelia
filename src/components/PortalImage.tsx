import React, { useEffect, useState } from 'react';
import { Building2, Calendar, Award, Store, Megaphone, User } from 'lucide-react';
import { getCategoryFallbackImage, resolveMediaUrl, subscribePortalMediaCache } from '../utils/visualAssets';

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
  aspectRatio,
  width,
  height,
}) => {
  const [failedStage, setFailedStage] = useState<0 | 1 | 2>(0);
  const [mediaRevision, setMediaRevision] = useState(0);

  useEffect(() => {
    setFailedStage(0);
  }, [src]);

  useEffect(() => {
    return subscribePortalMediaCache(() => {
      setMediaRevision((prev) => prev + 1);
    });
  }, []);

  void mediaRevision;
  const primarySrc = src ? resolveMediaUrl(src) : '';
  const fallbackSrc = getCategoryFallbackImage(fallbackType);
  const displaySrc = failedStage === 0 && primarySrc ? primarySrc : fallbackSrc;

  const resolvedAspectRatio =
    aspectRatio ?? (width && height ? undefined : DEFAULT_ASPECT_RATIOS[fallbackType]);

  const sizeStyle: React.CSSProperties | undefined = resolvedAspectRatio
    ? { aspectRatio: resolvedAspectRatio }
    : undefined;

  if (!displaySrc || failedStage >= 2) {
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
        className={`bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900 flex items-center justify-center text-slate-500 dark:text-slate-400 p-2 select-none ${className}`}
        style={sizeStyle}
        role="img"
        aria-label={alt}
      >
        <Icon className="w-5 h-5 opacity-70 shrink-0" />
      </div>
    );
  }

  return (
    <img
      src={displaySrc}
      alt={alt}
      width={width}
      height={height}
      style={sizeStyle}
      loading="eager"
      decoding="sync"
      draggable={false}
      referrerPolicy="no-referrer"
      onError={() => {
        setFailedStage((prev) => {
          if (prev === 0 && primarySrc && primarySrc !== fallbackSrc) return 1;
          return 2;
        });
      }}
      className={className}
    />
  );
};
