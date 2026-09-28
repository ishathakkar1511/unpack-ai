/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#F6F2E8",
        panel: "#FDFBF5",

        ink: "#103C27",
        muted: "#49685B",

        border: "#CCD3C8",

        primary: "#0E3B25",
        "primary-dark": "#092A1A",

        accent: "#FF5A1F",
        "accent-soft": "#FFE4D8",

        danger: "#A63D22",

        surface: "#0E3B25",
        cream: "#FDFBF5",

        "green-soft": "#E7EEE8",
        "green-muted": "#789082",
      },
      fontFamily: {
        sans: ['"IBM Plex Sans"', "system-ui", "sans-serif"],
        display: ['"IBM Plex Sans"', "system-ui", "sans-serif"],
        mono: ['"IBM Plex Mono"', "ui-monospace", "monospace"],
      },
      maxWidth: {
        site: "1400px",
        reading: "46rem",
      },
      boxShadow: {
        soft: "0 18px 45px rgba(15, 59, 42, 0.10)",
        card: "0 10px 28px rgba(15, 59, 42, 0.08)",
        orange: "0 12px 30px rgba(255, 90, 31, 0.22)",
      },
    },
  },
  plugins: [],
};
