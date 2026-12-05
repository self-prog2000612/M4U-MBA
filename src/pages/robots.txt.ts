import type { APIRoute } from 'astro';
import { site } from '../config/site';
import { withBase } from '../lib/url';

export const GET: APIRoute = () =>
  new Response(
    `User-agent: *\nAllow: /\n\nSitemap: ${site.siteUrl}${withBase('/sitemap-index.xml')}\n`,
    {
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    },
  );
