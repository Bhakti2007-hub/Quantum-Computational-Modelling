/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          black: '#111A13',
          secondary: '#19231B',
          elevated: '#202D22',
          deep: '#24432B',
          border: '#354637',
          light: '#F0F3E9',
        },
        voltage: {
          green: '#75B843',
          lime: '#C8E84A',
          orange: '#EF8738',
        },
        ink: {
          main: '#E8EDE2',
          muted: '#9EAC9B',
        },
      },
      fontFamily: {
        display: ['"Space Grotesk"', '"IBM Plex Sans"', 'system-ui', 'sans-serif'],
        sans: ['"IBM Plex Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', '"IBM Plex Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        panel: '0 1px 0 0 rgba(200, 232, 74, 0.04) inset, 0 8px 24px -16px rgba(0, 0, 0, 0.65)',
      },
    },
  },
  plugins: [],
};
