/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        agri: {
          50: "#EAF4EC",
          100: "#D3E8D8",
          600: "#2E7D4F",
          700: "#1F6B3A",
          800: "#17542D",
        },
      },
    },
  },
  plugins: [],
};