module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
    "./public/index.html"
  ],
  theme: {
    extend: {
      colors: {
        'brand-orange': '#f97316',
        'brand-blue': '#3b82f6'
      },
      animation: {
        'bounce-slow': 'bounce 2s infinite'
      }
    },
  },
  plugins: [],
}


