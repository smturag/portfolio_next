/**
 * Generated cover art for a project that has no screenshot.
 *
 * The pattern, the angle and the glyph are all derived from the project title,
 * so each project gets a distinct — but stable — cover that still belongs to
 * the site's palette. It is deliberately abstract: a generic placeholder would
 * misrepresent the work, and so would someone else's screenshot.
 */

const PATTERNS = ['grid', 'arcs', 'bars', 'dots', 'waves', 'orbit'];

/** Small, stable string hash (FNV-1a), so the same title always looks the same. */
function hash(value = '') {
  let h = 0x811c9dc5;
  for (let i = 0; i < value.length; i += 1) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return Math.abs(h);
}

/**
 * Initials from the project's name — the part before a dash or colon, since
 * the rest is usually a tagline. Up to three letters, which keeps titles that
 * open the same way ("Real-Time Live…" / "Real-Time Multiplayer…") distinct.
 */
function initialsOf(title = '') {
  const name = title.split(/\s[—–-]\s|:/)[0] || title;
  const words = name
    .replace(/[^A-Za-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);

  if (words.length === 0) return '—';

  return words
    .slice(0, 3)
    .map((word) => word[0].toUpperCase())
    .join('');
}

function Pattern({ kind, seed }) {
  switch (kind) {
    case 'arcs':
      return (
        <g>
          {[0, 1, 2, 3, 4].map((i) => (
            <circle key={i} cx="78" cy="94" r={16 + i * 15} />
          ))}
        </g>
      );
    case 'bars':
      return (
        <g>
          {Array.from({ length: 9 }, (_, i) => (
            <rect
              key={i}
              x={6 + i * 13}
              y={100 - ((seed >> i) % 7) * 11 - 12}
              width="6"
              height={((seed >> i) % 7) * 11 + 12}
              rx="3"
            />
          ))}
        </g>
      );
    case 'dots':
      return (
        <g>
          {Array.from({ length: 6 }, (_, row) =>
            Array.from({ length: 10 }, (_, col) => (
              <circle
                key={`${row}-${col}`}
                cx={10 + col * 13}
                cy={12 + row * 15}
                r={1 + ((seed + row * col) % 3)}
              />
            ))
          )}
        </g>
      );
    case 'waves':
      return (
        <g>
          {[0, 1, 2, 3].map((i) => (
            <path
              key={i}
              d={`M0 ${30 + i * 18} Q 32 ${12 + i * 18}, 64 ${30 + i * 18} T 128 ${30 + i * 18}`}
            />
          ))}
        </g>
      );
    case 'orbit':
      return (
        <g>
          <circle cx="64" cy="50" r="40" />
          <ellipse cx="64" cy="50" rx="56" ry="20" />
          <ellipse cx="64" cy="50" rx="56" ry="20" transform="rotate(60 64 50)" />
          <ellipse cx="64" cy="50" rx="56" ry="20" transform="rotate(-60 64 50)" />
        </g>
      );
    case 'grid':
    default:
      return (
        <g>
          {Array.from({ length: 7 }, (_, i) => (
            <line key={`v${i}`} x1={i * 21} y1="0" x2={i * 21} y2="100" />
          ))}
          {Array.from({ length: 5 }, (_, i) => (
            <line key={`h${i}`} x1="0" y1={i * 25} x2="128" y2={i * 25} />
          ))}
        </g>
      );
  }
}

/* Three tonal mixes keep a grid of covers from flattening into one colour. */
const SHADES = [
  'color-mix(in srgb, var(--a9) 14%, var(--n2)), var(--n2)',
  'color-mix(in srgb, var(--a9) 22%, var(--n2)), color-mix(in srgb, var(--n12) 4%, var(--n2))',
  'var(--n2), color-mix(in srgb, var(--a9) 18%, var(--n2))',
];

export default function ProjectCover({ title = '', tags = [], index }) {
  const seed = hash(title);
  const pattern = PATTERNS[seed % PATTERNS.length];
  const angle = 20 + (seed % 5) * 14;
  const shade = SHADES[(seed >> 3) % SHADES.length];

  return (
    <div
      className="relative grid size-full place-items-center overflow-hidden"
      style={{ backgroundImage: `linear-gradient(${angle}deg, ${shade})` }}
    >
      <svg
        viewBox="0 0 128 100"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
        focusable="false"
        className="absolute inset-0 size-full fill-none stroke-accent stroke-[0.6] opacity-30 transition-[opacity,scale] duration-500 ease-brand group-hover:scale-105 group-hover:opacity-45 [&_circle]:[vector-effect:non-scaling-stroke] [&_ellipse]:[vector-effect:non-scaling-stroke] [&_line]:[vector-effect:non-scaling-stroke] [&_path]:[vector-effect:non-scaling-stroke] [&_rect]:fill-accent [&_rect]:stroke-none [&_rect]:opacity-55"
      >
        <Pattern kind={pattern} seed={seed} />
      </svg>

      <span
        aria-hidden="true"
        className="relative font-display text-[clamp(3.5rem,11vw,6rem)] leading-none font-bold tracking-[-0.06em] text-transparent select-none [-webkit-text-stroke:1.5px_color-mix(in_srgb,var(--n12)_42%,transparent)]"
      >
        {initialsOf(title)}
      </span>

      <div className="absolute inset-x-4 bottom-4 flex items-baseline gap-3 font-mono text-2xs text-fg-subtle">
        {typeof index === 'number' ? (
          <span className="text-accent-text">{String(index + 1).padStart(2, '0')}</span>
        ) : null}
        {tags.length > 0 ? (
          <span className="overflow-hidden text-ellipsis whitespace-nowrap">
            {tags.slice(0, 3).join(' · ')}
          </span>
        ) : null}
      </div>
    </div>
  );
}
