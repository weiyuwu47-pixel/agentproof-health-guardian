import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0B1F33",
        ocean: "#0F766E",
        mint: "#D9F7F2",
        proof: "#F5A524"
      },
      boxShadow: {
        panel: "0 18px 50px rgba(11, 31, 51, 0.10)"
      }
    }
  },
  plugins: []
} satisfies Config;
