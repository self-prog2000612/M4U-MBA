/** The subset of the Web Storage API we need; lets tests pass a fake. */
export interface KeyValueStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

function defaultStore(): KeyValueStore | undefined {
  try {
    return globalThis.localStorage;
  } catch {
    return undefined; // storage blocked by the browser
  }
}

/** Reads JSON; returns the fallback if storage is unavailable or the value is corrupt. */
export function readJson(key: string, store = defaultStore()): unknown {
  try {
    const raw = store?.getItem(key);
    return raw ? (JSON.parse(raw) as unknown) : undefined;
  } catch {
    return undefined;
  }
}

export function writeJson(key: string, value: unknown, store = defaultStore()): void {
  try {
    store?.setItem(key, JSON.stringify(value));
  } catch {
    // Private mode or quota exceeded: the site keeps working without persistence.
  }
}
