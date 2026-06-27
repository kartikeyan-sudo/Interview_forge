/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // ── Brand palette ──
        background: {
          DEFAULT: "#0A0A0A",
          secondary: "#111111",
          card: "#171717",
        },
        border: {
          DEFAULT: "#2A2A2A",
        },
        accent: {
          DEFAULT: "#FFB300",
          secondary: "#FFC107",
          hover: "#FFD54F",
        },
        muted: "#BDBDBD",
        success: "#4CAF50",
        danger: "#EF5350",
        warning: "#FFA000",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "Fira Code", "monospace"],
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
      },
      boxShadow: {
        glass: "0 8px 32px rgba(0, 0, 0, 0.36)",
        "glow-amber": "0 0 20px rgba(255, 179, 0, 0.15)",
        "glow-amber-lg": "0 0 40px rgba(255, 179, 0, 0.25)",
      },
      animation: {
        "fade-in": "fadeIn 0.5s ease-out",
        "slide-up": "slideUp 0.5s ease-out",
        float: "float 6s ease-in-out infinite",
        pulse_slow: "pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-20px)" },
        },
      },
    },
  },
  plugins: [],
};
