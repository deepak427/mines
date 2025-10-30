import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        'dark-gunmetal': '#222831',
        'gunmetal': '#393E46',
        'dark-cyan': '#00ADB5',
        'platinum': '#EEEEEE',
      },
    },
  },
  plugins: [],
} satisfies Config;
