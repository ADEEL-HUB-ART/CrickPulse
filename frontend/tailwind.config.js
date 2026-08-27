/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        pitch: {
          DEFAULT: "#0B1F1B",
          panel: "#122E27",
          line: "#1D453C",
        },
        flood: {
          DEFAULT: "#F2A93B",
          soft: "#F7C978",
        },
        chalk: "#F3EFE3",
        sage: "#8FA79E",
        wicket: "#E1552E",
        boundary: "#5FC7A6",
      },
      fontFamily: {
        display: ["'Oswald'", "sans-serif"],
        body: ["'Inter'", "sans-serif"],
        score: ["'JetBrains Mono'", "monospace"],
      },
    },
  },
  plugins: [],
};
