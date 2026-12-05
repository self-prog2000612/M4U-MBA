// Lighthouse CI with its default mobile emulation. The server applies the real security headers.
const base = 'http://localhost:4320';

module.exports = {
  ci: {
    collect: {
      startServerCommand: 'node scripts/serve.mjs --dir dist --port 4320',
      startServerReadyPattern: 'Serving',
      url: [`${base}/`, `${base}/subjects/corporate-finance/`, `${base}/guides/transfer-pricing/`],
      numberOfRuns: 3,
      settings: { chromeFlags: '--headless=new --no-sandbox' },
    },
    assert: {
      assertions: {
        'categories:performance': ['error', { minScore: 0.9 }],
        'categories:accessibility': ['error', { minScore: 1 }],
        'categories:best-practices': ['error', { minScore: 0.95 }],
        'categories:seo': ['error', { minScore: 1 }],
      },
    },
    upload: { target: 'filesystem', outputDir: 'test-results/lighthouse' },
  },
};
