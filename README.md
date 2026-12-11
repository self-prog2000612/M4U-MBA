# m4u · mentor 4 u

A static website for 1:1 MBA mentoring by Amit Kumar Mohanty: 24 subject roadmaps (519 topics),
66 full articles (Managerial & Cost Accounting, Corporate Finance, Valuation & Financial Modelling, Financial Accounting, Business Statistics), two calculators, animated
concept visuals, and contact through pre-filled WhatsApp links. No server code, no database. The build output is a folder of plain files.

## Requirements

- Node.js 26 (see `.nvmrc`; at least 22.23.4) with npm
- Git
- For the full test suite: `npx playwright install chromium firefox webkit`

## Setup and local run

```
npm ci
cp .env.example .env        # Windows PowerShell: Copy-Item .env.example .env
npm run dev                 # development server with live reload: http://localhost:4321
npm start                   # production build served with the real security headers
```

## Settings

Edit `.env`. These values are public; never put secrets here.

| Variable                 | Rule                                        | Empty means                                     |
| ------------------------ | ------------------------------------------- | ----------------------------------------------- |
| `PUBLIC_SITE_URL`        | starts with `https://`                      | `https://example.com` (set it before deploying) |
| `PUBLIC_WHATSAPP_NUMBER` | 7–15 digits, country code, no `+` or spaces | WhatsApp opens without a preset recipient       |
| `PUBLIC_LINKEDIN_URL`    | starts with `https://www.linkedin.com/`     | LinkedIn links are hidden                       |

An invalid value stops the build with a message naming the variable.

## npm scripts

| Script            | What it does                                                                                        |
| ----------------- | --------------------------------------------------------------------------------------------------- |
| `dev`             | Development server                                                                                  |
| `build`           | Static build into `dist/` (`BASE_PATH` and `OUT_DIR` are optional)                                  |
| `preview`         | Serves `dist/` with `deploy/_headers` on port 4321                                                  |
| `start`           | `build` then `preview`                                                                              |
| `lint` / `format` | ESLint and Prettier: check / rewrite                                                                |
| `typecheck`       | `astro check`, including content schemas                                                            |
| `test:unit`       | Vitest                                                                                              |
| `build:verify`    | Builds base `/` into `dist/` and base `/m4u/` into `dist-m4u/` with test settings                   |
| `test:static`     | HTML validity, links, security rules, content policy, page weight on both builds                    |
| `test:e2e`        | Playwright in Chromium, Firefox and WebKit                                                          |
| `test:lighthouse` | Lighthouse CI with minimum scores                                                                   |
| `verify`          | All of the above, in order                                                                          |
| `extract`         | Regenerates `src/content` from the prototype (**overwrites your content edits**)                    |
| `extract:v2`      | Regenerates subjects and v2 visuals from `references/v2-design` (**overwrites your content edits**) |
| `icons`           | Regenerates favicons from `public/favicon.svg`                                                      |

`verify` builds with test settings, so run `npm run build` again before deploying `dist/` by hand.

## Adding content

**A topic:** in `src/content/subjects/<slug>.json`, add to a stage:

```json
{
  "id": "t-my-topic",
  "name": "My topic",
  "concept": "At least twenty characters of explanation.",
  "visual": "donut",
  "guide": "wacc"
}
```

`id` is `t-` plus the slugged name. `visual` and `guide` are optional and must exist.
Add new topics at the end of a stage: saved progress is tied to position.

**A subject:** copy a JSON file, name it after its `slug`, set a unique `name` and the next `order`.
Areas: `fin acc quant econ ops mkt strat people career`.

**A guide:** add `src/content/guides/<slug>.md` with frontmatter `slug`, `order`, `subject`,
`title`, `description`, and optionally `visual` and `calculator` (`transfer-pricing` or `roi-ri`).
Then point a topic at it with `"guide": "<slug>"`.

**An article:** add an entry to `src/lib/articles.ts` (slug, subject, topic id, title, the six
sections) and its body as `src/components/articles/<slug>.astro`, then point the topic at it with
`"article": "<slug>"`. Every article has six numbered sections in this order: Definition,
Example, Numerical example, Real company, Key takeaways, Common mistakes. If it replaces a free
guide, set `replaces: "<guide slug>"` and delete the guide file: the old address then forwards to
the article.

The tests assert the migrated counts and wording, so update `tests/unit/content.test.ts` when you
intentionally move away from the prototype, and add every new worked-example number to
`tests/unit/accuracy.test.ts`. `scripts/test-static.mjs` also holds the expected page count.

## Deploying

Build command `npm run build`, output folder `dist`, and set the three `PUBLIC_*` variables in the
host's settings. None of these configs has been deployed from this repository yet.

| Host                       | Steps                                                                                                                                                                                                            |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Cloudflare Workers         | Connect the repo; build command `npm run build`, deploy command `npx wrangler deploy` (reads `wrangler.jsonc`). Set the `PUBLIC_*` values as **build** variables. The repository must use SHA-1 object IDs (D34) |
| Cloudflare Pages           | Connect the repo with the settings above. `dist/_headers` is included automatically. Or: `npm run build` then `npx wrangler pages deploy dist --project-name m4u`                                                |
| Netlify                    | Same settings; `_headers` is read automatically                                                                                                                                                                  |
| Vercel                     | Copy `deploy/vercel.json` to the repository root, then import the repo                                                                                                                                           |
| Azure Static Web Apps      | Copy `deploy/staticwebapp.config.json` into `public/`; app location `/`, output `dist`                                                                                                                           |
| Firebase                   | Copy `deploy/firebase.json` to the root, then `npm run build && npx firebase-tools deploy --only hosting`                                                                                                        |
| AWS S3 + CloudFront        | Follow `deploy/aws-cloudfront-headers.md`                                                                                                                                                                        |
| Google Cloud Storage + CDN | Upload `dist/` to a bucket behind a load balancer; add the headers from `deploy/_headers` as custom response headers                                                                                             |
| Docker / any server        | `docker build -f deploy/Dockerfile -t m4u .` then `docker run -p 8080:8080 m4u`, or use `deploy/nginx.conf`                                                                                                      |
| GitHub Pages               | Copy `deploy/github-pages.yml` to `.github/workflows/`. **GitHub Pages cannot set security headers.**                                                                                                            |

## Reading test results

- `verify` stops at the first failing step and names it.
- Browser failures: `npx playwright show-report`, or open the trace listed under the failure.
- Screenshots of every page, viewport and theme: `test-results/screens/<page>/<width>x<height>-<theme>.png`.
- Lighthouse reports: `test-results/lighthouse/`.

## Project documents

| File                        | Contents                                    |
| --------------------------- | ------------------------------------------- |
| `docs/ARCHITECTURE.md`      | Stack and reasons                           |
| `docs/BUILD-LOOP-PROMPT.md` | The requirements this build follows         |
| `docs/PROGRESS.md`          | Checklist and log of each step              |
| `docs/DECISIONS.md`         | Every non-obvious choice                    |
| `docs/ASSUMPTIONS.md`       | Assumptions, from first principles          |
| `docs/ENGINEERING.md`       | Engineering principles and low-level design |
