# Engineering principles and low-level design

What to hold the code to when you change it, and where each principle shows up today.

## 1. Software engineering principles in use

| Principle               | Meaning here                                                  | Where                                                                                                          | Guarded by                                                |
| ----------------------- | ------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| Single source of truth  | A fact is written once.                                       | Content in `src/content`, colours in `tokens.css`, messages in `lib/messages.ts`, headers in `deploy/_headers` | A unit test fails if a host config drifts from `_headers` |
| Separation of concerns  | Content, presentation and behaviour change independently.     | `content/` · `components/` + `styles/` · `scripts/` + `lib/`                                                   | Review                                                    |
| Pure core, thin shell   | Decisions are pure functions; DOM code only reads and writes. | `lib/calculators.ts` vs `scripts/calculators.ts`                                                               | Unit tests run without a browser                          |
| Fail fast               | Bad input stops the build, not a visitor.                     | Zod schemas, `integrity.ts`, `parseSiteConfig`                                                                 | `npm run typecheck`, `npm run build`                      |
| Progressive enhancement | HTML works first; JavaScript only adds.                       | All concepts rendered; `.js-only`                                                                              | "without JavaScript" browser tests                        |
| DRY                     | Logic used on server and client exists once.                  | `transferPricing()` renders the first state and every update                                                   | Calculator flow tests                                     |
| KISS and YAGNI          | No framework, router, state library or backend until needed.  | Vanilla TypeScript, static output                                                                              | Page-weight budget                                        |
| Least privilege         | The browser may only load from our own origin.                | Strict CSP, no inline code                                                                                     | Browser tests fail on any violation                       |
| Defence in depth        | Several independent layers against injection.                 | `textContent`, `encodeURIComponent`, own-property lookups, CSP                                                 | Unit and browser tests with hostile input                 |
| Determinism             | Same input, same result.                                      | Fixed test env, no retries, fixed locale for server rendering                                                  | `verify` run twice                                        |
| Traceable deviations    | Anything differing from the prototype is findable.            | `styles/adaptations.css`, `DECISIONS.md`                                                                       | Review                                                    |
| Tests state behaviour   | Fix the code, never the expectation.                          | `tests/`                                                                                                       | Loop rules in `BUILD-LOOP-PROMPT.md`                      |

## 2. SOLID, applied honestly to a mostly functional codebase

- **Single responsibility:** one module, one reason to change (`wa.ts` builds links; `messages.ts` words them).
- **Open/closed:** add a visual by adding a function to `viz/`; add a calculator by adding one entry to the `CALCULATORS` map. Existing code is untouched.
- **Liskov substitution:** little inheritance exists; the rule applies to `KeyValueStore`, where a fake or a throwing store behaves safely in place of `localStorage`.
- **Interface segregation:** `KeyValueStore` asks for two methods, not the whole `Storage` API.
- **Dependency inversion:** `progress.ts` depends on that interface; `localStorage` is only the default.

## 3. Low-level design

### Layers and allowed dependencies

```
content (JSON, Markdown)
      │ validated by
      ▼
lib/  (pure: schemas, integrity, finance, calculators, progress, wa, viz)
      ▲                         ▲
      │                         │
pages + components (build time)  scripts/ (browser)
      │
      ▼
dist/  ── served with ──▶ deploy/ header rules
```

`lib/` must not import from `components/`, `pages/` or `scripts/`. Exception to purity: `lib/data.ts`
(reads Astro collections) and `lib/og.ts` (writes temporary font files) run only at build time.

### Data model

```
Subject 1──* Stage 1──* Topic ──0..1──▶ Guide
Guide   *──1 Subject
Topic   ──0..1──▶ visual key (registry in lib/viz)
Guide   ──0..1──▶ visual key, calculator kind
```

Invariants: unique subject slug and name; unique topic name and id within a subject; every reference
resolves. Browser state: `localStorage["m4u-progress"] = { subjectSlug: ["stage-index", …] }` and
`localStorage["m4u-theme"] = "light" | "dark"`. Both are treated as untrusted input when read.

### Key contracts

| Function                             | Contract                                                               |
| ------------------------------------ | ---------------------------------------------------------------------- |
| `waLink(text, number)`               | Always a `wa.me` URL; text encoded; a non-numeric recipient is dropped |
| `own(record, key)`                   | Own properties only; `__proto__` and friends are "not found"           |
| `resolveTopic(search, hash, topics)` | Returns an existing topic or nothing; never throws                     |
| `readJson` / `writeJson`             | Never throw, even when storage is blocked                              |
| `renderViz(key)`                     | Static SVG without inline styles, or `undefined`                       |
| `integrityErrors(subjects, guides)`  | Empty list means the content graph is sound                            |

### Design patterns used

- **Registry:** visuals and calculators are looked up by key.
- **Adapter:** `KeyValueStore` over Web Storage; `woffToSfnt` between font formats.
- **Event delegation:** one listener per page region instead of one per control.
- **Custom events:** `viz:toggle` lets the showcase react to a pause without the pause code knowing it exists.

### Error handling

Build-time errors throw with the file and rule named. Run-time errors degrade: no storage means no
saved progress; an unknown deep link shows the first topic.

## 4. Quality attributes and budgets

| Attribute           | Target                                                        | Check                     |
| ------------------- | ------------------------------------------------------------- | ------------------------- |
| Page weight         | ≤ 100 KB gzipped without fonts                                | `test:static`             |
| Lighthouse (mobile) | Performance 90, Accessibility 100, Best practices 95, SEO 100 | `test:lighthouse`         |
| Accessibility       | No axe violations, both themes                                | `test:e2e`                |
| Layout              | 320–2560px, 3 engines, 200% zoom                              | `test:e2e`                |
| Security            | No CSP violations with the real headers                       | `test:e2e`, `test:static` |

## 5. Known limits and next design questions

- Progress keys depend on topic order (see assumption A6).
- `lib/viz` builds SVG as strings. It is safe because no user input reaches it; keep it that way.
- No analytics, so success (WhatsApp clicks) cannot be measured yet.
- A backend, if added, should be a separate API; the static site should not change shape.

## 6. Checklist for every change

1. Is the fact already defined somewhere? Reuse it.
2. Can the logic be a pure function in `lib/` with a test?
3. Does the page still make sense without JavaScript?
4. Any user or URL input: encoded, `textContent`, own-property lookup?
5. Any new inline style or script? The CSP will block it.
6. Does it differ from the prototype? Record why in `DECISIONS.md`.
7. `npm run verify`.
