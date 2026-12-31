#!/usr/bin/env node
/**
 * Content coverage report and deep-manifest generator.
 *
 * Run: npm run coverage   (or: node scripts/deep-coverage.mjs [--check])
 *
 * Every number is computed from the actual dataset files — nothing is typed in
 * by hand:
 *   - total verses          from src/data/verse-index.json
 *   - short reflections     from src/data/editorial/curations-en.json
 *   - full explanations     from src/data/editorial/deep-<locale>/chapter-*.json
 *
 * It also writes `src/data/editorial/deep-manifest.json`, the tiny index the app
 * uses to show availability and coverage without bundling the explanations. The
 * validator (`npm run validate:data`) fails if the manifest drifts from the
 * deep-explanation files. Pass `--check` to verify without writing.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA = path.join(ROOT, 'src', 'data');
const EDITORIAL = path.join(DATA, 'editorial');
const MANIFEST_PATH = path.join(EDITORIAL, 'deep-manifest.json');
const CHECK_ONLY = process.argv.includes('--check');

const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const pct = (part, whole) => (whole > 0 ? ((part / whole) * 100).toFixed(1) : '0.0');

const index = readJson(path.join(DATA, 'verse-index.json'));
const curations = readJson(path.join(EDITORIAL, 'curations-en.json')).entries ?? {};
const verseById = new Map(index.verses.map((v) => [v.id, v]));

const CANONICAL_COUNTS = {};
for (const v of index.verses) CANONICAL_COUNTS[v.chapter] = (CANONICAL_COUNTS[v.chapter] ?? 0) + 1;
const TOTAL = index.verses.length;

const problems = [];
const curationsByChapter = {};
for (const id of Object.keys(curations)) {
  const v = verseById.get(id);
  if (!v) { problems.push(`Curation references unknown verse: ${id}`); continue; }
  curationsByChapter[v.chapter] = (curationsByChapter[v.chapter] ?? 0) + 1;
}

// Discover deep-<locale> directories (e.g. deep-en).
const locales = fs.existsSync(EDITORIAL)
  ? fs
      .readdirSync(EDITORIAL, { withFileTypes: true })
      .filter((d) => d.isDirectory() && /^deep-[a-z]{2,3}(-[a-z0-9]+)?$/.test(d.name))
      .map((d) => d.name.replace(/^deep-/, ''))
      .sort()
  : [];

/** locale → { chapter → sorted verse numbers } */
const coverage = {};
for (const locale of locales) {
  const dir = path.join(EDITORIAL, `deep-${locale}`);
  const chapterMap = {};
  const files = fs
    .readdirSync(dir)
    .filter((f) => /^chapter-\d{2}\.json$/.test(f))
    .sort();
  for (const file of files) {
    const chapter = Number(file.slice('chapter-'.length, 'chapter-'.length + 2));
    let doc;
    try {
      doc = readJson(path.join(dir, file));
    } catch (e) {
      problems.push(`deep-${locale}/${file}: invalid JSON (${e.message})`);
      continue;
    }
    if (doc.locale !== locale) problems.push(`deep-${locale}/${file}: locale is "${doc.locale}", expected "${locale}"`);
    if (doc.chapter !== chapter) problems.push(`deep-${locale}/${file}: chapter is ${doc.chapter}, expected ${chapter}`);
    if (!doc.entries || typeof doc.entries !== 'object' || Array.isArray(doc.entries)) {
      problems.push(`deep-${locale}/${file}: entries object is missing`);
      continue;
    }
    const numbers = new Set();
    for (const id of Object.keys(doc.entries)) {
      const m = /^(\d{1,2})\.(\d{1,3})$/.exec(id);
      if (!m) { problems.push(`deep-${locale}/${file}: invalid verse id "${id}"`); continue; }
      const verse = verseById.get(id);
      if (!verse) { problems.push(`deep-${locale}/${file}: entry ${id} is not a verse in the text`); continue; }
      if (verse.chapter !== chapter) { problems.push(`deep-${locale}/${file}: entry ${id} belongs to another chapter`); continue; }
      numbers.add(verse.verse);
    }
    const existing = chapterMap[chapter] ?? [];
    chapterMap[chapter] = [...new Set([...existing, ...numbers])].sort((a, b) => a - b);
  }
  coverage[locale] = chapterMap;
}

if (problems.length) {
  console.error('Cannot compute coverage — the deep-explanation files have problems:');
  for (const p of problems) console.error('  ✗ ' + p);
  process.exit(1);
}

// Printed report (English is the shipped locale; other locales are listed too).
const en = coverage.en ?? {};
let detailedTotal = 0;
for (const nums of Object.values(en)) detailedTotal += nums.length;

console.log('Sāra · content coverage');
console.log('─'.repeat(64));
console.log(`Total verses:                  ${TOTAL}`);
console.log(`With short reflection:         ${Object.keys(curations).length} (${pct(Object.keys(curations).length, TOTAL)}%)`);
console.log(`With full explanation:         ${detailedTotal} (${pct(detailedTotal, TOTAL)}%)`);
console.log(`Awaiting full explanation:     ${TOTAL - detailedTotal} (${pct(TOTAL - detailedTotal, TOTAL)}%)`);
console.log('');
console.log('Chapter   Verses   Short reflections   Full explanations');
for (let c = 1; c <= 18; c++) {
  const have = (en[c] ?? []).length;
  const refl = curationsByChapter[c] ?? 0;
  const mark = have === CANONICAL_COUNTS[c] ? '  ✓ complete' : have > 0 ? '  · in progress' : '';
  console.log(
    `  ${String(c).padStart(2, '0')}       ${String(CANONICAL_COUNTS[c]).padStart(2)}            ${String(refl).padStart(2)}                  ${String(have).padStart(2)}${mark}`,
  );
}
for (const locale of locales) {
  if (locale === 'en') continue;
  const map = coverage[locale] ?? {};
  let count = 0;
  for (const nums of Object.values(map)) count += nums.length;
  console.log(`\nLocale ${locale}: ${count} full explanations`);
}

// Manifest for the default locale (kept in sync with the validator).
const chapters = {};
for (const chapter of Object.keys(en).map(Number).sort((a, b) => a - b)) {
  if (en[chapter].length) chapters[String(chapter)] = en[chapter];
}
const manifest = { locale: 'en', chapters };
const nextText = JSON.stringify(manifest, null, 2) + '\n';
const previousText = fs.existsSync(MANIFEST_PATH) ? fs.readFileSync(MANIFEST_PATH, 'utf8') : null;

if (CHECK_ONLY) {
  if (previousText !== nextText) {
    console.error('\n✗ deep-manifest.json is out of date — run `npm run coverage`.');
    process.exit(1);
  }
  console.log('\n✓ deep-manifest.json matches the deep-explanation files.');
} else {
  fs.writeFileSync(MANIFEST_PATH, nextText, 'utf8');
  console.log(
    previousText === nextText
      ? '\n✓ deep-manifest.json is already up to date.'
      : '\n✓ deep-manifest.json updated.',
  );
}
