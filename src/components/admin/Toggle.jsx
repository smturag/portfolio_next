'use client';

import { useId } from 'react';
import styles from './Admin.module.css';

/** A labelled on/off switch backed by a real checkbox. */
export default function Toggle({ label, description, checked, onChange }) {
  const id = useId();

  return (
    <div className={styles.toggleRow}>
      <input
        id={id}
        type="checkbox"
        className={styles.toggleInput}
        checked={Boolean(checked)}
        onChange={(event) => onChange(event.target.checked)}
      />
      <label htmlFor={id} className={styles.toggle}>
        <span className={styles.toggleTrack} aria-hidden="true">
          <span className={styles.toggleThumb} />
        </span>
        <span className={styles.toggleText}>
          <span className={styles.toggleLabel}>{label}</span>
          {description ? <span className={styles.toggleHint}>{description}</span> : null}
        </span>
      </label>
    </div>
  );
}
