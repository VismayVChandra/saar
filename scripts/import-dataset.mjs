#!/usr/bin/env node
/**
 * Import the verified Bhagavad Gita source into the app's JSON data layer.
 *
 * Source: a local checkout of https://github.com/vedicscriptures/bhagavad-gita
 *   git clone --depth 1 https://github.com/vedicscriptures/bhagavad-gita .dataset-source
 *
 * Usage:
 *   node scripts/import-dataset.mjs --source .dataset-source/data
 *   (or set GITA_SOURCE_DIR)
 *
 * What it does
 *  - Reads every chapter/verse record from the source dataset.
 *  - Keeps Devanagari + IAST verbatim; attaches the public-domain English
 *    translation (Shri Purohit Swami, 1935), with a public-domain fallback
 *    (K. T. Telang, 1882) for the seven verses Purohit does not render.
 *  - Normalises chapter 13 to the 34-verse recension: the opening question
 *    (found in some editions) is kept separately as `openingQuestion`.
 *  - Merges authored chapter introductions from src/data/editorial/chapter-intros.json.
 *  - Builds src/data/verse-index.json (all 700 verses, lightweight) with
 *    curation metadata (themes, curated flag) derived from
 *    src/data/editorial/curations-en.json.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'src', 'data');

function arg(name) {
  const hit = process.argv.find((a) => a.startsWith(`--${name}=`));
  if (hit) return hit.slice(name.length + 3);
  const idx = process.argv.indexOf(`--${name}`);
  if (idx !== -1 && process.argv[idx + 1] && !process.argv[idx + 1].startsWith('--')) return process.argv[idx + 1];
  return undefined;
}

const SOURCE = path.resolve(ROOT, arg('source') || process.env.GITA_SOURCE_DIR || '.dataset-source/data');
if (!fs.existsSync(SOURCE)) {
  console.error(`\nSource dataset not found at: ${SOURCE}`);
  console.error('Clone it first:\n  git clone --depth 1 https://github.com/vedicscriptures/bhagavad-gita .dataset-source\n');
  process.exit(1);
}

const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const writeJson = (p, data) => {
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, JSON.stringify(data, null, 2) + '\n', 'utf8');
};

/** Public-domain fallback translations (K. T. Telang, 1882) for verses Purohit Swami does not render separately. */
const TELANG_FALLBACK = {
  '4.33': 'The sacrifice of knowledge, O terror of your foes! is superior to the sacrifice of wealth; for action, O son of Pṛthā! is wholly and entirely comprehended in knowledge.',
  '6.38': 'Does he, fallen from both paths, go to ruin like a broken cloud, being, O you of mighty arms! without support, and deluded on the path leading to the Brahman?',
  '8.1': 'What is that Brahman, what the Adhyātma, and what, O best of beings! is action? And what is called the Adhibhūta? And who is the Adhidaiva, and how in this body, O destroyer of Madhu? And how, too, are you to be known at the time of departure from this world by those who restrain their selves?',
  '10.15': 'You only know your self by your self, O best of beings! creator of all things! lord of all things! god of gods! lord of the universe!',
  '12.3': 'But those who, restraining the whole group of the senses, and with a mind at all times equable, meditate on the Indescribable, indestructible, unperceived principle which is all-pervading, unthinkable, indifferent, immovable, and constant, they, intent on the good of all beings, necessarily attain to me.',
  '12.18': 'He who is alike to friend and foe, as also in honour and dishonour, who is alike in cold and heat, pleasure and pain, who is free from attachments…',
  '18.45': 'Every man intent on his own respective duties obtains perfection. Listen now, how one intent on one’s own duty obtains perfection.',
};
const SPEAKER_IDS = {
  'धृतराष्ट्र': 'dhritarashtra',
  'सञ्जय': 'sanjaya',
  'अर्जुन': 'arjuna',
  'श्रीभगवान्': 'krishna',
};

/** Canonical verse counts (traditional 700-verse recension; chapter 13 has 34 verses). */
const CANONICAL_COUNTS = {
  1: 47, 2: 72, 3: 43, 4: 42, 5: 29, 6: 47, 7: 30, 8: 28, 9: 34,
  10: 42, 11: 55, 12: 20, 13: 34, 14: 27, 15: 20, 16: 24, 17: 28, 18: 78,
};

function cleanTranslation(raw) {
  return raw
    .replace(/^\s*\d+\.\d+\s+/, '')
    .replace(/\s+/g, ' ')
    .replace(/\s+([.,;:!?])/g, '$1')
    .trim();
}

function loadEditorial() {
  const intros = readJson(path.join(DATA_DIR, 'editorial', 'chapter-intros.json'));
  const introById = new Map(intros.map((c) => [c.id, c]));
  let curations = {};
  const curPath = path.join(DATA_DIR, 'editorial', 'curations-en.json');
  if (fs.existsSync(curPath)) curations = readJson(curPath).entries || {};
  return { introById, curations };
}

function main() {
  const { introById, curations } = loadEditorial();
  const chaptersDir = path.join(DATA_DIR, 'chapters');
  fs.mkdirSync(chaptersDir, { recursive: true });

  const index = [];
  const problems = [];
  let openingQuestion = null;

  for (let c = 1; c <= 18; c++) {
    const srcChapterDir = path.join(SOURCE, String(c));
    const intro = introById.get(c);
    if (!intro) {
      problems.push(`Missing editorial intro for chapter ${c}`);
      continue;
    }

    // Collect all non-colophon verse records, sorted numerically.
    const records = fs
      .readdirSync(srcChapterDir)
      .filter((name) => /^\d+$/.test(name))
      .map((name) => readJson(path.join(srcChapterDir, name, 'index.json')))
      .filter((rec) => rec.reference?.kind !== 'colophon')
      .sort((a, b) => a.verse - b.verse);

    // Normalise chapter 13 to the 34-verse recension: the first record is the
    // opening question (Arjuna uvāca), preserved separately.
    if (c === 13 && records[0]?.speaker === 'अर्जुन') {
      const q = records.shift();
      openingQuestion = {
        sa: q.slok,
        iast: q.iast,
        translation: cleanTranslation(q.purohit.et),
        sourceId: 'purohit',
        note: 'Opening question found in some editions of chapter 13. It precedes the 34 numbered verses of the traditional 700-verse recension.',
      };
    }

    const verses = records.map((rec, i) => {
      const verseNo = i + 1;
      const id = `${c}.${verseNo}`;
      const speaker = SPEAKER_IDS[rec.speaker?.trim()] || null;
      if (!speaker) problems.push(`${id}: unknown speaker "${rec.speaker}"`);

      let translation = cleanTranslation(rec.purohit?.et || '');
      let sourceId = 'purohit';
      const unusable = !translation || /did not comment/i.test(translation);
      if (unusable) {
        const fallback = TELANG_FALLBACK[id];
        if (!fallback) {
          problems.push(`${id}: missing translation and no fallback available`);
          translation = '';
        } else {
          translation = fallback;
          sourceId = 'telang';
        }
      } else if (TELANG_FALLBACK[id]) {
        // Purohit's edition folds these verses into neighbours; use the
        // verse-specific public-domain rendering for precision.
        translation = TELANG_FALLBACK[id];
        sourceId = 'telang';
      }

      return {
        id,
        chapter: c,
        verse: verseNo,
        speaker,
        sanskrit: rec.slok.trim(),
        transliteration: rec.iast.trim(),
        translations: {
          en: { text: translation, sourceId },
        },
      };
    });

    if (verses.length !== CANONICAL_COUNTS[c]) {
      problems.push(`Chapter ${c}: expected ${CANONICAL_COUNTS[c]} verses, found ${verses.length}`);
    }

    const chapter = {
      id: c,
      slug: intro.slug,
      title: intro.title,
      summary: intro.summary,
      verseCount: verses.length,
      ...(c === 13 && openingQuestion ? { openingQuestion } : {}),
      verses,
    };
    writeJson(path.join(chaptersDir, `chapter-${String(c).padStart(2, '0')}.json`), chapter);

    for (const v of verses) {
      const cur = curations[v.id];
      index.push({
        id: v.id,
        chapter: c,
        verse: v.verse,
        speaker: v.speaker,
        sanskrit: v.sanskrit,
        transliteration: v.transliteration,
        translation: v.translations.en.text,
        sourceId: v.translations.en.sourceId,
        curated: Boolean(cur),
        themes: cur?.themes ?? [],
      });
    }
  }

  const missingCurations = Object.keys(curations).filter((id) => !index.some((v) => v.id === id));
  if (missingCurations.length) problems.push(`Curations reference unknown verses: ${missingCurations.join(', ')}`);

  writeJson(path.join(DATA_DIR, 'verse-index.json'), {
    total: index.length,
    curatedCount: index.filter((v) => v.curated).length,
    verses: index,
  });

  console.log(`Imported ${index.length} verses across 18 chapters.`);
  console.log(`Curated verses (explanation + application + themes): ${index.filter((v) => v.curated).length}`);
  const fallbackUsed = index.filter((v) => v.sourceId === 'telang').map((v) => v.id);
  console.log(`Telang fallback used for: ${fallbackUsed.join(', ')}`);
  if (problems.length) {
    console.error('\nProblems:');
    for (const p of problems) console.error(' - ' + p);
    process.exit(1);
  }
  console.log('Import complete with no structural problems.');
}

main();
