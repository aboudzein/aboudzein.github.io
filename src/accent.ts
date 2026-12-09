// The site's accent colour, in one place: ochre, a gold-brown ink. BaseHead turns it into the CSS variables
// --accent and --accent-soft (links, contents, tags, cards, explorer curves, the glossary popover), and the OG
// images and favicon use it too. Both themes pass WCAG AA (4.5:1) on every background, and on --accent-soft.

export interface Accent {
  light: { accent: string; soft: string };
  dark: { accent: string; soft: string };
}

export const ACCENT: Accent = {
  light: { accent: '#87570f', soft: '#f3e7cf' },
  dark: { accent: '#ddb064', soft: '#382d1a' },
};

const vars = (a: Accent['light']) => `--accent: ${a.accent}; --accent-soft: ${a.soft};`;

/** CSS for the accent variables. */
export function accentCss(): string {
  return `:root { ${vars(ACCENT.light)} }\n[data-theme='dark'] { ${vars(ACCENT.dark)} }`;
}
