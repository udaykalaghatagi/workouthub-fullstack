/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          black: "#0B0B0B",
          dark: "#171717",
          orange: "#FF6B00",
          white: "#FFFFFF",
          muted: "#A3A3A3",
        },
      },
    },
  },
  plugins: [],
};
