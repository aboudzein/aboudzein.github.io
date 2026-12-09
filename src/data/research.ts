/**
 * Who I am and what I've built, for the home page and /about/.
 * Public facts only: every number here links to the page it comes from.
 */

export const LINKS = {
  bunyan: 'https://github.com/aboudzein/bunyan',
  bunyanSite: 'https://aboudzein.github.io/bunyan/',
  jisr: 'https://github.com/aboudzein/jisr',
  jisrSite: 'https://aboudzein.github.io/jisr/',
  perceive: 'https://huggingface.co/symploc/perceive-1.7b',
  perceiveCrate: 'https://github.com/aboudzein/bunyan/tree/main/crates/bunyan-perceive',
  emberhut: 'https://emberhut.com/',
  emberhutCode: 'https://github.com/emberhuthq/emberhut',
  symploc: 'https://symploc.com/',
  huggingFace: 'https://huggingface.co/symploc',
};

type Employer = { name: string; href?: string };

/**
 * Where I work now, as the home page and /about/ name it. To name the company, change this one line to
 * `{ name: '<Company>', href: 'https://<its site>/' }`; every mention follows.
 */
export const EMPLOYER: Employer = { name: 'an AI startup building agents for apparel product development' };

/** Home cards: the open projects. */
export const RESEARCH: { name: string; arabic?: string; href: string; summary: string }[] = [
  {
    name: 'Bunyan',
    arabic: 'بُنيان',
    href: LINKS.bunyanSite,
    summary:
      'Rust building blocks for agent memory, each one written to be read from first principles: spaced repetition, grounding, belief revision, compaction, salience, focus and perception.',
  },
  {
    name: 'Perceive',
    href: LINKS.perceive,
    summary:
      "A 1 GB English and Arabic model that decides what reaches an agent's memory. It quotes its evidence byte for byte and knows when to escalate or abstain.",
  },
  {
    name: 'Jisr',
    arabic: 'جسر',
    href: LINKS.jisrSite,
    summary: 'Connectors that carry signals from the apps I use into agents, built on the same rules: small parts, tested contracts, no lock-in.',
  },
  {
    name: 'Emberhut',
    href: LINKS.emberhut,
    summary: "An open-source personal assistant you run on your own computer. It's where the research meets daily work.",
  },
];
