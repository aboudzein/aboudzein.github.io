// The site's accent colour, in one place. BaseHead turns it into the CSS variables --accent and --accent-soft
// (links, contents, tags, cards, explorer curves, the glossary popover), and the OG images and favicon use it too.
// Each pair passes WCAG AA (4.5:1) on every background in its theme, and on its own --accent-soft.

export interface Accent {
  name: string;
  light: { accent: string; soft: string };
  dark: { accent: string; soft: string };
}

export const ACCENTS = {
  red: {
    name: 'Manuscript red',
    light: { accent: '#a3242c', soft: '#f5e0dd' },
    dark: { accent: '#f0918a', soft: '#3b2224' },
  },
  lapis: {
    name: 'Lapis blue',
    light: { accent: '#2b4a9b', soft: '#e0e6f5' },
    dark: { accent: '#9fb4f0', soft: '#222c46' },
  },
  ochre: {
    name: 'Ochre',
    light: { accent: '#87570f', soft: '#f3e7cf' },
    dark: { accent: '#ddb064', soft: '#382d1a' },
  },
} satisfies Record<string, Accent>;

export type AccentKey = keyof typeof ACCENTS;

/** The accent the site uses. */
export const ACCENT_KEY: AccentKey = 'red';
export const ACCENT: Accent = ACCENTS[ACCENT_KEY];

const vars = (a: Accent['light']) => `--accent: ${a.accent}; --accent-soft: ${a.soft};`;

/** CSS for the accent variables. While palettes are being compared, `?accent=lapis` picks another one. */
export function accentCss(): string {
  const blocks = [`:root { ${vars(ACCENT.light)} }`, `[data-theme='dark'] { ${vars(ACCENT.dark)} }`];
  for (const [key, a] of Object.entries(ACCENTS)) {
    blocks.push(`[data-accent='${key}'] { ${vars(a.light)} }`, `[data-accent='${key}'][data-theme='dark'] { ${vars(a.dark)} }`);
  }
  return blocks.join('\n');
}
