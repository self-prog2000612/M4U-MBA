/** Pause and play for every visual: CSS animations via a class, SVG motion via the SVG API. */
import { $, $$, reducedMotion } from './dom';

export function setPaused(viz: Element, paused: boolean): void {
  viz.classList.toggle('paused', paused);
  const drawing = $<SVGSVGElement>('svg[viewBox="0 0 320 200"]', viz);
  if (paused) drawing?.pauseAnimations();
  else drawing?.unpauseAnimations();
  $('.pause', viz)?.setAttribute('aria-label', paused ? 'Play animation' : 'Pause animation');
}

document.addEventListener('click', (event) => {
  const button = (event.target as Element).closest('.pause');
  const viz = button?.closest('.viz');
  if (!viz) return;
  const paused = !viz.classList.contains('paused');
  setPaused(viz, paused);
  viz.dispatchEvent(new CustomEvent('viz:toggle', { bubbles: true, detail: { paused } }));
});

if (reducedMotion()) for (const viz of $$('.viz')) setPaused(viz, true);
