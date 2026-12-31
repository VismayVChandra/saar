import { Phone, Globe, HeartHandshake } from 'lucide-react';

const HELPLINES = [
  {
    region: 'India',
    name: 'Tele-MANAS',
    number: '14416',
    tel: '14416',
    note: '24/7, free mental-health support in many Indian languages (also 1-800-891-4416).',
  },
  {
    region: 'India',
    name: 'KIRAN',
    number: '1800-599-0019',
    tel: '18005990019',
    note: '24/7 national mental-health rehabilitation helpline.',
  },
];

/**
 * Shown instead of verses when the guidance query contains self-harm language,
 * and linked from the About page. Kept calm, direct and practical.
 */
export function SafetyCard({ className = '' }: { className?: string }) {
  return (
    <section
      className={`card border-danger/25 p-6 sm:p-8 ${className}`}
      aria-labelledby="safety-card-title"
      role="alert"
    >
      <div className="flex items-start gap-4">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-danger-soft text-danger">
          <HeartHandshake className="h-6 w-6" strokeWidth={1.7} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="small-caps text-danger">Before anything else</p>
          <h2 id="safety-card-title" className="mt-1 text-2xl font-semibold text-ink sm:text-[1.7rem]">
            What you are carrying deserves real support right now.
          </h2>
          <p className="mt-3 text-[0.95rem] leading-relaxed text-ink-soft">
            If you are thinking about ending your life or hurting yourself, please reach out to another person
            now. Sāra is only a page of text — it cannot keep you safe, listen back, or respond to you. You do
            not have to handle this alone.
          </p>
        </div>
      </div>

      <ul className="mt-6 space-y-3">
        {HELPLINES.map((line) => (
          <li
            key={line.name}
            className="flex flex-col gap-2 rounded-2xl border border-line bg-surface/80 p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <p className="text-sm font-semibold text-ink">
                {line.name} <span className="font-normal text-muted">· {line.region}</span>
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-muted">{line.note}</p>
            </div>
            <a
              href={`tel:${line.tel}`}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-danger px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              Call {line.number}
            </a>
          </li>
        ))}
        <li className="flex flex-col gap-2 rounded-2xl border border-line bg-surface/80 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-ink">
              <Globe className="mr-1.5 inline h-4 w-4 text-muted" aria-hidden="true" />
              Outside India
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-muted">
              Find a free, confidential helpline in your country, or contact your local emergency services if
              you are in immediate danger.
            </p>
          </div>
          <a
            href="https://findahelpline.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full border border-line-strong px-4 py-2 text-sm font-semibold text-ink transition hover:border-accent/50 hover:text-accent"
          >
            findahelpline.com
          </a>
        </li>
      </ul>

      <p className="mt-5 text-sm leading-relaxed text-ink-soft">
        If you can, tell one person you trust how you feel and stay near them today. You matter more than any
        question you came here with.
      </p>
    </section>
  );
}
