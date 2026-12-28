import { useState } from 'react';
import { safeUrl } from '../lib/supabase';

interface CivicEmblemProps {
  logoUrl?: string | null;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  alt?: string;
  onDark?: boolean;
}

export function CivicEmblem({
  logoUrl,
  size = 'md',
  alt = 'ग्रामपंचायत गुंदवली लोगो',
  onDark = false,
}: CivicEmblemProps) {
  const [failed, setFailed] = useState(false);
  const validUrl = safeUrl(logoUrl) || '/assets/aistudio/gundavali_logo_wide.png';

  const dims =
    size === 'sm'
      ? 'h-10 w-16'
      : size === 'xl'
      ? 'h-24 w-44'
      : size === 'lg'
      ? 'h-16 w-28'
      : 'h-12 w-22 sm:h-14 sm:w-26';

  if (validUrl && !failed) {
    return (
      <div
        className={`${dims} shrink-0 rounded-lg ${
          onDark ? 'bg-white shadow-sm px-1.5 py-1' : 'bg-white'
        } flex items-center justify-center overflow-hidden transition-transform duration-200 hover:scale-[1.03]`}
      >
        <img
          src={validUrl}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-contain"
        />
      </div>
    );
  }

  return (
    <div
      className="h-12 w-12 shrink-0 rounded-full bg-[#0F2B5B] border border-[#1B6B3A]/40 flex items-center justify-center"
      aria-label={alt}
    >
      <svg viewBox="0 0 48 48" fill="none" className="h-[72%] w-[72%]" role="img" aria-hidden="true">
        <circle cx="24" cy="24" r="21" stroke="#FFFFFF" strokeWidth="1.5" strokeOpacity="0.85" />
        <path
          d="M14 31H34M16 31V22L24 16L32 22V31M21 31V25H27V31"
          stroke="#FFFFFF"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
