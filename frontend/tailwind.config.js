/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,訪問}",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        forest: {
          DEFAULT: '#2E7D32',
          light: '#4CAF50',
          dark: '#1B5E20',
        },
        sage: {
          DEFAULT: '#A5D6A7',
          light: '#C8E6C9',
          dark: '#81C784',
        },
        mint: {
          DEFAULT: '#E8F5E9',
          light: '#F1F8F6',
          dark: '#C8E6C9',
        },
        earth: {
          50: '#FDFBF7',
          100: '#F7F3E9',
          200: '#EFE7D3',
          350: '#E5D6B8',
          800: '#3E2723',
          900: '#271206',
        }
      },
      fontFamily: {
        sans: ['Outfit', 'Inter', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
