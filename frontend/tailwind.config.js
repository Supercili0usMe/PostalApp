/** @type {import('tailwindcss').Config} */
export default {
  content: [
    // Указываем Tailwind, где искать классы для генерации CSS
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {},
  },
  plugins: [],
}