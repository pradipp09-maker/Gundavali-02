import { useState } from 'react';
import { safeUrl } from '../lib/supabase';

interface CivicEmblemProps {
  logoUrl?: string | null;
  size?: 'sm' | 'md' | 'lg';
  alt?: string;
}

export function CivicEmblem({ logoUrl, size = 'md', alt = 'Gram Panchayat Emblem' }: CivicEmblemProps) {
  const [failed, setFailed] = useState(false);
  const validUrl = safeUrl(logoUrl);

  const dims = size === 'sm' ? 'h-9 w-9' : size === 'lg' ? 'h-16 w-16' : 'h-12 w-12';

  if (validUrl && !failed) {
    return (
      <img
        src={validUrl}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`${dims} object-contain shrink-0 rounded`}
      />
    );
  }

  return (
    <div
      className={`${dims} shrink-0 rounded-full bg-[#0F2B5B] border border-[#1B6B3A]/40 flex items-center justify-center`}
      aria-label={alt}
    >
      <svg
        viewBox="0 0 48 48"
        fill="none"
        className="h-[72%] w-[72%]"
        role="img"
        aria-hidden="true"
      >
        <circle cx="24" cy="24" r="21" stroke="#FFFFFF" strokeWidth="1.5" strokeOpacity="0.85" />
        <circle cx="24" cy="24" r="16.5" stroke="#86EFAC" strokeWidth="1" strokeOpacity="0.65" />
        <path
          d="M14 31H34M16 31V22L24 16L32 22V31M21 31V25H27V31"
          stroke="#FFFFFF"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M18 35H30" stroke="#86EFAC" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    </div>
  );
}
