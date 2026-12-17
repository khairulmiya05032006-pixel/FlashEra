/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'fe-bg': 'var(--fe-bg)',
        'fe-bg-alt': 'var(--fe-bg-alt)',
        'fe-surface': 'var(--fe-surface)',
        'fe-surface-hover': 'var(--fe-surface-hover)',
        'fe-border': 'var(--fe-border)',
        'fe-text': 'var(--fe-text)',
        'fe-muted': 'var(--fe-muted)',
        'fe-accent': 'var(--fe-accent)',
        'brand-accent': '#FF3E00',
        'bg-primary': '#0A0E17',
        'bg-secondary': '#141921',
        'surface-card': '#1C2230',
        'border-primary': '#2C313C',
        'text-primary': '#F7F8FA',
        'text-secondary': '#A4A3AC',
        'text-muted': '#73737B',
        'accent-primary': '#FF3E00',
        'accent-hover': '#FF3500',
        'accent-soft': 'rgba(255, 62, 0, 0.12)',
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

