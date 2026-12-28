import React from 'react';
import { useTheme } from '../context/ThemeContext';

export interface BrandLogoProps {
  variant?: 'lockup' | 'symbol';
  size?: 'sm' | 'md' | 'lg';
  theme?: 'light' | 'dark' | 'auto';
  animated?: boolean;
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
 * ProPrompt Studio — Foundry Mark (Concept D)
 * 256x256 integer Swiss grid with SW-NE diagonal symmetry.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'lockup',
  size = 'md',
  theme = 'auto',
  animated = false,
  className = '',
}) => {
  const { theme: activeTheme } = useTheme();
  const resolvedTheme = theme === 'auto' ? activeTheme : theme;
  const isDark = resolvedTheme === 'dark';

  const primaryFill = isDark ? '#F4F4F5' : '#111113';
  const tileFill = isDark ? '#9A9AA6' : '#848892';
  const inkClass = isDark ? 'text-[#F4F4F5]' : 'text-[#111113]';
  const mutedClass = isDark ? 'text-[#9A9AA6]' : 'text-[#646872]';

  const symbol = (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 256 256"
      fill="none"
      role="img"
      aria-label="pro promptstudio Foundry Mark"
      className={`${SYMBOL_SIZES[size]} shrink-0 overflow-visible`}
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
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      {symbol}
      <span
        className={`inline-flex items-baseline font-display font-semibold ${WORDMARK_SIZES[size]} leading-none tracking-[-0.03em] whitespace-nowrap`}
      >
        <span className={mutedClass}>pro</span>
        <span className={`ml-[0.18em] ${inkClass}`}>prompt</span>
        <span
          className={`font-editorial italic font-normal text-[1.22em] tracking-normal ml-[0.04em] ${inkClass}`}
        >
          studio
        </span>
      </span>
    </span>
  );
};
