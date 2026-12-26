/** @type {import('tailwindcss').Config} */
module.exports = {
  // hover styles only where there is a real pointer, so they do not stick after a tap
  future: { hoverOnlyWhenSupported: true },
  content: [
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Taken from the buildings themselves and the sky behind them. See DESIGN.md.
        night: { DEFAULT: '#1b1d3a', 900: '#121430', 800: '#262a52', 700: '#363c6e' },
        haze: { DEFAULT: '#e8eaf4', 50: '#f5f6fb', 200: '#d9dded' },
        rust: { DEFAULT: '#b1441a', 600: '#933612', 400: '#f39a72', 100: '#f8e2d8' },
        timber: { DEFAULT: '#c58d4f', 600: '#80531f', 300: '#ecc996' },
        leaf: { DEFAULT: '#1f7a48', 300: '#8fdcb0', 100: '#dbeee3' },
      },
      fontFamily: {
        heading: ['var(--font-heading)', 'Arial', 'sans-serif'],
        body: ['var(--font-body)', 'Arial', 'sans-serif'],
      },
      spacing: { rail: 'var(--rail)', dock: 'var(--dock)' },
    },
  },
  plugins: [],
}
