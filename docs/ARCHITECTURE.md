# m4u — Architecture guide

This explains **what** we are building, **which technologies** we use, and **why**.
Read it before you start, and use it when you have to explain the project to someone else.

The working prototype is `reference/m4u-prototype.html`. It is the source of truth for
design, content and behaviour. The real site rebuilds it properly.

---

## 1. Start from first principles

Before choosing any tool, write down what the site actually has to do.

| Need | What it means technically |
|---|---|
| Students read roadmaps, concepts and guides | Mostly **content**, the same for every visitor |
| Students share links in WhatsApp groups | Every subject and guide needs its **own URL** with its own title and preview image |
| Students arrive on phones, on slow networks | Pages must be **small and fast**, and readable before any JavaScript runs |
| Students message Amit on WhatsApp | A **link** (`https://wa.me/<number>?text=...`). No server needed |
| Some things are interactive (roadmap panel, calculators, theme, progress) | Small amounts of **JavaScript in the browser**, only where needed |
| Must run on any cloud | The output must be **plain files** (HTML, CSS, JS, images) that any web host can serve |
| Must work on any screen | **Fluid, mobile-first CSS** that is tested automatically at many widths |
| Later: forms, sign-up, stored student data | A **separate** backend that we add later without rewriting the front end |

**Conclusion:** right now the site is a **static website**. No server code, no database.
A static site is the fastest, cheapest, most secure and most portable kind of website,
because there is nothing on the server that can be hacked or that needs to be kept running.

---

## 2. The technology choices, and why

### Front end (what we build now)

| Layer | Choice | Why this one | Alternatives, and why not (for now) |
|---|---|---|---|
| Site framework | **Astro** (static output) | Builds a separate real HTML page for every subject and guide. Sends **no JavaScript by default**, only for the interactive "islands". Output is a plain `dist/` folder that runs on any host. | **Next.js**: great, but built around React and server rendering. Heavier than we need. **Plain HTML**: no way to generate 24 subject pages from one template. **Eleventy**: good too, but Astro has better TypeScript and component support. |
| Language | **TypeScript** | JavaScript with types. Catches mistakes (such as a misspelled topic field) before the site is built. | Plain JavaScript works, but errors only show up in the browser. |
| Styling | **Plain CSS with custom properties ("design tokens")** | The prototype already uses this. One place defines every colour and size, and light/dark themes are just two sets of token values. No build-time magic to explain. | **Tailwind**: fine, but it would mean rewriting the whole design. |
| Interactivity | **Vanilla TypeScript** (no React) | Our interactions are small: toggle a theme, select a topic, update a calculator. A framework would add 40 KB+ for no benefit. | **React/Preact islands**: only if the UI later becomes much more complex. |
| Content | **Astro content collections** (JSON/Markdown files + a **Zod** schema) | Subjects, topics and guides live in data files, not inside code. The schema refuses a build if a topic is missing a field or points to a guide that does not exist. | Hard-coding content in components makes edits risky. A headless CMS can come later. |
| Animations | **Inline SVG + CSS animations** | Tiny, sharp at any size, themeable, and they respect "reduce motion". | GIF/video files are big, blurry when scaled, and can't change colour with the theme. |
| Fonts | **Self-hosted** WOFF2 files (Bricolage Grotesque, Instrument Sans, JetBrains Mono, all under the SIL Open Font License) | Faster (no extra connection to Google), more private (no visitor IP sent to Google), and it works with a strict security policy. | Google Fonts link: slower, and a privacy issue under GDPR. |

### Testing (so the site checks itself)

| Tool | What it checks |
|---|---|
| **`astro check`** (TypeScript) | Type errors in components and content |
| **Vitest** | Unit tests for logic: calculator maths, every worked-example number in the guides, WhatsApp link building, slug creation |
| **Playwright** | Opens the real built site in Chromium, Firefox and WebKit (Safari's engine) at many screen sizes, clicks things and checks the layout |
| **axe-core** (inside Playwright) | Accessibility rules, including colour contrast in light and dark themes |
| **html-validate** | That the generated HTML is valid |
| **Link checker** (a custom script or `linkinator`) | No broken internal links or missing files |
| **Lighthouse CI** | Speed, accessibility, best practices and SEO scores, with minimum thresholds |
| **Custom policy scripts** | No inline scripts, no prices, no school names, no `http://` links, page-weight budget |

### Back end (later, not now)

When forms or sign-up are needed, add a **separate, small API**. Keep the front end static.

- **API:** TypeScript with **Hono**, which runs unchanged on Cloudflare Workers, Node.js, Deno, Bun, AWS Lambda and others. That keeps it cloud-independent.
- **Database:** **PostgreSQL**, the most portable choice. Use it managed (Supabase, Neon) or self-hosted.
- **Login:** passwordless email links. Use a provider such as Supabase Auth, or Auth.js if you host it yourself.
- **Before building any of that:** use a hosted form (Tally) first. It costs nothing to secure and tells you whether students actually want to sign up.

---

## 3. How the project is organised

```
m4u/
├─ reference/m4u-prototype.html   ← the approved prototype (source of truth)
├─ docs/                          ← this guide, decisions, progress log
├─ src/
│  ├─ config/site.ts              ← WhatsApp number, LinkedIn URL, site URL (one place)
│  ├─ content/                    ← subjects (JSON) and guides (Markdown), validated by schema
│  ├─ components/                 ← reusable pieces (Header, SubjectCard, Roadmap, Viz…)
│  ├─ layouts/                    ← the page shell (head, header, footer)
│  ├─ pages/                      ← each file or [slug] becomes a URL
│  ├─ scripts/                    ← small browser scripts (theme, roadmap, builder…)
│  ├─ lib/                        ← pure functions (finance maths, wa.me links), unit-tested
│  └─ styles/                     ← tokens.css, base.css, components.css
├─ public/                        ← fonts, favicon, robots.txt, preview images
├─ tests/                         ← unit, end-to-end, accessibility, policy checks
├─ deploy/                        ← header/redirect configs for each cloud
└─ .github/workflows/ci.yml       ← runs every check on every push
```

**Principle: separation of concerns.**
- **Content** (what it says) lives in `src/content`.
- **Presentation** (how it looks) lives in `src/styles` and `src/components`.
- **Behaviour** (what it does) lives in `src/scripts` and `src/lib`.

You can change a topic's text without touching code, and change the design without touching content.

---

## 4. Pages and URLs

| URL | What it shows |
|---|---|
| `/` | Home: hero, subjects, sessions, mentor, message builder, FAQ |
| `/subjects/<slug>/` | One roadmap per subject (24 pages). `?topic=<id>` or `#<topic-id>` opens a topic |
| `/articles/<slug>/` | One full article per page (65 pages), listed in `src/lib/articles.ts` |
| `/guides/<slug>/` | No guides remain: every free guide was replaced by an article, and its old address forwards to it (10 forwarding pages). The guide page and collection stay for any future guide |
| `/policies/` | Independence, academic integrity, privacy |
| `/404.html` | Friendly "not found" page |
| `/sitemap-index.xml`, `/robots.txt` | For search engines |

Why real URLs instead of the prototype's `#s-...` links: search engines and WhatsApp
previews treat everything after `#` as the same page. Separate URLs mean each subject
can rank on Google and show its own preview card when shared.

---

## 5. Screen-size independence (how to think about it)

"Works on every screen" is not achieved by designing for a list of devices. It comes from rules that hold at **any** width:

1. **Mobile-first.** Write the phone layout first, then add space as the screen grows.
2. **Fluid, not fixed.** Use `clamp()` for font sizes and spacing, `minmax()` and `auto-fill` for grids, and percentages or `fr` for widths. Avoid fixed pixel widths on containers.
3. **Content can always shrink.** Grid and flex children get `min-width: 0`, so long words and buttons wrap instead of pushing the page wider. *This exact bug happened in the prototype: a long button made the page 465px wide on a 375px phone.*
4. **Only tables, code and diagrams may scroll sideways**, each inside its own `overflow-x: auto` box. The page itself never scrolls sideways.
5. **Images and SVGs scale.** Use `max-width: 100%` and a `viewBox` on every SVG.
6. **Use container queries** for components that live in different-sized places, such as a card in a 1-column or 3-column grid.
7. **Respect device features.** Safe-area insets (notches), `prefers-reduced-motion`, `prefers-color-scheme`, browser zoom up to 200%, and touch targets of at least 44×44px.
8. **Prove it with tests.** Automated checks at 320 → 2560px wide, in portrait and landscape, in three browser engines.

---

## 6. Cloud independence (how to think about it)

The build produces a `dist/` folder of static files. **Any** web host can serve that, so the code stays the same and only a small config file changes per host.

| Host | How to deploy | Where security headers go |
|---|---|---|
| Cloudflare Pages | Connect the GitHub repo. Build command `npm run build`, output folder `dist` | `dist/_headers` (copied from `deploy/_headers`) |
| Netlify | Same as above | `_headers` (same file format as Cloudflare) |
| Vercel | Same as above | `vercel.json` → `headers` |
| Azure Static Web Apps | GitHub Action created by Azure | `staticwebapp.config.json` → `globalHeaders` |
| Firebase Hosting | `firebase deploy` | `firebase.json` → `hosting.headers` |
| AWS S3 + CloudFront | Upload `dist/` to S3, put CloudFront in front | CloudFront *response headers policy* |
| Google Cloud Storage + Cloud CDN | Upload `dist/` to a bucket behind a load balancer | Load balancer custom response headers |
| GitHub Pages | GitHub Action | **Cannot set headers.** Only a `<meta>` CSP, which can't do everything. Fine for testing, weaker for production |
| Any server / Docker | `nginx` serving `dist/` | `deploy/nginx.conf` |

**Rules that keep it portable:**
- **No host-specific code** in `src/`. Host features live only in `deploy/`.
- **Every internal link is built from the configured base path**, so the site also works under a sub-folder (for example `username.github.io/m4u/`). The tests build it both ways.
- **Settings come from one config file or `PUBLIC_` environment variables**, never hard-coded per host.
- **Pick one trailing-slash style** (`/subjects/x/`) and stick to it everywhere.

---

## 7. Security — what to be careful of

Even a static site has risks. Most are prevented by **headers** and **discipline**.

1. **Content Security Policy (CSP).** This tells the browser to run only scripts that come from your own site. Inline `<script>` tags and `onclick=` attributes are not allowed, which blocks most injected-code (XSS) attacks. Our build must therefore put all JavaScript in files.
   - **Watch out:** a strict policy also blocks inline `style="..."` attributes. The prototype uses 49 of them, mostly to pass colours and animation delays. In the real build these become CSS classes or data attributes. Otherwise colours and animations break silently once the security headers are switched on.
2. **Other headers:** `Strict-Transport-Security` (HTTPS only), `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, and `frame-ancestors 'none'` (stops other sites embedding yours to trick users).
3. **Never insert user-typed text as HTML.** Use `textContent`, not `innerHTML`, and `encodeURIComponent` for links. The message builder already does this.
4. **Only look up own properties.** Lookups like `subjects[urlPart]` can hit built-in JavaScript names such as `constructor`. Use `Map`s or `Object.hasOwn`. *This bug was found and fixed in the prototype.*
5. **External links** get `rel="noopener noreferrer"`.
6. **No secrets in front-end code.** Everything in the browser is public. The WhatsApp number is meant to be public. API keys never are.
7. **Dependencies are an attack surface.** Use few packages, lock exact versions (`package-lock.json`), run `npm audit` in CI, and let Dependabot propose updates.
8. **Accounts.** Turn on two-factor login on GitHub, your domain registrar, your hosting and WhatsApp Business.
9. **Use a WhatsApp Business number**, because a public number attracts spam.

**Later, when you store data:**
- **Collect the minimum, with consent.** Write a privacy notice and set a retention limit.
- **Validate on the server.** Rate-limit submissions and use bot protection: a honeypot field, a minimum fill time, Cloudflare Turnstile.
- **Use passwordless sign-in.** Encrypt data in transit and at rest, and keep backups.
- **Follow the privacy law where you and your students are.** For example India's DPDP Act 2023, Singapore's PDPA and the EU's GDPR. When in doubt, ask a lawyer before collecting data at scale.

---

## 8. Speed — what to be careful of

- **Budget:** each page should be at most about **100 KB compressed**, excluding fonts. The prototype is 39 KB gzipped for everything.
- **Self-hosted fonts:** load two weights per family at most, with `font-display: swap` and a `preload` for the main heading font.
- **No layout shift:** fixed sizes for avatars and visuals, and fonts with matching fallback metrics.
- **Caching:** hashed file names for CSS and JS (cached for a year), and short caching for HTML.
- **A CDN close to users**, such as Singapore and India edges.
- **Measure, don't guess.** Lighthouse CI fails the build when speed drops.

Targets (Google's "good" Core Web Vitals thresholds):
- Largest Contentful Paint < 2.5 s
- Cumulative Layout Shift < 0.1
- Interaction to Next Paint < 200 ms

---

## 9. Content and policy rules (non-technical, but they break the build if violated)

- **No school names, logos or course codes.** Subjects describe topics generically.
- **No prices anywhere.**
- **No school-owned material:** no slides, cases or exams.
- **Honour-code statement stays.** Practice problems only, never graded work.
- **Every worked-example number is recomputed by a unit test,** so a typo can't ship.
- **No invented testimonials or credentials.**

---

## 10. Questions to answer before and while building

**Product**
1. Who exactly is the first audience, and what is the one action they should take? (Today: MBA students → WhatsApp message.)
2. How will you measure success? For example WhatsApp clicks per week, or which subjects bring messages.
3. Which domain name? Is "m4u" free as a domain and trademark in your market?

**Content**
4. Who edits content, and how? You via Git, or later a non-technical person via a CMS such as Keystatic or Decap?
5. Do you need other languages later? If yes, plan URL structure (`/en/`, `/hi/`) early.

**Operations**
6. Which host first? Cloudflare Pages is recommended: free tier, fast in Asia, supports `_headers`.
7. Who receives alerts if the site goes down? Use a free uptime monitor.
8. What is your backup? Git itself is the backup for a static site.

**Legal and privacy**
9. Which country's privacy law applies to you and to your students?
10. Will you use analytics? Pick a cookie-free one (Cloudflare Web Analytics or Plausible) to avoid needing a cookie banner.

**Future**
11. What data would a sign-up actually need, and why? If you can't say why, don't collect it.
12. Will you take payments? If so, use a hosted checkout (Stripe or Razorpay) so card data never touches your site.

---

## 11. How to explain this project in one minute

> m4u is a fast, static website built with Astro and TypeScript. Content such as subjects, topics and
> guides lives in validated data files, and the build turns it into one real page per subject and guide,
> so each can be found on Google and shared on WhatsApp with its own preview. JavaScript is used only
> for small interactive parts: the roadmap panel, calculators, progress tracking and the theme switch.
> The output is plain files, so it deploys to any cloud: Cloudflare, Netlify, Vercel, AWS, Azure or Google.
> Automated tests open the site in three browser engines at screen widths from 320 to 2560 pixels and
> check layout, accessibility, speed, security headers and broken links on every change. Contact goes
> through a pre-filled WhatsApp message, and a backend for forms and sign-up can be added later without
> changing the front end.

---

## 12. Glossary

- **Static site:** pre-built HTML files served as-is. No code runs on the server.
- **CDN:** a network of servers worldwide that serve copies of your files from close to the visitor.
- **CSP (Content Security Policy):** a header telling the browser which scripts, styles and images it may load.
- **XSS:** an attack where someone's text gets run as code on your page.
- **Island:** a small interactive part of an otherwise static page.
- **Design tokens:** named values for colours, sizes and fonts, defined once and reused.
- **Core Web Vitals:** Google's speed and stability measures (LCP, CLS, INP).
- **E2E test:** "end-to-end", meaning a robot opens the real site in a browser and uses it like a person.
