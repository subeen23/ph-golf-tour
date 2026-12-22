import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        fairway: {
          DEFAULT: "#16A34A",
          deep: "#15803D",
          soft: "#22C55E",
        },
        linen: "#FFFFFF",
        sand: "#F3F5F7",
        brass: {
          DEFAULT: "#16A34A",
          bright: "#22C55E",
          soft: "#ECFDF5",
        },
        ink: "#111827",
        muted: "#6B7280",
        line: "#E5E7EB",
        danger: "#DC2626",
      },
      fontFamily: {
        sans: [
          "Inter",
          "Pretendard",
          "-apple-system",
          "BlinkMacSystemFont",
          "Apple SD Gothic Neo",
          "Segoe UI",
          "Noto Sans KR",
          "Noto Sans CJK KR",
          "Helvetica Neue",
          "Arial",
          "sans-serif",
        ],
        display: [
          "Inter",
          "Pretendard",
          "-apple-system",
          "BlinkMacSystemFont",
          "Apple SD Gothic Neo",
          "Segoe UI",
          "Noto Sans KR",
          "Noto Sans CJK KR",
          "Helvetica Neue",
          "Arial",
          "sans-serif",
        ],
        mono: [
          "JetBrains Mono",
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "Consolas",
          "Noto Sans Mono CJK KR",
          "monospace",
        ],
      },
      boxShadow: {
        club: "0 1px 2px rgba(17, 24, 39, 0.04), 0 8px 24px rgba(17, 24, 39, 0.05)",
        lift: "0 16px 40px rgba(17, 24, 39, 0.14)",
        cta: "0 8px 18px -10px rgba(21, 128, 61, 0.7)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(6px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        pop: {
          "0%": { transform: "scale(0.92)", opacity: "0" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.26s cubic-bezier(0.22, 1, 0.36, 1)",
        pop: "pop 0.2s cubic-bezier(0.22, 1, 0.36, 1)",
      },
    },
  },
  plugins: [],
};
export default config;
