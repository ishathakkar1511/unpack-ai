/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
  ],

  theme: {
    extend: {
      colors: {
        // Backgrounds
        bg: "#F6F2E8",
        panel: "#FDFBF5",
        paper: "#FCFAF5",
        cream: "#F7F3EA",

        // Text
        ink: "#123326",
        muted: "#49685B",

        // Borders
        border: "#CCD3C8",

        // Greens
        forest: "#0F3B2A",
        "forest-2": "#174A36",
        sage: "#A9C4A5",

        // Keep your existing names too
        primary: "#0E3B25",
        "primary-dark": "#092A1A",
        surface: "#0E3B25",

        // Orange
        orange: "#FF5A1F",
        "orange-soft": "#FFE3D6",

        // Existing aliases
        accent: "#FF5A1F",
        "accent-soft": "#FFE4D8",

        // Status
        danger: "#A63D22",

        // Other greens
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
