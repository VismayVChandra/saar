# Sources, attribution and licences

Sāra is built from distinct layers of material. They are kept separate in the data files, in the UI and in
this document so that nothing is attributed to the wrong author and nothing is passed off as scripture when
it is editorial writing. In particular, the full explanations (Level 3) are original Sāra study notes, not a
traditional commentary and not a copy of any published commentary.

## 1. Sanskrit (Devanagari) and IAST transliteration

- **Source:** [vedicscriptures/bhagavad-gita](https://github.com/vedicscriptures/bhagavad-gita) — an
  open-source dataset of the Bhagavad Gita (`data/` directory).
- **Author field:** Vyāsa (traditional attribution of the text).
- **Licence:** GPL-3.0 for the dataset. The underlying Sanskrit text is itself in the public domain.
- **How it is used:** Devanagari shlokas and IAST transliteration are stored **verbatim** in
  `src/data/chapters/chapter-01.json` … `chapter-18.json` and copied into `verse-index.json` for search.
  Nothing in the Sanskrit or IAST has been rewritten by Sāra.
- **Recension note:** Sāra presents the traditional 700-verse recension. The source dataset numbers chapter 13
  as 35 verses; its opening verse (the question in which Arjuna asks to know the field and the knower) is
  preserved separately as `openingQuestion` and shown at the top of chapter 13, outside the 700 count. Source
  verses 13.2–13.35 map to canonical 13.1–13.34. The closing colophon inside the source’s chapter 13 remains
  as published in the dataset.

## 2. English translations (public domain)

Every verse names its translator and source in the data and in the UI. Two historical, public-domain
renderings are used:

### Shri Purohit Swami (1935)

- **Work:** *The Geeta: The Gospel of the Lord Shri Krishna* (London, 1935).
- **Translator:** Shri Purohit Swami (1882–1941).
- **Licence:** Public domain (published 1935; translator died 1941).
- **Coverage:** 693 of the 700 verses.
- **Editorial treatment:** Verse numbers that appeared at the start of each passage were removed. The wording
  is otherwise quoted as published.
- **Reference copy:** <https://www.bhagavadgitam.com/translations/The-Bhagavad-Gita-Translation-by-Shri-Purohit-Swami.pdf>

### Kashinath Trimbak Telang (1882) — fallback

- **Work:** *The Bhagavadgîtâ, with the Sanatsugâtîya and the Anugîtâ*, Sacred Books of the East, Vol. 8
  (Oxford, 1882).
- **Translator:** Kashinath Trimbak Telang (1850–1893).
- **Licence:** Public domain.
- **Coverage:** only the seven verses that Purohit Swami’s edition does not render separately:
  **4.33, 6.38, 8.1, 10.15, 12.3, 12.18 and 18.45**.
- **Editorial treatment:** spelling of names has been lightly normalised for consistency with the rest of the
  app; wording is unchanged.
- **Reference copy:** <https://archive.org/details/bhagavadgtwi00tela>

### What a translation is — and is not

Both translations are **devotional and interpretive renderings, not literal word-for-word glosses**. The app
labels them as such on every verse page, and never rewrites a translation to match a reflection. Sāra has
not produced its own translation.

## 3. Sāra editorial content (original, MIT)

The following were written originally for Sāra and are licensed under the MIT licence together with the
application code:

- **Chapter introductions** — `src/data/editorial/chapter-intros.json` (18 entries).
- **Modern reflections and “Living it today” practices** — `src/data/editorial/curations-en.json`
  (256 verses). Each entry is labelled “Modern reflection” / “Sāra editorial · not scripture” in the UI.
- **Theme names, descriptions, reading lenses and keyword dictionaries** — `src/data/themes.json`
  (12 themes). The keyword weights drive the deterministic guidance matcher and are published so anyone can
  inspect or challenge how matching works.
- **Full explanations (Level 3)** — `src/data/editorial/deep-en/chapter-02.json`,
  `chapter-03.json`, `chapter-04.json`, `chapter-12.json` and `chapter-15.json` (197 verses). Each is an original six-part study note: context of
  the verse, word-by-word meanings, deeper philosophical meaning, what Krishna is teaching, application in
  modern life, and reflection questions. They are stored separately from the short reflections and from the
  verse text; they never duplicate the Sanskrit or the published translation. See “Full explanations:
  method and coverage” below.
- **Theme badges shown on verses** are derived from each curation’s theme list, not from the translations.

Editorial content is **one contemporary reading** offered for reflection. It is not scripture, not a
translation, not the words of any traditional commentator, and not medical, psychological, legal or financial
advice.

### Verses without a reflection

256 of the 700 verses have a short reflection, including every verse of the five completed chapters (2, 3, 4,
12 and 15). Every other verse is displayed in full (Sanskrit, IAST and translation) with a plain statement that
no reflection has been written for it.

### Full explanations: method and coverage

- **What they are:** original Sāra editorial writing, labelled “Sāra editorial · not scripture” and “not a
  traditional commentary”. They are not the words of Krishna, Vyāsa, Śaṅkara, Rāmānuja, Madhva or any other
  traditional teacher, and they do not claim to represent one school’s commentary.
- **Method:** each explanation stays with the specific verse and its place in the dialogue; explains key
  Sanskrit terms in Devanagari and IAST; distinguishes what the verse does not mean; notes where major
  traditional readings differ; links only to substantive parallel teachings; offers realistic modern
  applications; and closes with 2–3 verse-specific questions. Nothing is padded, generated in bulk or copied
  from a published commentary, and passages are checked against the shipped translation and short reflection
  so that neither is repeated verbatim.
- **Source of the verse text:** the Sanskrit, IAST and English translation referred to by an explanation are
  the ones already shipped in `src/data/chapters/` (see sections 1 and 2 above), with their existing
  attribution. Explanations add no new Sanskrit text and no new translation.
- **Current coverage (computed from the files, not typed by hand):** **197 of 700 verses** have a complete
  full explanation — all 72 verses of Chapter 2, all 43 verses of Chapter 3, all 42 verses of Chapter 4,
  all 20 verses of Chapter 12, and all 20 verses of Chapter 15. **503 verses await one**; they keep their quick meaning and short reflection
  (where written) and show a clear "Full explanation not yet available" note rather than placeholder sections.
- **How coverage stays honest:** `npm run coverage` reads the actual files and regenerates
  `src/data/editorial/deep-manifest.json`; `npm run validate:data` fails if the manifest drifts or if any
  entry is missing required fields. `/about#coverage` and every missing-explanation note derive their numbers
  from that manifest and the curations at runtime.
- **Licence:** MIT, together with the rest of Sāra’s original editorial writing and code.
- **Language:** explanations are written for the English locale (`en`). The folder layout (`deep-<locale>/`)
  allows other languages to be added later without changing the verse records.

## 4. Software and assets

| Item | Source | Licence |
| --- | --- | --- |
| Application code, scripts, styles | Original to Sāra | MIT |
| Logo, hero illustration, icons, OG image | Original to Sāra | MIT |
| [React](https://react.dev), [React Router](https://reactrouter.com), [Vite](https://vite.dev), [Tailwind CSS](https://tailwindcss.com), [lucide-react](https://lucide.dev) | Their respective projects | MIT / ISC (lucide) |
| **Fraunces** (variable) | Undercase Type / Google Fonts, via `@fontsource-variable/fraunces` | SIL Open Font License 1.1 |
| **DM Sans** (variable) | Colophon Foundry / Google Fonts, via `@fontsource-variable/dm-sans` | SIL Open Font License 1.1 |
| **Tiro Devanagari Sanskrit** | Tiro Typeworks, via `@fontsource/tiro-devanagari-sanskrit` | SIL Open Font License 1.1 |

Fonts are self-hosted through Fontsource; no external font or script requests are made at runtime.

## 5. Licence summary

- **Code + original editorial content + original artwork:** MIT (see [`LICENSE`](./LICENSE)).
- **Sanskrit/IAST dataset (`src/data/chapters/*.json` Sanskrit & transliteration fields, and the
  corresponding fields in `verse-index.json`):** GPL-3.0, as distributed by
  `vedicscriptures/bhagavad-gita`.
- **English translations:** public domain (Purohit Swami 1935; Telang 1882).

If you reuse the data, keep both the GPL-3.0 notice for the Sanskrit dataset and the translator credits for
the English renderings. Sāra is not affiliated with or endorsed by any of the credited sources.
