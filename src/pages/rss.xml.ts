import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Hand-rolled RSS 2.0 (no @astrojs/rss dependency); rebuilt with every deploy.
export const GET: APIRoute = async ({ site }) => {
  const url = (p: string) => new URL(p, site).href;
  const posts = (await getCollection('blog', (p) => !p.data.draft)).sort(
    (a, b) => b.data.date.valueOf() - a.data.date.valueOf()
  );
  const items = posts
    .map(
      (p) => `<item><title>${esc(p.data.title)}</title><link>${url(`/blog/${p.id}/`)}</link><guid>${url(`/blog/${p.id}/`)}</guid><pubDate>${p.data.date.toUTCString()}</pubDate><description>${esc(p.data.summary)}</description></item>`
    )
    .join('');
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>The Penguins Club Blog</title><link>${url('/blog/')}</link><description>Meetup recaps, workshop notes, and write-ups from The Penguins Club.</description><language>en</language>${items}</channel></rss>`,
    { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } }
  );
};
