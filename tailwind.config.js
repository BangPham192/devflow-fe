/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      keyframes: {
        'card-drop': {
          '0%': { transform: 'scale(1.04) rotate(2deg)', boxShadow: '0 10px 24px rgba(15, 23, 42, 0.25)' },
          '100%': { transform: 'none' },
        },
        'slot-in': {
          '0%': { opacity: '0', transform: 'scaleY(0.6)' },
          '100%': { opacity: '1', transform: 'none' },
        },
      },
      animation: {
        'card-drop': 'card-drop 0.25s ease-out',
        'slot-in': 'slot-in 0.15s ease-out',
      },
    },
  },
  plugins: [],
}