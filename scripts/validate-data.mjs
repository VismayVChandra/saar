#!/usr/bin/env node
/**
 * Validate the Sāra Bhagavad Gita dataset.
 * Run: npm run validate:data
 *
 * Checks:
 *  - 18 chapters, canonical numbering, 700 verses in total
 *  - contiguous verse numbering and unique verse IDs
 *  - every verse has Devanagari, IAST transliteration and an English translation
 *  - translation source IDs are valid; known fallback verses are the only Telang entries
 *  - no duplicate translation texts
 *  - verse-index.json agrees with chapter files
 *  - themes: unique IDs/slugs, required fields, valid related themes, valid keyword weights
 *  - curations: valid verse IDs, valid theme IDs, non-empty explanation and application
 *  - chapter 13 opening question is present and chapter 13 has 34 numbered verses
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA = path.join(ROOT, 'src', 'data');
const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));

const CANONICAL_COUNTS = {
  1: 47, 2: 72, 3: 43, 4: 42, 5: 29, 6: 47, 7: 30, 8: 28, 9: 34,
  10: 42, 11: 55, 12: 20, 13: 34, 14: 27, 15: 20, 16: 24, 17: 28, 18: 78,
};
const EXPECTED_TOTAL = 700;
const EXPECTED_TELANG = ['4.33', '6.38', '8.1', '10.15', '12.3', '12.12', '18.45'].filter((x) => x !== '12.12').concat(['12.18']).sort();
const EXPECTED_THEME_IDS = [
  'fear-anxiety', 'anger', 'discipline', 'karma-duty', 'attachment', 'relationships',
  'knowledge', 'self-control', 'success-failure', 'purpose', 'patience', 'inner-peace',
];
const REQUIRED_THEME_FIELDS = ['id', 'slug', 'name', 'nameSa', 'nameIast', 'icon', 'accent', 'tagline', 'description', 'lens', 'keywords', 'related'];

const errors = [];
const warnings = [];
const err = (m) => errors.push(m);
const warn = (m) => warnings.push(m);

// ---------- load ----------
const themes = readJson(path.join(DATA, 'themes.json'));
const sources = readJson(path.join(DATA, 'sources.json'));
const speakers = readJson(path.join(DATA, 'speakers.json'));
const index = readJson(path.join(DATA, 'verse-index.json'));
const curationsFile = readJson(path.join(DATA, 'editorial', 'curations-en.json'));
const curations = curationsFile.entries || {};
const chapterIntros = readJson(path.join(DATA, 'editorial', 'chapter-intros.json'));

const themeById = new Map(themes.map((t) => [t.id, t]));
const sourceIds = new Set(Object.keys(sources.translations || {}));
const speakerIds = new Set(Object.keys(speakers));
const devanagari = /[\u0900-\u097F]/;

// ---------- themes ----------
if (themes.length !== 12) err(`Expected 12 themes, found ${themes.length}`);
const slugs = new Set();
const keywordSeen = new Map();
for (const t of themes) {
  for (const f of REQUIRED_THEME_FIELDS) {
    if (t[f] === undefined || t[f] === null || t[f] === '') err(`Theme "${t.id || '?'}" is missing field "${f}"`);
  }
  if (t.slug) {
    if (slugs.has(t.slug)) err(`Duplicate theme slug: ${t.slug}`);
    slugs.add(t.slug);
  }
  if (t.id && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(t.id)) err(`Theme id not URL-safe: ${t.id}`);
  if (!Array.isArray(t.keywords) || t.keywords.length < 10) err(`Theme "${t.id}" needs at least 10 keywords`);
  const seen = new Set();
  for (const kw of t.keywords || []) {
    if (!Array.isArray(kw) || kw.length !== 2) { err(`Theme "${t.id}" has malformed keyword entry`); continue; }
    const [term, weight] = kw;
    if (typeof term !== 'string' || !term.trim()) err(`Theme "${t.id}" has an empty keyword`);
    if (typeof weight !== 'number' || !(weight > 0) || weight > 5) err(`Theme "${t.id}" keyword "${term}" has invalid weight`);
    if (term !== term.toLowerCase().trim()) warn(`Theme "${t.id}" keyword "${term}" is not normalised (lowercase, trimmed)`);
    if (seen.has(term)) err(`Theme "${t.id}" has duplicate keyword "${term}"`);
    seen.add(term);
    if (!keywordSeen.has(term)) keywordSeen.set(term, []);
    keywordSeen.get(term).push(t.id);
  }
  for (const rel of t.related || []) {
    if (!themeById.has(rel)) err(`Theme "${t.id}" references unknown related theme "${rel}"`);
    if (rel === t.id) err(`Theme "${t.id}" lists itself as related`);
  }
  if (!Array.isArray(t.related) || t.related.length < 2) err(`Theme "${t.id}" should have at least 2 related themes`);
}
for (const id of EXPECTED_THEME_IDS) if (!themeById.has(id)) err(`Missing required theme "${id}"`);
// Shared keywords across themes are intentional (a phrase like "fear of failure" should
// score for both fear-anxiety and success-failure), so they are reported as info only.
let sharedKeywordCount = 0;
for (const ids of keywordSeen.values()) if (ids.length > 1) sharedKeywordCount++;

// ---------- chapters + verses ----------
const allVerses = [];
const seenIds = new Set();
const storedIntros = chapterIntros;

for (let c = 1; c <= 18; c++) {
  const file = path.join(DATA, 'chapters', `chapter-${String(c).padStart(2, '0')}.json`);
  if (!fs.existsSync(file)) { err(`Missing chapter file: chapter-${String(c).padStart(2, '0')}.json`); continue; }
  let ch;
  try { ch = readJson(file); } catch (e) { err(`Chapter ${c} JSON is invalid: ${e.message}`); continue; }

  if (ch.id !== c) err(`Chapter ${c}: id is ${ch.id}`);
  if (!ch.slug || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(ch.slug)) err(`Chapter ${c}: invalid slug "${ch.slug}"`);
  for (const key of ['sa', 'iast', 'en']) if (!ch.title?.[key]) err(`Chapter ${c}: missing title.${key}`);
  if (!ch.summary?.en || ch.summary.en.length < 100) err(`Chapter ${c}: summary.en is missing or too short`);
  const intro = storedIntros.find((x) => x.id === c);
  if (!intro) err(`Editorial intros: chapter ${c} missing`);
  else if (intro.slug !== ch.slug || intro.summary?.en !== ch.summary?.en) err(`Chapter ${c}: generated file differs from editorial source (re-run import)`);
  if (!Array.isArray(ch.verses)) { err(`Chapter ${c}: verses is not an array`); continue; }
  if (ch.verseCount !== ch.verses.length) err(`Chapter ${c}: verseCount (${ch.verseCount}) does not match verses length (${ch.verses.length})`);
  if (ch.verses.length !== CANONICAL_COUNTS[c]) err(`Chapter ${c}: expected ${CANONICAL_COUNTS[c]} verses, found ${ch.verses.length}`);

  if (c === 13) {
    const q = ch.openingQuestion;
    if (!q) err('Chapter 13: opening question (openingQuestion) is missing');
    else {
      for (const key of ['sa', 'iast', 'translation']) if (!q[key]) err(`Chapter 13 openingQuestion: missing ${key}`);
      if (!devanagari.test(q.sa || '')) err('Chapter 13 openingQuestion: sa is not Devanagari');
    }
  } else if (ch.openingQuestion) {
    warn(`Chapter ${c} has an unexpected openingQuestion`);
  }

  ch.verses.forEach((v, i) => {
    const expectedNo = i + 1;
    const expectedId = `${c}.${expectedNo}`;
    if (v.verse !== expectedNo) err(`${expectedId}: verse number is ${v.verse} (expected ${expectedNo})`);
    if (v.chapter !== c) err(`${expectedId}: chapter is ${v.chapter}`);
    if (v.id !== expectedId) err(`Verse at chapter ${c} position ${expectedNo}: id is "${v.id}" (expected "${expectedId}")`);
    if (seenIds.has(v.id)) err(`Duplicate verse id: ${v.id}`);
    seenIds.add(v.id);
    if (!v.speaker || !speakerIds.has(v.speaker)) err(`${v.id}: invalid speaker "${v.speaker}"`);
    if (!v.sanskrit || typeof v.sanskrit !== 'string') err(`${v.id}: missing Sanskrit`);
    else if (!devanagari.test(v.sanskrit)) err(`${v.id}: Sanskrit does not contain Devanagari characters`);
    else if (/[A-Za-z]{4,}/.test(v.sanskrit)) err(`${v.id}: Sanskrit contains Latin text`);
    if (!v.transliteration || typeof v.transliteration !== 'string' || v.transliteration.length < 12) err(`${v.id}: missing transliteration`);
    else if (devanagari.test(v.transliteration)) err(`${v.id}: transliteration contains Devanagari`);
    const tr = v.translations?.en;
    if (!tr || !tr.text || typeof tr.text !== 'string' || tr.text.trim().length < 8) err(`${v.id}: missing English translation`);
    else {
      if (/did not comment|not available|TODO|lorem ipsum/i.test(tr.text)) err(`${v.id}: placeholder translation text`);
      if (/^\d+\.\d+\s+/.test(tr.text)) err(`${v.id}: translation still starts with a verse number prefix`);
      if (devanagari.test(tr.text)) err(`${v.id}: English translation contains Devanagari`);
    }
    if (!tr?.sourceId || !sourceIds.has(tr.sourceId)) err(`${v.id}: invalid translation sourceId "${tr?.sourceId}"`);
    allVerses.push({ ...v, _file: file });
  });
}

const total = allVerses.length;
if (total !== EXPECTED_TOTAL) err(`Expected ${EXPECTED_TOTAL} verses in total, found ${total}`);

// IDs must be exactly the canonical set
for (let c = 1; c <= 18; c++) {
  for (let v = 1; v <= CANONICAL_COUNTS[c]; v++) {
    if (!seenIds.has(`${c}.${v}`)) err(`Missing verse: ${c}.${v}`);
  }
}

// Translation duplicates
const textToIds = new Map();
for (const v of allVerses) {
  const t = v.translations?.en?.text || '';
  if (!textToIds.has(t)) textToIds.set(t, []);
  textToIds.get(t).push(v.id);
}
for (const [t, ids] of textToIds) if (ids.length > 1 && t) err(`Duplicate translation text for verses: ${ids.join(', ')}`);

// Telang fallback set
const telangIds = allVerses.filter((v) => v.translations?.en?.sourceId === 'telang').map((v) => v.id).sort();
if (JSON.stringify(telangIds) !== JSON.stringify(EXPECTED_TELANG)) {
  err(`Telang fallback verses mismatch. Expected [${EXPECTED_TELANG.join(', ')}], found [${telangIds.join(', ')}]`);
}

// ---------- curations ----------
const curatedCounts = {};
let curatedTotal = 0;
const curatedIds = new Set();
for (const [id, entry] of Object.entries(curations)) {
  if (!seenIds.has(id)) err(`Curation references unknown verse: ${id}`);
  curatedIds.add(id);
  curatedTotal++;
  if (typeof entry.explanation !== 'string' || entry.explanation.trim().length < 40) err(`Curation ${id}: explanation is missing or too short`);
  if (typeof entry.application !== 'string' || entry.application.trim().length < 30) err(`Curation ${id}: application is missing or too short`);
  if (/lorem|todo|placeholder/i.test(entry.explanation + entry.application)) err(`Curation ${id}: placeholder text found`);
  if (!Array.isArray(entry.themes) || entry.themes.length === 0) { err(`Curation ${id}: no themes`); continue; }
  if (entry.themes.length > 5) err(`Curation ${id}: too many themes (${entry.themes.length})`);
  if (new Set(entry.themes).size !== entry.themes.length) err(`Curation ${id}: duplicate themes`);
  entry.themes.forEach((t, i) => {
    if (!themeById.has(t)) err(`Curation ${id}: unknown theme "${t}"`);
    curatedCounts[t] = (curatedCounts[t] || 0) + 1;
    if (i === 0) curatedCounts[`primary:${t}`] = (curatedCounts[`primary:${t}`] || 0) + 1;
  });
}
for (const t of EXPECTED_THEME_IDS) {
  if ((curatedCounts[t] || 0) < 8) err(`Theme "${t}" has only ${curatedCounts[t] || 0} curated verses (minimum 8)`);
  if ((curatedCounts[`primary:${t}`] || 0) < 2) err(`Theme "${t}" has only ${curatedCounts[`primary:${t}`] || 0} primary verses (minimum 2)`);
}

// ---------- deep explanations (Level 3) ----------
// Stored per locale in src/data/editorial/deep-<locale>/chapter-XX.json, keyed
// by verse id. Independent of curations: a verse may have either, both or
// neither. Every number in the coverage report below is derived from the files.
const DEEP_MIN_LENGTHS = {
  context: 120,
  deeperMeaning: 300,
  krishnaTeaching: 150,
  everydayApplication: 150,
};
const DEEP_FIELDS = ['context', 'deeperMeaning', 'krishnaTeaching', 'everydayApplication'];
const DEEP_PLACEHOLDER = /lorem ipsum|\bTODO\b|\bTBD\b|placeholder|coming soon|to be written/i;
const deepLocales = fs.existsSync(path.join(DATA, 'editorial'))
  ? fs
      .readdirSync(path.join(DATA, 'editorial'), { withFileTypes: true })
      .filter((d) => d.isDirectory() && /^deep-[a-z]{2,3}(-[a-z0-9]+)?$/.test(d.name))
      .map((d) => d.name.replace(/^deep-/, ''))
      .sort()
  : [];
/** locale → chapter (number) → verse numbers with a deep explanation */
const deepByLocale = {};
const deepEntries = [];
const deepCountsByChapter = {};

for (const locale of deepLocales) {
  const dir = path.join(DATA, 'editorial', `deep-${locale}`);
  const files = fs
    .readdirSync(dir)
    .filter((f) => /^chapter-\d{2}\.json$/.test(f))
    .sort();
  const chapterMap = {};
  for (const file of files) {
    const chapter = Number(file.slice('chapter-'.length, 'chapter-'.length + 2));
    const label = `deep-${locale}/${file}`;
    let doc;
    try {
      doc = readJson(path.join(dir, file));
    } catch (e) {
      err(`${label}: invalid JSON (${e.message})`);
      continue;
    }
    if (doc.locale !== locale) err(`${label}: locale is "${doc.locale}", expected "${locale}"`);
    if (doc.chapter !== chapter) err(`${label}: chapter is ${doc.chapter}, expected ${chapter}`);
    if (chapter < 1 || chapter > 18) { err(`${label}: chapter out of range`); continue; }
    if (!doc.entries || typeof doc.entries !== 'object' || Array.isArray(doc.entries)) {
      err(`${label}: entries object is missing`);
      continue;
    }
    const numbers = new Set();
    for (const [id, entry] of Object.entries(doc.entries)) {
      const m = /^(\d{1,2})\.(\d{1,3})$/.exec(id);
      if (!m) { err(`${label}: invalid verse id "${id}"`); continue; }
      if (Number(m[1]) !== chapter) { err(`${label}: entry ${id} belongs to chapter ${m[1]}, not ${chapter}`); continue; }
      if (!seenIds.has(id)) { err(`${label}: entry ${id} is not a verse in the text`); continue; }
      if (numbers.has(Number(m[2]))) err(`${label}: duplicate entry for verse ${id}`);
      numbers.add(Number(m[2]));
      if (!entry || typeof entry !== 'object' || Array.isArray(entry)) { err(`${label}: entry ${id} is not an object`); continue; }

      // Required prose fields: present, non-trivial and free of placeholder text.
      for (const [field, min] of Object.entries(DEEP_MIN_LENGTHS)) {
        const value = entry[field];
        if (typeof value !== 'string' || value.trim().length < min) {
          err(`${label}: ${id}: "${field}" must be text of at least ${min} characters`);
        } else if (DEEP_PLACEHOLDER.test(value)) {
          err(`${label}: ${id}: "${field}" contains placeholder text`);
        }
      }

      // Word-by-word meanings: 3–12 genuinely explained Sanskrit terms.
      if (!Array.isArray(entry.wordMeanings) || entry.wordMeanings.length < 3 || entry.wordMeanings.length > 12) {
        err(`${label}: ${id}: wordMeanings must list 3–12 items`);
      } else {
        const terms = new Set();
        entry.wordMeanings.forEach((w, i) => {
          const at = `${label}: ${id}: wordMeanings[${i}]`;
          if (!w || typeof w !== 'object' || Array.isArray(w)) { err(`${at} is not an object`); return; }
          if (typeof w.term !== 'string' || !w.term.trim()) err(`${at}: term is missing`);
          else {
            if (!devanagari.test(w.term)) err(`${at}: term "${w.term}" is not Devanagari`);
            if (terms.has(w.term.trim())) err(`${at}: duplicate term "${w.term}"`);
            terms.add(w.term.trim());
          }
          if (typeof w.transliteration !== 'string' || w.transliteration.trim().length < 2) err(`${at}: transliteration is missing`);
          else if (devanagari.test(w.transliteration)) err(`${at}: transliteration contains Devanagari`);
          if (typeof w.meaning !== 'string' || w.meaning.trim().length < 2) err(`${at}: meaning is missing`);
          if (typeof w.significance !== 'string' || w.significance.trim().length < 25) err(`${at}: significance is missing or too short`);
          if (DEEP_PLACEHOLDER.test(Object.values(w).join(' '))) err(`${at}: placeholder text`);
        });
      }

      // Reflection questions: 2–4 actual questions.
      if (!Array.isArray(entry.reflectionQuestions) || entry.reflectionQuestions.length < 2 || entry.reflectionQuestions.length > 4) {
        err(`${label}: ${id}: reflectionQuestions must have 2–4 questions`);
      } else {
        entry.reflectionQuestions.forEach((q, i) => {
          if (typeof q !== 'string' || q.trim().length < 15) err(`${label}: ${id}: reflectionQuestions[${i}] is missing or too short`);
          else if (!q.trim().endsWith('?')) err(`${label}: ${id}: reflectionQuestions[${i}] should end with "?"`);
          else if (DEEP_PLACEHOLDER.test(q)) err(`${label}: ${id}: reflectionQuestions[${i}] contains placeholder text`);
        });
      }

      // Editorial integrity: never copy the published translation or repeat the
      // short reflection verbatim; detailed prose must be original writing.
      const sourceVerse = allVerses.find((x) => x.id === id);
      const translationText = sourceVerse?.translations?.en?.text?.trim();
      if (translationText && DEEP_FIELDS.some((f) => typeof entry[f] === 'string' && entry[f].trim() === translationText)) {
        err(`${label}: ${id}: deep explanation copies the published translation`);
      }
      const shortReflection = curations[id];
      if (shortReflection) {
        const shortTexts = [shortReflection.explanation.trim(), shortReflection.application.trim()];
        if (DEEP_FIELDS.some((f) => typeof entry[f] === 'string' && shortTexts.includes(entry[f].trim()))) {
          err(`${label}: ${id}: deep explanation repeats the short reflection verbatim`);
        }
      }
      deepEntries.push({ id, locale, entry });
    }
    chapterMap[chapter] = [...numbers].sort((a, b) => a - b);
  }
  deepByLocale[locale] = chapterMap;
  deepCountsByChapter[locale] = chapterMap;
}

// Repetition guard: the same substantial paragraph under two verses is almost
// always copy-paste, so it fails validation rather than padding the corpus.
for (const locale of deepLocales) {
  const seenText = new Map();
  for (const { id, locale: loc, entry } of deepEntries) {
    if (loc !== locale) continue;
    for (const field of DEEP_FIELDS) {
      const value = typeof entry[field] === 'string' ? entry[field].trim() : '';
      if (!value) continue;
      const key = `${field}\u0000${value}`;
      if (seenText.has(key)) err(`deep-${locale}: ${id}: "${field}" is identical to ${seenText.get(key)} — write verse-specific content`);
      else seenText.set(key, id);
    }
  }
}

// deep-manifest.json (written by `npm run coverage`) must agree with the files.
const deepManifestPath = path.join(DATA, 'editorial', 'deep-manifest.json');
const enDeep = deepByLocale.en ?? {};
const expectedManifestChapters = {};
for (const chapter of Object.keys(enDeep).map(Number).sort((a, b) => a - b)) {
  if (enDeep[chapter].length) expectedManifestChapters[String(chapter)] = enDeep[chapter];
}
if (!fs.existsSync(deepManifestPath)) {
  err('src/data/editorial/deep-manifest.json is missing — run `npm run coverage`');
} else {
  try {
    const manifest = readJson(deepManifestPath);
    if (manifest.locale !== 'en') err(`deep-manifest.json: locale is "${manifest.locale}", expected "en"`);
    if (JSON.stringify(manifest.chapters) !== JSON.stringify(expectedManifestChapters)) {
      err('deep-manifest.json is out of date — run `npm run coverage`');
    }
  } catch (e) {
    err(`deep-manifest.json is invalid: ${e.message}`);
  }
}

// ---------- verse index agreement ----------
if (!index || !Array.isArray(index.verses)) err('verse-index.json is malformed');
else {
  if (index.verses.length !== total) err(`verse-index.json has ${index.verses.length} entries, chapters have ${total}`);
  if (index.total !== total) err(`verse-index.json "total" is ${index.total}, expected ${total}`);
  if (index.curatedCount !== curatedTotal) err(`verse-index.json "curatedCount" is ${index.curatedCount}, expected ${curatedTotal}`);
  const indexIds = new Set();
  for (const iv of index.verses) {
    if (indexIds.has(iv.id)) err(`verse-index.json: duplicate id ${iv.id}`);
    indexIds.add(iv.id);
    const v = allVerses.find((x) => x.id === iv.id);
    if (!v) { err(`verse-index.json: unknown verse ${iv.id}`); continue; }
    if (iv.sanskrit !== v.sanskrit) err(`verse-index.json: Sanskrit mismatch for ${iv.id} (re-run import)`);
    if (iv.transliteration !== v.transliteration) err(`verse-index.json: transliteration mismatch for ${iv.id}`);
    if (iv.translation !== v.translations.en.text) err(`verse-index.json: translation mismatch for ${iv.id}`);
    if (iv.sourceId !== v.translations.en.sourceId) err(`verse-index.json: sourceId mismatch for ${iv.id}`);
    if (iv.chapter !== v.chapter || iv.verse !== v.verse) err(`verse-index.json: chapter/verse mismatch for ${iv.id}`);
    const cur = curations[iv.id];
    if (iv.curated !== Boolean(cur)) err(`verse-index.json: curated flag mismatch for ${iv.id} (re-run import)`);
    const expectedThemes = cur ? cur.themes : [];
    if (JSON.stringify(iv.themes) !== JSON.stringify(expectedThemes)) err(`verse-index.json: themes mismatch for ${iv.id} (re-run import)`);
  }
  if (index.verses.length && index.verses[0].id !== '1.1') warn('verse-index.json is not sorted by chapter/verse');
  for (let i = 1; i < index.verses.length; i++) {
    const p = index.verses[i - 1], n = index.verses[i];
    if (n.chapter < p.chapter || (n.chapter === p.chapter && n.verse <= p.verse)) { err(`verse-index.json out of order at ${n.id}`); break; }
  }
}

// ---------- sources / speakers ----------
for (const [sid, s] of Object.entries(sources.translations || {})) {
  for (const f of ['translator', 'work', 'year', 'license', 'note']) if (!s[f]) err(`sources.json: translation "${sid}" missing ${f}`);
}
for (const [sid, s] of Object.entries(speakers)) {
  for (const f of ['sa', 'iast', 'en']) if (!s[f]) err(`speakers.json: "${sid}" missing ${f}`);
}

// ---------- report ----------
const curatedPerChapter = {};
for (const id of curatedIds) {
  const c = Number(id.split('.')[0]);
  curatedPerChapter[c] = (curatedPerChapter[c] || 0) + 1;
}
console.log('─'.repeat(64));
console.log('Sāra · Bhagavad Gita dataset validation');
console.log('─'.repeat(64));
console.log(`Chapters:           18`);
console.log(`Verses:             ${total} (expected ${EXPECTED_TOTAL})  [${Object.values(CANONICAL_COUNTS).reduce((a, b) => a + b, 0)} canonical]`);
console.log(`Curated verses:     ${curatedTotal} across ${Object.keys(curatedPerChapter).length} chapters`);
console.log(`Themes:             ${themes.length}, keywords: ${keywordSeen.size} (${sharedKeywordCount} shared across themes)`);
console.log(`Translation sources: ${[...sourceIds].join(', ')} (Telang fallback: ${telangIds.join(', ')})`);
console.log('Curated verses per theme (total / primary):');
for (const t of EXPECTED_THEME_IDS) {
  console.log(`  ${t.padEnd(16)} ${String(curatedCounts[t] || 0).padStart(2)} / ${curatedCounts[`primary:${t}`] || 0}`);
}
// ---------- content coverage report (computed from the dataset) ----------
{
  let deepTotal = 0;
  for (const nums of Object.values(enDeep)) deepTotal += nums.length;
  const pct = (n) => `${((n / total) * 100).toFixed(1)}%`;
  console.log('\nContent coverage (en) — calculated from the dataset:');
  console.log(`  Total verses:                 ${total}`);
  console.log(`  With short reflection:        ${curatedTotal} (${pct(curatedTotal)})`);
  console.log(`  With full explanation:        ${deepTotal} (${pct(deepTotal)})`);
  console.log(`  Awaiting full explanation:    ${total - deepTotal} (${pct(total - deepTotal)})`);
  const parts = [];
  for (let c = 1; c <= 18; c++) {
    const have = (enDeep[c] ?? []).length;
    if (have === 0) continue;
    parts.push(`Chapter ${c}: ${have}/${CANONICAL_COUNTS[c]}${have === CANONICAL_COUNTS[c] ? ' complete' : ''}`);
  }
  console.log(`  Full explanations by chapter: ${parts.length ? parts.join('; ') : 'none yet'}`);
  for (const locale of deepLocales) {
    if (locale === 'en') continue;
    let n = 0;
    for (const nums of Object.values(deepByLocale[locale] ?? {})) n += nums.length;
    console.log(`  Locale ${locale}:               ${n} full explanation(s)`);
  }
}

if (warnings.length) {
  console.log(`\nWarnings (${warnings.length}):`);
  for (const w of warnings) console.log('  • ' + w);
}
if (errors.length) {
  console.error(`\nErrors (${errors.length}):`);
  for (const e of errors) console.error('  ✗ ' + e);
  process.exit(1);
}
console.log(`\n✓ Dataset is valid. 0 errors, ${warnings.length} warning(s).`);
