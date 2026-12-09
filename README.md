# aboudzein.github.io

Source for [aboudzein.github.io](https://aboudzein.github.io), Abdelrahman Zeineddin's blog.

Astro, Markdown/MDX posts, deployed to GitHub Pages by `.github/workflows/deploy.yml` on every push to `main`.

```bash
npm ci
npx playwright install chromium                   # Mermaid renders at build time
npm run dev                                      # drafts are visible in dev
npm run build                                    # drafts are left out
SHOW_DRAFTS=1 npm run build                      # local preview build with drafts
```

`katex` is pinned to the version `rehype-katex` renders with (0.16.x). Its CSS has to match that version, or
superscripts and fractions render at the wrong size.

How to write and publish a post: [WRITING.md](WRITING.md).
