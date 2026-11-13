import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        navy: {
          950: "#071b33",
          900: "#0b2545",
          800: "#123a63",
          700: "#1b4e7e",
          100: "#dbe6f3",
          50: "#f1f6fc",
        },
        green: {
          900: "#1e4634",
          800: "#27573f",
          700: "#2f6b4f",
          600: "#3d8562",
          200: "#b7d3c2",
          100: "#e8f0eb",
          50: "#f3f8f5",
        },
        ink: {
          900: "#1a2027",
          700: "#33404c",
          600: "#5a6b78",
          300: "#c9d3db",
          200: "#dfe6ec",
          100: "#edf1f4",
        },
        surface: {
          DEFAULT: "#ffffff",
          50: "#f7f9fa",
        },
        warning: "#b45309",
      },
      opacity: {
        4: "0.04",
        7: "0.07",
        8: "0.08",
        15: "0.15",
        35: "0.35",
        45: "0.45",
        55: "0.55",
        65: "0.65",
        85: "0.85",
      },
      fontFamily: {
        sans: [
          "var(--font-inter)",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "Arial",
          "sans-serif",
        ],
      },
      boxShadow: {
        card: "0 1px 2px rgba(7, 27, 51, 0.04), 0 8px 24px -12px rgba(7, 27, 51, 0.12)",
        lift: "0 2px 4px rgba(7, 27, 51, 0.05), 0 20px 44px -22px rgba(7, 27, 51, 0.28)",
      },
    },
  },
  plugins: [],
};

export default config;
