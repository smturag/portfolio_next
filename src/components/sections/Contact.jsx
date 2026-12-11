import Icon from '@/components/ui/Icon';
import Reveal from '@/components/ui/Reveal';

const SOCIAL_ICONS = {
  github: 'github',
  linkedin: 'linkedin',
  facebook: 'facebook',
  twitter: 'twitter',
  x: 'twitter',
};

export default function Contact({ personal = {}, siteSettings = {} }) {
  const socials = Object.entries(siteSettings.socials ?? {}).filter(
    ([, url]) => typeof url === 'string' && url.startsWith('http')
  );

  return (
    <section id="contact" className="section relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-72 left-1/2 -z-10 h-136 w-[min(60rem,130%)] -translate-x-1/2 bg-[radial-gradient(ellipse_at_center,color-mix(in_srgb,var(--a9)_14%,transparent)_0%,transparent_65%)]"
      />

      <div className="shell flex flex-col items-center gap-10 text-center">
        <Reveal className="flex flex-col items-center gap-4">
          <span className="eyebrow">Start a conversation</span>
          <h2 className="max-w-[18ch] text-3xl font-semibold">Have a system worth building?</h2>
          <p className="max-w-[44ch] text-base leading-relaxed text-fg-muted">
            Open to full-time roles, long-term contracts and focused engagements — web platforms,
            APIs, real-time infrastructure and cross-platform apps.
          </p>
        </Reveal>

        {/* The email is the single loudest call to action on the page. */}
        {personal.email ? (
          <Reveal delay={0.08} className="w-full">
            <a
              href={`mailto:${personal.email}`}
              className="group inline-flex max-w-full items-center gap-3 font-display text-2xl font-semibold tracking-[-0.03em] transition-colors duration-200 hover:text-accent-text sm:text-3xl"
            >
              <span className="truncate underline decoration-line-strong decoration-2 underline-offset-[0.18em] transition-colors group-hover:decoration-current">
                {personal.email}
              </span>
              <Icon
                name="arrowUpRight"
                size="0.7em"
                className="shrink-0 text-fg-subtle transition-[translate,color] duration-200 ease-brand group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-accent-text"
              />
            </a>
          </Reveal>
        ) : null}

        <Reveal delay={0.14} className="flex flex-col items-center gap-6">
          <dl className="flex flex-wrap items-center justify-center gap-x-10 gap-y-4">
            {[
              personal.phone && {
                icon: 'phone',
                label: 'Phone',
                value: personal.phone,
                href: `tel:${personal.phone.replace(/\s+/g, '')}`,
              },
              personal.location && { icon: 'pin', label: 'Location', value: personal.location },
              { icon: 'sparkle', label: 'Status', value: 'Available for new work' },
            ]
              .filter(Boolean)
              .map(({ icon, label, value, href }) => (
                <div key={label} className="flex flex-col items-center gap-1">
                  <dt className="inline-flex items-center gap-1.5 font-mono text-2xs tracking-[0.1em] text-fg-subtle uppercase">
                    <Icon name={icon} size="0.85rem" className="text-accent-text" />
                    {label}
                  </dt>
                  <dd className="text-sm font-medium">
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

          {socials.length > 0 ? (
            <ul className="flex gap-2">
              {socials.map(([name, url]) => (
                <li key={name}>
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer me"
                    aria-label={name}
                    title={name}
                    className="grid size-11 place-items-center rounded-md border border-line-strong bg-surface text-fg-muted transition-[background-color,border-color,color,translate] duration-150 ease-brand hover:-translate-y-0.5 hover:border-accent-line hover:bg-accent-surface hover:text-accent-text"
                  >
                    <Icon name={SOCIAL_ICONS[name.toLowerCase()] ?? 'globe'} size="1.05rem" />
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </Reveal>
      </div>
    </section>
  );
}
