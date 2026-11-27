import { useId } from 'react';

interface WaivrioLogoProps {
  className?: string;
}

export function WaivrioLogo({ className = 'w-9 h-9 shrink-0' }: WaivrioLogoProps) {
  const gradId = useId();

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="4" y1="4" x2="60" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0f766e" />
          <stop offset="55%" stopColor="#0d9488" />
          <stop offset="100%" stopColor="#14b8a6" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="60" height="60" rx="15" fill={`url(#${gradId})`} />
      <rect
        x="2.75"
        y="2.75"
        width="58.5"
        height="58.5"
        rx="14.25"
        stroke="rgba(255,255,255,0.18)"
        strokeWidth="1.5"
      />
      <path d="M32 10.5L42.5 15.5L32 20.5L21.5 15.5Z" fill="#ffffff" />
      <path
        d="M14.5 28.5L22.5 45.5L32 30.5L41.5 45.5L49.5 24.5"
        stroke="#ffffff"
        strokeWidth="5.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="49.5" cy="16.5" r="3.4" fill="#fbbf24" />
    </svg>
  );
}
