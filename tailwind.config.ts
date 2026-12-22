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
          DEFAULT: "#123B2A",
          deep: "#0B271C",
          soft: "#1C523B",
        },
        linen: "#F5F1E6",
        sand: "#E9E2D2",
        brass: {
          DEFAULT: "#B88E38",
          bright: "#C59D4B",
          soft: "#EFE4C8",
        },
        ink: "#17211C",
        muted: "#56635C",
        line: "#DED6C5",
        danger: "#9B3328",
      },
      fontFamily: {
        sans: [
          "Pretendard",
          "-apple-system",
          "BlinkMacSystemFont",
          "Apple SD Gothic Neo",
          "Noto Sans CJK KR",
          "Noto Sans KR",
          "Segoe UI",
          "sans-serif",
        ],
        display: [
          "Hahmlet",
          "Bodoni Moda",
          "Georgia",
          "Noto Serif CJK KR",
          "Times New Roman",
          "serif",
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
        club: "0 8px 24px rgba(18, 59, 42, 0.08)",
        lift: "0 14px 34px rgba(18, 59, 42, 0.14)",
        cta: "0 10px 22px -10px rgba(184, 142, 56, 0.8)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(6px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "pop": {
          "0%": { transform: "scale(0.92)", opacity: "0" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.26s cubic-bezier(0.22, 1, 0.36, 1)",
        "pop": "pop 0.2s cubic-bezier(0.22, 1, 0.36, 1)",
      },
    },
  },
  plugins: [],
};
export default config;
