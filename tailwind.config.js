import colors from 'tailwindcss/colors';
import plugin from 'tailwindcss/plugin';

// Dark mode swaps the shades below through CSS variables, so components keep using
// normal classes like bg-white or text-gray-800. Shades not listed stay the same in both modes.
const hues = [
  'gray', 'slate', 'red', 'rose', 'orange', 'amber', 'yellow', 'green',
  'emerald', 'cyan', 'sky', 'blue', 'purple', 'pink',
];
const isNeutral = (hue) => hue === 'gray' || hue === 'slate';

// role -> light shade -> dark shade
const swaps = {
  bg: (hue) =>
    isNeutral(hue)
      ? { 50: 800, 100: 800, 200: 700, 300: 600 }
      : { 50: 950, 100: 900, 200: 800, 300: 700 },
  text: () => ({ 500: 400, 600: 300, 700: 300, 800: 200, 900: 100 }),
  border: (hue) => (isNeutral(hue) ? { 200: 700, 300: 600 } : { 200: 800, 300: 700 }),
};

const channels = (hex) => hex.match(/[0-9a-f]{2}/gi).map((part) => parseInt(part, 16)).join(' ');

const light = { '--bg-white': channels('#ffffff') };
const dark = { '--bg-white': channels(colors.slate[900]) };

const themed = (role) =>
  Object.fromEntries(
    hues.map((hue) => [
      hue,
      Object.fromEntries(
        Object.entries(swaps[role](hue)).map(([from, to]) => {
          const name = `--${role}-${hue}-${from}`;
          light[name] = channels(colors[hue][from]);
          dark[name] = channels(colors[isNeutral(hue) ? 'slate' : hue][to]);
          return [from, `rgb(var(${name}) / <alpha-value>)`];
        })
      ),
    ])
  );

const backgrounds = themed('bg');

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'selector',
  theme: {
    extend: {
      backgroundColor: { ...backgrounds, white: 'rgb(var(--bg-white) / <alpha-value>)' },
      gradientColorStops: backgrounds,
      textColor: themed('text'),
      borderColor: themed('border'),
    },
  },
  plugins: [plugin(({ addBase }) => addBase({ ':root': light, '.dark': dark }))],
};
