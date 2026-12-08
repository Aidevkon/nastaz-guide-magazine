/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,ts,tsx,vue,svelte}'],
  theme: {
    extend: {
      colors: {
        paper:     '#F7F5F0',   // page background — warm stone, breathing
        cream:     '#FAF8F2',   // card surfaces / in-card type
        sand:      '#EFECE6',   // editorial boxes
        stone:     '#CDC7B8',   // hairline rules, borders
        ink:       '#363531',   // primary text
        earth:     '#53403E',   // secondary text
        'earth-soft': '#6B5854', // muted secondary text — AA on paper
        terracotta:'#3B0A45',   // legacy alias → aubergine (ADR-003)
        'brand-ink':  '#3B0A45', // ADR-003 Deep Aubergine Ink — rare micro-accents
        'ink-heading':'#181818', // ADR-003 headings
        slate:     '#7A8C98',
      },
      fontFamily: {
        serif:   ['Literata', 'Georgia', 'serif'],
        sans:    ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        display: ['Literata', 'Georgia', 'serif'],
      },
      fontSize: {
        'display':      ['clamp(2.5rem, 6vw, 5rem)', { lineHeight: '1.05', letterSpacing: '-0.02em' }],
        'display-cond': ['clamp(3rem, 9vw, 7rem)',    { lineHeight: '0.95', letterSpacing: '-0.01em' }],
        'title':   ['clamp(1.75rem, 3.5vw, 2.75rem)', { lineHeight: '1.15', letterSpacing: '-0.01em' }],
        'lead':    ['clamp(1.125rem, 2vw, 1.375rem)', { lineHeight: '1.55' }],
      },
      maxWidth: {
        prose: '36rem',
      },
    },
  },
  plugins: [],
};
