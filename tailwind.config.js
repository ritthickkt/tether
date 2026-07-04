/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx,ts,tsx}', './components/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef3ff',
          100: '#dde7ff',
          200: '#b9d0ff',
          300: '#8ab0ff',
          400: '#5586ff',
          500: '#3562f6',
          600: '#2547e0',
          700: '#1d38b8',
          800: '#1c3193',
          900: '#1b2d74',
        },
        ink: {
          900: '#0b0c0f',
          700: '#34363d',
          500: '#6b6e78',
          300: '#a7aab3',
          100: '#e9eaee',
        },
      },
    },
  },
  plugins: [],
};
