import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}", "./context/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: { extend: { colors: {
    ink: "rgb(var(--ink) / <alpha-value>)", muted: "rgb(var(--muted) / <alpha-value>)",
    canvas: "rgb(var(--canvas) / <alpha-value>)", leaf: "rgb(var(--leaf) / <alpha-value>)",
    mint: "rgb(var(--mint) / <alpha-value>)", line: "rgb(var(--line) / <alpha-value>)",
  }, fontFamily: { sans: ["ui-rounded", "Segoe UI", "Arial", "sans-serif"] } } },
  plugins: [],
};
export default config;
