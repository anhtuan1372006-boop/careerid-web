import React from 'react';

export type HeroBandVariant = 'tall' | 'tall-home' | 'medium' | 'thin';

interface HeroBandProps {
  variant?: HeroBandVariant;
  showRightLilac?: boolean;
  className?: string;
}

export const HeroBand: React.FC<HeroBandProps> = ({
  variant = 'tall',
  showRightLilac = true,
  className = '',
}) => {
  if (variant === 'thin') {
    return (
      <div
        className={`pointer-events-none absolute inset-x-0 top-0 z-0 h-[76px] w-full overflow-hidden ${className}`}
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 1536 76"
          preserveAspectRatio="none"
          className="h-full w-full"
        >
          <defs>
            <linearGradient id="mintThinGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#A6F3E3" />
              <stop offset="68%" stopColor="#C8F6EA" />
              <stop offset="92%" stopColor="#E1D5F8" />
              <stop offset="100%" stopColor="#DCCBF7" />
            </linearGradient>
          </defs>
          <path
            d="M0,0 L1536,0 L1536,42 C1360,64 1140,22 860,40 C580,58 300,66 0,34 Z"
            fill="url(#mintThinGrad)"
          />
        </svg>
      </div>
    );
  }

  if (variant === 'medium') {
    return (
      <div
        className={`pointer-events-none absolute inset-x-0 top-0 z-0 h-[195px] w-full overflow-hidden ${className}`}
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 1536 195"
          preserveAspectRatio="none"
          className="h-full w-full"
        >
          <defs>
            <linearGradient id="mintMedGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#A6F3E3" />
              <stop offset="62%" stopColor="#BDF5E8" />
              <stop offset="100%" stopColor="#C9F6EA" />
            </linearGradient>
          </defs>
          <path
            d="M0,0 L1536,0 L1536,190 C1380,108 1190,10 920,68 C670,122 390,170 0,92 Z"
            fill="url(#mintMedGrad)"
          />
        </svg>
      </div>
    );
  }

  if (variant === 'tall-home') {
    return (
      <div
        className={`pointer-events-none absolute inset-x-0 top-0 z-0 h-[620px] w-full overflow-hidden ${className}`}
        aria-hidden="true"
      >
        {/* Mint wavy top band */}
        <svg
          viewBox="0 0 1536 235"
          preserveAspectRatio="none"
          className="h-[195px] md:h-[225px] w-full"
        >
          <defs>
            <linearGradient id="mintHomeGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#9DF1DF" />
              <stop offset="55%" stopColor="#B8F4E7" />
              <stop offset="100%" stopColor="#CBF7EB" />
            </linearGradient>
          </defs>
          <path
            d="M0,0 L1536,0 L1536,140 C1280,192 980,210 690,185 C390,160 180,122 0,152 Z"
            fill="url(#mintHomeGrad)"
          />
        </svg>
        {/* Large organic lilac oval on the right side matching PC/01 */}
        <div
          className="hidden lg:block absolute -right-[95px] top-[52px] h-[520px] w-[520px] rounded-[58%_42%_50%_50%/52%_48%_52%_48%] bg-gradient-to-br from-[#DCCBF7] via-[#E2D3F8] to-[#EDE2FA] opacity-95"
          style={{ transform: 'rotate(-16deg)' }}
        />
      </div>
    );
  }

  // Standard tall mint band (PC 02, 04, 06, 11)
  return (
    <div
      className={`pointer-events-none absolute inset-x-0 top-0 z-0 h-[250px] w-full overflow-hidden ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1536 225"
        preserveAspectRatio="none"
        className="h-[185px] md:h-[220px] w-full"
      >
        <defs>
          <linearGradient id="mintTallGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#A6F3E3" />
            <stop offset="60%" stopColor="#BDF5E8" />
            <stop offset="100%" stopColor="#C9F6EA" />
          </linearGradient>
        </defs>
        <path
          d="M0,0 L1536,0 L1536,155 C1280,210 990,218 680,190 C380,164 170,150 0,188 Z"
          fill="url(#mintTallGrad)"
        />
      </svg>
      {showRightLilac && (
        <div
          className="hidden md:block absolute -right-[75px] top-[34px] h-[155px] w-[340px] rounded-full bg-gradient-to-br from-[#DCCBF7] to-[#EAE0FA] opacity-95"
          style={{ transform: 'rotate(-20deg)' }}
        />
      )}
    </div>
  );
};
