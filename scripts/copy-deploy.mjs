// Puts the header rules into the build output (read by Cloudflare Pages and Netlify).
import { copyFileSync } from 'node:fs';
import { join } from 'node:path';

copyFileSync('deploy/_headers', join(process.env.OUT_DIR ?? 'dist', '_headers'));
