import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          950: "#0D0D1A",
          900: "#11111F", // Main background
          850: "#151428",
          800: "#19182D", // Sidebar background
          750: "#1D1C34", // Card background
          700: "#24233D", // Secondary card
          600: "#30304A", // Borders
          500: "#3E3E5C",
        },
        ink: {
          primary: "#F5F5FA",
          secondary: "#A5A5BD",
          muted: "#767692",
        },
        brand: {
          blue: "#168BFF",
          cyan: "#20C4E8",
          purple: "#7773F5",
        },
        status: {
          success: "#28C997",
          warning: "#F5B84B",
          danger: "#F16D83",
        },
      },
      fontFamily: {
        display: ["var(--font-jakarta)", "var(--font-inter)", "system-ui", "sans-serif"],
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        serif: ["var(--font-jakarta)", "var(--font-inter)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        soft: "0 4px 20px -6px rgba(0, 0, 0, 0.45), 0 0 0 1px rgba(48, 48, 74, 0.45)",
        elevated: "0 14px 40px -12px rgba(0, 0, 0, 0.65), 0 0 0 1px rgba(48, 48, 74, 0.7)",
        card: "0 8px 28px -12px rgba(0, 0, 0, 0.55)",
        glowCyan: "0 0 20px -4px rgba(32, 196, 232, 0.42)",
        glowBlue: "0 0 22px -4px rgba(22, 139, 255, 0.45)",
        glowPurple: "0 0 20px -4px rgba(119, 115, 245, 0.42)",
      },
      animation: {
        "fade-in": "fadeIn 0.35s cubic-bezier(0.22, 1, 0.36, 1) forwards",
        "slide-up": "slideUp 0.4s cubic-bezier(0.22, 1, 0.36, 1) forwards",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
