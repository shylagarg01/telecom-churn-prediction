/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: {
          DEFAULT: "#0A0E17", // Deep charcoal navy canvas
          light: "#F8FAFC",
        },
        surface: {
          DEFAULT: "#111827", // Charcoal card surface
          elevated: "#162032",
          light: "#FFFFFF",
        },
        card: {
          DEFAULT: "#111827",
          hover: "#172033",
          light: "#FFFFFF",
        },
        border: {
          DEFAULT: "#1E293B", // Restrained slate border
          subtle: "#162032",
          light: "#E2E8F0",
        },
        primary: {
          DEFAULT: "#6366F1", // Electric Indigo
          hover: "#4F46E5",
          light: "#818CF8",
          dark: "#4338CA",
        },
        accent: {
          purple: "#8B5CF6",
          cyan: "#06B6D4",
          blue: "#3B82F6",
          emerald: "#10B981",
          rose: "#F43F5E",
          amber: "#F59E0B",
        },
        status: {
          success: "#10B981",
          warning: "#F59E0B",
          danger: "#F43F5E",
          info: "#06B6D4",
        },
        foreground: {
          DEFAULT: "#F8FAFC", // Elegant Crisp White
          muted: "#94A3B8",   // Muted Slate
          subtle: "#64748B",  // Subtle Slate 500
          light: "#0F172A",
        }
      },
      fontFamily: {
        sans: [
          'Inter',
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'Roboto',
          'sans-serif',
        ],
      },
      boxShadow: {
        'card': '0 4px 20px -2px rgba(0, 0, 0, 0.4), 0 2px 6px -1px rgba(0, 0, 0, 0.3)',
        'card-hover': '0 10px 25px -3px rgba(0, 0, 0, 0.5), 0 4px 10px -2px rgba(0, 0, 0, 0.4)',
        'dropdown': '0 20px 25px -5px rgba(0, 0, 0, 0.5), 0 10px 10px -5px rgba(0, 0, 0, 0.4)',
        'glow-indigo': '0 0 20px -3px rgba(99, 102, 241, 0.35)',
        'glow-cyan': '0 0 20px -3px rgba(6, 182, 212, 0.35)',
      }
    },
  },
  plugins: [],
}
