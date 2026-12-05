/** Rotating hero showcase. Pausing any of its visuals also stops the rotation. */
import { ROTATE_MS } from '../lib/showcase';
import { $, $$, reducedMotion } from './dom';
import { setPaused } from './viz';

const showcase = $('#showcase');
if (showcase) {
  const slides = $$('.slide', showcase);
  const links = $$('.sc-link', showcase);
  const dots = $$('#scDots button', showcase);
  const region = $('#slides', showcase);
  let index = 0;
  let paused = reducedMotion();

  const show = (next: number) => {
    index = next;
    slides.forEach((slide, i) => (slide.hidden = i !== next));
    links.forEach((link, i) => (link.hidden = i !== next));
    dots.forEach((dot, i) => dot.setAttribute('aria-current', String(i === next)));
    slides.forEach((slide, i) => {
      const viz = $('.viz', slide);
      if (!viz) return;
      // Hidden slides stop their SVG motion too; the visible one follows the pause button.
      if (i === next) setPaused(viz, paused);
      else $<SVGSVGElement>('svg[viewBox="0 0 320 200"]', viz)?.pauseAnimations();
    });
  };

  dots.forEach((dot, i) =>
    dot.addEventListener('click', () => {
      // Announce only changes the visitor asked for, never the automatic rotation.
      region?.setAttribute('aria-live', 'polite');
      show(i);
    }),
  );

  showcase.addEventListener('viz:toggle', (event) => {
    paused = (event as CustomEvent<{ paused: boolean }>).detail.paused;
  });

  show(0);

  if (!reducedMotion()) {
    setInterval(() => {
      if (paused || document.hidden) return;
      region?.setAttribute('aria-live', 'off');
      show((index + 1) % slides.length);
    }, ROTATE_MS);
  }
}
