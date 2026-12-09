/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        pixel: ['"Press Start 2P"', 'Silkscreen', 'monospace'],
        silkscreen: ['Silkscreen', '"Press Start 2P"', 'monospace'],
        sans: ['Quicksand', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        blush: '#FFD6E7',
        cotton: '#FFEBF2',
        berry: '#591C36',
        lcd: '#FAD2E1',
        hotpink: '#FF2A7A',
        outline: '#9E1946',
      },
    },
  },
  plugins: [],
};
