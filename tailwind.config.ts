import type { Config } from "tailwindcss";
import plugin from "tailwindcss/plugin";

// Values are documented in DESIGN.md.
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  future: { hoverOnlyWhenSupported: true },
  theme: {
    extend: {
      colors: {
        ground: "#15171A",
        panel: "#1C1F23",
        raised: "#262A30",
        lifted: "#313640",
        line: "#2D3239",
        edge: "#69727E",
        ink: "#F2F3F5",
        soft: "#C6CBD2",
        muted: "#9BA3AE",
        brand: "#FF4655",
        atk: "#FF9270",
        def: "#55CDB8",
        win: "#6BD08A",
        loss: "#FF7480",
        warn: "#F1BC58",
      },
      fontFamily: {
        sans: ["var(--font-body)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "var(--font-body)", "sans-serif"],
      },
      borderRadius: { chip: "7px", ctl: "10px", panel: "16px" },
      maxWidth: { page: "1360px", read: "68ch" },
      height: { nav: "60px" },
      spacing: { nav: "60px" },
      keyframes: {
        pop: { from: { opacity: "0", transform: "translateY(6px) scale(.985)" }, to: { opacity: "1", transform: "none" } },
        nudge: { "0%,100%": { transform: "none" }, "25%": { transform: "translateX(-6px)" }, "75%": { transform: "translateX(6px)" } },
      },
      animation: { pop: "pop .18s cubic-bezier(.2,.8,.3,1)", nudge: "nudge .14s linear 2" },
    },
  },
  plugins: [
    plugin(({ addVariant }) => {
      addVariant("coarse", "@media (pointer: coarse)");
    }),
  ],
};

export default config;
