/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: {
          50: '#FDF6EC', // Primary Background
          100: '#FAF3E0', // Secondary Background
          200: '#FFFAF2', // Card Surface
        },
        burgundy: {
          500: '#7B2D42', // Primary Accent
          600: '#6A2538', // Hover states
        },
        gold: {
          500: '#C9954C', // Secondary Accent
          400: '#E5AF63',
        },
        charcoal: {
          900: '#2C2C2C', // Text Primary
        },
        warmgrey: {
          500: '#7A7065', // Text Secondary
        },
        status: {
          success: '#4A7C59',
          warning: '#D97706',
          error: '#C0392B',
          live: '#10B981', // Pulsing Emerald
        }
      },
      fontFamily: {
        playfair: ['"Playfair Display"', 'serif'], // Headings
        cormorant: ['"Cormorant Garamond"', 'serif'], // Subheadings
        sans: ['"DM Sans"', 'sans-serif'], // Body & UI Text
        bebas: ['"Bebas Neue"', 'sans-serif'], // Numbers & Stats
      },
      boxShadow: {
        'warm': '0 8px 32px rgba(123, 45, 66, 0.08)',
        'warm-hover': '0 12px 48px rgba(123, 45, 66, 0.12)',
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'glass': 'linear-gradient(135deg, rgba(255, 255, 255, 0.4) 0%, rgba(255, 255, 255, 0.1) 100%)',
      }
    },
  },
  plugins: [],
}
