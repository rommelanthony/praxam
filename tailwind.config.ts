import type { Config } from 'tailwindcss';

// PracXAM design tokens (Dec 2026 redesign).
// Token NAMES are kept from the first brand (navy/teal/violet…) so every page
// re-skins without a rename; only the VALUES changed:
//   navy   → ink (near-black, headings, primary buttons)
//   teal   → "scrub" green (the one accent: correct, progress, primary CTA)
//   violet → ink blue (secondary data series)
// Keep the CSS variables in app/globals.css in sync.
const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#16181D',
          soft: '#ECE9E2',
        },
        teal: {
          DEFAULT: '#0F7B57',
          soft: '#E2F0E8',
          deep: '#0A5A40',
        },
        violet: {
          DEFAULT: '#3150B0',
          soft: '#E7EBF7',
        },
        amber: {
          DEFAULT: 'hsl(32, 80%, 38%)',
          soft: 'hsl(40, 75%, 92%)',
        },
        red: {
          DEFAULT: 'hsl(4, 68%, 46%)',
          soft: 'hsl(6, 70%, 95%)',
        },
        // Highlighter yellow: used sparingly for marks and "new" labels.
        mark: '#FFE36E',
        paper: '#F6F4EF',
        surface: {
          DEFAULT: '#FFFFFF',
          cool: '#EFECE5',
        },
        ink: {
          DEFAULT: '#16181D',
          soft: '#4A4D55',
          muted: '#80838C',
        },
        line: {
          DEFAULT: '#E2DED5',
          strong: '#C9C3B6',
        },
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        display: ['var(--font-display)', 'Georgia', 'serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'monospace'],
      },
      borderRadius: {
        'sm': '6px',
        'md': '8px',
        'lg': '12px',
        'xl': '16px',
        'pill': '9999px',
      },
      boxShadow: {
        'sm': '0 1px 0 rgba(22, 24, 29, 0.04)',
        'md': '0 1px 2px rgba(22, 24, 29, 0.06), 0 4px 12px rgba(22, 24, 29, 0.05)',
        'lg': '0 2px 4px rgba(22, 24, 29, 0.06), 0 16px 32px -12px rgba(22, 24, 29, 0.16)',
        'glow': '0 0 0 3px rgba(15, 123, 87, 0.18)',
      },
      transitionTimingFunction: {
        'brand': 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [],
};

export default config;
