'use client';

import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

const TYPE_MS = 55;
const DELETE_MS = 28;
const HOLD_MS = 1900;

/**
 * Types each role out, holds it, deletes it and moves on — a tiny stand-in
 * for a typewriter dependency. With reduced motion it lists the roles as
 * static text instead.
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

  const wrapper = 'flex min-h-[1.8em] items-baseline gap-2 font-mono text-lg tracking-tight';

  if (reduceMotion) {
    return (
      <p className={wrapper}>
        <span className="text-accent-text">&gt;</span>
        {safeRoles.join(' · ')}
      </p>
    );
  }

  return (
    <p className={wrapper}>
      <span className="text-accent-text">&gt;</span>
      {/* The full list stays in the DOM for crawlers and screen readers. */}
      <span className="sr-only">{safeRoles.join(', ')}</span>
      <span aria-hidden="true">
        {text}
        <span className="ml-[0.1ch] inline-block h-[1.05em] w-[0.55ch] translate-y-[0.12em] animate-[caret-blink_1.05s_steps(2,start)_infinite] bg-accent-text" />
      </span>
    </p>
  );
}
