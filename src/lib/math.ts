import { getCollection, type CollectionEntry } from 'astro:content';
import katex from 'katex';
import { slugifyTag } from './posts';

export type MathNote = CollectionEntry<'math'>;

// Same rule as posts: drafts show in `astro dev` and in `SHOW_DRAFTS=1` preview builds only.
const showDrafts = import.meta.env.DEV || process.env.SHOW_DRAFTS === '1';

/** Published math notes, A to Z by title. */
export async function getMathNotes(): Promise<MathNote[]> {
  const notes = await getCollection('math', ({ data }) => showDrafts || !data.draft);
  return notes.sort((a, b) => a.data.title.localeCompare(b.data.title));
}

/**
 * The notes a note lists under `related`, in that order. A slug that matches no file at all fails the build
 * (it's a typo); a slug that points at a draft is skipped in production.
 */
export async function relatedNotes(note: MathNote): Promise<MathNote[]> {
  const all = await getCollection('math');
  const visible = new Map((await getMathNotes()).map((n) => [n.id, n]));
  return note.data.related.flatMap((slug) => {
    if (!all.some((n) => n.id === slug)) {
      throw new Error(`Math note "${note.id}" lists related note "${slug}", but src/content/math/${slug}.md(x) doesn't exist.`);
    }
    const found = visible.get(slug);
    return found && found.id !== note.id ? [found] : [];
  });
}

export function mathTags(notes: MathNote[]): { tag: string; slug: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const n of notes) for (const t of n.data.tags) counts.set(t, (counts.get(t) ?? 0) + 1);
  return [...counts]
    .map(([tag, count]) => ({ tag, slug: slugifyTag(tag), count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
}

/** Renders a LaTeX string to KaTeX HTML at build time. A broken formula fails the build. */
export function tex(source: string, displayMode = false): string {
  return katex.renderToString(source, { displayMode, output: 'html', throwOnError: true });
}
