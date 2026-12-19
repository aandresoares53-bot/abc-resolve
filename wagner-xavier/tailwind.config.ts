import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Cores reais do site wagnerxavier.com.br
        primary: {
          50:  '#e8f6fd',
          100: '#c5e8f9',
          200: '#8ed1f4',
          300: '#57baef',
          400: '#2da5de', // cor principal do site
          500: '#2da5de',
          600: '#1a8bbf',
          700: '#0f6e9a',
          800: '#085476',
          900: '#043a52',
          950: '#021c27',
        },
        accent: {
          400: '#e84444',
          500: '#dd3333', // hover/destaque do site
          600: '#c22020',
        },
        dark: {
          50:  '#f5f5f5',
          100: '#e9e9e9',
          200: '#d0d0d0',
          300: '#b0b0b0',
          400: '#888888',
          500: '#666666',
          600: '#4a4a4a',
          700: '#3a3a3a',
          800: '#313131', // fundo escuro do site
          900: '#1e1e1e',
          950: '#111111',
        },
      },
      fontFamily: {
        sans: ['Montserrat', 'Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}

export default config
