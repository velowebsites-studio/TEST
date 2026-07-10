/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./**/*.html", "!./node_modules/**"],
  theme: {
    extend: {
      colors: {
        brand: {
          blue: '#1E40AF',
          accent: '#2563EB',
          sky: '#3B82F6',
          steel: '#7C93B8',
          darkBlue: '#1D4ED8',
          charcoal: '#0F172A',
          ink: '#0B0F19',
          slate: '#475569',
          lightBg: '#F8FAFC',
          border: '#E2E8F0'
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        display: ['Sora', 'sans-serif']
      }
    }
  },
  plugins: []
};
