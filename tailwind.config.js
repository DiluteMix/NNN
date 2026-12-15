/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: {
          darkest: '#0e120f',
          dark: '#151a14',
          card: '#1c231a',
          hover: '#232c21',
          surface: '#263124',
        },
        military: {
          border: '#3b4737',
          metal: '#53624e',
          olive: '#556b2f',
          oliveLight: '#708a3e',
        },
        gold: {
          accent: '#d4af37',
          bright: '#ffcc00',
          muted: '#b8972e',
        },
        hazard: {
          red: '#dc2626',
          yellow: '#f59e0b',
        }
      },
      fontFamily: {
        stencil: ['"Black Ops One"', 'Impact', 'sans-serif'],
        tech: ['"Share Tech Mono"', 'monospace'],
        heading: ['"Chakra Petch"', 'sans-serif'],
        sans: ['"Inter"', 'sans-serif'],
      },
      boxShadow: {
        metal: '0 4px 20px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.1)',
        gold: '0 0 15px rgba(212, 175, 55, 0.35)',
      }
    },
  },
  plugins: [],
}

