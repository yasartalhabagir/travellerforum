/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        reddit: {
          orange: "#38BDF8",
          blue: "#0284C7",
          bg: "#dae0e6",
          card: "#ffffff",
          sidebar: "#ffffff",
          border: "#ccc",
          muted: "#878a8c",
          text: "#1a1a1b",
          hover: "#f6f7f8",
          accent: "#E0F2FE",
        },
      },
      fontFamily: {
        sans: ['"IBM Plex Sans"', "Arial", "Helvetica", "sans-serif"],
      },
    },
  },
  plugins: [],
};
