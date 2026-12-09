import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import { SITE } from '../consts';
import { ACCENT } from '../accent';

const inter = path.resolve('node_modules/@fontsource/inter/files');
const regular = fs.readFileSync(path.join(inter, 'inter-latin-400-normal.woff'));
const semibold = fs.readFileSync(path.join(inter, 'inter-latin-600-normal.woff'));
const bold = fs.readFileSync(path.join(inter, 'inter-latin-700-normal.woff'));

/**
 * Satori draws Latin text but can't join Arabic letters, so Arabic is drawn by resvg, which shapes it. resvg
 * needs a TTF, and fontsource ships WOFF: unpacking a WOFF back to TTF is just inflating each table.
 */
function woffToTtf(woff: Buffer): Buffer {
  const numTables = woff.readUInt16BE(12);
  const tables = Array.from({ length: numTables }, (_, i) => {
    const o = 44 + i * 20;
    const offset = woff.readUInt32BE(o + 4);
    const compLength = woff.readUInt32BE(o + 8);
    const origLength = woff.readUInt32BE(o + 12);
    const raw = woff.subarray(offset, offset + compLength);
    return { tag: woff.readUInt32BE(o), checksum: woff.readUInt32BE(o + 16), data: compLength < origLength ? zlib.inflateSync(raw) : raw };
  });
  const header = 12 + numTables * 16;
  const out = Buffer.alloc(header + tables.reduce((n, t) => n + ((t.data.length + 3) & ~3), 0));
  const log2 = Math.floor(Math.log2(numTables));
  out.writeUInt32BE(woff.readUInt32BE(4), 0);
  out.writeUInt16BE(numTables, 4);
  out.writeUInt16BE(2 ** log2 * 16, 6);
  out.writeUInt16BE(log2, 8);
  out.writeUInt16BE(numTables * 16 - 2 ** log2 * 16, 10);
  let at = header;
  tables.forEach((t, i) => {
    out.writeUInt32BE(t.tag, 12 + i * 16);
    out.writeUInt32BE(t.checksum, 16 + i * 16);
    out.writeUInt32BE(at, 20 + i * 16);
    out.writeUInt32BE(t.data.length, 24 + i * 16);
    t.data.copy(out, at);
    at += (t.data.length + 3) & ~3;
  });
  return out;
}

// resvg loads fonts from files, so the unpacked TTF goes to a temp file.
const arabicFont = path.join(os.tmpdir(), 'og-ibm-plex-sans-arabic-600.ttf');
fs.writeFileSync(
  arabicFont,
  woffToTtf(fs.readFileSync(path.resolve('node_modules/@fontsource/ibm-plex-sans-arabic/files/ibm-plex-sans-arabic-arabic-600-normal.woff'))),
);

const C = { bg: '#f9f9f7', band: '#f0f1ed', text: '#1d2126', soft: '#3b424a', muted: '#5b636e', accent: ACCENT.light.accent, border: '#dfe2de' };

type Node = { type: string; props: Record<string, unknown> };
const h = (type: string, style: Record<string, unknown>, children?: unknown): Node => ({ type, props: { style, children } });
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

interface Card {
  kicker: string;
  title: string;
  subtitle: string;
  /** Arabic shown bottom right (a note's Arabic title). */
  arabic?: string;
}

/** Renders a 1200x630 Open Graph card as PNG, in the site's style. */
export async function ogImage({ kicker, title, subtitle, arabic }: Card): Promise<Uint8Array> {
  const tree = h(
    'div',
    {
      width: 1200,
      height: 630,
      boxSizing: 'border-box',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      padding: '64px 80px 60px',
      background: C.bg,
      borderBottom: `14px solid ${C.accent}`,
      color: C.text,
      fontFamily: 'Inter',
    },
    [
      h('div', { display: 'flex', alignItems: 'center', gap: 14, fontSize: 30, fontWeight: 600 }, [
        h('div', { width: 22, height: 22, borderRadius: 5, background: C.accent }),
        h('div', {}, SITE.title),
        h('div', { color: C.muted, fontWeight: 400 }, `· ${SITE.titleLatin}`),
      ]),
      h('div', { display: 'flex', flexDirection: 'column', gap: 22 }, [
        h('div', { fontSize: 24, fontWeight: 600, letterSpacing: 2, color: C.accent, textTransform: 'uppercase' }, kicker),
        h('div', { fontSize: title.length > 50 ? 58 : 70, fontWeight: 700, lineHeight: 1.08, letterSpacing: -2 }, title),
        h('div', { fontSize: 30, lineHeight: 1.35, color: C.soft, maxWidth: 980 }, subtitle),
      ]),
      h('div', { display: 'flex', fontSize: 24, color: C.muted }, 'aboudzein.github.io'),
    ],
  );
  let svg = await satori(tree as never, {
    width: 1200,
    height: 630,
    fonts: [
      { name: 'Inter', data: regular, weight: 400, style: 'normal' },
      { name: 'Inter', data: semibold, weight: 600, style: 'normal' },
      { name: 'Inter', data: bold, weight: 700, style: 'normal' },
    ],
  });
  // The Arabic site name top right, on the name row; a note's Arabic title bottom right, on the URL row.
  const ar = (text: string, y: number, size: number, fill: string) =>
    `<text x="1120" y="${y}" font-family="IBM Plex Sans Arabic" font-weight="600" font-size="${size}" fill="${fill}" text-anchor="end" direction="rtl">${esc(text)}</text>`;
  svg = svg.replace(/<\/svg>\s*$/, `${ar(SITE.titleAr, 96, 36, C.accent)}${arabic ? ar(arabic, 553, 34, C.accent) : ''}</svg>`);
  return new Resvg(svg, { font: { fontFiles: [arabicFont], loadSystemFonts: false, defaultFontFamily: 'IBM Plex Sans Arabic' } })
    .render()
    .asPng();
}
