// Draws the S-curve y = L / (1 + e^(−k(x − x0))) as SVG markup, with the saturation curve that has the same
// max and the same halfway point drawn faintly behind it. Used at build time for the first paint and in the
// browser when a slider moves, so both draw the same chart. Colours come from the site's CSS variables.
import { fmt, saturation } from './saturation-chart';

export const X_MAX = 20;
export const Y_MAX = 110;
const X_TICKS = [0, 5, 10, 15, 20];
const Y_TICKS = [0, 25, 50, 75, 100];
const PAD = { left: 40, right: 14, top: 14, bottom: 34 };

export const logistic = (l: number, k: number, x0: number, x: number) => l / (1 + Math.exp(-k * (x - x0)));

export function chartSvg(l: number, k: number, x0: number, width: number, height: number): string {
  const w = width - PAD.left - PAD.right;
  const ht = height - PAD.top - PAD.bottom;
  const sx = (x: number) => PAD.left + (x / X_MAX) * w;
  const sy = (y: number) => PAD.top + ht - (y / Y_MAX) * ht;
  const r = (n: number) => n.toFixed(1);
  const curve = (f: (x: number) => number) => {
    const points: string[] = [];
    for (let i = 0; i <= 200; i++) {
      const x = (i / 200) * X_MAX;
      points.push(`${r(sx(x))},${r(sy(f(x)))}`);
    }
    return points.join(' ');
  };

  const parts: string[] = [];
  for (const t of Y_TICKS) {
    parts.push(`<line class="sc-grid" x1="${r(sx(0))}" x2="${r(sx(X_MAX))}" y1="${r(sy(t))}" y2="${r(sy(t))}"/>`);
    parts.push(`<text class="sc-tick" x="${r(sx(0) - 8)}" y="${r(sy(t) + 4)}" text-anchor="end">${t}</text>`);
  }
  for (const t of X_TICKS) {
    parts.push(`<line class="sc-grid" x1="${r(sx(t))}" x2="${r(sx(t))}" y1="${r(sy(0))}" y2="${r(sy(Y_MAX))}"/>`);
    parts.push(`<text class="sc-tick" x="${r(sx(t))}" y="${r(sy(0) + 20)}" text-anchor="middle">${t}</text>`);
  }
  parts.push(`<text class="sc-axis" x="${r(sx(X_MAX))}" y="${r(sy(0) - 8)}" text-anchor="end">x</text>`);

  // The floor and the ceiling: the curve gets close to both and never crosses either.
  for (const y of [0, l]) {
    parts.push(`<line class="sc-max" x1="${r(sx(0))}" x2="${r(sx(X_MAX))}" y1="${r(sy(y))}" y2="${r(sy(y))}"/>`);
  }
  parts.push(`<text class="sc-max-label" x="${r(sx(X_MAX))}" y="${r(sy(l) - 6)}" text-anchor="end">L = ${fmt(l)}</text>`);

  // The saturation curve with the same max and halfway point, for comparison: fastest at the start.
  parts.push(`<polyline class="lc-compare" points="${curve((x) => saturation(l, x0, x))}"/>`);
  parts.push(`<polyline class="sc-curve" points="${curve((x) => logistic(l, k, x0, x))}"/>`);

  // The midpoint: x = x0, y = L/2, with guides down to both axes.
  const mx = sx(x0);
  const my = sy(l / 2);
  parts.push(`<polyline class="sc-guide" points="${r(sx(0))},${r(my)} ${r(mx)},${r(my)} ${r(mx)},${r(sy(0))}"/>`);
  parts.push(`<circle class="sc-dot" cx="${r(mx)}" cy="${r(my)}" r="5"/>`);
  // Both curves run below-left and above-right of the dot, so the label goes below-right (or above-left past
  // the middle of the chart, where it would run off the edge). Above, too, when below would hit the x axis.
  const left = mx > PAD.left + w * 0.45;
  const ly = left || my + 18 > sy(0) - 6 ? my - 12 : my + 18;
  parts.push(
    `<text class="sc-dot-label" x="${r(left ? mx - 10 : mx + 10)}" y="${r(ly)}" text-anchor="${left ? 'end' : 'start'}">midpoint: x₀ = ${fmt(x0)}, y = ${fmt(l / 2)}</text>`,
  );

  return parts.join('');
}

export function chartLabel(l: number, k: number, x0: number): string {
  return `S-curve y = ${fmt(l)} / (1 + e^(−${fmt(k)}(x − ${fmt(x0)}))). It starts near 0, climbs fastest at x = ${fmt(x0)} where it reaches ${fmt(l / 2)}, and flattens under ${fmt(l)}. A faint saturation curve with the same max and halfway point is drawn behind it.`;
}

/** The formula with the current numbers, and where the steep part is. */
export function readout(l: number, k: number, x0: number): string {
  const span = 4 / k;
  return (
    `<span class="sc-formula">y = ${fmt(l)} / (1 + e<sup>−${fmt(k)}(x − ${fmt(x0)})</sup>)</span>` +
    `<span>Half of L at x = ${fmt(x0)}. From about 12% to about 88% of L takes 4/k ≈ ${fmt(span, 1)} steps: x = ${fmt(x0 - span / 2, 1)} to ${fmt(x0 + span / 2, 1)}.</span>`
  );
}
