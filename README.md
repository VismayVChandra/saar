# Sāra — a quiet companion to the Bhagavad Gita

> **Wisdom for the questions within.**

Sāra (सार, *essence*) is a free, ad-free, installable web app for reading the Bhagavad Gita and finding
verses that speak to a situation you are facing. It contains all **700 verses** of the traditional
recension across 18 chapters, written guidance that is **fully deterministic** (no AI, no LLM, no backend),
256 verses with original short reflections, **197 verses with full study explanations** (503 are still
awaiting one), a Verse of the Day, a random-verse draw, and twelve themes to explore.

It is deliberately not a chatbot, not a feed, and not an account-based service. Everything it knows about
you — bookmarks, reading progress, focus theme and appearance — lives only in your browser.

---

## Features

- **Reader** — all 18 chapters and 700 verses: Devanagari, IAST transliteration, an English translation
  with its translator named on every verse, and chapter introductions. Verse pages mark themselves as read
  and support ← / → keyboard navigation across chapter boundaries.
- **Three reading levels on every verse page** — **1 · Quick meaning** (Sanskrit, IAST, the published
  translation and a concise explanation) is the default; **2 · Short reflection** is the original modern
  reflection and practice where one exists; **3 · Deep understanding** is an optional, collapsed-by-default
  full explanation you open with *Read full explanation*. Expanding never replaces the quick meaning or the
  short reflection, and *Collapse* returns to them. Where no full explanation exists yet, the space says so
  plainly and links to the coverage table on `/about#coverage` — no empty sections or placeholder prose.
  While you move between verses in the app, an open explanation stays open where the next verse has one and
  a fresh visit starts collapsed.
- **Deep explanations** — six structured sections per verse: **Context of the verse**, **Word by word**
  (Devanagari term, IAST, simple meaning and significance), **Deeper philosophical meaning**,
  **What Krishna is teaching**, **Application in modern life**, and **A moment to reflect** (2–3 questions).
  Each shows a reading-time estimate, word count and the label “Sāra editorial · not scripture”. Content is
  loaded lazily per chapter and precached by the service worker for offline reading.
- **Search** — verse references (`2.47`, `2:47`, `chapter 2 verse 47`), chapter lookups (number, English or
  IAST title), and diacritic-insensitive keyword search across the Sanskrit, transliteration and English.
- **Guidance** — the page headed *“What is on your mind today?”* compares what you write with a hand-written
  dictionary of themes and situations, then ranks six curated verses with a plain-language explanation of
  why each one was chosen. No match? It says so honestly and suggests themes. Language suggesting
  self-harm shows helplines instead of verses.
- **Themes** — twelve curated doorways (Fear & Anxiety, Anger, Discipline & Focus, Karma & Duty, Attachment &
  Letting Go, Relationships, Knowledge & Wisdom, Self-Control & the Mind, Success & Failure, Purpose & Meaning,
  Patience & Perseverance, Inner Peace & Contentment), each with a reading lens, curated verses and an optional
  **focus theme** that gently boosts matching verses in guidance.
- **Discover** — a random verse with its full reflection. Verses do not repeat within a browser session until
  all 256 curated verses have been seen.
- **Verse of the Day** — chosen deterministically from your local date, so everyone opening Sāra on the same
  day meets the same verse.
- **Your Journey** — bookmarks, overall and per-chapter reading progress, “Continue reading”, focus theme,
  light / dark / system appearance, and one-click clearing of your data (with inline confirmation).
- **Thoughtful reading experience** — warm ivory paper, muted saffron and gold accents, self-hosted Fraunces,
  DM Sans and Tiro Devanagari Sanskrit fonts, refined cards, restrained motion that respects
  `prefers-reduced-motion`, keyboard-friendly controls, skip link and semantic landmarks.
- **Installable & offline** — a web app manifest, maskable icons and a service worker that precaches the whole
  app after the first visit. Registered only in production builds.
- **No AI, no accounts, no tracking** — no analytics, cookies, third-party scripts, paid APIs or environment
  variables are needed.

## Tech stack

React 19 · TypeScript 5.9 (strict) · Vite 8 · Tailwind CSS 4 (CSS-first) · React Router 7 · lucide-react ·
Fontsource (self-hosted fonts). No state-management or UI component libraries.

## Quick start

Requires Node.js **20.19+** or **22.12+** (developed and tested on Node 24).

```bash
npm install
npm run dev        # start the dev server (http://localhost:5173)
npm run build      # type-check and build to dist/
npm run preview    # serve the production build (http://localhost:4173)
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Vite dev server with hot reload. The service worker is not registered in dev. |
| `npm run build` | `tsc --noEmit` followed by `vite build`. |
| `npm run preview` | Serves `dist/` exactly as a static host would. Use this to test the PWA/offline mode. |
| `npm run typecheck` | TypeScript only. |
| `npm run validate:data` | Validates the whole dataset (see [Data validation](#data-validation)). |
| `npm run coverage` | Computes content coverage from the actual files and regenerates `src/data/editorial/deep-manifest.json`. Add `-- --check` to verify without writing. |
| `npm run import:dataset -- --source <dir>` | Rebuilds `src/data/chapters/*.json` and `verse-index.json` from a checkout of the source dataset. |

## Project structure

```text
.
├─ public/
│  ├─ 404.html                 # GitHub Pages SPA bounce (?redirect=) — %BASE_URL% filled at build
│  ├─ sw.js                    # Service worker — build assets + cache id injected at build
│  ├─ manifest.webmanifest     # PWA manifest (relative URLs, works at root or sub-path)
│  ├─ favicon.svg, icons/, apple-touch-icon.png, og-image.png
│  └─ robots.txt
├─ scripts/
│  ├─ import-dataset.mjs       # Normalises the source dataset + editorial content into src/data
│  ├─ deep-coverage.mjs        # Computes coverage from the files + writes deep-manifest.json
│  └─ validate-data.mjs        # Dataset integrity checks (verses, themes, curations, deep explanations)
├─ src/
│  ├─ data/
│  │  ├─ chapters/chapter-01.json … chapter-18.json   # Full verse records
│  │  ├─ editorial/curations-en.json                  # 256 original short reflections + practices
│  │  ├─ editorial/chapter-intros.json                # 18 original chapter introductions
│  │  ├─ editorial/deep-manifest.json                 # Generated index of verses with full explanations
│  │  ├─ editorial/deep-en/chapter-02.json            # Full explanations: 2.1–2.72 (lazy chunk)
│  │  ├─ editorial/deep-en/chapter-03.json            # Full explanations: 3.1–3.43 (lazy chunk)
│  │  ├─ editorial/deep-en/chapter-04.json            # Full explanations: 4.1–4.42 (lazy chunk)
│  │  ├─ editorial/deep-en/chapter-12.json            # Full explanations: 12.1–12.20 (lazy chunk)
│  │  ├─ editorial/deep-en/chapter-15.json            # Full explanations: 15.1–15.20 (lazy chunk)
│  │  ├─ themes.json                                  # 12 themes + weighted keyword dictionaries
│  │  ├─ sources.json, speakers.json
│  │  └─ verse-index.json                             # Lightweight search/guidance index (lazy-loaded)
│  ├─ services/                # Guidance matcher, search, daily/random verse, storage, deep content + reader state, …
│  ├─ hooks/                   # useAsyncData, useVerseIndex, useChapter, useDeepChapter, usePageMeta
│  ├─ context/ThemeContext.tsx # Light/dark/system + focus theme
│  ├─ components/              # Header, Footer, VerseCard, DeepExplanation, ThemeCard, SafetyCard, HeroArt, …
│  ├─ pages/                   # Home, Reader, Chapter, Verse, Guidance, Discover, Themes, ThemeDetail, Saved, About, NotFound
│  ├─ lib/styles.ts            # Shared class recipes
│  ├─ types/index.ts           # Data model
│  ├─ App.tsx, main.tsx        # Routing, lazy loading, error boundary, PWA registration
│  └─ index.css                # Tailwind v4 tokens, base styles, animations
├─ .github/workflows/deploy.yml  # GitHub Pages deployment
├─ index.html                  # SEO/social meta, JSON-LD, no-flash theme script, SPA route restore
├─ vite.config.ts              # Base path, 404 base fill, service-worker asset manifest
├─ vercel.json                 # SPA rewrite + caching headers for Vercel
└─ SOURCES.md, LICENSE
```

### Routes

| Path | Page |
| --- | --- |
| `/` | Home — hero, Verse of the Day, themes, how it works |
| `/read`, `/read?q=…` | Reader — chapter list and search |
| `/read/:chapter` | Chapter overview (chapter 13 shows its opening question separately) |
| `/read/:chapter/:verse` | Verse page — quick meaning, short reflection, expandable deep understanding |
| `/guidance`, `/guidance?q=…` | Situation guidance (shareable, deterministic URL) |
| `/discover`, `/discover?draw=1` | Random curated verse |
| `/themes`, `/themes/:slug` | Theme index and theme detail |
| `/saved` | Your Journey — bookmarks, progress, focus theme, appearance |
| `/about`, `/about#coverage`, `/about#sources` | About, live coverage table, methodology, sources, privacy, disclaimer |
| `*` | Friendly 404 |

## How the guidance works

There is no model and no network call. `src/services/verseMatching.ts` contains the whole engine:

1. Your message is normalised (lower-cased, apostrophes removed, punctuation to spaces).
2. Twelve hand-written keyword dictionaries in `src/data/themes.json` (about 850 words and phrases with
   weights) are scored against it. Whole-word/phrase hits are quoted back to you; a light stemmer catches
   common inflections at reduced weight.
3. Only the **256 curated verses** are ranked. Each verse carries its themes in priority order with weights
   `[1, 0.6, 0.4, 0.28, 0.2, 0.15]`; a verse’s theme strength is multiplied by the theme’s relative score,
   plus a tiny bonus (≤ 0.12) when one of your words literally appears in its translation.
4. A **focus theme** (optional) receives a 1.35× boost when you mention it, or a small share of the top score
   otherwise; if nothing matches at all, verses from the focus theme are offered.
5. The top six verses are returned, with deterministic tie-breaking and a generated “why this verse” sentence
   that names the words you used and the themes they point to.

The same input with the same focus theme always returns the same verses. When your words match no keyword,
the page says so and offers the twelve themes instead. If your words suggest self-harm, a fixed phrase list
triggers a support card (Tele-MANAS 14416, KIRAN 1800-599-0019, findahelpline.com) **instead of** verses.
The full method, with its limits, is described on `/about#how-guidance-works`.

## Three-level reading and full explanations

Every verse page is designed for both a 30-second visit and a 10-minute study:

1. **Quick meaning** (default) — Devanagari, IAST and the named public-domain translation: the shortest path
   to what the verse says. Nothing needs to be expanded to read it.
2. **Short reflection** — the existing original modern reflection and “Living it today” practice for the 256
   curated verses, with an honest placeholder for the rest.
3. **Deep understanding** — optional and collapsed by default. *Read full explanation* opens six sections:
   **Context of the verse**; **Word by word**; **Deeper philosophical meaning**; **What Krishna is teaching**;
   **Application in modern life**; and **A moment to reflect**. The header shows a reading-time estimate and
   word count; the footer and header both offer *Collapse*.

The expanded state is held in memory for the current app session, so turning from 2.47 to 2.48 keeps the deep
panel open while a fresh load or reload starts collapsed. A verse without an explanation always shows a
plain “Full explanation not yet available” note with the computed coverage and a link to `/about#coverage`;
it never renders empty headings. Quick meaning and short reflection remain available throughout.

### How the deep dataset is stored

Full explanations live in their own locale-keyed files and are deliberately independent of the short
reflections:

```text
src/data/editorial/deep-en/chapter-02.json   →  2.47, 2.48
src/data/editorial/deep-en/chapter-12.json   →  12.1 – 12.20
src/data/editorial/deep-en/chapter-15.json   →  15.1 – 15.20
```

Each file has the shape

```json
{
  "locale": "en",
  "languageName": "English",
  "chapter": 12,
  "note": "Sāra editorial study notes — not a traditional commentary.",
  "entries": {
    "12.1": {
      "context": "…",
      "wordMeanings": [
        { "term": "…", "transliteration": "…", "meaning": "…", "significance": "…" }
      ],
      "deeperMeaning": "…",
      "krishnaTeaching": "…",
      "everydayApplication": "…",
      "reflectionQuestions": ["…?", "…?", "…?"]
    }
  }
}
```

- `entries` is keyed by the canonical verse ID; Sanskrit and translations are **never duplicated** here.
- The schema is locale-keyed (`deep-<locale>/`) so other languages can be added without touching the verse
  data; only English ships today.
- `npm run coverage` computes every number from the actual files and writes the tiny
  `src/data/editorial/deep-manifest.json` (`locale`, `chapters` → verse numbers). The app imports that manifest
  for availability and coverage stats and lazy-loads the chapter files with `import.meta.glob`, so the main
  bundle does not grow with explanation text. The build injects those lazy chunks into the service worker
  precache list, making them available offline after the first visit.
- `npm run validate:data` fails if the manifest drifts from the files. Run `npm run coverage` after adding or
  removing an explanation.

Authoring workflow for the next chapter: add entries to the appropriate `deep-en/chapter-XX.json`, run
`npm run coverage`, then `npm run validate:data`. The `/about#coverage` page (and the missing-explanation
note) reads the same manifest and curations, so its figures always match the dataset.

### Editorial method and limits

Full explanations are **original Sāra study notes**, written for this project and released under the same
MIT licence as the app. They:

- describe the immediate dialogue situation for that verse rather than opening with generic summaries;
- unpack 3–12 key words with Devanagari, IAST, a plain meaning and why the word matters;
- distinguish what the verse says from what it does not mean, note where major traditional readings differ,
  and avoid inventing teachings or attributing unsupported claims to Krishna;
- connect to other Gita passages only where the link is substantive;
- offer realistic, specific modern applications instead of generic motivation, and close with 2–3
  verse-specific questions;
- identify themselves as **Sāra editorial · not scripture**, never as a traditional commentary, and never
  copy the published translation or the short reflection.

They are interpretive aids written in simple English, not academic Sanskrit scholarship, not the words of any
traditional commentator, and not medical, psychological, legal or financial advice.

## Dataset & sources

Full attribution and licence details are in [`SOURCES.md`](./SOURCES.md) and on the app’s `/about` page.

| Layer | Source | Licence | Notes |
| --- | --- | --- | --- |
| Sanskrit (Devanagari) & IAST | [vedicscriptures/bhagavad-gita](https://github.com/vedicscriptures/bhagavad-gita) dataset | GPL-3.0 (dataset); underlying text public domain | Stored verbatim. |
| English translation | **Shri Purohit Swami**, *The Geeta: The Gospel of the Lord Shri Krishna* (1935) | Public domain | 693 verses. A devotional rendering, not a word-for-word gloss. |
| English translation (fallback) | **K. T. Telang**, *The Bhagavadgîtâ* (Sacred Books of the East, Vol. 8, 1882) | Public domain | Only verses 4.33, 6.38, 8.1, 10.15, 12.3, 12.18, 18.45, which Purohit does not render separately. Spelling of names lightly normalised. |
| Chapter intros, theme essays, keyword dictionaries, 256 modern reflections & practices | Original editorial writing for Sāra | MIT | Labelled “Modern reflection”, “Sāra editorial · not scripture” and “Living it today”. Not scripture, not translations. |
| Full explanations (Level 3), 197 verses | Original editorial writing for Sāra | MIT | Stored separately in `editorial/deep-en/`; labelled “Sāra editorial · not scripture” and “not a traditional commentary”. Not scripture, not translations. |

**The text is the traditional 700-verse recension.** Chapter verse counts are
`47, 72, 43, 42, 29, 47, 30, 28, 34, 42, 55, 20, 34, 27, 20, 24, 28, 78`. Chapter 13 is counted as
34 verses: the opening question found in some editions as 13.1 is shown separately at the top of that
chapter and is not part of the 700.

**Incomplete content, stated plainly:** the editorial layers are still being written.

- **Short reflections:** 256 of 700 verses. Every verse in Chapters 2, 3, 4, 12 and 15 now has both a short
  reflection and a full explanation. Every verse without a reflection is shown in full (Sanskrit, IAST, translation)
  with an honest note that no reflection has been written for it yet.
- **Full explanations:** **197 of 700 verses** (28.1%) — the complete **Chapter 2** (72 verses), **Chapter 3**
  (43 verses), **Chapter 4** (42 verses), **Chapter 12** (20 verses), and **Chapter 15** (20 verses). **503 verses (71.9%) are awaiting**
  a full explanation and show the clear "not yet available" note.
- The interface and editorial content are English-only; the schema keeps translations and explanations keyed
  by locale so other languages can be added, but no other locale ships today.

The figures above match the current dataset as verified by `npm run coverage` and `npm run validate:data`;
`/about#coverage` computes the same figures live from the shipped manifest and curations rather than from
hand-typed numbers.

### Regenerating the verse data

The imported output is committed under `src/data/`, so this is only needed if you want to re-run the
import (for example after editing `editorial/curations-en.json`):

```bash
git clone --depth 1 https://github.com/vedicscriptures/bhagavad-gita .dataset-source
npm run import:dataset -- --source .dataset-source/data
npm run validate:data
```

Keyword and theme edits (`src/data/themes.json`) do **not** require re-importing; just run the validator.

### Data validation

`npm run validate:data` fails with a non-zero exit code on any error and prints a per-theme table. It checks:

- 18 chapters, canonical verse counts, 700 verses total, contiguous numbering, unique verse IDs;
- every verse has Devanagari, IAST and an English translation; translation source IDs are valid; only the
  seven known fallback verses use Telang; no duplicated translation text;
- `verse-index.json` agrees with the per-chapter files;
- themes: 12 unique IDs and slugs, required fields, at least 10 keywords each, valid `related` links,
  keyword weights between 0 and 5, no keyword duplicated within a theme (a phrase such as “fear of failure”
  is deliberately shared across related themes and is reported as info only);
- curations: valid verse IDs and theme IDs, non-empty explanation and application (distinct from the
  translation), at most 5 themes per verse, every theme covered by at least 8 curated verses (2 as primary);
- chapter 13 has 34 numbered verses plus its opening question (Devanagari, IAST and translation);
- deep explanations: every `deep-<locale>/chapter-XX.json` has valid locale, chapter and entry IDs that belong
  to that chapter; all six prose fields are present and above minimum length; `wordMeanings` has 3–12 items
  with Devanagari `term`, non-Devanagari `transliteration`, plain `meaning` and `significance`;
  `reflectionQuestions` has 2–4 questions of at least 15 characters ending in `?`; placeholder text is
  rejected; prose must not copy the published translation or repeat the short reflection verbatim; identical
  prose across verses is rejected; and `deep-manifest.json` must exactly match the deep files.

Current status: **✓ Dataset is valid. 0 errors, 0 warning(s).** — 700 verses, 256 curated verses, 12 themes,
807 keywords, 197 full explanations, 503 awaiting.

## Privacy

- No backend, no accounts, no cookies, no analytics, no ads, no third-party requests. Fonts, styles, data and
  artwork are all served from the same origin.
- Guidance text is processed entirely in your browser and never leaves it.
- Storage keys (all local to your browser):

  | Key | Area | Contents |
  | --- | --- | --- |
  | `sara:bookmarks:v1` | localStorage | Bookmarked verse IDs |
  | `sara:progress:v1` | localStorage | Verses opened + last opened verse |
  | `sara:prefs:v1` | localStorage | Appearance (`light` / `dark` / `system`) and focus theme |
  | `sara:recent-draws:v1` | sessionStorage | Verses already drawn this tab session |

- You can clear everything from **Your Journey → Your data**, or via your browser’s site-data settings.

## Deploy

The app is a static single-page site. `vercel.json` and the GitHub Actions workflow are both included.

### Vercel (recommended for the shortest path)

1. Push the repository to GitHub/GitLab/Bitbucket and import it in Vercel.
2. Framework preset: **Vite**; build command `npm run build`; output directory `dist`. No environment
   variables are required.
3. `vercel.json` rewrites every non-asset path to `/index.html`, so deep links such as `/read/2/47` work on
   hard refresh, and sets cache headers for `sw.js` (always revalidate) and `/assets/*` (immutable).

Deployed at the domain root, `VITE_BASE_PATH` stays unset (base `/`).

### GitHub Pages

A workflow at `.github/workflows/deploy.yml` builds and deploys on every push to `main` (or manually via
*Actions → Deploy to GitHub Pages → Run workflow*).

1. Push the repository to GitHub.
2. In the repository: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Push to `main`. The workflow validates the data, computes the base path (`/<repo>/` for project sites,
   `/` when the repository is named `<user>.github.io`), builds with `VITE_BASE_PATH`, and deploys `dist/`.
4. Deep links and hard refreshes work through `public/404.html`: GitHub Pages serves it for unknown paths, it
   redirects to the app shell with `?redirect=<path>`, and a small inline script in `index.html` restores the
   route before React Router starts.

**Using a custom domain on a project repository?** Pages then serves the site at the domain root, so change
the workflow’s *Compute the base path* step to `echo "value=/" >> "$GITHUB_OUTPUT"`.

**Building manually for a sub-path:**

```bash
VITE_BASE_PATH=/my-repo/ npm run build
# PowerShell: $env:VITE_BASE_PATH='/my-repo/'; npm run build
```

### After deploying

- `og:image` and `og:url` in the static HTML are relative (or absent) because no domain is known at build
  time; `usePageMeta` rewrites them to absolute URLs at runtime for crawlers that execute JavaScript. Link
  unfurlers that do not run JavaScript (WhatsApp, Slack, X, Facebook) need **absolute** URLs — once you know
  your domain, edit the `og:image` / `twitter:image` tags in `index.html` to
  `https://your-domain/og-image.png` (and add an `og:url`).
- `public/robots.txt` allows all crawlers; add a `Sitemap:` line if you generate one.

### PWA / service worker notes

- The worker is registered only in production builds (`import.meta.env.PROD`), from
  `${BASE_URL}sw.js`, so dev and preview behave differently: use `npm run build && npm run preview` to test it.
- At build time Vite injects the full list of built assets and a build id into `dist/sw.js`. The install event
  precaches the shell, icons and every script, style, font and lazy chunk, so the app is fully usable offline
  after the first visit. Navigations are network-first (fresh HTML when online); assets use
  stale-while-revalidate.
- When the asset hashes change, `dist/sw.js` changes, the browser installs the new worker, `skipWaiting` +
  `clients.claim` activate it immediately, and the previous `sara-*` caches are deleted on activate. Because
  the worker file itself must change for an update to be detected, keep `sw.js` byte-different whenever you
  change its logic (the injected build id already covers asset changes).

## Notes on translation vs. reflection

Every verse keeps its layers visibly separate, as the dataset and UI both require:

- **Translation** — the named translator’s public-domain rendering (Purohit 1935 or Telang 1882), shown with
  the author, work, year and an explicit note that it is a devotional rendering, *not a literal word-for-word
  gloss*.
- **Transliteration** — IAST of the same Sanskrit, not a translation.
- **Modern reflection / Living it today** — original Sāra editorial writing, labelled “Sāra editorial · not
  scripture”. It is one contemporary reading, not the translator’s words and not authoritative teaching.
- **Full explanation / Deep understanding** — original Sāra editorial study notes, labelled “Sāra editorial ·
  not scripture” and “not a traditional commentary”. It unpacks the verse without rewriting or replacing the
  translation, and notes where interpretations differ.

## Licence

- Application code and original editorial content (chapter introductions, theme essays, keyword dictionaries,
  reflections, practices and full explanations): **MIT** — see [`LICENSE`](./LICENSE).
- Sanskrit and IAST dataset from `vedicscriptures/bhagavad-gita`: **GPL-3.0** (the underlying Sanskrit text
  itself is public domain).
- English translations (Shri Purohit Swami 1935; K. T. Telang 1882): **public domain**.

Sāra is an independent project and is not affiliated with or endorsed by any of the sources it credits. See
[`SOURCES.md`](./SOURCES.md) for full attribution.
