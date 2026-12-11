'use client';

import { useEffect, useRef } from 'react';
import { LAND_MASK_BASE64, MASK_HEIGHT, MASK_WIDTH } from './landMask';

const POINT_COUNT = 7000; // sphere samples; roughly a third land up after masking
const TILT = (18 * Math.PI) / 180;
const SPIN = 0.085; // radians per second
const LENS_RADIUS = 168; // css pixels
const LENS_POWER = 0.55; // < 1 magnifies the centre of the lens
const ALPHA_STEPS = 7; // dots are batched per alpha bucket to limit state changes

/** Unpack the 1-bit land bitmap into a byte per cell for fast lookups. */
function decodeMask() {
  const binary = atob(LAND_MASK_BASE64);
  const cells = new Uint8Array(MASK_WIDTH * MASK_HEIGHT);

  for (let i = 0; i < cells.length; i += 1) {
    const byte = binary.charCodeAt(i >> 3);
    cells[i] = (byte >> (7 - (i & 7))) & 1;
  }

  return cells;
}

/**
 * Points spread evenly over the sphere, keeping only the ones over land.
 *
 * A latitude/longitude grid bunches up at the poles; the Fibonacci spiral
 * keeps the spacing even, so the continents read at any rotation.
 */
function buildLandPoints() {
  const mask = decodeMask();
  const golden = Math.PI * (3 - Math.sqrt(5));
  const points = [];

  for (let i = 0; i < POINT_COUNT; i += 1) {
    const y = 1 - (i / (POINT_COUNT - 1)) * 2;
    const ring = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = golden * i;
    const x = Math.cos(theta) * ring;
    const z = Math.sin(theta) * ring;

    const lat = Math.asin(y) * (180 / Math.PI);
    const lon = Math.atan2(z, x) * (180 / Math.PI);

    const column = Math.min(MASK_WIDTH - 1, Math.floor(((lon + 180) / 360) * MASK_WIDTH));
    const row = Math.min(MASK_HEIGHT - 1, Math.floor(((90 - lat) / 180) * MASK_HEIGHT));

    if (mask[row * MASK_WIDTH + column]) points.push(x, y, z);
  }

  return new Float32Array(points);
}

export default function Globe({ className = '' }) {
  const canvasRef = useRef(null);
  const cursorRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const cursor = cursorRef.current;
    if (!canvas) return undefined;

    const context = canvas.getContext('2d', { alpha: true });
    if (!context) return undefined;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const finePointer = window.matchMedia('(pointer: fine)');
    const host = canvas.parentElement?.parentElement ?? null;

    const points = buildLandPoints();
    const buckets = Array.from({ length: ALPHA_STEPS }, () => []);

    // Read by the frame loop; kept in one object so listeners can update it
    // without re-running the effect.
    const state = {
      angle: 0,
      width: 0,
      height: 0,
      pointerX: 0,
      pointerY: 0,
      // Eased towards the pointer so the lens trails it rather than snapping.
      lensX: 0,
      lensY: 0,
      hovering: false,
      onScreen: true,
      running: true,
      lastTime: 0,
    };

    const readStyle = () => {
      const styles = getComputedStyle(canvas);
      return {
        dot: styles.getPropertyValue('--globe-dot').trim() || '120, 140, 255',
        halo: styles.getPropertyValue('--globe-halo').trim() || '90, 110, 230',
      };
    };

    let palette = readStyle();

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 2);

      state.width = rect.width;
      state.height = rect.height;
      canvas.width = Math.max(1, Math.round(rect.width * ratio));
      canvas.height = Math.max(1, Math.round(rect.height * ratio));
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const draw = (time) => {
      const delta = state.lastTime ? Math.min((time - state.lastTime) / 1000, 0.1) : 0;
      state.lastTime = time;

      if (!reduced.matches) state.angle += SPIN * delta;

      // Chase the pointer so the lens glides; 12/s reaches it in ~0.2s.
      const chase = 1 - Math.exp(-12 * delta);
      state.lensX += (state.pointerX - state.lensX) * chase;
      state.lensY += (state.pointerY - state.lensY) * chase;

      const { width, height } = state;
      context.clearRect(0, 0, width, height);

      const radius = Math.min(width * 0.52, height * 0.52, 420);
      const centreX = width > 1024 ? width * 0.66 : width * 0.5;
      const centreY = height * 0.5;

      const cosA = Math.cos(state.angle);
      const sinA = Math.sin(state.angle);
      const cosT = Math.cos(TILT);
      const sinT = Math.sin(TILT);

      const lensOn = state.hovering && finePointer.matches && !reduced.matches;
      const { lensX, lensY } = state;

      for (const bucket of buckets) bucket.length = 0;

      for (let i = 0; i < points.length; i += 3) {
        const px = points[i];
        const py = points[i + 1];
        const pz = points[i + 2];

        // Spin about the polar axis, then tilt the axis towards the viewer.
        const rx = px * cosA + pz * sinA;
        const rz = pz * cosA - px * sinA;
        const ry = py * cosT - rz * sinT;
        const depth = py * sinT + rz * cosT;

        if (depth <= 0.02) continue; // on the far side of the globe

        let x = centreX + rx * radius;
        let y = centreY - ry * radius;
        let size = 1.15 + depth * 0.85;
        let glow = 0;

        if (lensOn) {
          const dx = x - lensX;
          const dy = y - lensY;
          const distance = Math.hypot(dx, dy);

          if (distance < LENS_RADIUS && distance > 0.001) {
            // A fisheye: pull the radius in towards the centre so the
            // middle of the lens spreads out, leaving the rim continuous.
            const pulled = LENS_RADIUS * Math.pow(distance / LENS_RADIUS, LENS_POWER);
            x = lensX + (dx / distance) * pulled;
            y = lensY + (dy / distance) * pulled;

            glow = 1 - distance / LENS_RADIUS;
            size *= 1 + glow * 1.5;
          }
        }

        const alpha = (0.26 + depth * 0.74) * (1 + glow * 0.75);
        const step = Math.min(ALPHA_STEPS - 1, Math.floor(alpha * ALPHA_STEPS));
        buckets[step].push(x, y, size);
      }

      // Atmosphere: a soft rim just inside the sphere's edge.
      context.beginPath();
      context.arc(centreX, centreY, radius * 1.02, 0, Math.PI * 2);
      context.strokeStyle = `rgba(${palette.halo}, 0.22)`;
      context.lineWidth = 1;
      context.stroke();

      // A pool of light under the lens, so the magnified patch reads as lit
      // rather than merely larger.
      if (lensOn) {
        const pool = context.createRadialGradient(lensX, lensY, 0, lensX, lensY, LENS_RADIUS);
        pool.addColorStop(0, `rgba(${palette.halo}, 0.16)`);
        pool.addColorStop(1, `rgba(${palette.halo}, 0)`);
        context.fillStyle = pool;
        context.beginPath();
        context.arc(lensX, lensY, LENS_RADIUS, 0, Math.PI * 2);
        context.fill();
      }

      for (let step = 0; step < ALPHA_STEPS; step += 1) {
        const bucket = buckets[step];
        if (bucket.length === 0) continue;

        context.fillStyle = `rgba(${palette.dot}, ${((step + 1) / ALPHA_STEPS) * 0.9})`;
        context.beginPath();
        for (let i = 0; i < bucket.length; i += 3) {
          const size = bucket[i + 2];
          context.moveTo(bucket[i] + size, bucket[i + 1]);
          context.arc(bucket[i], bucket[i + 1], size, 0, Math.PI * 2);
        }
        context.fill();
      }

      // With motion reduced the globe is a still image: draw it once and
      // only redraw when something it depends on changes.
      if (state.running && !reduced.matches) frame = requestAnimationFrame(draw);
    };

    let frame = 0;

    const schedule = () => {
      cancelAnimationFrame(frame);
      state.lastTime = 0;
      frame = requestAnimationFrame(draw);
    };

    const onPointerMove = (event) => {
      const rect = canvas.getBoundingClientRect();
      const inside =
        event.clientX >= rect.left &&
        event.clientX <= rect.right &&
        event.clientY >= rect.top &&
        event.clientY <= rect.bottom;

      state.hovering = inside;
      if (!inside) {
        if (cursor) cursor.style.opacity = '0';
        return;
      }

      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      state.pointerX = x;
      state.pointerY = y;

      if (cursor && finePointer.matches && !reduced.matches) {
        const interactive = Boolean(event.target?.closest?.('a, button, input, textarea'));
        cursor.style.opacity = '1';
        // The ring sits in a fixed layer above the content, so it is placed
        // in viewport coordinates rather than the canvas's.
        cursor.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0) translate(-50%, -50%)`;
        cursor.dataset.interactive = interactive ? 'true' : 'false';
      }
    };

    const onPointerLeave = () => {
      state.hovering = false;
      if (cursor) cursor.style.opacity = '0';
    };

    // Run only while the hero is on screen and the tab is in front; a
    // canvas spinning behind three other sections is pure battery drain.
    const sync = () => {
      const shouldRun = state.onScreen && !document.hidden;
      if (shouldRun === state.running) return;
      state.running = shouldRun;
      if (shouldRun) schedule();
      else cancelAnimationFrame(frame);
    };

    const onVisibility = sync;

    const onTheme = () => {
      palette = readStyle();
      if (reduced.matches) schedule();
    };

    const observer = new ResizeObserver(() => {
      resize();
      if (reduced.matches) schedule();
    });
    observer.observe(canvas);
    resize();
    schedule();

    const onScreenObserver = new IntersectionObserver(
      ([entry]) => {
        state.onScreen = entry.isIntersecting;
        sync();
      },
      { rootMargin: '120px' }
    );
    onScreenObserver.observe(canvas);

    // Hide the system cursor only where the custom one takes over, and only
    // when there is a real pointer to replace.
    if (host && finePointer.matches && !reduced.matches) host.dataset.globeCursor = 'on';

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('blur', onPointerLeave);
    document.addEventListener('mouseleave', onPointerLeave);
    document.addEventListener('visibilitychange', onVisibility);

    const themeObserver = new MutationObserver(onTheme);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      onScreenObserver.disconnect();
      themeObserver.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('blur', onPointerLeave);
      document.removeEventListener('mouseleave', onPointerLeave);
      document.removeEventListener('visibilitychange', onVisibility);
      if (host) delete host.dataset.globeCursor;
    };
  }, []);

  return (
    <>
      <div aria-hidden="true" className={`pointer-events-none absolute inset-0 ${className}`}>
        <canvas ref={canvasRef} className="size-full" />
      </div>
      <div
        ref={cursorRef}
        data-globe-ring
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-200 opacity-0 will-change-transform"
      />
    </>
  );
}
