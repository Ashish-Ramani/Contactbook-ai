/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx,ts,tsx}', './src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        primary: '#6366f1',    // indigo-500
        surface: '#f8fafc',    // slate-50
        muted: '#94a3b8',      // slate-400
      },
    },
  },
  plugins: [],
};
