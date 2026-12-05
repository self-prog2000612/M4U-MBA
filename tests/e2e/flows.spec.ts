/** What a visitor does, from search to message. */
import { expect, test } from '@playwright/test';
import { layoutProblems, watchProblems } from './support';

const wa = (text: string) => `https://wa.me/?text=${encodeURIComponent(text)}`;
const SUBJECT = '/subjects/corporate-finance/';

test('search and filter subjects', async ({ page }) => {
  await page.goto('/');
  const cards = page.locator('.subject:visible');
  await expect(cards).toHaveCount(24);
  await page.getByLabel('Search subjects and topics').fill('wacc');
  await expect(cards.first()).toContainText('Corporate Finance');
  expect(await cards.count()).toBeLessThan(24);
  await page.getByRole('button', { name: 'Marketing', exact: true }).click();
  await expect(cards).toHaveCount(0);
  await expect(page.getByText('Nothing matches that.')).toBeVisible();
  await page.getByLabel('Search subjects and topics').fill('');
  await expect(cards).toHaveCount(2);
  await page.getByRole('button', { name: 'All', exact: true }).click();
  await expect(cards).toHaveCount(24);
  await expect(page.getByRole('button', { name: 'All', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
});

test('roadmap: open, select, tick, reload, next', async ({ page }) => {
  const problems = await watchProblems(page);
  await page.goto('/');
  await page.locator('.subject', { hasText: 'Corporate Finance' }).first().click();
  await expect(page).toHaveURL(SUBJECT);
  const panel = page.locator('#panel .concept-item:visible');
  await expect(panel).toHaveCount(1);
  await expect(panel.getByRole('heading')).toHaveText('Time value of money');

  const wacc = page.locator('.node', { hasText: 'WACC' });
  await wacc.click();
  await expect(wacc).toHaveAttribute('aria-current', 'true');
  await expect(page.locator('.node[aria-current="true"]')).toHaveCount(1);
  await expect(panel.getByRole('heading')).toHaveText('WACC');
  await expect(panel.getByRole('link', { name: 'Ask Amit about this' })).toHaveAttribute(
    'href',
    wa("Hi Amit, I'm stuck on WACC (Corporate Finance). Can you help 1:1?"),
  );
  await panel.getByLabel('I understand this topic').check();
  await expect(page.getByText('1 of 12 topics understood')).toBeVisible();
  await expect(wacc).toContainText('understood');

  await page.reload();
  await expect(page.getByText('1 of 12 topics understood')).toBeVisible();
  await expect(wacc).toHaveClass(/done/);
  await wacc.click();
  await expect(panel.getByLabel('I understand this topic')).toBeChecked();
  expect(await page.locator('#progBar').evaluate((el) => (el as HTMLElement).style.width)).toBe(
    '8%',
  );

  await panel.getByRole('button', { name: /^Next: Capital structure/ }).click();
  await expect(panel.getByRole('heading')).toHaveText('Capital structure');
  await expect(page.locator('.node[aria-current="true"]')).toContainText('Capital structure');

  await page.goto('/');
  await expect(page.locator('.subject', { hasText: 'Corporate Finance' }).first()).toContainText(
    '1 done',
  );
  expect(await problems()).toEqual([]);
});

test('every topic opens without layout problems on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto(SUBJECT);
  const nodes = page.locator('.node');
  for (let i = 0; i < (await nodes.count()); i++) {
    await nodes.nth(i).click();
    await expect(page.locator('.concept-item:visible')).toHaveCount(1);
    expect(await layoutProblems(page)).toEqual([]);
  }
});

for (const [name, address] of [
  ['?topic=', `${SUBJECT}?topic=2-1`],
  ['#id', `${SUBJECT}#t-wacc`],
] as const) {
  test(`deep link with ${name} opens the topic`, async ({ page }) => {
    await page.goto(address);
    await expect(page.locator('.concept-item:visible h2')).toHaveText('WACC');
  });
}

test('a deep link naming a built-in property is ignored', async ({ page }) => {
  const problems = await watchProblems(page);
  await page.goto(`${SUBJECT}?topic=constructor#__proto__`);
  await expect(page.locator('.concept-item:visible h2')).toHaveText('Time value of money');
  expect(await problems()).toEqual([]);
});

test('guide link and transfer pricing calculator', async ({ page }) => {
  await page.goto('/subjects/managerial-and-cost-accounting/');
  await page.locator('.node', { hasText: 'Transfer pricing' }).click();
  await page
    .locator('.concept-item:visible')
    .getByRole('link', { name: 'Read the free guide' })
    .click();
  await expect(page).toHaveURL('/guides/transfer-pricing/');
  await expect(page.locator('#tpMin')).toHaveText('70');
  await expect(page.locator('.verdict')).toContainText('No price works for both sides');
  await page.getByLabel('Seller capacity').selectOption('yes');
  await expect(page.locator('#tpMin')).toHaveText('40');
  await expect(page.locator('#tpMax')).toHaveText('65');
  await expect(page.locator('.verdict')).toContainText('Any price from 40 to 65');
  await expect(page.locator('.verdict')).toHaveAttribute('data-tone', 'good');
  await page.getByLabel("Buyer's outside price").fill('30');
  await expect(page.locator('.verdict')).toHaveAttribute('data-tone', 'bad');
});

test('ROI and residual income calculator', async ({ page }) => {
  await page.goto('/guides/roi-ri/');
  await expect(page.locator('#roiOut')).toHaveText('20.0% → 18.6%');
  await expect(page.locator('#riOut')).toHaveText('120 → 138');
  await expect(page.locator('#projRoi')).toHaveText('15.0%');
  await expect(page.locator('#projRi')).toHaveText('18');
  await expect(page.locator('.verdict')).toHaveAttribute('data-tone', 'warn');
  await page.getByLabel('Project income').fill('180');
  await expect(page.locator('#projRoi')).toHaveText('30.0%');
  await expect(page.locator('.verdict')).toHaveAttribute('data-tone', 'good');
});

test('message builder builds the exact WhatsApp link', async ({ page }) => {
  await page.goto('/#message');
  const send = page.getByRole('link', { name: 'Send on WhatsApp' });
  await expect(send).toHaveAttribute(
    'href',
    wa(
      "Hi Amit, I'm an MBA student and I'd like 1:1 help with Corporate Finance. I need help this week.",
    ),
  );
  const payload = '<img src=x onerror=alert(1)>';
  await page.getByLabel('Subject', { exact: true }).selectOption('Strategy');
  await page.getByLabel('Topic (optional)').fill(payload);
  await page.getByRole('button', { name: 'Before my exam' }).click();
  const expected = `Hi Amit, I'm an MBA student and I'd like 1:1 help with Strategy (${payload}). I need help before my exam.`;
  await expect(send).toHaveAttribute('href', wa(expected));
  await expect(page.locator('#bPreview')).toHaveText(expected);
  await expect(page.locator('#bPreview img')).toHaveCount(0);
  await expect(send).toHaveAttribute('rel', 'noopener noreferrer');
  await expect(send).toHaveAttribute('target', '_blank');
});

test('theme persists across reloads without a flash', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  // Record the theme at the moment <body> first appears, which is before anything is painted.
  await page.addInitScript(() => {
    new MutationObserver((_, observer) => {
      if (!document.body) return;
      (window as unknown as { __early: string }).__early =
        document.documentElement.dataset['theme'] ?? 'unset';
      observer.disconnect();
    }).observe(document, { childList: true, subtree: true });
  });
  const early = () => page.evaluate(() => (window as unknown as { __early: string }).__early);
  const background = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);

  await page.goto('/');
  expect(await early()).toBe('unset');
  const light = await background();
  await page.getByRole('button', { name: 'Switch to dark theme' }).click();
  const dark = await background();
  expect(dark).not.toBe(light);
  await page.reload();
  expect(await early()).toBe('dark');
  expect(await background()).toBe(dark);
  await page.goto('/policies/');
  expect(await early()).toBe('dark');
  await page.getByRole('button', { name: 'Switch to light theme' }).click();
  await page.reload();
  expect(await early()).toBe('light');
});

test('the system dark setting is the default', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Switch to light theme' })).toBeVisible();
});

test('hero showcase rotates, can be chosen and paused', async ({ page }) => {
  await page.clock.install();
  await page.goto('/');
  const title = page.locator('.slide:not([hidden]) .sc-head b');
  await expect(title).toHaveText('WACC');
  await page.clock.runFor(6600);
  await expect(title).toHaveText('Transfer pricing');
  await page.getByRole('button', { name: 'Show Option payoffs' }).click();
  await expect(title).toHaveText('Option payoffs');
  await expect(page.locator('.sc-link:visible')).toHaveAttribute(
    'href',
    '/subjects/options-derivatives-and-risk/',
  );

  const viz = page.locator('.slide:not([hidden]) .viz');
  await viz.getByRole('button', { name: 'Pause animation' }).click();
  await expect(viz).toHaveClass(/paused/);
  await expect(viz.getByRole('button', { name: 'Play animation' })).toBeVisible();
  expect(
    await viz
      .locator('svg[viewBox="0 0 320 200"]')
      .evaluate((s) => (s as SVGSVGElement).animationsPaused()),
  ).toBe(true);
  await page.clock.runFor(14000);
  await expect(title).toHaveText('Option payoffs');
  await viz.getByRole('button', { name: 'Play animation' }).click();
  await page.clock.runFor(6600);
  await expect(title).not.toHaveText('Option payoffs');
});

test('security headers are served and unknown pages are friendly', async ({ page }) => {
  const response = await page.goto('/no-such-page/');
  expect(response?.status()).toBe(404);
  const headers = response!.headers();
  expect(headers['content-security-policy']).toContain("script-src 'self'");
  expect(headers['x-content-type-options']).toBe('nosniff');
  expect(headers['referrer-policy']).toBe('strict-origin-when-cross-origin');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText("We couldn't find that page.");
});

test('works under a sub-folder', async ({ page }) => {
  const problems = await watchProblems(page);
  const missing: string[] = [];
  page.on('response', (r) => {
    if (r.status() >= 400) missing.push(r.url());
  });
  await page.goto('http://localhost:4311/m4u/');
  await page.locator('.subject', { hasText: 'Corporate Finance' }).first().click();
  await expect(page).toHaveURL('http://localhost:4311/m4u/subjects/corporate-finance/');
  await page.locator('.node', { hasText: 'WACC' }).click();
  await page
    .locator('.concept-item:visible')
    .getByRole('link', { name: 'Read the free guide' })
    .click();
  await expect(page).toHaveURL('http://localhost:4311/m4u/guides/wacc/');
  await page.getByRole('link', { name: /m4u.*home$/ }).click();
  await expect(page).toHaveURL('http://localhost:4311/m4u/');
  expect(missing).toEqual([]);
  expect(await problems()).toEqual([]);
});
