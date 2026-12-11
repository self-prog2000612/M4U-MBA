// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { satteri } from '@astrojs/markdown-satteri';
import { loadEnv } from 'vite';
import { parseSiteConfig, normalizeBase } from './src/lib/config.ts';
import { GUIDE_REDIRECTS } from './src/lib/articles.ts';

const env = loadEnv(process.env.NODE_ENV ?? 'production', process.cwd(), 'PUBLIC_');
// Validating here makes a bad .env value fail the build immediately.
const { siteUrl } = parseSiteConfig(env);

export default defineConfig({
  output: 'static',
  site: siteUrl,
  base: normalizeBase(process.env.BASE_PATH),
  outDir: process.env.OUT_DIR ?? 'dist',
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'never' },
  // Content must match the prototype character for character, so no "smart" punctuation.
  markdown: { processor: satteri({ features: { smartPunctuation: false } }) },
  // Old guide addresses that now forward to an article are left out of the sitemap.
  integrations: [
    sitemap({
      filter: (page) =>
        !page.includes('/404') &&
        ![...GUIDE_REDIRECTS.keys()].some((slug) => page.endsWith(`/guides/${slug}/`)),
    }),
  ],
  // 0 stops Vite inlining small scripts and assets, which the strict CSP would block.
  vite: { build: { assetsInlineLimit: 0 } },
  devToolbar: { enabled: false },
});
