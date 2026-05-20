/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: 'var(--bg)',
        bg2: 'var(--bg2)',
        bg3: 'var(--bg3)',
        text: 'var(--text)',
        text2: 'var(--text2)',
        text3: 'var(--text3)',
        card: 'var(--card)',
        card2: 'var(--card2)',
        border: 'var(--border)',
        accent: '#7c6dfa',
        accent2: '#a78bfa',
        'accent-light': 'var(--accent-light)',
        'accent-soft': 'var(--accent-soft)',
        pink: '#f472b6',
        cyan: '#22d3ee',
        green: '#34d399',
        orange: '#fb923c',
        yellow: '#fbbf24',
        light: {
          50: '#FFFFFF',
          100: '#F8F9FA',
          200: '#E9ECEF',
          300: '#DEE2E6',
        },
        neon: {
          cyan: '#00B8D4',
          purple: '#9C27B0',
          orange: '#FF6F00',
        },
        brand: {
          turquoise: '#00B8D4',
          mauve: '#9C27B0',
          50: '#F0F9FF',
          100: '#E0F2FE',
          500: '#0EA5E9',
          600: '#0284C7',
        }
      },
      fontFamily: {
        syne: ['Syne', 'sans-serif'],
        sans: ['DM Sans', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
        display: ['Space Grotesk', 'sans-serif'],
        inter: ['Inter', 'sans-serif'],
        poppins: ['Poppins', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 0 20px rgba(124,109,250,0.15)',
        glow2: '0 0 30px rgba(124,109,250,0.25)',
        glowHero: '0 0 40px rgba(124,109,250,0.25)',
        'neon-cyan': '0 0 20px rgba(0, 184, 212, 0.2)',
        'neon-purple': '0 0 20px rgba(156, 39, 176, 0.2)',
        'neon-orange': '0 0 20px rgba(255, 111, 0, 0.2)',
        'glass': '0 8px 32px 0 rgba(31, 38, 135, 0.15)',
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-text': 'linear-gradient(to right, #00B8D4, #9C27B0, #FF6F00)',
        'glass': 'linear-gradient(135deg, rgba(255, 255, 255, 0.9) 0%, rgba(255, 255, 255, 0.7) 100%)',
        'gradient-brand': 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      },
    },
  },
  plugins: [],
}
