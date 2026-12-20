import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Didot"', '"Bodoni MT"', "var(--font-display)", "Georgia", "serif"],
        serif: ["var(--font-serif)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        ui: ["var(--font-ui)", "var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      colors: {
        // Explicit brand constants
        navy: "#101A2B",
        parchment: "#E9E3D8",
        bronze: "rgb(var(--accent-bronze) / <alpha-value>)",
        "signal-teal": "rgb(var(--accent-teal) / <alpha-value>)",
        "alert-amber": "rgb(var(--accent-amber) / <alpha-value>)",
        "error-red": "rgb(var(--accent-error) / <alpha-value>)",
        steel: "#8296A8",
        "soft-white": "#F7F7F4",

        // Theme-adaptive semantic tokens
        canvas: "rgb(var(--bg-canvas) / <alpha-value>)",
        surface: "rgb(var(--bg-surface) / <alpha-value>)",
        elevated: "rgb(var(--bg-elevated) / <alpha-value>)",
        hairline: "rgb(var(--border-hairline) / <alpha-value>)",
        ink: {
          DEFAULT: "rgb(var(--text-primary) / <alpha-value>)",
          secondary: "rgb(var(--text-secondary) / <alpha-value>)",
          muted: "rgb(var(--text-muted) / <alpha-value>)",
        },
        research: {
          blue: "rgb(var(--accent-primary) / <alpha-value>)",
          violet: "rgb(var(--accent-ai) / <alpha-value>)",
        },
        midnight: "#101A2B",
        graphite: {
          900: "rgb(var(--bg-canvas) / <alpha-value>)",
          800: "rgb(var(--bg-surface) / <alpha-value>)",
          700: "rgb(var(--bg-elevated) / <alpha-value>)",
          600: "rgb(var(--border-hairline) / <alpha-value>)",
        },
      },
    },
  },
  plugins: [],
};

export default config;
