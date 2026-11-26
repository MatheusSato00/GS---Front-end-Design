/**
 * Configuração do Tailwind - StoreBooks (tema verde + neutros escuros)
 * Funciona no navegador (CDN / GitHub Pages) e no Node (module.exports).
 */
const config = {
  content: ["./index.html", "./js/**/*.js"],
  theme: {
    extend: {
      colors: {
        brand: { 50: "#f0fdf4", 100: "#dcfce7", 300: "#86efac", 400: "#4ade80", 500: "#22c55e", 600: "#16a34a", 700: "#15803d", 900: "#052e16" },
        ink: { 950: "#070a08", 900: "#0b0f0d", 800: "#111714", 700: "#171f1b", 600: "#1f2a24", 500: "#2a3830" },
        mist: { DEFAULT: "#e6ede8", muted: "#93a39a" },
      },
      spacing: { 18: "4.5rem", 22: "5.5rem", 128: "32rem" },
      fontFamily: {
        display: ['"Playfair Display"', "Georgia", "serif"],
        body: ["Inter", "system-ui", "sans-serif"],
      },
      boxShadow: {
        book: "0 10px 30px -10px rgba(0,0,0,.7)",
        glow: "0 0 0 4px rgba(34,197,94,.35)",
      },
      keyframes: {
        fadeIn: { "0%": { opacity: "0", transform: "translateY(-8px)" }, "100%": { opacity: "1", transform: "translateY(0)" } },
        slideIn: { "0%": { opacity: "0", transform: "translateX(-60px)" }, "100%": { opacity: "1", transform: "translateX(0)" } },
        underlineGrow: { "0%": { width: "0%" }, "100%": { width: "100%" } },
        shadowPulse: {
          "0%, 100%": { boxShadow: "0 10px 30px -10px rgba(0,0,0,.7)" },
          "50%": { boxShadow: "0 25px 50px -12px rgba(34,197,94,.45)" },
        },
        pulseSocial: { "0%, 100%": { transform: "scale(1)" }, "50%": { transform: "scale(1.35) rotate(8deg)" } },
        floatY: { "0%, 100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-10px)" } },
        pop: { "0%": { transform: "scale(1)" }, "50%": { transform: "scale(1.4)" }, "100%": { transform: "scale(1)" } },
      },
      animation: {
        fadeIn: "fadeIn .8s ease-out both",
        slideIn: "slideIn .7s ease-out both",
        underlineGrow: "underlineGrow .35s ease-out forwards",
        shadowPulse: "shadowPulse 1.6s ease-in-out infinite",
        "pulse-social": "pulseSocial .8s ease-in-out infinite",
        floatY: "floatY 4s ease-in-out infinite",
        pop: "pop .35s ease-out",
      },
    },
  },
  plugins: [],
};

if (typeof module !== "undefined" && module.exports) {
  module.exports = config;
} else if (typeof tailwind !== "undefined") {
  tailwind.config = config;
}
