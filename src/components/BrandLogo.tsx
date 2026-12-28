import React from 'react';

export interface BrandLogoProps {
  variant?: 'lockup' | 'symbol';
  size?: 'sm' | 'md' | 'lg';
  theme?: 'light' | 'dark';
  animated?: boolean;
  className?: string;
}

const SYMBOL_SIZES = {
  sm: 'w-7 h-7',
  md: 'w-8 h-8 sm:w-9 sm:h-9',
  lg: 'w-10 h-10 sm:w-11 sm:h-11',
} as const;

const WORDMARK_SIZES = {
  sm: 'text-[17px] sm:text-[19px]',
  md: 'text-[19px] sm:text-[23px]',
  lg: 'text-2xl sm:text-3xl',
} as const;

/**
 * pro promptstudio — Foundry Mark (Concept D)
 * 256x256 integer Swiss grid with SW-NE diagonal symmetry.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'lockup',
  size = 'md',
  theme = 'light',
  animated = false,
  className = '',
}) => {
  const isDark = theme === 'dark';
  const primaryFill = isDark ? '#F7F6F2' : '#141413';
  const tileFill = isDark ? '#9FA6B5' : '#8E93A0';
  const proTextClass = isDark ? 'text-[#9FA6B5]' : 'text-[#767B86]';
  const studioTextClass = isDark ? 'text-[#F7F6F2]' : 'text-[#141413]';

  const symbol = (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 256 256"
      fill="none"
      role="img"
      aria-label="pro promptstudio Foundry Mark"
      className={`${SYMBOL_SIZES[size]} shrink-0 overflow-visible`}
    >
      <g className={animated ? 'pps-mark-settle' : undefined}>
        <path
          className={animated ? 'pps-frame-in' : undefined}
          fill={primaryFill}
          d="M 32 32 H 132 V 60 H 60 V 196 H 196 V 124 H 224 V 224 H 32 Z"
        />
        <path
          className={animated ? 'pps-inner-in' : undefined}
          fill={primaryFill}
          d="M 84 84 H 112 V 144 H 172 V 172 H 84 Z"
        />
        <path
          className={`${animated ? 'pps-tile-in ' : ''}transition-transform duration-300 ease-out group-hover:translate-x-[5px] group-hover:-translate-y-[5px]`}
          fill={tileFill}
          d="M 160 32 H 224 V 96 H 160 Z"
        />
      </g>
    </svg>
  );

  if (variant === 'symbol') {
    return <span className={`inline-flex items-center justify-center ${className}`}>{symbol}</span>;
  }

  return (
    <span className={`inline-flex items-center gap-2.5 sm:gap-3 select-none ${className}`}>
      {symbol}
      <span
        className={`pps-wordmark ${WORDMARK_SIZES[size]} leading-none tracking-[-0.03em] whitespace-nowrap`}
      >
        <span className={`font-medium ${proTextClass}`}>pro</span>{' '}
        <span className={`font-semibold ${studioTextClass}`}>promptstudio</span>
      </span>
    </span>
  );
};
