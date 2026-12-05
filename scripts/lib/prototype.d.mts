type Topic = [name: string, concept: string, visual?: string, guide?: string];
export interface Prototype {
  VIZ: Record<string, () => string>;
  VIZV: Record<string, () => string>;
  SUBJECTS: Array<{
    k: string;
    n: string;
    ty: string;
    hot?: number;
    o: string;
    st: Array<[string, Topic[]]>;
  }>;
  GUIDES: Record<
    string,
    { s: string; v?: string; calc?: string; t: string; d: string; html: string }
  >;
  SHOW: Array<[string, string, string]>;
  slug(name: string): string;
}
export function loadPrototype(file?: string): Prototype;
