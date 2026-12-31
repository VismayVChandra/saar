/**
 * Hero illustration — an original, code-drawn SVG:
 * a cusped arch framing a 24-spoke chariot wheel (a nod to the Kurukshetra
 * chariot and the wheel of dharma), a rising sun, layered hills and birds.
 * Colours come from CSS variables so it adapts to light and dark themes.
 */
const SPOKES = Array.from({ length: 24 }, (_, i) => (i * 360) / 24);
const RIM_DOTS = Array.from({ length: 12 }, (_, i) => (i * 360) / 12 + 15);
const STARS: Array<[number, number, number]> = [
  [70, 96, 1.6],
  [108, 44, 1.2],
  [498, 70, 1.7],
  [540, 132, 1.2],
  [58, 212, 1.1],
  [556, 236, 1.4],
  [186, 34, 1.1],
  [436, 26, 1.3],
];

function polar(cx: number, cy: number, r: number, degrees: number): [number, number] {
  const rad = ((degrees - 90) * Math.PI) / 180;
  return [cx + Math.cos(rad) * r, cy + Math.sin(rad) * r];
}

export function HeroArt({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 600 620"
      className={className}
      role="img"
      aria-labelledby="hero-art-title hero-art-desc"
    >
      <title id="hero-art-title">A chariot wheel at sunrise inside a carved arch</title>
      <desc id="hero-art-desc">
        A twenty-four spoke chariot wheel turns slowly within a golden arch, with a rising sun, layered hills and
        birds in flight.
      </desc>

      <defs>
        <radialGradient id="sara-sun" cx="50%" cy="46%" r="55%">
          <stop offset="0%" stopColor="var(--gold)" stopOpacity="0.5" />
          <stop offset="45%" stopColor="var(--gold)" stopOpacity="0.18" />
          <stop offset="100%" stopColor="var(--gold)" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="sara-arch" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--surface)" stopOpacity="0.98" />
          <stop offset="100%" stopColor="var(--surface)" stopOpacity="0.72" />
        </linearGradient>
        <linearGradient id="sara-hill-far" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--gold)" stopOpacity="0.28" />
          <stop offset="100%" stopColor="var(--gold)" stopOpacity="0.06" />
        </linearGradient>
        <linearGradient id="sara-hill-near" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.26" />
          <stop offset="100%" stopColor="var(--accent)" stopOpacity="0.05" />
        </linearGradient>
        <clipPath id="sara-arch-clip">
          <path d="M144 546 V258 C144 168 214 100 300 100 C386 100 456 168 456 258 V546 Z" />
        </clipPath>
      </defs>

      {/* --- Sky: sun halo, stars, birds ---------------------------------- */}
      <circle className="animate-breathe origin-center" cx="300" cy="292" r="236" fill="url(#sara-sun)" />
      {STARS.map(([x, y, r], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill="var(--gold)" opacity="0.55" />
      ))}
      <g fill="none" stroke="var(--ink-soft)" strokeWidth="1.6" strokeLinecap="round" opacity="0.5">
        <path d="M56 148 q 9 -9 18 0 q 9 -9 18 0" />
        <path d="M84 128 q 6 -6 12 0 q 6 -6 12 0" opacity="0.75" />
        <path d="M486 110 q 9 -9 18 0 q 9 -9 18 0" />
        <path d="M462 92 q 6 -6 12 0 q 6 -6 12 0" opacity="0.75" />
      </g>

      {/* --- Finial above the arch ---------------------------------------- */}
      <g stroke="var(--gold)" strokeWidth="1.5" fill="none">
        <path d="M300 40 V74" strokeLinecap="round" />
        <path d="M300 22 308 38 300 54 292 38 300 22Z" fill="var(--gold-soft)" />
        <circle cx="300" cy="68" r="3.2" fill="var(--gold)" stroke="none" />
        <path d="M282 82 h36" strokeLinecap="round" opacity="0.7" />
      </g>

      {/* --- Arch ---------------------------------------------------------- */}
      <path
        d="M120 562 V258 C120 158 200 76 300 76 C400 76 480 158 480 258 V562 Z"
        fill="url(#sara-arch)"
        stroke="var(--line-strong)"
        strokeWidth="1.5"
      />
      <path
        d="M144 546 V258 C144 168 214 100 300 100 C386 100 456 168 456 258 V546"
        fill="none"
        stroke="var(--gold)"
        strokeWidth="1.1"
        opacity="0.6"
      />
      <path
        d="M132 562 V258 C132 163 207 88 300 88 C393 88 468 163 468 258 V562"
        fill="none"
        stroke="var(--gold)"
        strokeWidth="0.8"
        opacity="0.35"
        strokeDasharray="2 6"
        strokeLinecap="round"
      />

      {/* --- Inside the arch: sky bands, sun disc, hills ------------------- */}
      <g clipPath="url(#sara-arch-clip)">
        {/* soft sun disc behind the wheel */}
        <circle cx="300" cy="292" r="152" fill="var(--gold)" opacity="0.1" />
        <circle cx="300" cy="292" r="138" fill="none" stroke="var(--gold)" strokeWidth="1" opacity="0.4" />
        <circle
          cx="300"
          cy="292"
          r="128"
          fill="none"
          stroke="var(--gold)"
          strokeWidth="1.4"
          opacity="0.35"
          strokeDasharray="1 9"
          strokeLinecap="round"
        />

        {/* far hills */}
        <path
          d="M144 546 V468 C178 438 214 458 250 432 C286 406 318 430 350 420 C390 408 424 426 456 446 V546 Z"
          fill="url(#sara-hill-far)"
        />
        {/* near hills */}
        <path
          d="M144 546 V504 C180 474 222 496 266 474 C306 454 342 480 380 470 C410 462 436 472 456 486 V546 Z"
          fill="url(#sara-hill-near)"
        />
        {/* river line winding toward the horizon */}
        <path
          d="M286 546 C280 520 306 506 298 486 C292 470 312 458 310 446"
          fill="none"
          stroke="var(--surface)"
          strokeWidth="3"
          strokeLinecap="round"
          opacity="0.75"
        />
        <path
          d="M286 546 C280 520 306 506 298 486 C292 470 312 458 310 446"
          fill="none"
          stroke="var(--gold)"
          strokeWidth="1"
          strokeLinecap="round"
          opacity="0.4"
        />

        {/* --- The chariot wheel ---------------------------------------- */}
        <g className="hero-wheel">
          {SPOKES.map((deg) => {
            const [x1, y1] = polar(300, 292, 22, deg);
            const [x2, y2] = polar(300, 292, 88, deg);
            return (
              <line
                key={deg}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="var(--accent)"
                strokeWidth="1.5"
                strokeLinecap="round"
                opacity="0.78"
              />
            );
          })}
          {RIM_DOTS.map((deg) => {
            const [x, y] = polar(300, 292, 94, deg);
            return <circle key={deg} cx={x} cy={y} r="1.9" fill="var(--gold)" opacity="0.9" />;
          })}
          <circle cx="300" cy="292" r="100" fill="none" stroke="var(--accent)" strokeWidth="2.4" />
          <circle cx="300" cy="292" r="88" fill="none" stroke="var(--gold)" strokeWidth="1.2" opacity="0.75" />
          <circle cx="300" cy="292" r="22" fill="var(--surface)" stroke="var(--accent)" strokeWidth="2.2" />
          <circle cx="300" cy="292" r="10" fill="var(--gold)" opacity="0.9" />
          <circle cx="300" cy="292" r="3.4" fill="var(--surface)" />
        </g>
      </g>

      {/* --- Base / plinth -------------------------------------------------- */}
      <g strokeLinecap="round">
        <path d="M92 562 H508" stroke="var(--line-strong)" strokeWidth="1.6" />
        <path d="M116 576 H484" stroke="var(--line-strong)" strokeWidth="1.1" opacity="0.7" />
        <path d="M150 590 H450" stroke="var(--gold)" strokeWidth="1" opacity="0.5" />
      </g>
      {/* little lotus-petal accents on the plinth */}
      <g fill="none" stroke="var(--gold)" strokeWidth="1.1" opacity="0.75">
        <path d="M300 566 q 6 5 0 10 q -6 -5 0 -10Z" fill="var(--gold-soft)" />
        <path d="M270 566 q 6 5 0 10 q -6 -5 0 -10Z" opacity="0.6" />
        <path d="M330 566 q 6 5 0 10 q -6 -5 0 -10Z" opacity="0.6" />
        <path d="M240 566 q 6 5 0 10 q -6 -5 0 -10Z" opacity="0.4" />
        <path d="M360 566 q 6 5 0 10 q -6 -5 0 -10Z" opacity="0.4" />
      </g>

      {/* --- Small diya lamps flanking the base ---------------------------- */}
      <g>
        <path d="M58 580 h44" stroke="var(--gold)" strokeWidth="1.6" strokeLinecap="round" />
        <path
          d="M64 580 c 1 8 7 13 16 13 s 15 -5 16 -13"
          fill="var(--accent-soft)"
          stroke="var(--accent)"
          strokeWidth="1.3"
        />
        <path d="M80 566 c 4 5 6 8 6 11 a 6 6 0 0 1 -12 0 c 0 -3 2 -6 6 -11Z" fill="var(--accent)" />
        <path d="M498 580 h44" stroke="var(--gold)" strokeWidth="1.6" strokeLinecap="round" />
        <path
          d="M504 580 c 1 8 7 13 16 13 s 15 -5 16 -13"
          fill="var(--accent-soft)"
          stroke="var(--accent)"
          strokeWidth="1.3"
        />
        <path d="M520 566 c 4 5 6 8 6 11 a 6 6 0 0 1 -12 0 c 0 -3 2 -6 6 -11Z" fill="var(--accent)" />
      </g>
    </svg>
  );
}
