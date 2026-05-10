/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['ui-sans-serif', 'system-ui', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      backgroundImage: {
        'radial-glow':
          'radial-gradient(600px circle at var(--x, 20%) var(--y, 20%), rgba(56, 189, 248, 0.18), transparent 40%), radial-gradient(700px circle at var(--x2, 80%) var(--y2, 40%), rgba(168, 85, 247, 0.18), transparent 45%)',
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(255,255,255,0.08), 0 0 30px rgba(56, 189, 248, 0.12)',
      },
      borderColor: {
        glass: 'rgba(255,255,255,0.10)',
      },
    },
  },
  plugins: [],
}

