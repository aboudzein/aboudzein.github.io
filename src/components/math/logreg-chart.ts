// Draws the logistic regression explorer as SVG markup: past students on an hours × classes chart, each dot
// coloured by the model's chance that they pass, the 50% line (the decision boundary) and the side of it where
// the model says "pass". Used at build time for the first paint and in the browser when a slider moves, so
// both draw the same chart. Colours come from the site's CSS variables via classes.
import { fmt } from './saturation-chart';

/** Hours studied, classes attended (out of 10), and whether the student passed. Made up for the note. */
export const STUDENTS: ReadonlyArray<readonly [hours: number, classes: number, passed: 0 | 1]> = [
  [0, 2, 0],
  [1, 7, 0],
  [2, 6, 0],
  [3, 3, 0],
  [4, 0, 0],
  [4, 9, 1],
  [5, 7, 1],
  [6, 3, 0],
  [6, 7, 0],
  [6, 8, 1],
  [7, 2, 1],
  [10, 5, 1],
];

const MAX = 10;
const TICKS = [0, 2, 4, 6, 8, 10];
const PAD = { left: 34, right: 20, top: 30, bottom: 50 };

const sigmoid = (z: number) => 1 / (1 + Math.exp(-z));
export const chance = (w1: number, w2: number, b: number, hours: number, classes: number) =>
  sigmoid(w1 * hours + w2 * classes + b);

/** Average penalty over the students: −ln(chance) for a pass, −ln(1 − chance) for a fail. */
export function logLoss(w1: number, w2: number, b: number): number {
  let sum = 0;
  for (const [h, c, y] of STUDENTS) {
    const p = Math.min(1 - 1e-12, Math.max(1e-12, chance(w1, w2, b, h, c)));
    sum -= y ? Math.log(p) : Math.log(1 - p);
  }
  return sum / STUDENTS.length;
}

/** Where a student lands at a 50% cutoff: right side, wrong side, or exactly on the line (a 50% tie). */
function verdict(w1: number, w2: number, b: number, h: number, c: number, y: 0 | 1): 'right' | 'wrong' | 'tie' {
  const score = w1 * h + w2 * c + b;
  if (Math.abs(score) < 1e-9) return 'tie';
  return (score > 0 ? 1 : 0) === y ? 'right' : 'wrong';
}

/** How many students land on the right side of the 50% line, the wrong side, and exactly on it. */
export function tally(w1: number, w2: number, b: number) {
  const count = { right: 0, wrong: 0, tie: 0 };
  for (const [h, c, y] of STUDENTS) count[verdict(w1, w2, b, h, c, y)]++;
  return count;
}

/** "10 right, 1 wrong, 1 exactly on the line" */
function tallyText(w1: number, w2: number, b: number): string {
  const { right, wrong, tie } = tally(w1, w2, b);
  const parts = [`${right} right`, `${wrong} wrong`];
  if (tie) parts.push(`${tie} exactly on the line (50%)`);
  return parts.join(', ');
}

/** The corners of the chart square on the "pass" side of the line (score ≥ 0), in data units. */
function passSide(w1: number, w2: number, b: number): Array<[number, number]> {
  const score = ([h, c]: [number, number]) => w1 * h + w2 * c + b;
  const square: Array<[number, number]> = [
    [0, 0],
    [MAX, 0],
    [MAX, MAX],
    [0, MAX],
  ];
  const out: Array<[number, number]> = [];
  for (let i = 0; i < square.length; i++) {
    const a = square[i];
    const z = square[(i + 1) % square.length];
    const sa = score(a);
    const sz = score(z);
    if (sa >= 0) out.push(a);
    if ((sa >= 0) !== (sz >= 0)) {
      const t = sa / (sa - sz);
      out.push([a[0] + t * (z[0] - a[0]), a[1] + t * (z[1] - a[1])]);
    }
  }
  return out;
}

/** Where the 50% line crosses the edges of the chart square, if it does. */
function boundary(w1: number, w2: number, b: number): [[number, number], [number, number]] | null {
  const hits: Array<[number, number]> = [];
  const add = (h: number, c: number) => {
    if (h < -1e-9 || h > MAX + 1e-9 || c < -1e-9 || c > MAX + 1e-9) return;
    if (hits.some(([x, y]) => Math.abs(x - h) < 1e-6 && Math.abs(y - c) < 1e-6)) return;
    hits.push([h, c]);
  };
  if (w2 !== 0) {
    add(0, -b / w2);
    add(MAX, -(b + w1 * MAX) / w2);
  }
  if (w1 !== 0) {
    add(-b / w1, 0);
    add(-(b + w2 * MAX) / w1, MAX);
  }
  return hits.length >= 2 ? [hits[0], hits[1]] : null;
}

export function chartSvg(w1: number, w2: number, b: number, width: number, height: number): string {
  const w = width - PAD.left - PAD.right;
  const ht = height - PAD.top - PAD.bottom;
  const sx = (h: number) => PAD.left + (h / MAX) * w;
  const sy = (c: number) => PAD.top + ht - (c / MAX) * ht;
  const r = (n: number) => n.toFixed(1);

  const parts: string[] = [];
  const side = passSide(w1, w2, b);
  if (side.length >= 3) {
    parts.push(`<polygon class="lr-pass-side" points="${side.map(([h, c]) => `${r(sx(h))},${r(sy(c))}`).join(' ')}"/>`);
  }
  for (const t of TICKS) {
    parts.push(`<line class="sc-grid" x1="${r(sx(0))}" x2="${r(sx(MAX))}" y1="${r(sy(t))}" y2="${r(sy(t))}"/>`);
    parts.push(`<text class="sc-tick" x="${r(sx(0) - 8)}" y="${r(sy(t) + 4)}" text-anchor="end">${t}</text>`);
    parts.push(`<line class="sc-grid" x1="${r(sx(t))}" x2="${r(sx(t))}" y1="${r(sy(0))}" y2="${r(sy(MAX))}"/>`);
    parts.push(`<text class="sc-tick" x="${r(sx(t))}" y="${r(sy(0) + 20)}" text-anchor="middle">${t}</text>`);
  }
  // Axis names sit outside the plot, so the 50% line and the dots never run over them.
  parts.push(`<text class="lr-axis" x="${r(sx(MAX / 2))}" y="${r(sy(0) + 40)}" text-anchor="middle">hours studied →</text>`);
  parts.push(`<text class="lr-axis" x="${r(sx(0) - 8)}" y="${r(sy(MAX) - 14)}">↑ classes attended</text>`);

  const line = boundary(w1, w2, b);
  if (line) {
    const [[h1, c1], [h2, c2]] = line;
    parts.push(`<line class="lr-boundary" x1="${r(sx(h1))}" y1="${r(sy(c1))}" x2="${r(sx(h2))}" y2="${r(sy(c2))}"/>`);
  }

  for (const [h, c, y] of STUDENTS) {
    const p = chance(w1, w2, b, h, c);
    const wrong = verdict(w1, w2, b, h, c, y) === 'wrong';
    const fill = `color-mix(in oklab, var(--lr-high) ${(p * 100).toFixed(1)}%, var(--lr-low))`;
    const tip = `<title>${h} hours, ${c} classes: ${y ? 'passed' : 'failed'}. Model: ${fmt(p * 100, 1)}% chance of passing.</title>`;
    if (wrong) parts.push(`<circle class="lr-wrong" cx="${r(sx(h))}" cy="${r(sy(c))}" r="12"/>`);
    // Passed: a circle. Failed: a square. The fill is the model's chance.
    parts.push(
      y
        ? `<circle class="lr-dot" cx="${r(sx(h))}" cy="${r(sy(c))}" r="7" style="fill:${fill}">${tip}</circle>`
        : `<rect class="lr-dot" x="${r(sx(h) - 6.5)}" y="${r(sy(c) - 6.5)}" width="13" height="13" rx="1.5" style="fill:${fill}">${tip}</rect>`,
    );
  }

  return parts.join('');
}

export function chartLabel(w1: number, w2: number, b: number): string {
  return `Twelve past students on a chart of hours studied against classes attended, with the model score = ${formula(w1, w2, b)}. At a 50% cutoff: ${tallyText(w1, w2, b)}. The log loss is ${logLoss(w1, w2, b).toFixed(3)}.`;
}

const op = (n: number) => (n < 0 ? '−' : '+');

/** The score with the current numbers, written out: "1 × hours + 0.5 × classes − 8". */
export const formula = (w1: number, w2: number, b: number) =>
  `${w1 < 0 ? '−' : ''}${fmt(Math.abs(w1))}\u00a0×\u00a0hours ${op(w2)}\u00a0${fmt(Math.abs(w2))}\u00a0×\u00a0classes ${op(b)}\u00a0${fmt(Math.abs(b))}`;

/** The score with the current numbers, the log loss and how many students the model gets right. */
export function readout(w1: number, w2: number, b: number): string {
  const loss = logLoss(w1, w2, b);
  const { tie } = tally(w1, w2, b);
  const line = boundary(w1, w2, b);
  const note = line
    ? ''
    : tie === STUDENTS.length
      ? ' Every student gets exactly 50%.'
      : ' The 50% line is off the chart: every student lands on the same side.';
  return (
    `<span class="sc-formula">score = ${formula(w1, w2, b)}</span>` +
    `<span>Log loss: <b class="lr-loss">${loss.toFixed(3)}</b>. Lower is better; a coin flip (50% for everyone) scores 0.693.</span>` +
    `<span>At a 50% cutoff: ${tallyText(w1, w2, b)}.${note}</span>`
  );
}
