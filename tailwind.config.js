/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: {
          50: '#FFFDF8', // Polaroid background
          100: '#F8F1E7', // Main background
          200: '#EFE3D5', // Secondary background
          300: '#E5D5C4',
        },
        romantic: {
          accent: '#C98F91',
          soft: '#E8C9C5',
          gold: '#C5A059',
          line: '#D7B8A8',
          text: '#493A35',
          muted: '#8C7468',
        }
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"DM Sans"', 'sans-serif'],
        handwritten: ['"Caveat"', 'cursive'],
      },
      boxShadow: {
        'polaroid': '0 10px 30px -10px rgba(73, 58, 53, 0.18), 0 4px 6px -2px rgba(73, 58, 53, 0.05)',
        'polaroid-hover': '0 20px 40px -15px rgba(73, 58, 53, 0.28), 0 8px 12px -3px rgba(73, 58, 53, 0.08)',
        'envelope': '0 15px 35px -5px rgba(73, 58, 53, 0.22), 0 5px 15px rgba(0, 0, 0, 0.06)',
      }
    },
  },
  plugins: [],
}

