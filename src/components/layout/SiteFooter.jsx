import Link from 'next/link';
import Icon from '@/components/ui/Icon';
import { NAV_SECTIONS } from '@/lib/siteConfig';
import styles from './SiteFooter.module.css';

const SOCIAL_ICONS = {
  github: 'github',
  linkedin: 'linkedin',
  facebook: 'facebook',
  twitter: 'twitter',
  x: 'twitter',
};

export default function SiteFooter({ siteSettings = {}, personal = {} }) {
  const socials = Object.entries(siteSettings.socials ?? {}).filter(
    ([, url]) => typeof url === 'string' && url.startsWith('http')
  );

  return (
    <footer className={styles.footer}>
      <div className={`shell ${styles.inner}`}>
        <div className={styles.identity}>
          <p className={styles.brand}>
            {siteSettings.brandName ?? personal.name}
            <span className={styles.dot}>.</span>
          </p>
          <p className={styles.tagline}>
            {personal.titles?.[0] ?? 'Full Stack Developer'}
            {personal.location ? ` · ${personal.location}` : ''}
          </p>
          {personal.email ? (
            <a href={`mailto:${personal.email}`} className="link">
              {personal.email}
            </a>
          ) : null}
        </div>

        <nav className={styles.column} aria-label="Footer sections">
          <h2 className={styles.columnTitle}>Sections</h2>
          {NAV_SECTIONS.map(({ id, label }) => (
            <Link key={id} href={`/#${id}`} className={styles.columnLink}>
              {label}
            </Link>
          ))}
        </nav>

        <div className={styles.column}>
          <h2 className={styles.columnTitle}>Elsewhere</h2>
          {socials.length > 0 ? (
            socials.map(([name, url]) => (
              <a
                key={name}
                href={url}
                target="_blank"
                rel="noopener noreferrer me"
                className={styles.columnLink}
              >
                <Icon name={SOCIAL_ICONS[name.toLowerCase()] ?? 'globe'} size="0.95rem" />
                <span className={styles.capitalize}>{name}</span>
                <Icon name="arrowUpRight" size="0.8rem" />
              </a>
            ))
          ) : (
            <span className={styles.columnLink}>—</span>
          )}
        </div>
      </div>

      {/* An oversized wordmark closing the page — decorative, so it is hidden
          from assistive tech; the name is already in the identity block. */}
      <div className={styles.wordmarkWrap} aria-hidden="true">
        <span className={styles.wordmark}>{siteSettings.brandName ?? personal.name}</span>
      </div>

      <div className={`shell ${styles.baseline}`}>
        <p className={styles.copyright}>
          {siteSettings.footerText ?? `© ${new Date().getFullYear()} ${personal.name ?? ''}`}
        </p>
        <p className={styles.built}>
          <Icon name="code" size="0.9rem" />
          Next.js · CSS Modules · Vercel
        </p>
      </div>
    </footer>
  );
}
