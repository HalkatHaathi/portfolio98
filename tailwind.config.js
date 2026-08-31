/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    fontFamily: {
      millenium: ["Millennium", "sans-serif"],
      vt: ["DotGothic16", "monospace"],
      goblin: ["Playfair Display", "sans-serif"],
    },
    extend: {
      keyframes: {
        catAppear: {
          '0%': { opacity: 0 },
          '20%': { opacity: 1 },
          '80%': { opacity: 1 },
          '100%': { opacity: 0 },
        },
        btnAppear: {
          '0%': { opacity: 0 },
          '100%': { opacity: 1 },
        },
        videoAppear: {
          '0%, 70%': { opacity: 0 },
          '100%': { opacity: 1 },
        },
        bgFlicker: {
          '0%': { background: 'transparent' },
          '10%': { background: '#FF5733' },
          '20%': { background: '#FF4500' },
          '30%': { background: '#00FD0A' },
          '40%': { background: '#33C1FF' },
          '50%': { background: '#FFD700' },
          '60%': { background: '#8A2BE2' },
          '70%': { background: '#FF1493' },
          '80%': { background: '#ADFF2F' },
          '90%': { background: '#FF6347' },
          '100%': { background: '#00FD0A' },
        },
      },
      animation: {
        catAppear: 'catAppear 6s ease forwards',
        btnAppear: 'btnAppear 0.4s ease-in-out forwards',
        videoAppear: 'videoAppear 8s ease-in-out forwards',
        bgFlicker: 'bgFlicker 1s forwards',
      },
    },
  },
  plugins: [],
}

