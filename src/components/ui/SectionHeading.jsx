import Reveal from './Reveal';

/**
 * The shared section opener: a boxed index, a mono eyebrow, a rule running
 * out to the edge, a display title and — on wide screens — the supporting
 * paragraph set beside the title rather than under it.
 */
export default function SectionHeading({ index, eyebrow, title, description, align = 'start' }) {
  const centered = align === 'center';

  return (
    <Reveal
      className={
        centered
          ? 'mx-auto mb-[clamp(2.5rem,5vw,4.5rem)] flex max-w-3xl flex-col items-center gap-4 text-center'
          : 'mb-[clamp(2.5rem,5vw,4.5rem)] flex flex-col gap-4 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] lg:items-end lg:gap-x-[clamp(2rem,5vw,4rem)] lg:[grid-template-areas:"top_top""title_description"]'
      }
    >
      <div className="flex items-center gap-4 lg:[grid-area:top]">
        {index ? (
          <span className="grid size-[2.1rem] shrink-0 place-items-center rounded-sm border border-accent-line bg-accent-surface font-mono text-2xs text-accent-text">
            {index}
          </span>
        ) : null}
        {eyebrow ? <span className="eyebrow">{eyebrow}</span> : null}
        {!centered ? (
          <span
            className="h-px min-w-6 flex-1 bg-linear-to-r from-line-strong to-transparent"
            aria-hidden="true"
          />
        ) : null}
      </div>

      <h2 className="max-w-[22ch] text-3xl font-semibold lg:[grid-area:title]">{title}</h2>

      {description ? (
        <p className="max-w-[44ch] text-lg leading-relaxed text-fg-muted lg:pb-1.5 lg:[grid-area:description]">
          {description}
        </p>
      ) : null}
    </Reveal>
  );
}
