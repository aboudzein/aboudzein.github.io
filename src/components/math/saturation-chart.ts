// Draws y = M(1 − 0.5^(x/h)) as SVG markup. Used at build time for the first paint and in the browser
// when a slider moves, so both draw the same chart. Colours come from the site's CSS variables via classes.

export const X_MAX = 40;
export const Y_MAX = 110;
const X_TICKS = [0, 10, 20, 30, 40];
const Y_TICKS = [0, 25, 50, 75, 100];
const PAD = { left: 40, right: 14, top: 14, bottom: 34 };

export const saturation = (m: number, h: number, x: number) => m * (1 - Math.pow(0.5, x / h));

/** Up to `digits` decimals, without trailing zeros. */
export const fmt = (n: number, digits = 2) => String(Number(n.toFixed(digits)));

export function chartSvg(m: number, h: number, width: number, height: number): string {
  const w = width - PAD.left - PAD.right;
  const ht = height - PAD.top - PAD.bottom;
  const sx = (x: number) => PAD.left + (x / X_MAX) * w;
  const sy = (y: number) => PAD.top + ht - (y / Y_MAX) * ht;
  const r = (n: number) => n.toFixed(1);

  const parts: string[] = [];
  for (const t of Y_TICKS) {
    parts.push(`<line class="sc-grid" x1="${r(sx(0))}" x2="${r(sx(X_MAX))}" y1="${r(sy(t))}" y2="${r(sy(t))}"/>`);
    parts.push(`<text class="sc-tick" x="${r(sx(0) - 8)}" y="${r(sy(t) + 4)}" text-anchor="end">${t}</text>`);
  }
  for (const t of X_TICKS) {
    parts.push(`<line class="sc-grid" x1="${r(sx(t))}" x2="${r(sx(t))}" y1="${r(sy(0))}" y2="${r(sy(Y_MAX))}"/>`);
    parts.push(`<text class="sc-tick" x="${r(sx(t))}" y="${r(sy(0) + 20)}" text-anchor="middle">${t}</text>`);
  }
  parts.push(`<text class="sc-axis" x="${r(sx(X_MAX))}" y="${r(sy(0) - 8)}" text-anchor="end">x (steps)</text>`);

  // The ceiling: the curve gets close to it and never crosses it.
  parts.push(`<line class="sc-max" x1="${r(sx(0))}" x2="${r(sx(X_MAX))}" y1="${r(sy(m))}" y2="${r(sy(m))}"/>`);
  parts.push(`<text class="sc-max-label" x="${r(sx(X_MAX))}" y="${r(sy(m) - 6)}" text-anchor="end">M = ${fmt(m)}</text>`);

  const points: string[] = [];
  for (let i = 0; i <= 200; i++) {
    const x = (i / 200) * X_MAX;
    points.push(`${r(sx(x))},${r(sy(saturation(m, h, x)))}`);
  }
  parts.push(`<polyline class="sc-curve" points="${points.join(' ')}"/>`);

  // Halfway: x = h, y = M/2, with guides down to both axes.
  const hx = sx(h);
  const hy = sy(m / 2);
  parts.push(`<polyline class="sc-guide" points="${r(sx(0))},${r(hy)} ${r(hx)},${r(hy)} ${r(hx)},${r(sy(0))}"/>`);
  parts.push(`<circle class="sc-dot" cx="${r(hx)}" cy="${r(hy)}" r="5"/>`);
  // The curve runs below-left and above-right of the dot, so the label goes below-right (or above-left past
  // the middle of the chart, where it would run off the edge). Above, too, when below would hit the x axis.
  const left = hx > PAD.left + w * 0.45;
  const ly = left || hy + 18 > sy(0) - 6 ? hy - 12 : hy + 18;
  parts.push(
    `<text class="sc-dot-label" x="${r(left ? hx - 10 : hx + 10)}" y="${r(ly)}" text-anchor="${left ? 'end' : 'start'}">halfway: x = ${fmt(h)}, y = ${fmt(m / 2)}</text>`,
  );

  return parts.join('');
}

export function chartLabel(m: number, h: number): string {
  return `Saturation curve y = ${fmt(m)}(1 − 0.5^(x/${fmt(h)})). It rises fast, reaches ${fmt(m / 2)} at x = ${fmt(h)}, and flattens under ${fmt(m)}.`;
}

/** The formula with the current numbers, and what they mean per step. */
export function readout(m: number, h: number): string {
  const ratio = Math.pow(0.5, 1 / h);
  return (
    `<span class="sc-formula">y = ${fmt(m)}(1 − 0.5<sup>x/${fmt(h)}</sup>)</span>` +
    `<span>Halfway at x = ${fmt(h)}. Each step keeps r ≈ ${fmt(ratio, 3)} of the gap, so k = ln 2 / h ≈ ${fmt(Math.LN2 / h, 3)}.</span>`
  );
}
