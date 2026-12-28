/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Semantic Studio Dark-First / Gallery Light RGB-channel tokens
        canvas: 'rgb(var(--pps-bg-rgb) / <alpha-value>)',
        surface: 'rgb(var(--pps-surface-rgb) / <alpha-value>)',
        elevated: 'rgb(var(--pps-elevated-rgb) / <alpha-value>)',
        hairline: 'rgb(var(--pps-border-rgb) / <alpha-value>)',
        ink: 'rgb(var(--pps-ink-rgb) / <alpha-value>)',
        muted: 'rgb(var(--pps-muted-rgb) / <alpha-value>)',
        titanium: 'rgb(var(--pps-titanium-rgb) / <alpha-value>)',
        signal: 'rgb(var(--pps-accent-rgb) / <alpha-value>)',

        // Legacy aliases mapped to dynamic CSS vars
        bg: 'rgb(var(--pps-bg-rgb) / <alpha-value>)',
        'text-primary': 'rgb(var(--pps-ink-rgb) / <alpha-value>)',
        'text-secondary': 'rgb(var(--pps-muted-rgb) / <alpha-value>)',
        border: 'rgb(var(--pps-border-rgb) / <alpha-value>)',
        accent: {
          DEFAULT: 'rgb(var(--pps-accent-rgb) / <alpha-value>)',
          hover: '#8AB0FF',
          muted: 'rgb(var(--pps-accent-rgb) / 0.12)',
        },
        obsidian: {
          DEFAULT: '#09090B',
          surface: '#111113',
          elevated: '#17171A',
          border: '#242429',
          ink: '#F4F4F5',
          muted: '#9A9AA6',
        },
      },
      fontFamily: {
        display: ['"Inter Tight"', 'Inter', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        editorial: ['"Instrument Serif"', 'Georgia', 'serif'],
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        card: '0px 1px 0px rgba(255, 255, 255, 0.04) inset, 0px 8px 24px -12px rgba(0, 0, 0, 0.45)',
        'card-hover': '0px 1px 0px rgba(255, 255, 255, 0.08) inset, 0px 18px 40px -16px rgba(0, 0, 0, 0.65)',
      },
    },
  },
  plugins: [],
};
