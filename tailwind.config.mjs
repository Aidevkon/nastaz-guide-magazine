/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,ts,tsx,vue,svelte}'],
  theme: {
    extend: {
      colors: {
        cream:    '#E5DFD1',
        sand:     '#CDC7B8',
        ink:      '#070606',
        earth:    '#53403E',
        terracotta:'#B23117',
        slate:    '#7A8C98',
      },
      fontFamily: {
        serif: ['Lora', 'GFS Didot', 'Georgia', 'serif'],
        sans:  ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
      fontSize: {
        'display': ['clamp(2.5rem, 6vw, 5rem)', { lineHeight: '1.05', letterSpacing: '-0.02em' }],
        'title':   ['clamp(1.75rem, 3.5vw, 2.75rem)', { lineHeight: '1.15', letterSpacing: '-0.01em' }],
        'lead':    ['clamp(1.125rem, 2vw, 1.375rem)', { lineHeight: '1.55' }],
      },
      maxWidth: {
        prose: '68ch',
      },
    },
  },
  plugins: [],
};
