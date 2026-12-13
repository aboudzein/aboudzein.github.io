/**
 * Who I am and what I've built, for the home page and /about/.
 * Public facts only: every number here links to the page it comes from.
 */

export const LINKS = {
  craftnotes: 'https://craftnotes.dev/',
  bunyan: 'https://github.com/aboudzein/bunyan',
  bunyanSite: 'https://bunyan.craftnotes.dev/',
  bayt: 'https://github.com/aboudzein/bayt',
  baytSite: 'https://bayt.craftnotes.dev/',
  jisr: 'https://github.com/aboudzein/jisr',
  jisrSite: 'https://jisr.craftnotes.dev/',
  perceive: 'https://huggingface.co/symploc/perceive-1.7b',
  opensecond: 'https://opensecond.ai/',
  opensecondCode: 'https://github.com/opensecond/opensecond',
};

type Employer = { name: string; href?: string };

/**
 * Where I work now, as the home page and /about/ name it. To name the company, change this one line to
 * `{ name: '<Company>', href: 'https://<its site>/' }`; every mention follows.
 */
export const EMPLOYER: Employer = { name: 'an AI startup building agents for apparel product development' };

/**
 * Home cards: the open projects. The libraries and the model come first as a 2×2 grid; a `feature` card
 * (the assistant they all run in) spans the full width below them.
 */
export const RESEARCH: { name: string; href: string; summary: string; feature?: boolean; kicker?: string }[] = [
  {
    name: 'Bunyan',
    href: LINKS.bunyanSite,
    summary:
      'Seven Rust crates for agent memory, each one written to be read from first principles: spaced repetition, grounding, belief revision, compaction, salience, focus and perception.',
  },
  {
    name: 'Bayt',
    href: LINKS.baytSite,
    summary:
      'Seven zero-I/O Rust systems crates for running agents on real machines: identity, install lifecycle, capabilities, durable leases, an encrypted secrets vault, Zanzibar ReBAC and Phi-accrual fleet health.',
  },
  {
    name: 'Jisr',
    href: LINKS.jisrSite,
    summary:
      'Four Rust crates that carry signals from the apps I use into agents, built on the same rules: small parts, tested contracts, no lock-in.',
  },
  {
    name: 'Perceive',
    href: LINKS.perceive,
    summary:
      "A 1 GB English and Arabic model that decides what reaches an agent's memory. It quotes its evidence byte for byte and knows when to escalate or abstain.",
  },
  {
    name: 'OpenSecond',
    href: LINKS.opensecond,
    feature: true,
    kicker: 'Where the research runs',
    summary:
      'A private, open-source personal AI assistant that runs on your own machine: a Rust server with desktop, iOS and Android apps, built memory first. It is where the research meets daily work.',
  },
];
