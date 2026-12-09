# Writing a post

A post is one file in `src/content/posts/`. The file name is the URL:
`src/content/posts/my-post.md` → `https://aboudzein.github.io/writing/my-post/`.

Use `.md` for plain posts and `.mdx` when you need components.

## Frontmatter

```yaml
---
title: A deploy guard for EF Core migrations      # required
description: One plain sentence for lists, RSS and link previews.   # required, max 200 chars
date: 2026-11-01            # required, the publish date
updated: 2026-11-15         # optional
tags: [dotnet, deploys]     # optional, lower-case
draft: true                 # optional, default false. Drafts never reach the live site.
series:                     # optional, for multi-part posts
  name: Building Otto
  part: 2
---
```

Reading time, the Open Graph image, RSS and the sitemap are made automatically.

## What you can use in a post

- Code: fenced blocks with a language, e.g. ` ```csharp `. Add `title="Program.cs"` or `{3}` to highlight line 3.
- Math: `$inline$` and display math in `$$ … $$` on their own lines (KaTeX).
- Diagrams: a ` ```mermaid ` block. It renders to SVG at build time.
- Footnotes, tables and images (put images next to the post or in `public/`).

The page is laid out like a paper. These come for free:

- **Contents.** Every `##` and `###` heading goes in the contents: on the left on a wide screen, folded under
  "Contents" on a phone.
- **Margin notes.** A footnote (`text.[^1]` and `[^1]: the note`) shows in the margin next to its line on a wide
  screen, and as a normal footnote at the end on a phone. Keep margin notes to a sentence or two; a footnote with a list
  or a code block stays a footnote only.
- **Table captions.** A paragraph right after a table that starts with `Table:` becomes its numbered caption:

  ```markdown
  | Model | Recall@10 |
  | --- | ---: |
  | Baseline | 0.41 |

  Table: Recall on the held-out set.
  ```

- **Figures.** An image alone in a paragraph with a title becomes a numbered figure: `![alt text](plot.png "The caption.")`.
- **References.** A `## References` heading followed by a numbered list is styled as a reference list ([1], [2], …).
  Cite with a plain link, e.g. `[1](#references)`.

`src/content/posts/style-guide.mdx` is a draft that uses every feature. Check it after changing the site.

## Preview

```bash
npm run dev          # http://<this-pc>:4321, drafts included
```

## Publish

Push to `main`. GitHub Actions builds the site and deploys it to Pages in about two minutes.

## How Otto drafts and publishes

1. Otto writes the post with `draft: true` and pushes it. It's in the repo, not on the site.
2. Otto sends Zein the title, the one-line summary and the reading time, with a preview link.
3. Nothing publishes without Zein's OK on the text. If he asks for edits, Otto edits and asks again.
4. On his OK, Otto sets `draft: false` (and the `date` to the publish day), pushes, waits for the deploy and
   checks the post is live.

Rules for drafts: Zein's voice (plain, specific, short sentences, no hype). Nothing private: no employer or
client names or code, no secrets, keys, hostnames or IPs, no family.

# Writing a math note

Math notes are short, evergreen concept notes, separate from posts. A note is one file in `src/content/math/`, and
the file name is the URL: `saturation-curve.mdx` → `https://aboudzein.github.io/math/saturation-curve/`. Notes
are listed at `/math/` (search and tag filter), get their own OG image and go in the sitemap. They're not in RSS.

## With Obsidian

- Open `src/content/math/` as a vault, or open the whole repo (or `src/content/`) as a vault and work in that folder.
  The `.obsidian/` folder is git-ignored.
- To start a note, copy `_template.md` and rename the copy to the slug (lower-case, dashes). Or turn on the core
  Templates plugin, set its template folder to the folder that holds `_template.md` and insert `_template`. Files starting with `_`
  are never built, so the template stays off the site.
- Obsidian edits `.md` files. Use `.md` unless the note needs a component (like the curve explorer), then use
  `.mdx`. Obsidian only shows `.mdx` files with Settings → Files and links → Detect all file extensions, and needs a
  community plugin to edit them as Markdown.
- Math is the same as in posts: `$inline$` and `$$ … $$` blocks. Obsidian previews it with MathJax, the site renders
  it with KaTeX; they agree on almost everything.

## Frontmatter

Obsidian's Properties panel edits these. An empty property (`updated:` with nothing after it) is fine.

```yaml
---
title: Saturation Curve               # required
arabicTitle: منحنى التشبع              # optional
alsoKnownAs:                          # optional list of other English names (searchable)
  - Exponential approach
summary: One line of intuition.       # required, max 200 chars. Shows on the card and in link previews.
formula: 'y = M\left(1 - 0.5^{x/h}\right)'   # optional, LaTeX. Use single quotes so backslashes stay as they are.
category: Growth and decay            # required
tags:                                 # optional, lower-case
  - curves
date: 2026-12-07                      # required
updated:                              # optional
related:                              # optional, other notes by slug
  - exponential-decay
draft: true                           # optional, default false
---
```

- `related` takes slugs: `exponential-decay`, or Obsidian links `"[[exponential-decay]]"` (quote them, YAML
  reads `[[` as a list). They show as "Related notes" at the bottom of the page, in the order listed. A slug with no
  matching file fails the build, so typos don't slip through. A related note that is still a draft is left out.
- `draft: true` works like posts: visible in `npm run dev` and `SHOW_DRAFTS=1` builds, left out of the live site
  (no page, no card, no OG image, not in the sitemap).
- In the body, link to other notes with normal links: `[half-life](/math/half-life/)`. `[[wikilinks]]` in the
  body don't render on the site.

## Hover glossary

Every technical term gets a hover card on its first use in a note: hover or keyboard-focus it on desktop, tap it on a
phone (a tap outside or Escape closes it). The card shows the English term, the Arabic term and one or two plain
sentences. Without JavaScript the word is plain text.

```mdx
import Term from '../../components/Term.astro';

Odds compare yes to no. The score is the <Term id="log-odds">log of the odds</Term>.
```

- Definitions live in one place, `src/data/glossary.ts`, keyed by slug: `en`, `ar` and `def`. Define a term once and
  reuse it in any note. Write `def` for someone who has never seen the term: one or two sentences, no formulas they'd
  have to look up.
- An unknown `id` fails the build.
- The text between the tags is what the reader sees; leave it out and the English term is used.
- Wrap only the first use in a note, in running text, not in headings or links. Math works inside:
  `<Term id="e">$e$</Term>`.
- If the note's Terms section has an entry for the term (`term-<slug>`, or the entry's `anchor`), the card links to it.
- `<Term>` needs `.mdx`. Its styles live in the component, so a site restyle doesn't touch them.

## Arabic terms

Wrap Arabic inside English text so it reads right to left: `<span lang="ar" dir="rtl">نصف العمر</span>`, or as a link
`<a href="#term-half-life" lang="ar" dir="rtl">نصف العمر</a>`. A term section uses `<dl class="terms">` with one
`<div id="term-…">` per term, so each term has its own link. `saturation-curve.mdx` shows the pattern, plus
`<details>` blocks for worked examples and solutions (collapsed by default).

# The CV

The home page and /about/ link a CV only when there's a real file to link to. To publish it, put the PDF at
`public/cv.pdf` and set `draft: false` in `src/lib/cv.ts`. With `draft: true` the link shows in `npm run dev` and
`SHOW_DRAFTS=1` builds only, once the file exists.
