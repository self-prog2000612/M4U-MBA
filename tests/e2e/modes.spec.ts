/** Reduced motion, no JavaScript, and 200% zoom. */
import { expect, test } from '@playwright/test';
import { guides, subjects } from '../unit/content-files';
import { layoutProblems, PAGES, settle } from './support';

const motionState = () => ({
  running: document.getAnimations().filter((a) => a.playState === 'running').length,
  svgPlaying: [...document.querySelectorAll<SVGSVGElement>('svg[viewBox="0 0 320 200"]')].filter(
    (s) => !s.animationsPaused(),
  ).length,
});

test.describe('reduced motion', () => {
  for (const path of ['/', '/subjects/corporate-finance/', '/articles/wacc/']) {
    test(`nothing moves on ${path}`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.clock.install();
      await page.goto(path);
      await expect.poll(() => page.evaluate(motionState)).toEqual({ running: 0, svgPlaying: 0 });
      if (path === '/') {
        await page.clock.runFor(20_000);
        await expect(page.locator('.slide:not([hidden]) .sc-head b')).toHaveText('WACC');
      }
    });
  }
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('home lists all 24 subjects', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.subject:visible')).toHaveCount(24);
    await expect(page.locator('#subSearch')).toBeHidden();
    expect(await layoutProblems(page)).toEqual([]);
  });

  for (const subject of subjects()) {
    test(`all of ${subject.slug} is readable`, async ({ page }) => {
      await page.goto(`/subjects/${subject.slug}/`);
      for (const stage of subject.stages) {
        await expect(
          page.getByRole('heading', { name: stage.name, exact: true }).first(),
        ).toBeVisible();
      }
      const concepts = subject.stages.flatMap((s) => s.topics.map((t) => t.concept));
      await expect(page.locator('.concept:visible')).toHaveText(concepts);
    });
  }

  for (const guide of guides()) {
    test(`the full ${guide.slug} guide is readable`, async ({ page }) => {
      await page.goto(`/guides/${guide.slug}/`);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(guide.title);
      await expect(page.getByRole('heading', { name: 'Common mistakes' })).toBeVisible();
      await expect(page.locator('.prose .formula')).toBeVisible();
      expect(await layoutProblems(page)).toEqual([]);
    });
  }
});

test.describe('200% zoom (1280×800 screen)', () => {
  test.use({ viewport: { width: 640, height: 400 }, deviceScaleFactor: 2 });
  for (const path of PAGES) {
    test(`no sideways scroll or clipping on ${path}`, async ({ page }) => {
      await page.goto(path);
      await settle(page);
      expect(await layoutProblems(page)).toEqual([]);
    });
  }
});
