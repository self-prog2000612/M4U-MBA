// Dependency-free static server that applies deploy/_headers, so the CSP is really enforced locally.
// Usage: node scripts/serve.mjs [--dir dist] [--port 4321] [--base /]
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { extname, join, resolve, sep } from 'node:path';
import { parseArgs } from 'node:util';
import { gzipSync } from 'node:zlib';
import { headersFor, parseHeaders } from './lib/headers.mjs';

const { values } = parseArgs({
  options: {
    dir: { type: 'string', default: 'dist' },
    port: { type: 'string', default: '4321' },
    base: { type: 'string', default: '/' },
  },
});
const root = resolve(values.dir);
const base = values.base.endsWith('/') ? values.base : `${values.base}/`;
const rules = parseHeaders(readFileSync('deploy/_headers', 'utf8'));

const TYPES = new Map(
  Object.entries({
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.ico': 'image/x-icon',
    '.woff2': 'font/woff2',
    '.xml': 'application/xml; charset=utf-8',
    '.txt': 'text/plain; charset=utf-8',
    '.webmanifest': 'application/manifest+json',
  }),
);
const COMPRESSIBLE = new Set(['.html', '.css', '.js', '.svg', '.xml', '.txt', '.webmanifest']);

async function findFile(path) {
  const target = resolve(join(root, path));
  if (target !== root && !target.startsWith(root + sep)) return undefined; // no path traversal
  const info = await stat(target).catch(() => undefined);
  if (info?.isFile()) return target;
  if (info?.isDirectory() && path.endsWith('/')) {
    const index = join(target, 'index.html');
    return (await stat(index).catch(() => undefined)) ? index : undefined;
  }
  return info?.isDirectory() ? 'redirect' : undefined;
}

createServer(async (request, response) => {
  try {
    const url = new URL(request.url ?? '/', 'http://localhost');
    const pathname = decodeURIComponent(url.pathname);
    const inside = pathname.startsWith(base) ? pathname.slice(base.length - 1) : undefined;
    let file = inside === undefined ? undefined : await findFile(inside);

    if (file === 'redirect') {
      response.writeHead(301, { Location: `${url.pathname}/${url.search}` }).end();
      return;
    }
    const status = file ? 200 : 404;
    file ??= join(root, '404.html');

    const type = extname(file);
    let body = await readFile(file);
    const headers = {
      'Content-Type': TYPES.get(type) ?? 'application/octet-stream',
      'Cache-Control': 'no-cache',
      ...headersFor(rules, inside ?? pathname),
    };
    if (COMPRESSIBLE.has(type) && /\bgzip\b/.test(request.headers['accept-encoding'] ?? '')) {
      body = gzipSync(body);
      headers['Content-Encoding'] = 'gzip';
      headers['Vary'] = 'Accept-Encoding';
    }
    headers['Content-Length'] = body.length;
    response.writeHead(status, headers);
    response.end(request.method === 'HEAD' ? undefined : body);
  } catch {
    response.writeHead(400).end('Bad request');
  }
}).listen(Number(values.port), () => {
  console.log(`Serving ${values.dir} at http://localhost:${values.port}${base}`);
});
