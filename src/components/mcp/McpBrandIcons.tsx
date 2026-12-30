import React from 'react';

interface IconProps {
  className?: string;
}

/**
 * Claude 12-ray burst mark (terracotta #D97757 or currentColor).
 */
export const ClaudeSparkleIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className={className}
  >
    <path
      d="M12 2L13.15 8.1L17 3.34L14.95 9.15L20.66 7L15.9 10.85L22 12L15.9 13.15L20.66 17L14.95 14.85L17 20.66L13.15 15.9L12 22L10.85 15.9L7 20.66L9.05 14.85L3.34 17L8.1 13.15L2 12L8.1 10.85L3.34 7L9.05 9.15L7 3.34L10.85 8.1L12 2Z"
      fill="currentColor"
    />
  </svg>
);

/**
 * Cursor minimal isometric cube mark.
 */
export const CursorIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className={className}
  >
    <path
      d="M12 2.5L20.5 7.4V17.2L12 22.1L3.5 17.2V7.4L12 2.5Z"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <path
      d="M12 2.5L20.5 7.4L12 12.3L3.5 7.4L12 2.5Z"
      fill="currentColor"
      fillOpacity="0.22"
    />
    <path
      d="M12 12.3V22.1"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <path
      d="M12 12.3L20.5 7.4"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <path
      d="M12 12.3L3.5 7.4"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
  </svg>
);

/**
 * Claude Code terminal prompt mark.
 */
export const ClaudeCodeIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className={className}
  >
    <rect
      x="2.5"
      y="4"
      width="19"
      height="16"
      rx="3.5"
      stroke="currentColor"
      strokeWidth="1.7"
    />
    <path
      d="M7 9.5L10 12L7 14.5"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M12.5 14.5H17"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
  </svg>
);

/**
 * Google Antigravity geometric orbital A mark.
 */
export const AntigravityIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className={className}
  >
    <path
      d="M12 3.5L19.2 19.5H15.8L12 10.6L8.2 19.5H4.8L12 3.5Z"
      fill="currentColor"
    />
    <ellipse
      cx="12"
      cy="14.2"
      rx="9.2"
      ry="3.1"
      transform="rotate(-14 12 14.2)"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeOpacity="0.7"
    />
  </svg>
);

/**
 * Generic Agent CLI (</>) mark.
 */
export const AgentCliIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className={className}
  >
    <path
      d="M8 7.5L3.5 12L8 16.5"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M16 7.5L20.5 12L16 16.5"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M13.6 5.5L10.4 18.5"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
    />
  </svg>
);

/**
 * Compact ProPrompt Studio Foundry Mark matching BrandLogo.tsx paths.
 */
export const FoundryMiniMark: React.FC<{
  className?: string;
  primaryColor?: string;
  tileColor?: string;
}> = ({ className = 'w-6 h-6', primaryColor = '#F4F4F5', tileColor = '#6E9BFF' }) => (
  <svg
    viewBox="0 0 256 256"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className={className}
  >
    <path
      fill={primaryColor}
      d="M 32 32 H 132 V 60 H 60 V 196 H 196 V 124 H 224 V 224 H 32 Z"
    />
    <path
      fill={primaryColor}
      d="M 84 84 H 112 V 144 H 172 V 172 H 84 Z"
    />
    <path
      fill={tileColor}
      d="M 160 32 H 224 V 96 H 160 Z"
    />
  </svg>
);
