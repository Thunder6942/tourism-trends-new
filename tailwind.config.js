// tailwind.config.js
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    // THIS IS THE CRUCIAL LINE: It tells Tailwind to scan all files ending in
    // js, ts, jsx, or tsx inside the entire src directory.
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}