/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,ts,tsx,vue,svelte}'],
  theme: {
    extend: {
      colors: {
        paper:     '#EAE4D7',   // page background — warm stone, breathing
        cream:     '#FAF8F2',   // card surfaces / in-card type
        sand:      '#E5DFD1',   // editorial boxes
        stone:     '#CDC7B8',   // hairline rules, borders
        ink:       '#070606',   // primary text
        earth:     '#53403E',   // secondary text
        'earth-soft': '#6B5854', // muted secondary text — AA on paper
        terracotta:'#B23117',   // signature accent
        slate:     '#7A8C98',
      },
      fontFamily: {
        serif:   ['Lora', 'GFS Didot', 'Georgia', 'serif'],
        sans:    ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        display: ['Sofia Sans Extra Condensed', 'Oswald', 'Inter', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        'display':      ['clamp(2.5rem, 6vw, 5rem)', { lineHeight: '1.05', letterSpacing: '-0.02em' }],
        'display-cond': ['clamp(3rem, 9vw, 7rem)',    { lineHeight: '0.95', letterSpacing: '-0.01em' }],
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
