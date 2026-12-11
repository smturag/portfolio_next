/**
 * An edge-to-edge scrolling strip of short labels. The list is duplicated so
 * the translation can loop seamlessly; the copy is hidden from assistive tech.
 */
export default function Marquee({ items = [], label }) {
  if (items.length === 0) return null;

  return (
    <div
      aria-label={label}
      role={label ? 'group' : undefined}
      className="group relative overflow-hidden border-t border-line bg-bg-subtle [mask-image:linear-gradient(to_right,transparent,#000_8%,#000_92%,transparent)] py-3.5"
    >
      <div className="flex w-max animate-[marquee-slide_38s_linear_infinite] group-hover:[animation-play-state:paused] motion-reduce:animate-none">
        {[0, 1].map((pass) => (
          <ul
            key={pass}
            className="flex items-center"
            aria-hidden={pass === 1 ? 'true' : undefined}
          >
            {items.map((item) => (
              <li
                key={`${pass}-${item}`}
                className="inline-flex items-center gap-7 pr-7 font-mono text-xs whitespace-nowrap text-fg-muted"
              >
                {item}
                <span className="size-1 rounded-full bg-accent opacity-60" aria-hidden="true" />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}
