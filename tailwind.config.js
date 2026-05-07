/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        /* Brand — fixed, never change with theme */
        'primary-dark':      '#0B0E11',
        'primary-darker':    '#161A1E',
        'binance-yellow':    '#F0B90B',

        /* Theme-aware — reference CSS variables so light/dark modes work automatically.
           Inside .dashboard-layout, these vars are aliased to --ciq-* tokens.
           Changing --ciq-* in the light theme cascades to every Tailwind utility. */
        'primary-yellow':    'var(--color-primary-yellow)',
        'surface-0':         'var(--color-surface-0)',
        'surface-1':         'var(--color-surface-1)',
        'surface-2':         'var(--color-surface-2)',
        'surface-3':         'var(--color-surface-3)',
        'surface-hover':     'var(--color-surface-hover)',
        'text-primary':      'var(--color-text-primary)',
        'text-secondary':    'var(--color-text-secondary)',
        'text-tertiary':     'var(--color-text-tertiary)',
        'text-disabled':     'var(--color-text-disabled)',
        'accent-yellow':     'var(--color-accent-yellow)',
        'accent-green':      'var(--color-accent-green)',
        'accent-red':        'var(--color-accent-red)',
        'accent-blue':       'var(--color-accent-blue)',
        'border-primary':    'var(--color-border-primary)',
        'border-secondary':  'var(--color-border-secondary)',
        'border-subtle':     'var(--color-border-subtle)',
        'success':           'var(--color-accent-green)',
        'warning':           'var(--color-accent-yellow)',
        'danger':            'var(--color-accent-red)',
        'info':              'var(--color-accent-blue)',
      },
      
      fontSize: {
        'xs': ['11px', { lineHeight: '1.3', letterSpacing: '0' }],
        'sm': ['12px', { lineHeight: '1.4', letterSpacing: '0' }],
        'base': ['13px', { lineHeight: '1.4', letterSpacing: '0' }],
        'md': ['14px', { lineHeight: '1.5', letterSpacing: '0' }],
        'lg': ['15px', { lineHeight: '1.5', letterSpacing: '0.2px' }],
        'xl': ['16px', { lineHeight: '1.6', letterSpacing: '0.2px' }],
        '2xl': ['18px', { lineHeight: '1.6', letterSpacing: '0' }],
        '3xl': ['20px', { lineHeight: '1.6', letterSpacing: '0' }],
        '4xl': ['24px', { lineHeight: '1.4', letterSpacing: '-0.5px' }],
      },
      
      fontWeight: {
        regular: '400',
        medium: '500',
        semibold: '600',
        bold: '700',
      },
      
      spacing: {
        '0.5': '2px',
        '1': '4px',
        '1.5': '6px',
        '2': '8px',
        '2.5': '10px',
        '3': '12px',
        '3.5': '14px',
        '4': '16px',
        '5': '20px',
        '6': '24px',
        '7': '28px',
        '8': '32px',
      },
      
      borderRadius: {
        'xs': '2px',
        'sm': '4px',
        'md': '6px',
        'lg': '8px',
        'xl': '12px',
        '2xl': '16px',
      },
      
      boxShadow: {
        'xs': '0 1px 2px rgba(0, 0, 0, 0.05)',
        'sm': '0 2px 4px rgba(0, 0, 0, 0.1)',
        'md': '0 4px 8px rgba(0, 0, 0, 0.15)',
        'lg': '0 8px 16px rgba(0, 0, 0, 0.2)',
        'xl': '0 12px 24px rgba(0, 0, 0, 0.25)',
        '2xl': '0 16px 32px rgba(0, 0, 0, 0.3)',
      },
      
      transitionTimingFunction: {
        'smooth': 'cubic-bezier(0.16, 1, 0.3, 1)',
        'ease-in-out': 'cubic-bezier(0.4, 0, 0.2, 1)',
      },
    },
  },
  plugins: [],
}
