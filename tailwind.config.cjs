/** Colours are defined once, in src/app/globals.css. */
const token = (name) => `rgb(var(--c-${name}) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ground: token("ground"),
        panel: { DEFAULT: token("panel"), low: token("panel-low"), high: token("panel-high") },
        well: token("well"),
        edge: token("edge"),
        ink: token("ink"),
        muted: token("muted"),
        accent: { DEFAULT: token("accent"), soft: token("accent-soft"), low: token("accent-low") },
        action: { DEFAULT: token("action"), high: token("action-high"), low: token("action-low") },
        spark: token("spark"),
        success: token("success"),
        danger: token("danger"),
        frame: token("frame"),
        shade: token("shade"),
        paper: token("paper"),
        hp: { DEFAULT: token("hp"), high: token("hp-high") },
      },
      fontFamily: {
        brand: "var(--font-role-brand)",
        display: "var(--font-role-display)",
        label: "var(--font-role-label)",
        sans: "var(--font-role-body)",
        mono: "var(--font-role-mono)",
      },
      borderRadius: {
        none: "0px",
        sm: "2px",
        DEFAULT: "4px",
      },
      boxShadow: {
        pixel: "4px 4px 0 0 rgb(var(--c-well))",
        "pixel-accent": "4px 4px 0 0 rgb(var(--c-accent))",
        "bevel-panel": "var(--bevel-panel), var(--drop-panel)",
        "bevel-plate": "var(--bevel-plate), var(--drop-panel)",
        "bevel-hud": "var(--bevel-hud)",
      },
    },
  },
  plugins: [],
};
