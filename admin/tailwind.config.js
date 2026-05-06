/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: '#B76E79', dark: '#9E5866', light: '#F4C2C2' },
        cream: '#FAF6F1',
        luxury: { black: '#1A1A1A', gray: '#6B6B6B' },
      },
    },
  },
  plugins: [],
};
