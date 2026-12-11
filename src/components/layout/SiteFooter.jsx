import Link from 'next/link';
import Icon from '@/components/ui/Icon';
import { NAV_SECTIONS } from '@/lib/siteConfig';

const SOCIAL_ICONS = {
  github: 'github',
  linkedin: 'linkedin',
  facebook: 'facebook',
  twitter: 'twitter',
  x: 'twitter',
};

const columnLink =
  'inline-flex items-center gap-1.5 text-xs text-fg-muted transition-colors duration-150 hover:text-accent-text';

export default function SiteFooter({ siteSettings = {}, personal = {} }) {
  const socials = Object.entries(siteSettings.socials ?? {}).filter(
    ([, url]) => typeof url === 'string' && url.startsWith('http')
  );

  return (
    <footer className="border-t border-line bg-bg-subtle pt-[clamp(3rem,6vw,4.5rem)]">
      <div className="shell grid gap-12 pb-12 md:grid-cols-[2fr_1fr_1fr] md:gap-8">
        <div className="flex flex-col items-start gap-2">
          <p className="font-display text-xl font-semibold tracking-tight">
            {siteSettings.brandName ?? personal.name}
            <span className="text-accent-text">.</span>
          </p>
          <p className="text-xs text-fg-muted">
            {personal.titles?.[0] ?? 'Full Stack Developer'}
            {personal.location ? ` · ${personal.location}` : ''}
          </p>
          {personal.email ? (
            <a href={`mailto:${personal.email}`} className="link text-xs">
              {personal.email}
            </a>
          ) : null}
        </div>

        <nav className="flex flex-col items-start gap-3" aria-label="Footer sections">
          <h2 className="field-label tracking-[0.14em]">Sections</h2>
          {NAV_SECTIONS.map(({ id, label }) => (
            <Link key={id} href={`/#${id}`} className={columnLink}>
              {label}
            </Link>
          ))}
        </nav>

        <div className="flex flex-col items-start gap-3">
          <h2 className="field-label tracking-[0.14em]">Elsewhere</h2>
          {socials.length > 0 ? (
            socials.map(([name, url]) => (
              <a
                key={name}
                href={url}
                target="_blank"
                rel="noopener noreferrer me"
                className={columnLink}
              >
                <Icon name={SOCIAL_ICONS[name.toLowerCase()] ?? 'globe'} size="0.95rem" />
                <span className="capitalize">{name}</span>
                <Icon name="arrowUpRight" size="0.8rem" />
              </a>
            ))
          ) : (
            <span className={columnLink}>—</span>
          )}
        </div>
      </div>

      {/* An oversized wordmark closing the page. Decorative, so it is hidden
          from assistive tech — the name is already in the identity block. */}
      <div
        className="flex justify-center overflow-hidden px-(--gutter) select-none"
        aria-hidden="true"
      >
        <span className="translate-y-[0.14em] font-display text-[clamp(3.5rem,17vw,13rem)] leading-[0.82] font-bold tracking-[-0.06em] whitespace-nowrap text-transparent [-webkit-text-stroke:1px_var(--n7)]">
          {siteSettings.brandName ?? personal.name}
        </span>
      </div>

      <div className="shell flex flex-wrap items-center justify-between gap-3 border-t border-line py-6">
        <p className="font-mono text-2xs text-fg-subtle">
          {siteSettings.footerText ?? `© ${new Date().getFullYear()} ${personal.name ?? ''}`}
        </p>
        <p className="inline-flex items-center gap-2 font-mono text-2xs text-fg-subtle">
          <Icon name="code" size="0.9rem" />
          Next.js · Tailwind CSS · Vercel
        </p>
      </div>
    </footer>
  );
}
