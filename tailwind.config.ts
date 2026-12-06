import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: { 950: '#071a14', 900: '#0c261f', 800: '#12352b', 700: '#1a4a3c', 600: '#235f4d' },
        graphite: { 950: '#121416', 900: '#1b1f22', 800: '#262b2f', 700: '#363c41', 500: '#6b747b', 300: '#b5bcc1' },
        glacier: { 300: '#7ee8d8', 400: '#2dd4bf', 500: '#14b8a6', 600: '#0d9488' },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        display: ['var(--font-display)', 'var(--font-inter)', 'sans-serif'],
      },
      keyframes: {
        rise: { '0%': { opacity: '0', transform: 'translateY(12px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
      },
      animation: { rise: 'rise .6s ease-out both' },
    },
  },
  plugins: [],
};
export default config;
