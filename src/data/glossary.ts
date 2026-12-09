// The hover glossary: every technical term the notes explain in a popover, defined once and reused by
// <Term id="…"> in any note. Write `def` for someone who has never seen the term: one or two plain sentences,
// no formulas they'd need to look up. `anchor` is the id of the term's entry in a note's Terms section
// (default `term-<slug>`); the popover links to it only on pages that have that entry.

export interface GlossaryEntry {
  /** The English term, as the popover's title. */
  en: string;
  /** The Arabic term. Shown right to left. */
  ar: string;
  /** One or two plain sentences for a total beginner. */
  def: string;
  /** Id of the matching entry in a note's Terms section, if it isn't `term-<slug>`. */
  anchor?: string;
}

export const glossary = {
  // Numbers and curves
  exponent: {
    en: 'Exponent',
    ar: 'الأُس',
    def: 'The small raised number that says how many times to multiply a number by itself: 2³ = 2 × 2 × 2 = 8. A minus sign means “1 divided by”: 2⁻³ = 1/8.',
  },
  e: {
    en: 'The number e',
    ar: 'العدد e',
    def: 'A fixed number, about 2.718, the way π is about 3.14. It shows up whenever something grows or shrinks in proportion to how much of it there already is.',
  },
  'natural-log': {
    en: 'Natural log (ln)',
    ar: 'اللوغاريتم الطبيعي',
    def: 'The undo button for e. It answers “e to what power gives this number?”, so ln 7.39 ≈ 2, because e² ≈ 7.39.',
  },
  function: {
    en: 'Function',
    ar: 'الدالة',
    def: 'A rule that takes a number in and gives one number out, like hours studied in and chance of passing out.',
  },
  'exponential-decay': {
    en: 'Exponential decay',
    ar: 'التناقص الأسي',
    def: 'Shrinking by the same fraction of what is left each step, not by the same amount. Halve 100 each step and you get 50, 25, 12.5 and so on: closer and closer to 0, never quite there.',
  },
  'half-life': {
    en: 'Half-life',
    ar: 'نصف العمر',
    def: 'How many steps it takes for something that shrinks by a fixed fraction to halve. On a saturation curve, it is the number of steps to get halfway to the max.',
  },
  'saturation-curve': {
    en: 'Saturation curve',
    ar: 'منحنى التشبع',
    def: 'A curve that climbs fast at first, slows down as it nears a ceiling and never crosses it, like a phone charging toward 100%.',
  },
  'logistic-function': {
    en: 'Logistic function',
    ar: 'الدالة اللوجستية',
    def: 'An S-shaped curve that turns any number into a value between 0 and a max. It is slow at both ends and fastest in the middle.',
  },
  sigmoid: {
    en: 'Sigmoid',
    ar: 'الدالة السينية',
    def: 'Another name for the S-shaped logistic function. In machine learning it usually means the one that turns any number into a value between 0 and 1.',
  },
  midpoint: {
    en: 'Midpoint',
    ar: 'نقطة المنتصف',
    def: 'The input where an S-curve is exactly halfway up. It is also where the curve climbs fastest.',
  },
  steepness: {
    en: 'Steepness',
    ar: 'شدّة الميل',
    def: 'How quickly an S-curve jumps from low to high around its midpoint. A steep curve makes the jump in a few steps, a gentle one takes many.',
  },

  // Chances
  probability: {
    en: 'Probability',
    ar: 'الاحتمال',
    def: 'How likely something is, from 0 (it won\'t happen) to 1 (it surely will), or from 0% to 100%.',
  },
  odds: {
    en: 'Odds',
    ar: 'الأرجحية',
    def: 'Yes compared to no. Odds of 3 to 1 mean three yeses for every no, so 3 out of 4: a 75% chance.',
  },
  'log-odds': {
    en: 'Log-odds',
    ar: 'لوغاريتم الأرجحية',
    def: 'The natural log of the odds. Even odds are 0, likely things are positive and unlikely ones negative, so it can be any number. In logistic regression, the score is the log-odds.',
  },

  // Models
  'logistic-regression': {
    en: 'Logistic regression',
    ar: 'الانحدار اللوجستي',
    def: 'A model that predicts the chance of a yes. It adds up its inputs, each times a weight, into one score, and the sigmoid turns the score into a probability.',
  },
  'linear-regression': {
    en: 'Linear regression',
    ar: 'الانحدار الخطي',
    def: 'Fitting the best straight line through a set of points. Good for predicting amounts, but used for a chance it can say less than 0% or more than 100%.',
  },
  model: {
    en: 'Model',
    ar: 'النموذج',
    def: 'A rule with its numbers filled in, which turns inputs into a prediction.',
  },
  feature: {
    en: 'Feature',
    ar: 'السمة',
    def: 'One fact you can measure about the thing you are predicting for, used as an input: hours studied, classes attended, a word in an email.',
  },
  weight: {
    en: 'Weight',
    ar: 'الوزن',
    def: 'How much one unit of an input adds to the score. A model learns one weight per input from past examples; a negative weight pulls the chance down.',
    anchor: 'term-weights',
  },
  bias: {
    en: 'Bias',
    ar: 'الانحياز',
    def: 'The score a model starts from before any input counts: the score of a case whose inputs are all 0. In statistics it is called the intercept.',
  },
  cutoff: {
    en: 'Cutoff',
    ar: 'العتبة',
    def: 'The chance above which a model answers yes. It is usually 50%; a spam filter that must not bin real emails might only say “spam” above 95%.',
  },
  'decision-boundary': {
    en: 'Decision boundary',
    ar: 'حد القرار',
    def: 'The line where the model\'s chance is exactly 50%. On one side it answers yes, on the other no.',
  },

  // Learning
  training: {
    en: 'Training',
    ar: 'التدريب',
    def: 'Finding a model\'s numbers from past examples whose answers you already know.',
  },
  'loss-function': {
    en: 'Loss function',
    ar: 'دالة الخسارة',
    def: 'One number for how wrong a model is on examples whose answers you know. Training looks for the numbers that make it as small as possible.',
  },
  'log-loss': {
    en: 'Log loss',
    ar: 'الخسارة اللوغاريتمية',
    def: 'The loss logistic regression uses: a penalty for each past example that grows the less chance the model gave to what really happened. Being sure and wrong costs the most.',
    anchor: 'term-loss-function',
  },
  'gradient-descent': {
    en: 'Gradient descent',
    ar: 'الانحدار التدريجي',
    def: 'Learning by small steps: start with a guess, nudge every weight a little in the direction that lowers the loss, and repeat until the loss stops dropping.',
  },
} satisfies Record<string, GlossaryEntry>;

export type GlossaryId = keyof typeof glossary;
