import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        surface: {
          base: 'var(--surface-base)',
          primary: 'var(--surface-primary)',
          secondary: 'var(--surface-secondary)',
          mint: 'var(--surface-mint)',
          sky: 'var(--surface-sky)',
          elevated: 'var(--surface-elevated)',
          interactive: 'var(--surface-interactive)',
        },
        border: {
          subtle: 'var(--border-subtle)',
          default: 'var(--border-default)',
          strong: 'var(--border-strong)',
        },
        text: {
          primary: 'var(--text-primary)',
          heading: 'var(--text-heading)',
          secondary: 'var(--text-secondary)',
          muted: 'var(--text-muted)',
        },
        teal: {
          DEFAULT: 'var(--accent-teal)',
          solid: 'var(--accent-teal-solid)',
          surface: 'var(--accent-teal-surface)',
          ink: 'var(--text-on-teal)',
        },
        sage: 'var(--accent-sage)',
        'mint-fresh': 'var(--accent-mint-fresh)',
        coral: 'var(--accent-coral)',
        amber: {
          DEFAULT: 'var(--accent-amber)',
          fill: 'var(--accent-amber-fill)',
          solid: 'var(--accent-amber-solid)',
          surface: 'var(--accent-amber-surface)',
          ink: 'var(--text-on-amber)',
        },
        severe: {
          DEFAULT: 'var(--accent-severe)',
          solid: 'var(--accent-severe-solid)',
          surface: 'var(--accent-severe-surface)',
        },
        success: {
          DEFAULT: 'var(--accent-success)',
          surface: 'var(--accent-success-surface)',
        },
        info: {
          DEFAULT: 'var(--accent-info)',
          surface: 'var(--accent-info-surface)',
        },
      },
      fontFamily: {
        sans: [
          '"Inter"',
          '"Noto Sans Devanagari"',
          'system-ui',
          '-apple-system',
          'Segoe UI',
          'Roboto',
          'sans-serif',
        ],
        heading: [
          '"Manrope"',
          '"Inter"',
          '"Noto Sans Devanagari"',
          'system-ui',
          'sans-serif',
        ],
        mono: [
          '"JetBrains Mono"',
          'ui-monospace',
          'SFMono-Regular',
          'Menlo',
          'monospace',
        ],
      },
      borderRadius: {
        control: 'var(--radius-control)',
        card: 'var(--radius-card)',
        panel: 'var(--radius-panel)',
      },
      boxShadow: {
        card: 'var(--shadow-card)',
        elevated: 'var(--shadow-elevated)',
      },
      transitionTimingFunction: {
        calm: 'var(--ease-calm)',
      },
      transitionDuration: {
        fast: 'var(--duration-fast)',
        base: 'var(--duration-base)',
      },
      keyframes: {
        'accordion-down': {
          from: { height: '0' },
          to: { height: 'var(--radix-accordion-content-height)' },
        },
        'accordion-up': {
          from: { height: 'var(--radix-accordion-content-height)' },
          to: { height: '0' },
        },
      },
      animation: {
        'accordion-down': 'accordion-down 200ms cubic-bezier(0.16, 1, 0.3, 1)',
        'accordion-up': 'accordion-up 180ms cubic-bezier(0.16, 1, 0.3, 1)',
      },
    },
  },
  plugins: [],
};

export default config;
