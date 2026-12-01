/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        plum: {
          DEFAULT: '#3B0036',
          deep: '#2D002D',
          soft: '#5C1A55',
        },
        oatmeal: '#DDC9B0',
        'oat-light': '#F3EADC',
        gold: '#8A6A3F',
      },
      fontFamily: {
        display: ['Newsreader', 'Georgia', 'serif'],
        body: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(0,0,0,0.05)',
        raise: '0 8px 24px rgba(0,0,0,0.06)',
      },
    },
  },
  plugins: [],
}
