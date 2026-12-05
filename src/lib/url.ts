import { normalizeBase } from './config';

/** Prefixes an internal path with the configured base path (for sub-folder hosting). */
export function withBase(path: string, base: string = import.meta.env.BASE_URL): string {
  return normalizeBase(base) + path.replace(/^\/+/, '');
}
