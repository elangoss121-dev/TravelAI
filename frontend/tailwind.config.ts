import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx}", "./components/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#222222",
        charcoal: "#484848",
        mist: "#F7F7F9",
        coral: {
          400: "#FF5A5F",
          500: "#FF385C", // Airbnb Coral
          600: "#E31C5F",
        },
        surface: "#FFFFFF",
      },
      boxShadow: {
        glow: "0 0 40px rgba(255, 56, 92, 0.24)",
        glass: "0 8px 28px rgba(0,0,0,0.08)",
        card: "0 4px 14px rgba(0,0,0,0.05)",
        floating: "0 12px 32px rgba(0,0,0,0.1)",
      },
      backgroundImage: {
        mesh: "radial-gradient(circle at top left, rgba(255,56,92,0.1), transparent 30%), radial-gradient(circle at top right, rgba(0,0,0,0.02), transparent 26%), linear-gradient(135deg, #F7F7F9 0%, #FFFFFF 100%)",
      },
      keyframes: {
        expandPill: {
          "0%": { width: "200px", opacity: "0" },
          "100%": { width: "100%", opacity: "1" },
        },
        drift: {
          "0%": { transform: "translateX(-12px)" },
          "100%": { transform: "translateX(12px)" },
        },
      },
      animation: {
        expandPill: "expandPill 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards",
        drift: "drift 7s ease-in-out infinite alternate",
      },
    },
  },
  plugins: [],
};

export default config;
