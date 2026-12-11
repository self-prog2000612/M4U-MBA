import { own } from './lookup';
import type { Topic } from './schemas';
import { readJson, writeJson, type KeyValueStore } from './storage';

/** Same storage key and shape as the prototype: { [subjectSlug]: ["0-1", ...] }. */
export const PROGRESS_KEY = 'm4u-progress';
export type Progress = Record<string, string[]>;

/** Key used for progress and ?topic= links: the pre-v2 position, or "n-<topic>" for newer topics. */
export const progressKey = (topic: Pick<Topic, 'id' | 'key'>) =>
  topic.key ?? `n-${topic.id.slice(2)}`;

export function parseProgress(value: unknown): Progress {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  return Object.fromEntries(
    Object.entries(value)
      .filter((entry): entry is [string, unknown[]] => Array.isArray(entry[1]))
      .map(([slug, ids]) => [slug, ids.filter((id): id is string => typeof id === 'string')]),
  );
}

export function doneTopics(slug: string, store?: KeyValueStore): string[] {
  return own(parseProgress(readJson(PROGRESS_KEY, store)), slug) ?? [];
}

export function toggle(ids: readonly string[], id: string, done: boolean): string[] {
  return done ? [...new Set([...ids, id])] : ids.filter((x) => x !== id);
}

export function setTopicDone(slug: string, id: string, done: boolean, store?: KeyValueStore): void {
  const all = parseProgress(readJson(PROGRESS_KEY, store));
  const next = { ...all, [slug]: toggle(own(all, slug) ?? [], id, done) };
  writeJson(PROGRESS_KEY, next, store);
}
