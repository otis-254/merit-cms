import type { Config } from 'tailwindcss'

export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-jakarta)', 'ui-sans-serif', 'system-ui'],
        display: ['var(--font-poppins)', 'ui-sans-serif', 'system-ui'],
      },
      colors: {
        primary: { 50: '#fff7ed', 100: '#ffedd5', 300: '#fdba74', 500: '#f97316', 600: '#ea580c', 700: '#c2410c', 800: '#9a3412' },
        secondary: { 500: '#1e3a8a', 600: '#1e40af', 950: '#172554' },
      },
      boxShadow: { glow: '0 18px 45px rgb(30 58 138 / 0.14)' },
    },
  },
  plugins: [],
} satisfies Config
