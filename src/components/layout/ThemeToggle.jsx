'use client';

import { useEffect, useState } from 'react';
import Icon from '@/components/ui/Icon';

/**
 * Switches between the dark and light palettes and remembers the choice.
 * ThemeScript has already put the initial value on <html>, so this only has
 * to read it back after mounting.
 */
export default function ThemeToggle() {
  const [theme, setTheme] = useState(null);

  useEffect(() => {
    setTheme(document.documentElement.getAttribute('data-theme') || 'dark');
  }, []);

  const toggle = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try {
      localStorage.setItem('theme', next);
    } catch {
      /* storage can be unavailable in private mode — the toggle still works */
    }
    setTheme(next);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
      title={theme === 'dark' ? 'Light theme' : 'Dark theme'}
      className="grid size-9 place-items-center rounded-sm border border-line-strong bg-surface text-fg-muted transition-[background-color,border-color,color,rotate] duration-150 ease-brand hover:rotate-[-18deg] hover:border-line-bold hover:bg-surface-hover hover:text-accent-text"
    >
      {/* Rendered only after mount, so the icon always matches the real theme. */}
      {theme ? <Icon name={theme === 'dark' ? 'sun' : 'moon'} size="1.1rem" /> : null}
    </button>
  );
}
