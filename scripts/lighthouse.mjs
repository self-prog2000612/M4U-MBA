// Runs Lighthouse CI with the Chromium that Playwright installed, then prints the scores.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, rmSync } from 'node:fs';
import { chromium } from '@playwright/test';

rmSync('test-results/lighthouse', { recursive: true, force: true });
rmSync('.lighthouseci', { recursive: true, force: true });

const result = spawnSync('npx lhci autorun', {
  stdio: 'inherit',
  shell: true,
  env: { ...process.env, CHROME_PATH: process.env.CHROME_PATH ?? chromium.executablePath() },
});

const manifest = 'test-results/lighthouse/manifest.json';
if (existsSync(manifest)) {
  console.log('\nLighthouse scores (median run):');
  for (const run of JSON.parse(readFileSync(manifest, 'utf8')).filter(
    (r) => r.isRepresentativeRun,
  )) {
    const scores = Object.entries(run.summary)
      .map(([name, score]) => `${name} ${Math.round(score * 100)}`)
      .join(', ');
    console.log(`  ${new URL(run.url).pathname}: ${scores}`);
  }
}
process.exit(result.status ?? 1);
