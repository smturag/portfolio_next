import styles from './ProjectCover.module.css';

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

export default function ProjectCover({ title = '', tags = [], index }) {
  const seed = hash(title);
  const pattern = PATTERNS[seed % PATTERNS.length];
  const angle = 20 + (seed % 5) * 14;
  const shade = (seed >> 3) % 3; // three tonal variants keep the grid from flattening

  return (
    <div className={styles.cover} data-shade={shade} style={{ '--angle': `${angle}deg` }}>
      <svg
        className={styles.pattern}
        viewBox="0 0 128 100"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
        focusable="false"
      >
        <Pattern kind={pattern} seed={seed} />
      </svg>

      <span className={styles.glyph} aria-hidden="true">
        {initialsOf(title)}
      </span>

      <div className={styles.meta}>
        {typeof index === 'number' ? (
          <span className={styles.index}>{String(index + 1).padStart(2, '0')}</span>
        ) : null}
        {tags.length > 0 ? (
          <span className={styles.tags}>{tags.slice(0, 3).join(' · ')}</span>
        ) : null}
      </div>
    </div>
  );
}
