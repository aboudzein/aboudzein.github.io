import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getPosts } from '../lib/posts';
import { SITE } from '../consts';

export async function GET(context: APIContext) {
  const posts = await getPosts();
  return rss({
    title: `${SITE.title} · ${SITE.titleLatin}`,
    description: SITE.description,
    site: context.site!,
    xmlns: { dc: 'http://purl.org/dc/elements/1.1/' },
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.date,
      categories: post.data.tags,
      link: `/writing/${post.id}/`,
      customData: `<dc:creator>${SITE.author}</dc:creator>`,
    })),
    customData: `<language>en</language><copyright>© ${new Date().getFullYear()} ${SITE.author}</copyright>`,
  });
}
