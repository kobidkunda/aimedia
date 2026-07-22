/**
 * OPTIONAL example only. The audited repository does not currently configure
 * Tailwind, so do not add this preset merely to make existing utility strings
 * compile. First decide whether Tailwind is an intentional long-term choice.
 */
export const kalpivoTailwindTheme = {
  colors: {
    kalpivo: {
      navy: '#0B1B4D',
      ocean: '#2D7FF9',
      violet: '#7B4DFF',
      magenta: '#FF2D8E',
      coral: '#FF6A5C',
      orange: '#FF9D2E',
      sunshine: '#FFC93A',
    },
  },
  fontFamily: {
    display: ['Satoshi', 'Manrope', 'Inter', 'system-ui', 'sans-serif'],
    sans: ['Inter', 'system-ui', 'sans-serif'],
    mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
  },
};
