/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'brand-accent': '#F3CA20',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      }
    },
  },
  corePlugins: {
    preflight: false, // Disabling preflight to prevent conflicts with Bootstrap
  },
  plugins: [],
}
