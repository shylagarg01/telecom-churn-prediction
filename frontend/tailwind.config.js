/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        background: "#090D16",
        sidebar: "#0E1421",
        card: {
          DEFAULT: "#141C2B",
          hover: "#1A2438",
        },
        border: {
          DEFAULT: "#1E293B",
          subtle: "#26354D",
        },
        primary: {
          DEFAULT: "#8B5CF6", // Electric violet
          hover: "#7C3AED",
          light: "#A78BFA",
          dark: "#6D28D9",
        },
        accent: {
          cyan: "#06B6D4",
          teal: "#14B8A6",
        },
        status: {
          success: "#10B981", // Muted green
          warning: "#F59E0B", // Amber
          danger: "#F43F5E",  // Coral red
        },
        foreground: {
          DEFAULT: "#FFFFFF",
          muted: "#94A3B8",
          subtle: "#64748B",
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
    },
  },
  plugins: [],
}
