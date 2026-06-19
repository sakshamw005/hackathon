/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f5f7fa',
          100: '#eaeef4',
          200: '#d0dbe6',
          300: '#a7bdd2',
          400: '#789abb',
          500: '#557ca2',
          600: '#416388',
          700: '#35506f',
          800: '#2e445d',
          900: '#2a3b4f',
          950: '#1b2635',
        },
      }
    },
  },
  plugins: [],
}
