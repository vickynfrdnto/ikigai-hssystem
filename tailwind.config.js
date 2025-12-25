/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        hotstone: {
          100: '#f5f0e6',
          200: '#e8d8c5',
          300: '#d4b79f',
          400: '#b38d6a',
          500: '#8b6b4b',
          600: '#6d563c'
        },
        serenity: {
          100: '#e6f2f2',
          200: '#b3d9d9',
          300: '#80bfbf',
          400: '#4da6a6',
          500: '#1a8c8c',
          600: '#147070'
        }
      }
    }
  },
  plugins: [],
};
