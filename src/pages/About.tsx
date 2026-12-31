import { Link } from 'react-router-dom';
import {
  BookOpen,
  Compass,
  ExternalLink,
  Feather,
  HeartHandshake,
  Layers,
  Scale,
  Shield,
} from 'lucide-react';
import { Ornament } from '../components/Ornament';
import { SafetyCard } from '../components/SafetyCard';
import {
  TELANG_FALLBACK_IDS,
  TOTAL_VERSES,
  curatedVerseIds,
  sources,
  themes,
} from '../services/data';
import { getCoverageStats } from '../services/deepContent';
import { pageTitle, usePageMeta } from '../hooks/usePageMeta';
import { btn, chip, codeInline, proseLink } from '../lib/styles';

const ABOUT_DESCRIPTION =
  'About Sāra, a quiet companion to the Bhagavad Gita: how its deterministic guidance works, the sources and licences behind the text, how translations differ from modern reflections, privacy, and where to find support.';

const PAGE_LINKS = [
  { href: '#what-is-sara', label: 'What Sāra is' },
  { href: '#how-guidance-works', label: 'How guidance works' },
  { href: '#translation-and-reflection', label: 'Translation vs reflection' },
  { href: '#coverage', label: 'Content coverage' },
  { href: '#sources', label: 'Sources & attribution' },
  { href: '#privacy', label: 'Privacy' },
  { href: '#disclaimer', label: 'Disclaimer & support' },
];

function SectionHeading({
  eyebrow,
  title,
  id,
}: {
  eyebrow: string;
  title: string;
  id: string;
}) {
  return (
    <div className="max-w-2xl">
      <p className="small-caps text-accent">{eyebrow}</p>
      <h2 id={id} className="mt-2 text-[1.75rem] font-semibold leading-tight tracking-tight text-ink sm:text-[2rem]">
        {title}
      </h2>
    </div>
  );
}

const STORAGE_KEYS: Array<{ key: string; where: string; what: string }> = [
  { key: 'sara:bookmarks:v1', where: 'localStorage', what: 'Verse IDs you have bookmarked, e.g. ["2.47"].' },
  { key: 'sara:progress:v1', where: 'localStorage', what: 'Verse IDs you have opened, plus the last verse and time.' },
  { key: 'sara:prefs:v1', where: 'localStorage', what: 'Colour theme (light, dark or system) and optional focus theme.' },
  { key: 'sara:recent-draws:v1', where: 'sessionStorage', what: 'Verses already drawn this browser session; cleared when the tab closes.' },
];

export default function About() {
  usePageMeta(pageTitle('About & Sources'), ABOUT_DESCRIPTION);

  const purohit = sources.translations.purohit;
  const telang = sources.translations.telang;
  const fallbackList =
    TELANG_FALLBACK_IDS.length > 1
      ? `${TELANG_FALLBACK_IDS.slice(0, -1).join(', ')} and ${TELANG_FALLBACK_IDS[TELANG_FALLBACK_IDS.length - 1]}`
      : TELANG_FALLBACK_IDS.join('');
  const keywordCount = themes.reduce((total, theme) => total + theme.keywords.length, 0);
  // Computed at runtime from the dataset files; nothing here is typed in by hand.
  const coverage = getCoverageStats();

  return (
    <div className="mx-auto max-w-4xl px-5 py-10 sm:px-8 sm:py-14">
      {/* Header */}
      <header className="max-w-3xl">
        <p className="small-caps text-accent">About</p>
        <h1 className="mt-3 text-[2.15rem] font-semibold leading-[1.08] tracking-tight text-ink sm:text-5xl">
          A quiet companion to the Bhagavad Gita
        </h1>
        <p className="mt-4 text-[1.05rem] leading-relaxed text-ink-soft">
          <span lang="sa" className="font-sa text-gold">
            सार
          </span>{' '}
          — <em>sāra</em> — means <em>essence</em>. Sāra exists to help you meet the Gita&rsquo;s own words
          without noise: no feed, no chatbot, no account, no advertising. Just the text, a transparent way to
          find your way into it, and a few quiet tools for keeping what stays with you.
        </p>
        <Ornament className="mt-7" />
      </header>

      {/* On this page */}
      <nav aria-label="On this page" className="mt-7 flex flex-wrap gap-2">
        {PAGE_LINKS.map((link) => (
          <a key={link.href} href={link.href} className={chip}>
            {link.label}
          </a>
        ))}
      </nav>

      <div className="mt-12 space-y-14">
        {/* What Sāra is */}
        <section id="what-is-sara" aria-labelledby="what-is-sara-heading" className="scroll-mt-24">
          <SectionHeading eyebrow="01" title="What Sāra is — and what it isn't" id="what-is-sara-heading" />
          <div className="mt-5 max-w-3xl space-y-4 text-[0.98rem] leading-[1.8] text-ink-soft">
            <p>
              Sāra is a free, installable web app for reading the Bhagavad Gita and finding verses that speak
              to a situation you are facing. It contains all {TOTAL_VERSES} verses of the traditional
              seven-hundred-verse recension across eighteen chapters: the Sanskrit in Devanagari, its IAST
              transliteration, a public-domain English translation with the translator named on every verse,
              and {curatedVerseIds.length} verses with an original modern reflection and a practical
              suggestion. A growing set of {coverage.detailedExplanations} verses also has a longer study
              explanation, added one chapter at a time; every other verse says plainly that it is still
              awaited.
            </p>
            <p>
              It is deliberately <strong className="font-semibold text-ink">not</strong> a chatbot, not a
              guru, and not a replacement for a teacher, a therapist or your own judgement. It does not use
              a large language model, does not generate new scripture or commentary, and does not send your
              questions anywhere. When Sāra says &ldquo;you mentioned &lsquo;scared&rsquo;, which points to
              Fear &amp; Anxiety&rdquo;, that sentence is constructed by ordinary deterministic code from a
              list of words you can inspect in the open-source repository.
            </p>
            <div className="grid gap-3 sm:grid-cols-3">
              {[
                { icon: Scale, title: 'No AI', body: 'Keyword scoring and fixed editorial writing only.' },
                { icon: Shield, title: 'No accounts', body: 'Nothing to sign up for; nothing leaves your browser.' },
                { icon: HeartHandshake, title: 'No ads or tracking', body: 'No analytics, no cookies, no third-party scripts.' },
              ].map(({ icon: Icon, title, body }) => (
                <div key={title} className="rounded-2xl border border-line bg-surface/60 p-4">
                  <Icon className="h-4 w-4 text-accent" strokeWidth={1.8} aria-hidden="true" />
                  <p className="mt-2.5 text-sm font-semibold text-ink">{title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted">{body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How guidance works */}
        <section aria-labelledby="how-guidance-works-heading" className="scroll-mt-24">
          <div id="how-guidance-works" className="scroll-mt-24">
            <SectionHeading eyebrow="02" title="How guidance works" id="how-guidance-works-heading" />
            <div className="mt-5 max-w-3xl space-y-4 text-[0.98rem] leading-[1.8] text-ink-soft">
              <p>
                The guidance page compares what you write with twelve hand-written theme dictionaries
                covering {keywordCount} words and phrases — for example <em>fear</em>, <em>exam</em>,{' '}
                <em>jealous</em>, <em>debt</em>, <em>purpose</em> or <em>can&rsquo;t sleep</em>. Nothing is
                generated by a model and nothing is fetched from a server; the whole process runs in your
                browser in a few milliseconds.
              </p>
              <ol className="space-y-3">
                {[
                  'Your words are normalised: lower-cased, apostrophes removed, punctuation turned into spaces. Longer phrases count for more than single words, and repeated words add a little.',
                  'Each theme is scored from the keyword lists. A simple stemmer also catches common inflections such as “failing” for “fail”, at reduced weight.',
                  'Only the ' + curatedVerseIds.length + ' curated verses are ranked. A verse’s themes carry positional weights — primary 1.0, then 0.6, 0.4, 0.28 and so on — multiplied by each theme’s relative score. A word you used that also appears in the verse translation adds a very small bonus (at most 0.12).',
                  'If you have chosen a focus theme, it is boosted in your query results; if your words match no theme at all, verses from that theme are offered instead. Otherwise it receives a small share of the top score so it can still surface relevant verses.',
                  'The top six verses are returned, ranked deterministically. Exact ties go to the earlier verse. Each result explains which of your words pointed to which themes.',
                ].map((step, index) => (
                  <li key={index} className="flex gap-3.5">
                    <span className="font-display mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent-soft text-sm font-semibold text-accent">
                      {index + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
              <div className="rounded-2xl border border-line bg-surface/60 p-5">
                <p className="text-sm font-semibold text-ink">What this means in practice</p>
                <ul className="mt-2 space-y-2 text-sm leading-relaxed text-ink-soft">
                  <li>
                    <strong className="font-semibold text-ink">It is honest about its limits.</strong> A
                    keyword matcher does not understand meaning the way a person does. If your wording is
                    unusual, it can miss — and when nothing matches, it says so and suggests themes instead
                    of inventing an answer.
                  </li>
                  <li>
                    <strong className="font-semibold text-ink">It is repeatable.</strong> The same words with
                    the same focus theme always return the same verses, with no hidden personalisation.
                  </li>
                  <li>
                    <strong className="font-semibold text-ink">It pauses for safety.</strong> If your words
                    suggest you may be thinking of harming yourself, Sāra shows helplines and a message
                    instead of verses. It is not a crisis service, and it will never pretend to be one.
                  </li>
                </ul>
              </div>
              <p>
                <Link to="/guidance" className={proseLink}>
                  Try guidance for yourself
                </Link>{' '}
                or{' '}
                <Link to="/themes" className={proseLink}>
                  begin from one of the twelve themes
                </Link>
                .
              </p>
            </div>
          </div>
        </section>

        {/* Translation vs reflection */}
        <section aria-labelledby="translation-and-reflection-heading" className="scroll-mt-24">
          <div id="translation-and-reflection" className="scroll-mt-24">
            <SectionHeading
              eyebrow="03"
              title="Translation, transliteration and reflection — what is what"
              id="translation-and-reflection-heading"
            />
            <p className="mt-5 max-w-3xl text-[0.98rem] leading-[1.8] text-ink-soft">
              Every verse page keeps its sources clearly separated and labelled. Sāra never rewrites a
              translation to fit a reflection, and never presents a reflection as scripture.
            </p>
            <div className="mt-6 grid gap-4 md:grid-cols-3">
              <div className="card p-5">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-accent">
                  <Layers className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-lg font-semibold text-ink">Translation</h3>
                <p className="small-caps mt-1 text-muted">Historic · public domain</p>
                <p className="mt-3 text-sm leading-relaxed text-ink-soft">
                  A named translator&rsquo;s English rendering of the Sanskrit, published in 1935 or 1882.
                  These are devotional and sometimes interpretive renderings — <strong className="font-semibold text-ink">not</strong>{' '}
                  literal word-for-word glosses. The wording is quoted as published and the translator is
                  credited on every verse.
                </p>
              </div>
              <div className="card p-5">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gold-soft text-gold">
                  <BookOpen className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-lg font-semibold text-ink">Transliteration</h3>
                <p className="small-caps mt-1 text-muted">IAST · traditional text</p>
                <p className="mt-3 text-sm leading-relaxed text-ink-soft">
                  The Sanskrit written in the Latin alphabet with diacritics (IAST), so readers who do not
                  read Devanagari can sound out and recognise the original words. It is the same text as the
                  Devanagari above it, not a translation.
                </p>
              </div>
              <div className="card p-5">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-accent">
                  <Feather className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-lg font-semibold text-ink">Modern reflection</h3>
                <p className="small-caps mt-1 text-muted">Original editorial · not scripture</p>
                <p className="mt-3 text-sm leading-relaxed text-ink-soft">
                  Original writing by Sāra&rsquo;s editors — labelled{' '}
                  <strong className="font-semibold text-ink">&ldquo;Modern reflection&rdquo;</strong> and{' '}
                  <strong className="font-semibold text-ink">&ldquo;Living it today&rdquo;</strong> — offered
                  as one contemporary reading among many. It is not the translator&rsquo;s words, not a
                  literal gloss, and not authoritative teaching. Only {curatedVerseIds.length} of the{' '}
                  {TOTAL_VERSES} verses have one; the rest say plainly that none has been written.
                </p>
              </div>
            </div>
            <p className="mt-4 max-w-3xl text-[0.98rem] leading-[1.8] text-ink-soft">
              A verse page offers up to three levels: the <strong className="font-semibold text-ink">quick
              meaning</strong> (Sanskrit, transliteration and the public-domain translation), the{' '}
              <strong className="font-semibold text-ink">short reflection</strong> above, and — where one has
              been written — an expandable <strong className="font-semibold text-ink">full explanation</strong>{' '}
              with the verse&rsquo;s context in the dialogue, important words unpacked, the deeper
              philosophy, what Krishna is asking of Arjuna, a realistic application and a few questions to sit
              with. Full explanations are Sāra editorial writing: original study notes, not the words of any
              traditional commentator, and they say so where traditions differ.
            </p>
          </div>
        </section>

        {/* Content coverage */}
        <section aria-labelledby="coverage-heading" className="scroll-mt-24">
          <div id="coverage" className="scroll-mt-24">
            <SectionHeading eyebrow="04" title="Content coverage" id="coverage-heading" />
            <p className="mt-5 max-w-3xl text-[0.98rem] leading-[1.8] text-ink-soft">
              Editorial writing is added carefully rather than in bulk. The figures below are calculated
              from the actual dataset on every visit — never estimated or typed in by hand — so they show
              exactly what is complete and what is still awaited.
            </p>

            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { value: coverage.totalVerses, label: 'verses in the text', hint: '18 chapters' },
                {
                  value: coverage.shortReflections,
                  label: 'short reflections',
                  hint: `${coverage.reflectionPercent.toFixed(1)}% of verses`,
                },
                {
                  value: coverage.detailedExplanations,
                  label: 'full explanations',
                  hint: `${coverage.detailedPercent.toFixed(1)}% of verses`,
                },
                {
                  value: coverage.awaitingDetailed,
                  label: 'awaiting a full explanation',
                  hint: coverage.completeChapters.length
                    ? `Complete: chapter${coverage.completeChapters.length > 1 ? 's' : ''} ${coverage.completeChapters.join(', ')}`
                    : 'Added chapter by chapter',
                },
              ].map((stat) => (
                <div key={stat.label} className="rounded-2xl border border-line bg-surface/60 p-5">
                  <p className="font-display text-3xl font-semibold tabular-nums text-ink">{stat.value}</p>
                  <p className="mt-1 text-sm font-medium text-ink-soft">{stat.label}</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted">{stat.hint}</p>
                </div>
              ))}
            </div>

            <div className="mt-6 overflow-x-auto rounded-2xl border border-line bg-surface/60">
              <table className="w-full min-w-[34rem] text-left text-sm">
                <caption className="sr-only">
                  Short reflections and full explanations by chapter, calculated from the dataset
                </caption>
                <thead>
                  <tr className="border-b border-line text-[0.68rem] uppercase tracking-[0.12em] text-muted">
                    <th scope="col" className="px-4 py-3 font-semibold">Chapter</th>
                    <th scope="col" className="px-4 py-3 text-right font-semibold">Verses</th>
                    <th scope="col" className="px-4 py-3 text-right font-semibold">Short reflections</th>
                    <th scope="col" className="px-4 py-3 text-right font-semibold">Full explanations</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {coverage.chapters.map((row) => (
                    <tr key={row.chapter} className="align-middle">
                      <th scope="row" className="px-4 py-2.5 font-medium text-ink">
                        <Link
                          to={`/read/${row.chapter}`}
                          className="transition hover:text-accent"
                          aria-label={`Chapter ${row.chapter}`}
                        >
                          {row.chapter}
                        </Link>
                      </th>
                      <td className="px-4 py-2.5 text-right tabular-nums text-ink-soft">{row.total}</td>
                      <td className="px-4 py-2.5 text-right tabular-nums text-ink-soft">
                        {row.shortReflections}
                      </td>
                      <td className="px-4 py-2.5 text-right tabular-nums text-ink-soft">
                        {row.detailed}
                        <span className="text-muted">/{row.total}</span>
                      </td>
                      <td className="px-4 py-2.5">
                        {row.complete ? (
                          <span className="inline-flex items-center rounded-full bg-accent-soft px-2.5 py-1 text-xs font-semibold text-accent">
                            Complete
                          </span>
                        ) : row.detailed > 0 ? (
                          <span className="inline-flex items-center rounded-full bg-gold-soft px-2.5 py-1 text-xs font-semibold text-gold">
                            In progress
                          </span>
                        ) : (
                          <span className="text-xs text-muted">Awaiting</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-4 max-w-3xl text-sm leading-[1.8] text-ink-soft">
              &ldquo;Full explanation&rdquo; means all six sections are present for that verse: context,
              word-by-word meaning, deeper philosophy, Krishna&rsquo;s teaching, application in modern life
              and reflection questions. A chapter counts as complete only when every verse in it has one.
              There are no empty sections and no placeholder text — verses still awaiting an explanation
              keep their quick meaning and short reflection and show a clear note.
            </p>
          </div>
        </section>

        {/* Sources */}
        <section aria-labelledby="sources-heading" className="scroll-mt-24">
          <div id="sources" className="scroll-mt-24">
            <SectionHeading eyebrow="05" title="Sources & attribution" id="sources-heading" />
            <p className="mt-5 max-w-3xl text-[0.98rem] leading-[1.8] text-ink-soft">
              Sāra would not exist without the careful work of the translators, editors and open-source
              contributors credited below. Please honour their terms if you reuse anything from this app.
            </p>

            {/* Sanskrit source */}
            <div className="card mt-6 p-5 sm:p-6">
              <p className="small-caps text-accent">Sanskrit &amp; IAST source</p>
              <h3 className="mt-2 text-xl font-semibold text-ink">{sources.sanskrit.title}</h3>
              <p className="mt-1 text-sm text-ink-soft">
                {sources.sanskrit.author} · dataset by {sources.sanskrit.editor}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-ink-soft">{sources.sanskrit.note}</p>
              <dl className="mt-4 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-[8rem_1fr]">
                <dt className="font-semibold text-ink">Licence</dt>
                <dd className="text-ink-soft">{sources.sanskrit.license}</dd>
                <dt className="font-semibold text-ink">Repository</dt>
                <dd>
                  <a
                    href={sources.sanskrit.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${proseLink} inline-flex items-center gap-1 break-all`}
                  >
                    github.com/vedicscriptures/bhagavad-gita
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </a>
                </dd>
              </dl>
            </div>

            {/* Translations */}
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {[purohit, telang].filter(Boolean).map((translation) => (
                <div key={translation.id} className="card p-5 sm:p-6">
                  <p className="small-caps text-accent">English translation</p>
                  <h3 className="mt-2 text-lg font-semibold leading-snug text-ink">
                    {translation.translator}
                    <span className="block text-sm font-normal italic text-muted">
                      {translation.work} ({translation.year})
                    </span>
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-ink-soft">{translation.note}</p>
                  <p className="mt-3 text-xs leading-relaxed text-muted">
                    <span className="font-semibold text-ink-soft">Licence:</span> {translation.license}
                  </p>
                  <a
                    href={translation.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${proseLink} mt-3 inline-flex items-center gap-1 text-sm`}
                  >
                    {translation.id === 'purohit' ? 'View the 1935 edition' : 'View the 1882 edition'}
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              ))}
            </div>
            <p className="mt-4 max-w-3xl text-sm leading-[1.8] text-ink-soft">
              Verses {fallbackList} are translated by K. T. Telang (1882) because Shri Purohit
              Swami&rsquo;s 1935 edition does not render them separately. The remaining{' '}
              {TOTAL_VERSES - TELANG_FALLBACK_IDS.length} verses use Shri Purohit Swami&rsquo;s translation.
              Both are in the public domain.
            </p>

            {/* Recension */}
            <div className="mt-6 rounded-2xl border border-line bg-surface/60 p-5">
              <p className="text-sm font-semibold text-ink">A note on the text</p>
              <p className="mt-2 text-sm leading-[1.8] text-ink-soft">
                Sāra follows the traditional 700-verse recension of the Gita (chapter counts:{' '}
                47, 72, 43, 42, 29, 47, 30, 28, 34, 42, 55, 20, 34, 27, 20, 24, 28, 78). Chapter 13 is
                counted as 34 verses; the opening question in which Arjuna asks to know the field and the
                knower — printed as verse 1 in some editions — is shown separately at the top of that
                chapter and is not included in the 700. Devanagari and IAST are stored verbatim from the
                dataset, which keeps its own verse numbering in the closing colophon of chapter 13.
              </p>
            </div>

            {/* Editorial */}
            <div className="mt-4 rounded-2xl border border-line bg-surface/60 p-5">
              <p className="text-sm font-semibold text-ink">Editorial content and code</p>
              <p className="mt-2 text-sm leading-[1.8] text-ink-soft">
                Chapter introductions, theme descriptions and reading lenses, the keyword dictionaries, the{' '}
                {curatedVerseIds.length} modern reflections and practices, and the{' '}
                {coverage.detailedExplanations} full explanations were written originally for Sāra. They are
                licensed with the application code under the MIT licence. They are interpretive aids, not
                scripture, and should not be cited as translations or as the words of any traditional
                commentator.
              </p>
            </div>
          </div>
        </section>

        {/* Privacy */}
        <section aria-labelledby="privacy-heading" className="scroll-mt-24">
          <div id="privacy" className="scroll-mt-24">
            <SectionHeading eyebrow="06" title="Privacy" id="privacy-heading" />
            <div className="mt-5 max-w-3xl space-y-4 text-[0.98rem] leading-[1.8] text-ink-soft">
              <p>
                Sāra has no backend of its own. There is no sign-up, no cookie, no analytics service, no
                advertising network and no third-party script. The fonts, styles, illustrations and data all
                load from the same site as the page you are reading. What you type on the guidance page is
                processed in your browser and never transmitted.
              </p>
              <p>
                A small amount of information is kept in your browser&rsquo;s own storage so the app
                remembers your place. You can clear any of it from{' '}
                <Link to="/saved" className={proseLink}>
                  Your Journey
                </Link>
                , or by clearing this site&rsquo;s data in your browser settings.
              </p>
              <div className="overflow-x-auto rounded-2xl border border-line bg-surface/60">
                <table className="w-full min-w-[36rem] text-left text-sm">
                  <thead>
                    <tr className="border-b border-line text-[0.68rem] uppercase tracking-[0.12em] text-muted">
                      <th scope="col" className="px-4 py-3 font-semibold">Key</th>
                      <th scope="col" className="px-4 py-3 font-semibold">Stored in</th>
                      <th scope="col" className="px-4 py-3 font-semibold">What it holds</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {STORAGE_KEYS.map((row) => (
                      <tr key={row.key} className="align-top">
                        <td className="px-4 py-3">
                          <code className={codeInline}>{row.key}</code>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-ink-soft">{row.where}</td>
                        <td className="px-4 py-3 leading-relaxed text-ink-soft">{row.what}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p>
                A service worker caches the app&rsquo;s static files so Sāra can be installed and read
                offline after the first visit. Like any website, Sāra&rsquo;s hosting provider may keep
                standard server logs (such as IP addresses and requested pages) when you load files from it.
              </p>
            </div>
          </div>
        </section>

        {/* Disclaimer & support */}
        <section aria-labelledby="disclaimer-heading" className="scroll-mt-24">
          <div id="disclaimer" className="scroll-mt-24">
            <SectionHeading eyebrow="07" title="Disclaimer & where to find support" id="disclaimer-heading" />
            <div className="mt-5 max-w-3xl space-y-4 text-[0.98rem] leading-[1.8] text-ink-soft">
              <p>
                Sāra offers scripture and reflection for thought. It is not medical, psychological, legal or
                financial advice, and it is not a substitute for care from a qualified professional. The
                Gita has been read in many ways over many centuries; translations differ, and the modern
                reflections and full explanations here are one contemporary reading that you are free to
                disagree with.
              </p>
              <p>
                If you are in crisis, thinking about harming yourself, or worried about someone who is,
                please reach out to a real person now. The services below are free and confidential.
              </p>
            </div>
            <div className="mt-6">
              <SafetyCard />
            </div>
            <p className="mt-4 max-w-3xl text-sm leading-[1.8] text-ink-soft">
              If you are in immediate danger, contact your local emergency services. Sāra is a reading app:
              it cannot call anyone for you, and it cannot keep you safe.
            </p>
          </div>
        </section>

        {/* Colophon */}
        <section aria-labelledby="colophon-heading" className="border-t border-line pt-10">
          <h2 id="colophon-heading" className="text-xl font-semibold text-ink">
            Colophon
          </h2>
          <p className="mt-3 max-w-3xl text-sm leading-[1.8] text-ink-soft">
            Sāra is an independent, open-source project built with React, TypeScript, Vite and Tailwind CSS,
            with self-hosted open-source fonts (Fraunces, DM Sans and Tiro Devanagari Sanskrit). Application
            code and original editorial content are released under the MIT licence. The Sanskrit and IAST
            dataset remains under GPL-3.0, and the English translations are public domain. Sāra is not
            affiliated with or endorsed by any of the sources it credits.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/read" className={btn.secondary}>
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              Start reading
            </Link>
            <Link to="/guidance" className={btn.ghost}>
              <Compass className="h-4 w-4" aria-hidden="true" />
              Find guidance
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
