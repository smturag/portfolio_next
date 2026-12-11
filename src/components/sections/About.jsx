import Icon from '@/components/ui/Icon';
import Reveal from '@/components/ui/Reveal';
import SectionHeading from '@/components/ui/SectionHeading';

/** Splits the biography into paragraphs so long copy stays readable. */
function toParagraphs(bio = '') {
  return bio
    .split(/\n{2,}|(?<=\.)\s{2,}/)
    .map((part) => part.trim())
    .filter(Boolean);
}

const tile = 'rounded-lg border border-line bg-surface p-6';

export default function About({ personal = {}, siteSettings = {}, education = [] }) {
  const paragraphs = toParagraphs(personal.bio);

  const facts = [
    { icon: 'briefcase', label: 'Role', value: personal.titles?.[0] },
    { icon: 'pin', label: 'Based in', value: personal.location },
    {
      icon: 'mail',
      label: 'Email',
      value: personal.email,
      href: personal.email ? `mailto:${personal.email}` : null,
    },
    {
      icon: 'phone',
      label: 'Phone',
      value: personal.phone,
      href: personal.phone ? `tel:${personal.phone.replace(/\s+/g, '')}` : null,
    },
  ].filter((fact) => Boolean(fact.value));

  return (
    <section id="about" className="section">
      <div className="shell">
        <SectionHeading
          index="01"
          eyebrow={siteSettings.aboutSubtitle}
          title={siteSettings.aboutTitle}
        />

        {/* A bento grid: the story at full width, the facts broken out beside it. */}
        <div className="grid gap-4 lg:grid-cols-3">
          <Reveal className={`${tile} flex flex-col gap-4 lg:col-span-2 lg:p-8`}>
            {paragraphs.map((paragraph, i) =>
              i === 0 ? (
                <p
                  key={paragraph.slice(0, 24)}
                  className="font-display text-xl leading-[1.38] tracking-[-0.02em] text-fg"
                >
                  {paragraph}
                </p>
              ) : (
                <p key={paragraph.slice(0, 24)} className="text-sm leading-relaxed text-fg-muted">
                  {paragraph}
                </p>
              )
            )}

            {personal.resumeUrl ? (
              <a
                href={personal.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-ghost mt-2 self-start"
              >
                <Icon name="file" />
                Read the full résumé
                <Icon name="arrowUpRight" size="0.85rem" />
              </a>
            ) : null}
          </Reveal>

          <Reveal delay={0.08} className="grid gap-4">
            <dl className="grid overflow-hidden rounded-lg border border-line bg-surface">
              {facts.map(({ icon, label, value, href }) => (
                <div
                  key={label}
                  className="flex flex-wrap items-baseline justify-between gap-3 border-b border-line px-4 py-3 last:border-b-0"
                >
                  <dt className="inline-flex items-center gap-1.5 font-mono text-2xs tracking-[0.06em] text-fg-subtle uppercase">
                    <Icon name={icon} size="0.9rem" className="text-accent-text" />
                    {label}
                  </dt>
                  <dd className="text-right text-xs font-medium [overflow-wrap:anywhere]">
                    {href ? (
                      <a href={href} className="link">
                        {value}
                      </a>
                    ) : (
                      value
                    )}
                  </dd>
                </div>
              ))}
            </dl>

            {education.length > 0 ? (
              <div className="rounded-lg border border-line bg-bg-subtle p-6">
                <h3 className="field-label inline-flex items-center gap-2 tracking-[0.14em]">
                  <Icon name="graduation" size="0.95rem" className="text-accent-text" />
                  Education
                </h3>

                <ul className="mt-4 flex flex-col gap-4">
                  {education.map((entry) => (
                    <li
                      key={entry.id}
                      className="flex flex-col gap-0.5 border-l-2 border-accent-line pl-4"
                    >
                      <span className="font-mono text-2xs text-accent-text">{entry.year}</span>
                      <span className="font-display text-base font-medium tracking-[-0.02em]">
                        {entry.background}
                      </span>
                      <span className="text-xs text-fg-muted">
                        {entry.institute}
                        {entry.location ? ` · ${entry.location}` : ''}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
