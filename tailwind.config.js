/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: '#FAF9F6',
        surface: '#F2F0EA',
        'text-primary': '#141413',
        'text-secondary': '#767B86',
        titanium: '#8E93A0',
        border: '#E4E1D8',
        accent: {
          DEFAULT: '#3B6CFF',
          hover: '#8AAAFF',
          muted: 'rgba(59, 108, 255, 0.1)',
        },
        'brand-dark': {
          DEFAULT: '#141413',
          hover: '#2A2A27',
        },
      },
      fontFamily: {
        display: ['"Clash Display"', 'Epilogue', 'sans-serif'],
        editorial: ['"Instrument Serif"', 'Georgia', 'serif'],
        sans: ['Satoshi', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        card: '0px 2px 4px rgba(20, 20, 19, 0.04), 0px 1px 1px rgba(20, 20, 19, 0.015)',
        'card-hover': '0px 8px 16px -4px rgba(20, 20, 19, 0.08), 0px 4px 6px -2px rgba(20, 20, 19, 0.04)',
      },
    },
  },
  plugins: [],
}
