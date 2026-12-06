import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Ельник Заилийского Алатау
        forest: { 950: '#06140f', 900: '#0b1f18', 800: '#123528', 700: '#1a4a3a', 600: '#24604c' },
        // Гранит и скальные выходы
        graphite: { 950: '#121518', 900: '#1b2024', 800: '#262c31', 700: '#353d43', 500: '#6d777e', 300: '#aeb8bd' },
        // Ледниковая вода БАО
        glacier: { 200: '#b8f3ea', 300: '#7ee8d8', 400: '#3dd6c3', 500: '#1fb8a6', 600: '#13917f' },
        snow: '#f3f6f5',
        signal: '#e5484d',
      },
      fontFamily: {
        sans: ['var(--font-body)', 'system-ui', 'sans-serif'],
        display: ['var(--font-display)', 'var(--font-body)', 'sans-serif'],
      },
      borderRadius: { panel: '14px' },
      keyframes: {
        rise: { '0%': { opacity: '0', transform: 'translateY(8px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        draw: { '0%': { strokeDashoffset: '2400' }, '100%': { strokeDashoffset: '0' } },
      },
      animation: { rise: 'rise .5s ease-out both', draw: 'draw 2.4s cubic-bezier(.6,.1,.2,1) both' },
    },
  },
  plugins: [],
};
export default config;
