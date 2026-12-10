/** @type {import('tailwindcss').Config} */
export default {
  content: ['./app/**/*.{js,jsx}', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: { DEFAULT: '#FF6B35', dark: '#E5551F', light: '#FFE4D9' },
        navy: { DEFAULT: '#17202A', soft: '#1f2b38', deep: '#0f151b' },
        cream: '#FFF7F2',
      },
      fontFamily: { sans: ['Poppins', 'ui-sans-serif', 'system-ui', 'sans-serif'] },
      boxShadow: { card: '0 6px 24px -8px rgba(23,32,42,.15)' },
    },
  },
  plugins: [],
};
