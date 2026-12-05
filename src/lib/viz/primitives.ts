/**
 * SVG building blocks for the concept visuals. Output contains no style="" attributes:
 * the Content Security Policy would block them. Delays become classes (see styles/viz.css).
 */
export const text = (x: number, y: number, content: string, cls = 'tx', anchor = 'middle') =>
  `<text x="${x}" y="${y}" class="${cls}" text-anchor="${anchor}">${content}</text>`;

export const svg = (inner: string) =>
  `<svg viewBox="0 0 320 200" role="img" aria-hidden="true">${inner}</svg>`;

/** Animation delay as a class name in hundredths of a second: 0.35 becomes " d35". */
export const delay = (seconds: number) => {
  const centiseconds = Math.round(seconds * 100);
  return centiseconds ? ` d${centiseconds}` : '';
};

export const movingDot = (path: string, dur: number, begin: number, cls = 'fs', r = 4) =>
  `<circle r="${r}" class="${cls} mdot"><animateMotion dur="${dur}s" begin="${begin}s" repeatCount="indefinite" path="${path}"/></circle>`;
