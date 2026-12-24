import React, { useEffect, useState } from 'react';
import { LayoutGrid } from 'lucide-react';
import { VisualType } from '../../data/catalog';
import { resolveMediaUrl } from '../../lib/api';
import { cn } from '../../lib/cn';

interface ProductVisualProps {
  imageSrc?: string;
  visualType: VisualType;
  alt: string;
  className?: string;
  imageClassName?: string;
  eager?: boolean;
  fit?: 'cover' | 'contain';
}

export function ProductVisual({
  imageSrc,
  visualType,
  alt,
  className,
  imageClassName,
  eager = false,
  fit = 'cover',
}: ProductVisualProps) {
  const [imgError, setImgError] = useState(false);
  const resolvedSrc = resolveMediaUrl(imageSrc);

  useEffect(() => {
    setImgError(false);
  }, [resolvedSrc]);

  if (resolvedSrc && !imgError) {
    return (
      <div
        className={cn(
          'relative h-full w-full overflow-hidden',
          fit === 'contain' ? 'bg-white' : 'bg-[#1F2622]',
          className
        )}
      >
        <img
          src={resolvedSrc}
          alt={alt}
          referrerPolicy="no-referrer"
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          fetchPriority={eager ? 'high' : 'auto'}
          onError={() => setImgError(true)}
          className={cn(
            'absolute inset-0 h-full w-full object-center transition-transform duration-300',
            fit === 'contain' ? 'object-contain p-2' : 'object-cover',
            imageClassName
          )}
        />
      </div>
    );
  }

  return (
    <div
      className={cn(
        'relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-b from-[#2A332D] to-[#1D231F] p-5',
        className
      )}
      role="img"
      aria-label={alt}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(217,228,160,0.10),transparent_65%)]" />
      <StudioIllustration type={visualType} />
    </div>
  );
}

function StudioIllustration({ type }: { type: VisualType }) {
  switch (type) {
    case 'lamp':
      return (
        <svg viewBox="0 0 120 100" className="h-24 w-28 drop-shadow-lg" fill="none">
          <ellipse cx="60" cy="84" rx="26" ry="5" fill="#141815" />
          <rect x="44" y="80" width="32" height="5" rx="2.5" fill="#3B453E" />
          <path d="M56 80 L68 38 L44 26" stroke="#C8C1AE" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M36 22 L54 16 L58 26 L40 32 Z" fill="#EAEDE5" />
          <path d="M40 30 L56 26 L70 58 L26 58 Z" fill="url(#lampGlow)" opacity="0.28" />
          <defs>
            <linearGradient id="lampGlow" x1="48" y1="26" x2="48" y2="58" gradientUnits="userSpaceOnUse">
              <stop stopColor="#D9E4A0" />
              <stop offset="1" stopColor="#D9E4A0" stopOpacity="0" />
            </linearGradient>
          </defs>
        </svg>
      );

    case 'speaker':
      return (
        <svg viewBox="0 0 120 100" className="h-24 w-28 drop-shadow-lg" fill="none">
          <ellipse cx="60" cy="82" rx="24" ry="6" fill="#131714" />
          <rect x="40" y="20" width="40" height="62" rx="14" fill="#2A4044" stroke="#4D6E73" strokeWidth="1.5" />
          <ellipse cx="60" cy="24" rx="18" ry="4.5" fill="#1B282A" />
          <ellipse cx="60" cy="24" rx="14" ry="3" stroke="#D9E4A0" strokeWidth="1.5" opacity="0.85" />
          <circle cx="60" cy="48" r="9" fill="#1B282A" stroke="#61878D" strokeWidth="1.2" />
          <circle cx="60" cy="67" r="6" fill="#1B282A" stroke="#61878D" strokeWidth="1.2" />
        </svg>
      );

    case 'camera':
      return (
        <svg viewBox="0 0 120 100" className="h-24 w-28 drop-shadow-lg" fill="none">
          <ellipse cx="60" cy="80" rx="34" ry="6" fill="#131714" />
          <rect x="24" y="30" width="72" height="46" rx="8" fill="#242926" stroke="#46504A" strokeWidth="1.5" />
          <path d="M44 30 L50 20 H70 L76 30 Z" fill="#2D3430" stroke="#46504A" strokeWidth="1.5" />
          <circle cx="60" cy="53" r="17" fill="#171B18" stroke="#A9B7A5" strokeWidth="1.5" />
          <circle cx="60" cy="53" r="11" fill="#111513" stroke="#D9E4A0" strokeWidth="1" opacity="0.7" />
          <circle cx="56" cy="49" r="3" fill="#EAEDE5" opacity="0.35" />
          <circle cx="84" cy="39" r="2.5" fill="#D9E4A0" />
        </svg>
      );

    case 'laptop':
      return (
        <svg viewBox="0 0 120 100" className="h-24 w-28 drop-shadow-lg" fill="none">
          <ellipse cx="60" cy="82" rx="40" ry="5" fill="#131714" />
          <rect x="28" y="22" width="64" height="42" rx="4" fill="#191E1B" stroke="#7A867C" strokeWidth="2" />
          <rect x="32" y="26" width="56" height="34" rx="2" fill="url(#screenGrad)" />
          <path d="M18 66 H102 L108 74 C108 76 106 78 103 78 H17 C14 78 12 76 12 74 L18 66 Z" fill="#B5BCB4" />
          <rect x="49" y="68" width="22" height="3" rx="1.5" fill="#6F7770" />
          <defs>
            <linearGradient id="screenGrad" x1="32" y1="26" x2="88" y2="60" gradientUnits="userSpaceOnUse">
              <stop stopColor="#35463D" />
              <stop offset="1" stopColor="#1D2521" />
            </linearGradient>
          </defs>
        </svg>
      );

    case 'sneakers':
      return (
        <svg viewBox="0 0 120 100" className="h-24 w-28 drop-shadow-lg" fill="none">
          <ellipse cx="60" cy="80" rx="38" ry="6" fill="#131714" />
          <path
            d="M22 64 C22 52 34 40 44 36 L55 44 C64 46 78 52 94 56 C98 58 100 64 98 70 H22 Z"
            fill="#EAEDE5"
          />
          <rect x="21" y="68" width="78" height="8" rx="4" fill="#D4D8CE" />
          <path d="M46 44 L54 50 M52 46 L60 52 M58 48 L66 54" stroke="#8C9789" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'perfume':
      return (
        <svg viewBox="0 0 120 100" className="h-24 w-28 drop-shadow-lg" fill="none">
          <ellipse cx="60" cy="84" rx="24" ry="5" fill="#131714" />
          <rect x="50" y="16" width="20" height="14" rx="2" fill="#232824" stroke="#5A645B" />
          <rect x="55" y="30" width="10" height="6" fill="#C9B38B" />
          <rect x="38" y="36" width="44" height="45" rx="6" fill="#D5BC90" fillOpacity="0.88" stroke="#EDE0C7" strokeWidth="1.5" />
          <rect x="46" y="47" width="28" height="20" rx="2" fill="#EAEDE5" />
          <line x1="52" y1="54" x2="68" y2="54" stroke="#171B18" strokeWidth="2" />
          <line x1="55" y1="60" x2="65" y2="60" stroke="#6E776E" strokeWidth="1.5" />
        </svg>
      );

    case 'fashion-tee':
      return (
        <svg viewBox="0 0 120 100" className="h-24 w-28 drop-shadow-lg" fill="none">
          <path
            d="M36 22 L48 18 C52 24 68 24 72 18 L84 22 L100 38 L88 50 L80 43 V82 H40 V43 L32 50 L20 38 L36 22 Z"
            fill="#D4C39D"
            stroke="#EAE0C8"
            strokeWidth="1.2"
          />
          <path d="M48 18 C52 26 68 26 72 18" stroke="#9C8C6B" strokeWidth="1.5" />
        </svg>
      );

    case 'beauty-skincare':
      return (
        <svg viewBox="0 0 120 100" className="h-24 w-28 drop-shadow-lg" fill="none">
          <ellipse cx="60" cy="83" rx="34" ry="5" fill="#131714" />
          <rect x="30" y="32" width="22" height="48" rx="4" fill="#D8C2B0" />
          <rect x="36" y="20" width="10" height="12" rx="2" fill="#303A34" />
          <rect x="56" y="42" width="18" height="38" rx="4" fill="#E6D5C7" />
          <rect x="61" y="31" width="8" height="11" rx="2" fill="#303A34" />
          <rect x="78" y="54" width="16" height="26" rx="4" fill="#C9B29F" />
          <rect x="81" y="48" width="10" height="6" rx="1.5" fill="#EAEDE5" />
        </svg>
      );

    case 'football':
      return (
        <svg viewBox="0 0 120 100" className="h-24 w-28 drop-shadow-lg" fill="none">
          <ellipse cx="60" cy="83" rx="26" ry="5" fill="#131714" />
          <circle cx="60" cy="50" r="28" fill="#EAEDE5" />
          <polygon points="60,39 69,46 65,57 55,57 51,46" fill="#1F2421" />
          <path d="M60 39 V22 M69 46 L85 39 M65 57 L76 72 M55 57 L44 72 M51 46 L35 39" stroke="#1F2421" strokeWidth="1.6" />
          <polygon points="54,22 66,22 60,28" fill="#1F2421" />
          <polygon points="85,39 87,48 80,45" fill="#1F2421" />
          <polygon points="35,39 33,48 40,45" fill="#1F2421" />
        </svg>
      );

    case 'gamepad':
      return (
        <svg viewBox="0 0 120 100" className="h-24 w-28 drop-shadow-lg" fill="none">
          <ellipse cx="60" cy="80" rx="34" ry="5" fill="#131714" />
          <path
            d="M32 38 C32 32 38 30 45 30 H75 C82 30 88 32 88 38 L95 66 C96 72 90 76 84 73 L74 63 H46 L36 73 C30 76 24 72 25 66 L32 38 Z"
            fill="#343E38"
            stroke="#627166"
            strokeWidth="1.5"
          />
          <path d="M40 42 V52 M35 47 H45" stroke="#EAEDE5" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="77" cy="43" r="2" fill="#D9E4A0" />
          <circle cx="83" cy="48" r="2" fill="#EAEDE5" />
          <circle cx="77" cy="53" r="2" fill="#A9B7A5" />
          <circle cx="71" cy="48" r="2" fill="#A9B7A5" />
          <circle cx="51" cy="55" r="4" fill="#1B201D" stroke="#6F7D73" />
          <circle cx="69" cy="55" r="4" fill="#1B201D" stroke="#6F7D73" />
        </svg>
      );

    case 'air-fryer':
      return (
        <svg viewBox="0 0 120 100" className="h-24 w-28 drop-shadow-lg" fill="none">
          <ellipse cx="60" cy="84" rx="26" ry="5" fill="#131714" />
          <rect x="38" y="20" width="44" height="60" rx="12" fill="#202522" stroke="#4D5750" strokeWidth="1.5" />
          <rect x="44" y="27" width="32" height="10" rx="4" fill="#151917" />
          <circle cx="60" cy="32" r="2.5" fill="#D9E4A0" />
          <path d="M40 52 H80" stroke="#3B453E" strokeWidth="1.5" />
          <rect x="55" y="58" width="10" height="14" rx="3" fill="#3B453E" />
        </svg>
      );

    case 'more-grid':
      return (
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-sv-border-strong bg-sv-card/60 text-sv-offwhite">
          <LayoutGrid className="h-8 w-8" strokeWidth={1.5} />
        </div>
      );

    default:
      return null;
  }
}
