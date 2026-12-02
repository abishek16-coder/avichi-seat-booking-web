/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#0F0D0E',
        surface: '#161314',
        'surface-2': '#1D191A',
        plum: {
          DEFAULT: '#3A0D18',
          deep: '#0F0D0E',
          soft: '#241A1D',
        },
        wine: {
          DEFAULT: '#3A0D18',
          deep: '#0F0D0E',
          soft: '#4A0E1B',
        },
        oatmeal: '#D6CBBD',
        'oat-light': '#F7F0E5',
        gold: '#C9A46A',
        champagne: '#E4CDA7',
        ivory: '#F4EFE7',
        stone: '#9C9288',
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        body: ['Manrope', 'system-ui', 'sans-serif'],
        mono: ['"DM Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(0,0,0,0.25)',
        raise: '0 20px 60px -22px rgba(0,0,0,0.7)',
        seat: 'inset 0 1px 0 rgba(244,239,231,0.08)',
      },
    },
  },
  plugins: [],
}
