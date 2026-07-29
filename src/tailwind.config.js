/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        manrope: ['Manrope', 'sans-serif'],
      },
      colors: {
        background: '#F6F7FF',
        sidebar: '#FFFFFF',
        surface: '#FFFFFF',
        'surface-soft': '#F1F3FF',
        border: '#E4E8F5',
        primary: '#5538EE',
        'primary-deep': '#4427D7',
        'primary-light': '#8B6CFF',
        accent: '#23D0BD',
        success: '#12B981',
        warning: '#F59E0B',
        danger: '#EF4444',
        ink: '#14142B',
        muted: '#535A73',
        'soft-muted': '#8A91A8',
        'text-primary': '#14142B',
        'text-secondary': '#535A73',
      },
      fontSize: {
        h1: ['30px', { fontWeight: 800 }],
        h2: ['22px', { fontWeight: 700 }],
        h3: ['17px', { fontWeight: 700 }],
        body: ['14px', { fontWeight: 500 }],
        caption: ['12px', { fontWeight: 500 }],
      },
    },
  },
  plugins: [],
};
