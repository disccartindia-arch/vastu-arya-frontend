/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: '#C4511D', dark: '#A63F12', light: '#DC7238', 50: '#FBF2EB', 100: '#F5E1D2' },
        saffron: '#D97B35',
        gold: '#C99B2E',
        cream: '#FAF6EF',
        spiritual: '#573E2B',
        'text-dark': '#24170E',
        'text-mid': '#573E2B',
        'text-light': '#8A6C52',
        'bg-cream': '#FAF6EF',
        'bg-dark': '#21150C',
      },
      fontFamily: {
        display: ['var(--font-playfair)', '"Playfair Display"', 'serif'],
        body: ['var(--font-dm-sans)', '"DM Sans"', 'sans-serif'],
        hindi: ['var(--font-devanagari)', '"Noto Sans Devanagari"', 'sans-serif'],
        accent: ['var(--font-cinzel)', '"Cinzel"', 'serif'],
      },
      animation: {
        'spin-slow': 'spin 30s linear infinite',
        'spin-reverse': 'spin-reverse 20s linear infinite',
        'float': 'float 4s ease-in-out infinite',
        'pulse-orange': 'pulse-orange 2.4s ease-in-out infinite',
        'shimmer': 'shimmer 1.5s infinite',
      },
      keyframes: {
        'spin-reverse': { from: { transform: 'rotate(360deg)' }, to: { transform: 'rotate(0deg)' } },
        'float': { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-12px)' } },
        'pulse-orange': { '0%,100%': { boxShadow: '0 0 0 0 rgba(196,81,29,0.35)' }, '50%': { boxShadow: '0 0 0 14px rgba(196,81,29,0)' } },
        'shimmer': { '0%': { backgroundPosition: '-200% 0' }, '100%': { backgroundPosition: '200% 0' } },
      },
      backgroundImage: {
        'saffron-gradient': 'linear-gradient(135deg, #B54718 0%, #C4511D 45%, #C99B2E 100%)',
        'dark-gradient': 'linear-gradient(135deg, #21150C 0%, #2F1D11 55%, #3E2716 100%)',
        'shimmer': 'linear-gradient(90deg, #f3ede2 25%, #e9e0d0 50%, #f3ede2 75%)',
      },
      boxShadow: {
        'orange': '0 18px 42px rgba(196,81,29,0.12), 0 4px 12px rgba(36,23,14,0.05)',
        'orange-lg': '0 24px 56px rgba(196,81,29,0.18), 0 6px 16px rgba(36,23,14,0.08)',
      }
    },
  },
  plugins: [],
};
