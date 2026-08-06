/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
        sans: ['"Inter"', 'sans-serif'],
      },
      colors: {
        void: {
          950: '#050709',
          900: '#0a0d12',
          850: '#0e131a',
          800: '#131a23',
          700: '#1a232f',
          600: '#243040',
          500: '#334154',
        },
        signal: {
          cyan: '#3fd7ff',
          amber: '#ffb020',
          rose: '#ff4d6a',
          lime: '#9fef5f',
        },
        cluster: {
          government: '#4f8bff',
          regulator: '#a06bff',
          bank: '#33cc8f',
          supplier: '#ff9a3d',
          competitor: '#ff4d5e',
          ngo: '#2ec4c4',
          investor: '#e6c14e',
          media: '#ff6bb3',
          union: '#7dd3fc',
          customer: '#c4b5fd',
          energy: '#3fd7ff',
        },
      },
      boxShadow: {
        glow: '0 0 24px -4px rgba(63, 215, 255, 0.45)',
        panel: '0 8px 32px rgba(0,0,0,0.45)',
      },
      backdropBlur: {
        xs: '2px',
      },
      keyframes: {
        pulseGlow: {
          '0%, 100%': { opacity: '0.55' },
          '50%': { opacity: '1' },
        },
        scan: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100%)' },
        },
      },
      animation: {
        pulseGlow: 'pulseGlow 2.4s ease-in-out infinite',
        scan: 'scan 3s linear infinite',
      },
    },
  },
  plugins: [],
};
