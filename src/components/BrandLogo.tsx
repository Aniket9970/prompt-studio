import React from 'react';
import { useTheme } from '../context/ThemeContext';

export interface BrandLogoProps {
  variant?: 'lockup' | 'symbol';
  size?: 'sm' | 'md' | 'lg';
  theme?: 'light' | 'dark' | 'auto';
  animated?: boolean;
  isPro?: boolean;
  isLifetime?: boolean;
  className?: string;
}

const SYMBOL_SIZES = {
  sm: 'w-6 h-6',
  md: 'w-7 h-7 sm:w-8 sm:h-8',
  lg: 'w-9 h-9 sm:w-10 sm:h-10',
} as const;

const WORDMARK_SIZES = {
  sm: 'text-[16px]',
  md: 'text-[17px] sm:text-[19px]',
  lg: 'text-2xl sm:text-3xl',
} as const;

/**
 * propromptstudio — Foundry Mark (Concept D)
 * 256x256 integer Swiss grid with SW-NE diagonal symmetry.
 * Pro & Lifetime members receive a luminous corner tile accent and compact tier pill.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'lockup',
  size = 'md',
  theme = 'auto',
  animated = false,
  isPro = false,
  isLifetime = false,
  className = '',
}) => {
  const { theme: activeTheme } = useTheme();
  const resolvedTheme = theme === 'auto' ? activeTheme : theme;
  const isDark = resolvedTheme === 'dark';

  const primaryFill = isDark ? '#F4F4F5' : '#111113';
  const tileFill = isLifetime
    ? '#E5C07B'
    : isPro
    ? '#6E9BFF'
    : isDark
    ? '#9A9AA6'
    : '#848892';
  const inkClass = isDark ? 'text-[#F4F4F5]' : 'text-[#111113]';
  const glowFilter = isLifetime
    ? 'drop-shadow-[0_0_8px_rgba(229,192,123,0.65)]'
    : isPro
    ? 'drop-shadow-[0_0_8px_rgba(110,155,255,0.7)]'
    : '';

  const symbol = (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 256 256"
      fill="none"
      role="img"
      aria-label="propromptstudio Foundry Mark"
      className={`${SYMBOL_SIZES[size]} shrink-0 overflow-visible ${glowFilter}`}
    >
      <g>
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
    <span className={`inline-flex items-center gap-2 sm:gap-2.5 select-none ${className}`}>
      {symbol}
      <span
        className={`inline-flex items-baseline font-display font-medium ${WORDMARK_SIZES[size]} leading-none tracking-[-0.03em] whitespace-nowrap ${inkClass}`}
      >
        <span>proprompt</span>
        <span className="font-editorial italic font-normal text-[1.24em] tracking-normal ml-[0.02em]">
          studio
        </span>
      </span>
      {isPro && (
        <span
          className={`font-mono text-[9px] font-medium uppercase tracking-[0.12em] px-1.5 py-0.5 rounded-full border leading-none shrink-0 ${
            isLifetime
              ? 'border-amber-300/45 bg-amber-400/15 text-amber-300 shadow-[0_0_12px_rgba(229,192,123,0.3)]'
              : 'border-signal/45 bg-signal/15 text-signal shadow-[0_0_12px_rgba(110,155,255,0.35)]'
          }`}
        >
          {isLifetime ? '∞' : 'PRO'}
        </span>
      )}
    </span>
  );
};
