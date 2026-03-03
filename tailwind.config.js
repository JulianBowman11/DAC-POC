/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef7f7',
          100: '#d8ecec',
          200: '#b0d9d9',
          300: '#7dbebe',
          400: '#4f9e9e',
          500: '#2f7f80',
          600: '#27686a',
          700: '#225356',
          800: '#204447',
          900: '#1d3a3c'
        }
      }
    }
  },
  plugins: []
}
