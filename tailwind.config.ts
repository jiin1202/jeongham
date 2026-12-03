import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#1C2430",
        steel: "#5C6878",
        mist: "#97A1AE",
        fog: "#EEF1F4",
        line: "#DCE1E7",
        lemon: { DEFAULT: "#FFE347", deep: "#F5C800", ink: "#1C2430", wash: "#F4F5F7" },
        amber: { DEFAULT: "#B86E00", wash: "#FBF0DD" },
        rose: { DEFAULT: "#C8402F", wash: "#FBE6E2" },
        // 피부 타입·고민 태그 색(같은 대상은 어디서나 같은 색)
        tag: {
          red: { bg: "#FDE7E4", fg: "#A8321F", dot: "#E5533D" },
          violet: { bg: "#EEE8FB", fg: "#5B3FB0", dot: "#7C5CE0" },
          blue: { bg: "#E1EFFD", fg: "#1B5FA8", dot: "#3B8EE8" },
          orange: { bg: "#FDEBD6", fg: "#9A5400", dot: "#F08C00" },
          pink: { bg: "#FCE4EF", fg: "#B02362", dot: "#E5568F" },
          green: { bg: "#E0F3E7", fg: "#1F7040", dot: "#2FA862" },
          indigo: { bg: "#E4E8FB", fg: "#3340A8", dot: "#5566E0" },
          gray: { bg: "#EEF1F4", fg: "#3F4A59", dot: "#97A1AE" },
        },
      },
      fontFamily: {
        sans: ["'Pretendard Variable'", "Pretendard", "system-ui", "sans-serif"],
      },
      maxWidth: { page: "1120px" },
    },
  },
  plugins: [],
};
export default config;
