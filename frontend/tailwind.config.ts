import type { Config } from "tailwindcss";
import animate from "tailwindcss-animate";

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    container: {
      center: true,
      padding: "1.5rem",
      screens: { "2xl": "1400px" },
    },
    extend: {
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["Space Grotesk", "Inter", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "monospace"],
      },
      colors: {
        ink: {
          950: "#07070b",
          900: "#0a0a10",
          850: "#0d0d15",
          800: "#11121b",
          700: "#181a26",
          600: "#1f2230",
          500: "#2a2d3d",
          400: "#3a3e52",
        },
        violet: {
          glow: "#7c5cff",
        },
        neon: {
          blue: "#3aa6ff",
          cyan: "#5af0ff",
          violet: "#a78bfa",
          pink: "#f472b6",
        },
        border: "hsl(240 6% 18%)",
        ring: "hsl(258 90% 66%)",
        background: "#07070b",
        foreground: "#e7e9f3",
        muted: {
          DEFAULT: "#11121b",
          foreground: "#8a8fa3",
        },
        primary: {
          DEFAULT: "#7c5cff",
          foreground: "#ffffff",
        },
        accent: {
          DEFAULT: "#3aa6ff",
          foreground: "#ffffff",
        },
        destructive: {
          DEFAULT: "#ef4444",
          foreground: "#ffffff",
        },
        success: {
          DEFAULT: "#22c55e",
          foreground: "#ffffff",
        },
        warning: {
          DEFAULT: "#f59e0b",
          foreground: "#0b0b14",
        },
      },
      borderRadius: {
        xl: "14px",
        "2xl": "18px",
        "3xl": "24px",
      },
      backgroundImage: {
        "grid-fade":
          "radial-gradient(circle at 50% 0%, rgba(124,92,255,0.18), transparent 60%), radial-gradient(circle at 80% 30%, rgba(58,166,255,0.10), transparent 60%)",
        "violet-glow":
          "linear-gradient(135deg, #7c5cff 0%, #3aa6ff 100%)",
        "panel":
          "linear-gradient(180deg, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.01) 100%)",
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(124,92,255,0.35), 0 8px 40px -12px rgba(124,92,255,0.45)",
        soft: "0 1px 0 0 rgba(255,255,255,0.04) inset, 0 8px 32px -16px rgba(0,0,0,0.6)",
        ring: "0 0 0 1px rgba(255,255,255,0.06)",
      },
      keyframes: {
        "fade-in-up": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        "pulse-soft": {
          "0%, 100%": { opacity: "0.7" },
          "50%": { opacity: "1" },
        },
      },
      animation: {
        "fade-in-up": "fade-in-up 0.5s ease-out both",
        shimmer: "shimmer 2s linear infinite",
        "pulse-soft": "pulse-soft 2.4s ease-in-out infinite",
      },
    },
  },
  plugins: [animate],
} satisfies Config;
