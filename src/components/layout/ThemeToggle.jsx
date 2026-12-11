'use client';

import { useEffect, useState } from 'react';
import Icon from '@/components/ui/Icon';
import styles from './ThemeToggle.module.css';

/**
 * Switches between the dark and light palettes and remembers the choice.
 * The initial value is already on <html> courtesy of ThemeScript, so this
 * component only has to read it back after mounting.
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
      className={styles.toggle}
      aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
      title={theme === 'dark' ? 'Light theme' : 'Dark theme'}
    >
      {/* Rendered only after mount so the icon always matches the real theme. */}
      {theme ? <Icon name={theme === 'dark' ? 'sun' : 'moon'} size="1.1rem" /> : null}
    </button>
  );
}
