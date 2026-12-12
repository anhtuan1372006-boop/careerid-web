import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: {
          header: '#FEFAF6',
          DEFAULT: '#FBF3EC',
          deep: '#F6EBDD',
          card: '#FFFBF6',
          input: '#FFFDF9',
          border: '#EFE6DC',
        },
        mint: {
          hero: '#A6F3E3',
          heroLight: '#C9F6EA',
          frame: '#C7FBEA',
          frameSoft: '#D1F4E8',
          active: '#D2F6E9',
          pill: '#B4F2E2',
          underline: '#88E9D6',
          line: '#5FD3B8',
        },
        brand: {
          orange: '#EB530D',
          orangeLight: '#F26A1B',
          orangeDark: '#E4500E',
          id: '#EB4C09',
          border: '#F55F0B',
          peachSoft: '#FEF1E7',
          peach: '#FDE6D6',
          peachPill: '#FED3B7',
        },
        ink: {
          DEFAULT: '#0E2121',
          deep: '#032018',
          forest: '#08362A',
          body: '#2F3B39',
          muted: '#7B7F81',
          placeholder: '#8A8F8E',
          inputBorder: '#D8D4CE',
        },
        lilac: {
          blob: '#DCCBF7',
          pill: '#E1C8F7',
          divider: '#C8A8F1',
          deep: '#351891',
          accent: '#4B2BA0',
        },
        cobalt: {
          DEFAULT: '#1941A6',
          pill: '#C1DAF8',
          link: '#1F3F8F',
          teal: '#225153',
        },
        leaf: {
          DEFAULT: '#065408',
          bright: '#0A640D',
          mobile: '#1FA35B',
        },
        feedback: {
          badBg: '#FEEDE9',
          badText: '#E5483B',
          goodBg: '#EEF4E3',
          goodText: '#2E9B47',
        },
      },
      fontFamily: {
        sans: ['"Be Vietnam Pro"', 'system-ui', '-apple-system', 'sans-serif'],
        script: ['"Dancing Script"', 'cursive'],
        serif: ['"Lora"', 'Georgia', 'serif'],
      },
      boxShadow: {
        card: '0 10px 30px rgba(80, 50, 20, 0.08)',
        'card-sm': '0 4px 16px rgba(80, 50, 20, 0.07)',
        'card-lg': '0 18px 42px rgba(60, 38, 15, 0.13)',
        btn: '0 6px 18px rgba(235, 83, 13, 0.28)',
        'btn-hover': '0 8px 22px rgba(235, 83, 13, 0.36)',
        cv: '0 12px 28px rgba(45, 35, 25, 0.14)',
      },
      borderRadius: {
        card: '22px',
        'card-lg': '24px',
      },
      screens: {
        pc: '1536px',
      },
    },
  },
  plugins: [],
};

export default config;
