import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: ['class', '.hearthlight'],
  theme: {
    extend: {
      colors: {
        daylight: {
          bg: '#FAF7F2',
          surface: '#F3EDE3',
          card: '#FFFFFF',
          stone: '#E4DDD3',
          ink: '#1F2A24',
          muted: '#4E5D55',
          pine: '#2F5D46',
          amber: '#C8822E',
        },
        hearthlight: {
          bg: '#161D1A',
          surface: '#1D2722',
          card: '#222E28',
          border: '#2E3D35',
          ink: '#F4EFE6',
          muted: '#B8C2BA',
          amber: '#E8A849',
          sage: '#8FD19E',
        },
      },
      fontFamily: {
        serif: ['"Fraunces"', '"Newsreader"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
} satisfies Config;
