import type { Config } from "tailwindcss";
export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: { ivory: "#F7F6F2", stone: "#EFEEE9", navy: "#172A45", charcoal: "#242B35", slate: "#687386", muted: "#929BA8",
        cobalt: { DEFAULT: "#4169A9", dark: "#355a95" }, softblue: "#EAF0F8", line: "#E6E8EB" },
      fontFamily: { heading: ["var(--font-heading)", "system-ui", "sans-serif"], sans: ["var(--font-body)", "system-ui", "sans-serif"] },
      boxShadow: { card: "0 1px 2px rgba(23,42,69,.04), 0 8px 24px -12px rgba(23,42,69,.12)", lift: "0 2px 4px rgba(23,42,69,.05), 0 18px 36px -16px rgba(23,42,69,.22)" },
      maxWidth: { site: "1200px" },
    },
  },
  plugins: [],
} satisfies Config;
