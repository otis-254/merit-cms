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
        primary: { 50: '#fff4f1', 100: '#ffe5df', 300: '#fda99b', 500: '#e56b5d', 600: '#d9584b', 700: '#b84339', 800: '#96382f' },
        secondary: { 500: '#29333d', 600: '#202a33', 950: '#131a20' },
      },
      boxShadow: { glow: '0 18px 45px rgb(41 51 61 / 0.12)' },
    },
  },
  plugins: [],
} satisfies Config
