/** Tiny typed DOM helpers shared by the browser scripts. */
export const $ = <T extends Element = HTMLElement>(selector: string, root: ParentNode = document) =>
  root.querySelector<T>(selector);

export const $$ = <T extends Element = HTMLElement>(
  selector: string,
  root: ParentNode = document,
) => [...root.querySelectorAll<T>(selector)];

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
