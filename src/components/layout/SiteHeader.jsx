'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Icon from '@/components/ui/Icon';
import ThemeToggle from './ThemeToggle';
import ScrollProgress from './ScrollProgress';
import { NAV_SECTIONS } from '@/lib/siteConfig';

export default function SiteHeader({ brandName = 'Portfolio', resumeUrl }) {
  const pathname = usePathname();
  const isHome = pathname === '/';

  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('');

  // Condense the header once the page scrolls past the hero edge.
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

  // Lock scrolling and allow Escape while the drawer is open.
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
      <header
        className={`fixed inset-x-0 top-0 z-100 border-b transition-[background-color,border-color,backdrop-filter] duration-200 ease-brand ${
          scrolled
            ? 'border-line bg-bg/80 backdrop-blur-xl backdrop-saturate-150'
            : 'border-transparent'
        }`}
      >
        <div className="shell flex h-(--header-h) items-center justify-between gap-4">
          <Link href="/" className="inline-flex shrink-0 items-center gap-2.5" onClick={closeMenu}>
            <span
              className="grid size-8 place-items-center rounded-sm bg-accent font-mono text-[0.72rem] font-medium text-on-accent"
              aria-hidden="true"
            >
              {initials}
            </span>
            <span className="font-display text-[1.02rem] font-semibold tracking-tight">
              {brandName}
              <span className="text-accent-text">.</span>
            </span>
          </Link>

          <nav
            className="hidden items-center gap-0.5 rounded-full border border-line bg-surface/70 p-1 lg:flex"
            aria-label={isHome ? 'Sections' : 'Navigation'}
          >
            {isHome ? (
              NAV_SECTIONS.map(({ id, label }) => (
                <a
                  key={id}
                  href={`#${id}`}
                  aria-current={activeSection === id ? 'true' : undefined}
                  className="relative rounded-full px-3.5 py-1.5 text-xs font-medium text-fg-muted transition-colors duration-150 hover:bg-surface-hover hover:text-fg aria-[current]:bg-surface-hover aria-[current]:text-fg"
                >
                  {label}
                  {activeSection === id ? (
                    <span className="absolute bottom-[0.18rem] left-1/2 size-[3px] -translate-x-1/2 rounded-full bg-accent-text" />
                  ) : null}
                </a>
              ))
            ) : (
              <Link
                href="/"
                className="rounded-full px-3.5 py-1.5 text-xs font-medium text-fg-muted transition-colors duration-150 hover:bg-surface-hover hover:text-fg"
              >
                Back to portfolio
              </Link>
            )}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <ThemeToggle />

            {resumeUrl ? (
              <a
                href={resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-ghost hidden px-4 py-2 lg:inline-flex"
              >
                <Icon name="download" />
                Résumé
              </a>
            ) : null}

            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              className="grid size-9 place-items-center rounded-sm border border-line-strong bg-surface text-fg transition-colors duration-150 hover:border-line-bold hover:bg-surface-hover lg:hidden"
            >
              <Icon name={menuOpen ? 'close' : 'menu'} size="1.25rem" />
            </button>
          </div>
        </div>

        <ScrollProgress />
      </header>

      <div
        id="mobile-nav"
        hidden={!menuOpen}
        className="fixed inset-x-0 top-(--header-h) bottom-0 z-95 flex animate-[drawer-in_220ms_var(--ease-brand)] flex-col gap-6 overflow-y-auto border-t border-line bg-bg px-(--gutter) pt-8 pb-16 lg:hidden"
      >
        <nav className="flex flex-col" aria-label="Sections">
          {isHome ? (
            NAV_SECTIONS.map(({ id, label }, i) => (
              <a
                key={id}
                href={`#${id}`}
                onClick={closeMenu}
                style={{ animationDelay: `${i * 45 + 60}ms` }}
                className="flex animate-[link-in_220ms_var(--ease-brand)_both] items-center gap-4 border-b border-line py-4 font-display text-xl font-medium tracking-tight transition-colors hover:text-accent-text"
              >
                <span className="font-mono text-2xs text-accent-text">
                  {String(i + 1).padStart(2, '0')}
                </span>
                {label}
                <Icon name="arrowRight" className="ml-auto text-fg-subtle" />
              </a>
            ))
          ) : (
            <Link
              href="/"
              onClick={closeMenu}
              className="flex items-center gap-4 border-b border-line py-4 font-display text-xl font-medium tracking-tight"
            >
              Back to portfolio
              <Icon name="arrowRight" className="ml-auto text-fg-subtle" />
            </Link>
          )}
        </nav>

        {resumeUrl ? (
          <a
            href={resumeUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={closeMenu}
            className="btn btn-primary btn-lg w-full"
          >
            <Icon name="download" />
            Download résumé
          </a>
        ) : null}
      </div>
    </>
  );
}
