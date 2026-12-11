export interface V2Topic {
  id: string;
  /** Progress key: "0-2" for topics that existed before v2, "n-<topic>" for new ones. */
  key: string;
  aliases?: string;
  name: string;
  tags: string[];
  kicker: string;
  visual?: string;
  concept: string;
  guide?: string;
  article?: string;
  next?: string;
}
export interface V2Subject {
  file: string;
  slug: string;
  area: string;
  name: string;
  overview: string;
  searchHint: string;
  stages: Array<{ name: string; topics: V2Topic[] }>;
  drawings: Map<string, string>;
}
export const V2_DIR: string;
export const PLACEHOLDER: string;
export function decode(html: string): string;
export function scriptAliases(): Record<string, string>;
export function vizDrawings(html: string): Map<string, string>;
export function loadV2(): Record<string, V2Subject>;
export function loadV2Article(): {
  html: string;
  body: string;
  title: string;
  lede: string;
  toc: Array<[string, string]>;
  drawings: Map<string, string>;
};
export function withDelayClasses(svg: string): string;
export const DRAWING_FIXES: Record<string, Array<[string, string]>>;
export function fixDrawing(key: string, svg: string): string;
