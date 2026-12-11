'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Icon from '@/components/ui/Icon';
import ThemeToggle from './ThemeToggle';
import ScrollProgress from './ScrollProgress';
import { NAV_SECTIONS } from '@/lib/siteConfig';
import styles from './SiteHeader.module.css';

export default function SiteHeader({ brandName = 'Portfolio', resumeUrl }) {
  const pathname = usePathname();
  const isHome = pathname === '/';

  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('');

  // Condense the header once the page has scrolled past the hero edge.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Highlight the nav item for the section currently in view.
  useEffect(() => {
    if (!isHome) return undefined;

    const targets = NAV_SECTIONS.map(({ id }) => document.getElementById(id)).filter(Boolean);
    if (targets.length === 0) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActiveSection(visible.target.id);
      },
      { rootMargin: '-45% 0px -45% 0px', threshold: [0, 0.25, 0.5, 1] }
    );

    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, [isHome]);

  // Lock scrolling and allow Escape while the mobile drawer is open.
  useEffect(() => {
    if (!menuOpen) return undefined;

    const onKeyDown = (event) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  const closeMenu = useCallback(() => setMenuOpen(false), []);

  const initials = brandName
    .split(/\s+/)
    .map((word) => word[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <>
      <header className={`${styles.header} ${scrolled ? styles.scrolled : ''}`}>
        <div className={`shell ${styles.bar}`}>
          <Link href="/" className={styles.brand} onClick={closeMenu}>
            <span className={styles.mark} aria-hidden="true">
              {initials}
            </span>
            <span className={styles.brandText}>
              {brandName}
              <span className={styles.brandDot}>.</span>
            </span>
          </Link>

          {isHome ? (
            <nav className={styles.nav} aria-label="Sections">
              {NAV_SECTIONS.map(({ id, label }) => (
                <a
                  key={id}
                  href={`#${id}`}
                  className={styles.navLink}
                  aria-current={activeSection === id ? 'true' : undefined}
                >
                  {label}
                </a>
              ))}
            </nav>
          ) : (
            <nav className={styles.nav} aria-label="Navigation">
              <Link href="/" className={styles.navLink}>
                Back to portfolio
              </Link>
            </nav>
          )}

          <div className={styles.actions}>
            <ThemeToggle />

            {resumeUrl ? (
              <a
                href={resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`btn btn--ghost ${styles.resumeBtn}`}
              >
                <Icon name="download" />
                Résumé
              </a>
            ) : null}

            <button
              type="button"
              className={styles.menuBtn}
              onClick={() => setMenuOpen((open) => !open)}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            >
              <Icon name={menuOpen ? 'close' : 'menu'} size="1.25rem" />
            </button>
          </div>
        </div>

        <ScrollProgress />
      </header>

      <div
        id="mobile-nav"
        className={`${styles.drawer} ${menuOpen ? styles.drawerOpen : ''}`}
        hidden={!menuOpen}
      >
        <nav className={styles.drawerNav} aria-label="Sections">
          {(isHome ? NAV_SECTIONS : [{ id: '', label: 'Back to portfolio' }]).map(
            ({ id, label }, i) =>
              isHome ? (
                <a
                  key={id}
                  href={`#${id}`}
                  className={styles.drawerLink}
                  onClick={closeMenu}
                  style={{ '--i': i }}
                >
                  <span className={styles.drawerIndex}>{String(i + 1).padStart(2, '0')}</span>
                  {label}
                  <Icon name="arrowRight" />
                </a>
              ) : (
                <Link key="home" href="/" className={styles.drawerLink} onClick={closeMenu}>
                  {label}
                  <Icon name="arrowRight" />
                </Link>
              )
          )}
        </nav>

        {resumeUrl ? (
          <a
            href={resumeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn--primary btn--block btn--lg"
            onClick={closeMenu}
          >
            <Icon name="download" />
            Download résumé
          </a>
        ) : null}
      </div>
    </>
  );
}
