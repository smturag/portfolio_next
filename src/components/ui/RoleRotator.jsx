'use client';

import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import styles from './RoleRotator.module.css';

const TYPE_MS = 55;
const DELETE_MS = 28;
const HOLD_MS = 1900;

/**
 * Types each role out, holds it, deletes it and moves on — a tiny replacement
 * for a typewriter dependency. With reduced motion it simply shows the first
 * role as static text.
 */
export default function RoleRotator({ roles = [] }) {
  const safeRoles = roles.filter(Boolean);
  const reduceMotion = useReducedMotion();

  const [text, setText] = useState('');
  const [index, setIndex] = useState(0);
  const [deleting, setDeleting] = useState(false);
  const timer = useRef(null);

  useEffect(() => {
    if (reduceMotion || safeRoles.length === 0) return undefined;

    const current = safeRoles[index % safeRoles.length];

    if (!deleting && text === current) {
      timer.current = setTimeout(() => setDeleting(true), HOLD_MS);
    } else if (deleting && text === '') {
      setDeleting(false);
      setIndex((i) => (i + 1) % safeRoles.length);
    } else {
      timer.current = setTimeout(
        () =>
          setText(deleting ? current.slice(0, text.length - 1) : current.slice(0, text.length + 1)),
        deleting ? DELETE_MS : TYPE_MS
      );
    }

    return () => clearTimeout(timer.current);
  }, [text, deleting, index, reduceMotion, safeRoles]);

  if (safeRoles.length === 0) return null;

  if (reduceMotion) {
    return (
      <p className={styles.rotator}>
        <span className={styles.prompt}>&gt;</span>
        {safeRoles.join(' · ')}
      </p>
    );
  }

  return (
    <p className={styles.rotator}>
      <span className={styles.prompt}>&gt;</span>
      {/* The full list stays in the DOM for crawlers and screen readers. */}
      <span className="visually-hidden">{safeRoles.join(', ')}</span>
      <span aria-hidden="true">
        {text}
        <span className={styles.caret} />
      </span>
    </p>
  );
}
