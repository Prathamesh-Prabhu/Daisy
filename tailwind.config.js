/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        daisy: {
          50: '#FFFBEB',
          100: '#FEF3C7',
          200: '#FDE68A',
          300: '#FCD34D',
          400: '#FBBF24',
          500: '#F59E0B', // Primary Daisy Warm Yellow Accent
          600: '#D97706',
          700: '#B45309',
          800: '#92400E',
          900: '#78350F',
        },
        surface: {
          dark: '#121214',
          'dark-card': '#18181B',
          'dark-card-hover': '#27272A',
          'dark-border': 'rgba(255, 255, 255, 0.08)',
          light: '#FDFBF7',
          'light-card': '#FFFFFF',
          'light-card-hover': '#F4F4F5',
          'light-border': 'rgba(0, 0, 0, 0.08)',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      borderRadius: {
        '3xl': '24px',
        '2xl': '16px',
        'xl': '12px',
      },
      boxShadow: {
        'widget-glow': '0 20px 40px -15px rgba(0, 0, 0, 0.5), 0 0 15px rgba(245, 158, 11, 0.1)',
        'card-soft': '0 4px 12px rgba(0, 0, 0, 0.05)',
      },
      animation: {
        'petal-pulse': 'petalPulse 0.4s ease-out',
        'fade-in': 'fadeIn 0.2s ease-out',
      },
      keyframes: {
        petalPulse: {
          '0%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.25) rotate(15deg)' },
          '100%': { transform: 'scale(1) rotate(0deg)' },
        },
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(4px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        }
      }
    },
  },
  plugins: [],
}
