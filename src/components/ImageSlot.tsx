import { useState } from 'react';
import { Image as ImageIcon, User } from 'lucide-react';
import { safeUrl } from '../lib/supabase';

interface ImageSlotProps {
  src?: string | null;
  alt: string;
  aspect?: 'square' | 'portrait' | 'landscape' | 'wide';
  variant?: 'photo' | 'person';
  fallbackLabel?: string;
  className?: string;
}

export function ImageSlot({
  src,
  alt,
  aspect = 'landscape',
  variant = 'photo',
  fallbackLabel,
  className = '',
}: ImageSlotProps) {
  const [failed, setFailed] = useState(false);
  const validSrc = safeUrl(src);

  const aspectClass =
    aspect === 'square'
      ? 'aspect-square'
      : aspect === 'portrait'
      ? 'aspect-[3/4]'
      : aspect === 'wide'
      ? 'aspect-[16/9]'
      : 'aspect-[4/3]';

  if (validSrc && !failed) {
    return (
      <div className={`${aspectClass} w-full overflow-hidden bg-slate-100 ${className}`}>
        <img
          src={validSrc}
          alt={alt}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={`${aspectClass} w-full bg-slate-100 border border-slate-200 flex flex-col items-center justify-center px-4 text-center ${className}`}
      role="img"
      aria-label={fallbackLabel || alt}
    >
      <div className="h-11 w-11 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-400">
        {variant === 'person' ? (
          <User className="h-5 w-5" aria-hidden="true" />
        ) : (
          <ImageIcon className="h-5 w-5" aria-hidden="true" />
        )}
      </div>
      {fallbackLabel && (
        <p className="mt-2.5 text-xs text-slate-500 max-w-[180px] leading-snug">
          {fallbackLabel}
        </p>
      )}
    </div>
  );
}
