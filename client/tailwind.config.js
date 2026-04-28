/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'nova-bg': '#0A0A0A',
        'nova-card': '#111111',
        'nova-border': '#1f2937',
        'nova-orange': '#FF5A1F',
        'nova-orange-hover': '#EA580C',
        'nova-text-main': '#FFFFFF',
        'nova-text-muted': '#9CA3AF',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}