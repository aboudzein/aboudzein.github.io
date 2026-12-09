import type { APIRoute, GetStaticPaths } from 'astro';
import { getPosts, formatDate, type Post } from '../../lib/posts';
import { getMathNotes } from '../../lib/math';
import { ogImage } from '../../lib/og';
import { SITE } from '../../consts';

export const getStaticPaths: GetStaticPaths = async () => {
  const posts = await getPosts();
  const notes = await getMathNotes();
  return [
    { params: { slug: 'default' }, props: { kicker: 'Writing and math notes', title: SITE.title, subtitle: SITE.description } },
    ...posts.map((post: Post) => ({
      params: { slug: post.id },
      props: { kicker: `Writing · ${formatDate(post.data.date)}`, title: post.data.title, subtitle: post.data.description },
    })),
    ...notes.map((note) => ({
      params: { slug: `math/${note.id}` },
      props: {
        kicker: `Math notes · ${note.data.category}`,
        title: note.data.title,
        subtitle: note.data.summary,
        arabic: note.data.arabicTitle,
      },
    })),
  ];
};

export const GET: APIRoute = async ({ props }) => {
  const png = await ogImage(props as Parameters<typeof ogImage>[0]);
  return new Response(Buffer.from(png), { headers: { 'Content-Type': 'image/png' } });
};
