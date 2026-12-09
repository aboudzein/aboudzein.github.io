// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import { unified } from '@astrojs/markdown-remark';
import sitemap from '@astrojs/sitemap';
import expressiveCode from 'astro-expressive-code';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import rehypeMermaid from 'rehype-mermaid';
import { remarkReadingTime } from './src/plugins/remark-reading-time.mjs';
import { remarkMermaidPre } from './src/plugins/remark-mermaid-pre.mjs';
import { rehypePaper } from './src/plugins/rehype-paper.mjs';

export default defineConfig({
  site: 'https://aboudzein.github.io',
  trailingSlash: 'ignore',
  devToolbar: { enabled: false },
  integrations: [
    // Must come before mdx() so it also handles code blocks in .mdx files.
    expressiveCode({
      themes: ['github-light', 'github-dark'],
      themeCssSelector: (theme) => `[data-theme='${theme.type}']`,
      useDarkModeMediaQuery: false,
      styleOverrides: {
        borderRadius: '6px',
        borderColor: 'var(--border)',
        codeBackground: 'var(--code-bg)',
        codeFontFamily: 'var(--font-mono)',
        codeFontSize: '0.86rem',
        codeLineHeight: '1.6',
        uiFontFamily: 'var(--font-ui)',
        frames: {
          frameBoxShadowCssValue: 'none',
          editorTabBarBackground: 'var(--bg-soft)',
          editorTabBarBorderBottomColor: 'var(--border)',
          editorActiveTabBackground: 'var(--code-bg)',
          editorActiveTabIndicatorTopColor: 'var(--accent)',
          editorActiveTabBorderColor: 'var(--border)',
          terminalTitlebarBackground: 'var(--bg-soft)',
          terminalTitlebarBorderBottomColor: 'var(--border)',
          terminalBackground: 'var(--code-bg)',
        },
      },
      defaultProps: { wrap: false },
    }),
    mdx(),
    sitemap(),
  ],
  markdown: {
    processor: unified({
      // Mermaid blocks become <pre class="mermaid"> before Expressive Code sees them,
      // then rehype-mermaid renders them to inline SVG at build time (no client JS).
      remarkPlugins: [remarkReadingTime, remarkMath, remarkMermaidPre],
      rehypePlugins: [
        [rehypeKatex, { output: 'html', throwOnError: true }],
        rehypePaper,
        [
          rehypeMermaid,
          {
            strategy: 'inline-svg',
            css: new URL('./src/styles/mermaid-font.css', import.meta.url),
            mermaidConfig: { theme: 'neutral', fontFamily: 'Inter, sans-serif' },
          },
        ],
      ],
    }),
  },
});
