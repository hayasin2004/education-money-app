import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // NeoPop カラーパレット
        primary: {
          DEFAULT: "#FFD600",
          hover: "#F5CC00",
        },
        accent: {
          DEFAULT: "#FF4B4B",
          hover: "#E53E3E",
        },
        base: "#FFFDF0",
        border: "#1A1A1A",
        success: "#00C851",
        disabled: "#F5F5F5",
        "text-main": "#1A1A1A",
        "text-sub": "#666666",
      },
      fontFamily: {
        sans: [
          "Noto Sans JP",
          "Hiragino Kaku Gothic ProN",
          "Yu Gothic",
          "sans-serif",
        ],
      },
      borderWidth: {
        "3": "3px",
        "4": "4px",
      },
      borderRadius: {
        neoPop: "12px",
        btn: "8px",
        stamp: "50%",
        tag: "999px",
      },
      boxShadow: {
        // NeoPop 3D シャドウ
        "neo-sm": "2px 2px 0px #1A1A1A",
        "neo-md": "4px 4px 0px #1A1A1A",
        "neo-lg": "6px 6px 0px #1A1A1A",
        "neo-pressed": "1px 1px 0px #1A1A1A",
        // カラーシャドウ
        "neo-primary": "4px 4px 0px #E6C200",
        "neo-accent": "4px 4px 0px #CC3B3B",
      },
      animation: {
        pop: "pop 0.3s ease-out forwards",
        float: "float 2s ease-in-out infinite",
        "slide-up": "slideUp 0.2s ease-out",
        confetti: "confetti 0.6s ease-out",
      },
      keyframes: {
        pop: {
          "0%": { transform: "scale(0)", opacity: "0" },
          "70%": { transform: "scale(1.2)", opacity: "1" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-6px)" },
        },
        slideUp: {
          "0%": { transform: "translateY(10px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
        confetti: {
          "0%": { transform: "scale(0.5)", opacity: "0" },
          "50%": { transform: "scale(1.3)", opacity: "1" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
      },
      maxWidth: {
        app: "480px",
      },
      spacing: {
        "safe-bottom": "env(safe-area-inset-bottom)",
      },
    },
  },
  plugins: [],
};

export default config;
