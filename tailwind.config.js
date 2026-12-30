/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Cairo', 'Segoe UI', 'Tahoma', 'Arial', 'sans-serif'],
        display: ['Amiri', 'Cairo', 'serif'],
      },
      colors: {
        ink: {
          900: '#07080a',
          800: '#0c0e12',
          700: '#14171d',
          600: '#1d2129',
          500: '#2a2f39',
          400: '#3b414d',
          300: '#5a6170',
          200: '#8b93a1',
          100: '#c6ccd6',
        },
        ember: {
          600: '#8a4a1f',
          500: '#b8652a',
          400: '#d98a45',
          300: '#eab57d',
        },
        bone: '#e8e2d6',
      },
      letterSpacing: { wide2: '0.12em' },
    },
  },
  plugins: [],
};
