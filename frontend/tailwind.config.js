/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        pink: {
          50: '#FFF0F5',
          100: '#FFE0ED',
          200: '#FFC2DA',
          300: '#FFA0C8',
          400: '#F8A4B8',
          500: '#F06CA0',
          600: '#E91E8C',
          700: '#C41577',
          800: '#9E1060',
          900: '#7A0B4C',
        },
        'rose-gold': {
          50: '#FDF0F1',
          100: '#F9DDE0',
          200: '#F4C2C2',
          300: '#DDA0A8',
          400: '#C88090',
          500: '#B76E79',
          600: '#9E5866',
          700: '#854454',
          800: '#6C3142',
          900: '#542030',
        },
        cream: {
          DEFAULT: '#FAF6F1',
          dark: '#F5EDE4',
        },
        luxury: {
          black: '#1A1A1A',
          charcoal: '#2D2D2D',
          gray: '#6B6B6B',
          silver: '#C0C0C0',
          light: '#F8F8F8',
        },
        gold: {
          light: '#F9E4A8',
          DEFAULT: '#D4AF37',
          dark: '#B8962E',
        },
      },
      fontFamily: {
        serif: ['DM Serif Display', 'Cormorant Garamond', 'Georgia', 'serif'],
        sans: ['Montserrat', 'sans-serif'],
        script: ['Great Vibes', 'cursive'],
      },
      backgroundImage: {
        'gradient-rose': 'linear-gradient(135deg, #FDE8EE 0%, #F4C2C2 50%, #FAF6F1 100%)',
        'gradient-luxury': 'linear-gradient(135deg, #1A1A1A 0%, #2D2D2D 100%)',
        'gradient-gold': 'linear-gradient(135deg, #F9E4A8 0%, #D4AF37 100%)',
      },
      boxShadow: {
        luxury: '0 4px 30px rgba(183, 110, 121, 0.15)',
        'luxury-lg': '0 10px 60px rgba(183, 110, 121, 0.2)',
        card: '0 2px 20px rgba(0, 0, 0, 0.08)',
        'card-hover': '0 8px 40px rgba(0, 0, 0, 0.15)',
      },
      animation: {
        shimmer: 'shimmer 2s linear infinite',
        float: 'float 3s ease-in-out infinite',
        marquee: 'marquee 30s linear infinite',
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
    },
  },
  plugins: [],
};
