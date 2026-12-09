// Data for the preview pages: what a post, a note and the home page show.
import { render } from 'astro:content';
import { getPosts, readingTime, slugifyTag, type Post } from '../lib/posts';
import { getMathNotes, relatedNotes, tex, type MathNote } from '../lib/math';
import type { ArticleProps } from '../components/paper/PaperArticle.astro';

export async function postView(post: Post) {
  const { Content, headings, remarkPluginFrontmatter } = await render(post);
  const d = post.data;
  const props: ArticleProps = {
    kind: 'post',
    title: d.title,
    dek: d.description,
    crumb: [{ href: '/writing/', label: 'Writing' }],
    date: d.date,
    updated: d.updated,
    minutes: remarkPluginFrontmatter.minutesRead ?? 1,
    tags: d.tags.map((t) => ({ label: t, href: `/tags/${slugifyTag(t)}/` })),
    draft: d.draft,
    headings,
  };
  return { Content, props, headings };
}

export async function noteView(note: MathNote) {
  const { Content, headings, remarkPluginFrontmatter } = await render(note);
  const d = note.data;
  const props: ArticleProps = {
    kind: 'note',
    title: d.title,
    arabicTitle: d.arabicTitle,
    aka: d.alsoKnownAs,
    dek: d.summary,
    formula: d.formula ? tex(d.formula, true) : undefined,
    crumb: [
      { href: '/math/', label: 'Math' },
      { href: '', label: d.category },
    ],
    date: d.date,
    updated: d.updated,
    minutes: remarkPluginFrontmatter.minutesRead ?? 1,
    tags: d.tags.map((t) => ({ label: t, href: `/math/?tag=${slugifyTag(t)}` })),
    draft: d.draft,
    headings,
  };
  return { Content, props, headings, related: await relatedNotes(note) };
}

export async function homeView() {
  const posts = await Promise.all((await getPosts()).slice(0, 5).map(async (p) => ({ post: p, minutes: await readingTime(p) })));
  const notes = (await getMathNotes()).map((n) => ({ note: n, formula: n.data.formula ? tex(n.data.formula) : undefined }));
  return { posts, notes };
}
