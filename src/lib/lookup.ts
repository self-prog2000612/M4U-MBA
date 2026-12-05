/**
 * Own-property lookup. Keys that come from a URL or from user input must go through this,
 * so that "constructor" or "__proto__" resolve to "not found" instead of a built-in.
 */
export function own<T>(record: Readonly<Record<string, T>>, key: string): T | undefined {
  return Object.hasOwn(record, key) ? record[key] : undefined;
}
