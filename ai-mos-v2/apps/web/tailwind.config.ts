import type { Config } from "tailwindcss";

/**
 * Material Design 3 (Material You) + Soft UI tokens.
 * All colors driven by CSS variables defined in app/globals.css so we can
 * theme light/dark and per-brand without rebuilding Tailwind.
 */
const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    container: {
      center: true,
      padding: "1.5rem",
      screens: {
        "2xl": "64rem", // 1024px — enforce the centered, readable canvas
      },
    },
    extend: {
      fontFamily: {
        sans: [
          "var(--font-ibm-plex-sans-arabic)",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "sans-serif",
        ],
        display: ["var(--font-ibm-plex-sans-arabic)", "var(--font-sans)", "sans-serif"],
      },
      colors: {
        // MD3 color roles → consumed via CSS variables
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        surface: {
          DEFAULT: "hsl(var(--surface))",
          container: "hsl(var(--surface-container))",
          high: "hsl(var(--surface-container-high))",
          highest: "hsl(var(--surface-container-highest))",
        },
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
          container: "hsl(var(--primary-container))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
          container: "hsl(var(--secondary-container))",
        },
        tertiary: {
          DEFAULT: "hsl(var(--tertiary))",
          container: "hsl(var(--tertiary-container))",
        },
        success: "hsl(var(--success))",
        warning: "hsl(var(--warning))",
        danger: "hsl(var(--danger))",
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        outline: "hsl(var(--outline))",
        ring: "hsl(var(--ring))",
        subtle: {
          DEFAULT: "hsl(var(--subtle))",
          border: "hsl(var(--subtle-border))",
        },
      },
      borderRadius: {
        // Generous MD3 "expressive" radii
        sm: "12px",
        md: "16px",
        lg: "24px",
        xl: "28px",
        "2xl": "32px",
        "3xl": "40px",
        pill: "9999px",
      },
      boxShadow: {
        // Whisper-soft elevations — never harsh black
        "soft-xs": "0 1px 2px 0 hsl(220 40% 20% / 0.04)",
        "soft-sm":
          "0 2px 6px -1px hsl(220 40% 20% / 0.05), 0 1px 3px -1px hsl(220 40% 20% / 0.04)",
        "soft-md":
          "0 8px 24px -8px hsl(220 40% 20% / 0.08), 0 2px 6px -2px hsl(220 40% 20% / 0.05)",
        "soft-lg":
          "0 24px 48px -16px hsl(220 40% 20% / 0.10), 0 8px 16px -8px hsl(220 40% 20% / 0.06)",
        "soft-xl":
          "0 40px 80px -24px hsl(220 40% 20% / 0.14), 0 12px 24px -12px hsl(220 40% 20% / 0.08)",
        "soft-inner": "inset 0 1px 2px 0 hsl(220 40% 20% / 0.04)",
        ring: "0 0 0 4px hsl(var(--ring) / 0.18)",
      },
      keyframes: {
        "ring-fill": {
          "0%": { strokeDashoffset: "var(--ring-len)" },
          "100%": { strokeDashoffset: "var(--ring-target)" },
        },
        "fade-in-up": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        pulse: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.5" },
        },
        "soft-pulse": {
          "0%, 100%": { opacity: "0.6" },
          "50%": { opacity: "1" },
        },
      },
      animation: {
        "ring-fill": "ring-fill 1.2s ease-out forwards",
        "fade-in-up": "fade-in-up 0.45s ease-out both",
        "soft-pulse": "soft-pulse 2s ease-in-out infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;
