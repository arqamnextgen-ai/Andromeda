import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        serif: ["var(--font-serif)", "Georgia", "serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      colors: {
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
        // Keep graphite/midnight tokens for compatibility with refactored panels
        midnight: "#070B14",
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
