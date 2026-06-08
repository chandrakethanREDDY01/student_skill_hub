/** @type {import('tailwindcss').Config} */

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      typography: {
  DEFAULT: {
    css: {
      color: '#e5e7eb',
      h1: { color: '#38bdf8' },
      h2: { color: '#60a5fa' },
      h3: { color: '#93c5fd' },
      strong: { color: '#facc15' },
      code: {
        color: '#38bdf8',
        backgroundColor: '#1a1a26',
        padding: '2px 4px',
        borderRadius: '4px',
      },
    },
  },
},
      fontFamily: {
        sans: ['Outfit', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        brand: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          200: '#bae6fd',
          300: '#7dd3fc',
          400: '#38bdf8',
          500: '#0ea5e9',
          600: '#0284c7',
        },
        dark: {
          900: '#0a0a0f',
          800: '#12121a',
          700: '#1a1a26',
          600: '#252533',
          500: '#32324a',
        },
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-mesh': 'radial-gradient(at 40% 20%, hsla(220,80%,30%,1) 0px, transparent 50%), radial-gradient(at 80% 0%, hsla(260,60%,25%,1) 0px, transparent 50%), radial-gradient(at 0% 50%, hsla(200,70%,20%,1) 0px, transparent 50%)',
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        float: { '0%, 100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-10px)' } },
        glow: { '0%': { opacity: '0.5' }, '100%': { opacity: '1' } },
      },
    },
  },
  plugins: [require('@tailwindcss/typography')],
};
