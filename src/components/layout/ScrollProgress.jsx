'use client';

import { useEffect, useRef } from 'react';

/**
 * A hairline reading-progress bar along the bottom edge of the header.
 * Written straight to the DOM through a ref and rAF — a state update per
 * scroll event would re-render the whole header.
 */
export default function ScrollProgress() {
  const ref = useRef(null);

  useEffect(() => {
    let frame = 0;

    const update = () => {
      frame = 0;
      const el = ref.current;
      if (!el) return;
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const progress = scrollable > 0 ? window.scrollY / scrollable : 0;
      el.style.scale = `${Math.min(1, Math.max(0, progress))} 1`;
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <span
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 -bottom-px h-0.5 origin-left scale-x-0 bg-accent transition-[scale] duration-100 ease-linear"
    />
  );
}
