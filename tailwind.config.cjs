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
        accent: { DEFAULT: token("accent"), soft: token("accent-soft") },
        action: token("action"),
        spark: token("spark"),
        success: token("success"),
        danger: token("danger"),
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
      },
    },
  },
  plugins: [],
};
