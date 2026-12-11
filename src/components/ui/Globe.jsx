'use client';

import { useEffect, useRef } from 'react';
import { LAND_MASK_BASE64, MASK_HEIGHT, MASK_WIDTH } from './landMask';

const POINT_COUNT = 7000; // sphere samples; roughly a third survive the land mask
const TILT = (18 * Math.PI) / 180;
const SPIN = 0.085; // radians per second
const LENS_RADIUS = 150; // css pixels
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

/**
 * A globe fixed behind the whole page, with a lens under the pointer.
 *
 * The canvas covers the viewport and never scrolls, so canvas coordinates
 * and viewport coordinates are the same — which lets the cursor ring and
 * the lens share one eased position.
 */
export default function Globe() {
  const canvasRef = useRef(null);
  const ringRef = useRef(null);
  const dotRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ring = ringRef.current;
    const dot = dotRef.current;
    if (!canvas) return undefined;

    const context = canvas.getContext('2d', { alpha: true });
    if (!context) return undefined;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const finePointer = window.matchMedia('(pointer: fine)');
    const custom = finePointer.matches && !reduced.matches;

    const points = buildLandPoints();
    const buckets = Array.from({ length: ALPHA_STEPS }, () => []);

    const state = {
      angle: 0,
      width: 0,
      height: 0,
      pointerX: -9999,
      pointerY: -9999,
      // Trails the pointer, so the lens and the ring glide rather than snap.
      lensX: -9999,
      lensY: -9999,
      hovering: false,
      running: true,
      lastTime: 0,
    };

    const readPalette = () => {
      const styles = getComputedStyle(canvas);
      return {
        dot: styles.getPropertyValue('--globe-dot').trim() || '120, 140, 255',
        halo: styles.getPropertyValue('--globe-halo').trim() || '90, 110, 230',
      };
    };

    let palette = readPalette();

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      state.width = window.innerWidth;
      state.height = window.innerHeight;
      canvas.width = Math.max(1, Math.round(state.width * ratio));
      canvas.height = Math.max(1, Math.round(state.height * ratio));
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const draw = (time) => {
      const delta = state.lastTime ? Math.min((time - state.lastTime) / 1000, 0.1) : 0;
      state.lastTime = time;

      if (!reduced.matches) state.angle += SPIN * delta;

      // Chase the pointer; 11/s closes the gap in about a fifth of a second.
      const chase = 1 - Math.exp(-11 * delta);
      state.lensX += (state.pointerX - state.lensX) * chase;
      state.lensY += (state.pointerY - state.lensY) * chase;

      if (ring && custom) {
        ring.style.transform =
          'translate3d(' + state.lensX + 'px, ' + state.lensY + 'px, 0) translate(-50%, -50%)';
      }

      const { width, height } = state;
      context.clearRect(0, 0, width, height);

      const radius = Math.max(150, Math.min(width * 0.42, height * 0.46, 460));
      const centreX = width * 0.5;
      const centreY = height * 0.5;

      const cosA = Math.cos(state.angle);
      const sinA = Math.sin(state.angle);
      const cosT = Math.cos(TILT);
      const sinT = Math.sin(TILT);

      const lensOn = state.hovering && custom;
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
        let size = 1.1 + depth * 0.8;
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

        const alpha = (0.22 + depth * 0.68) * (1 + glow * 0.75);
        const step = Math.min(ALPHA_STEPS - 1, Math.floor(alpha * ALPHA_STEPS));
        buckets[step].push(x, y, size);
      }

      // Atmosphere: a soft rim just outside the sphere's edge.
      context.beginPath();
      context.arc(centreX, centreY, radius * 1.02, 0, Math.PI * 2);
      context.strokeStyle = 'rgba(' + palette.halo + ', 0.2)';
      context.lineWidth = 1;
      context.stroke();

      // A pool of light under the lens, so the magnified patch reads as lit
      // rather than merely larger.
      if (lensOn) {
        const pool = context.createRadialGradient(lensX, lensY, 0, lensX, lensY, LENS_RADIUS);
        pool.addColorStop(0, 'rgba(' + palette.halo + ', 0.14)');
        pool.addColorStop(1, 'rgba(' + palette.halo + ', 0)');
        context.fillStyle = pool;
        context.beginPath();
        context.arc(lensX, lensY, LENS_RADIUS, 0, Math.PI * 2);
        context.fill();
      }

      for (let step = 0; step < ALPHA_STEPS; step += 1) {
        const bucket = buckets[step];
        if (bucket.length === 0) continue;

        context.fillStyle = 'rgba(' + palette.dot + ', ' + ((step + 1) / ALPHA_STEPS) * 0.9 + ')';
        context.beginPath();
        for (let i = 0; i < bucket.length; i += 3) {
          const size = bucket[i + 2];
          context.moveTo(bucket[i] + size, bucket[i + 1]);
          context.arc(bucket[i], bucket[i + 1], size, 0, Math.PI * 2);
        }
        context.fill();
      }

      // With motion reduced the globe is a still image: draw it once and
      // redraw only when something it depends on changes.
      if (state.running && !reduced.matches) frame = requestAnimationFrame(draw);
    };

    let frame = 0;

    const schedule = () => {
      cancelAnimationFrame(frame);
      state.lastTime = 0;
      frame = requestAnimationFrame(draw);
    };

    const show = (visible) => {
      if (!custom) return;
      const opacity = visible ? '1' : '0';
      if (ring) ring.style.opacity = opacity;
      if (dot) dot.style.opacity = opacity;
    };

    const onPointerMove = (event) => {
      state.pointerX = event.clientX;
      state.pointerY = event.clientY;

      if (!state.hovering) {
        // Place the lens before revealing it, or it flies in from a corner.
        state.lensX = event.clientX;
        state.lensY = event.clientY;
        state.hovering = true;
        show(true);
      }

      if (!custom) return;

      // The dot tracks exactly; the ring lags behind it in the frame loop.
      if (dot) {
        dot.style.transform =
          'translate3d(' + event.clientX + 'px, ' + event.clientY + 'px, 0) translate(-50%, -50%)';
      }

      const target = event.target;
      const interactive = Boolean(target?.closest?.('a, button, [role="button"], summary'));
      const typing = Boolean(target?.closest?.('input, textarea, select'));
      const mode = typing ? 'text' : interactive ? 'active' : 'idle';

      if (ring) ring.dataset.state = mode;
      if (dot) dot.dataset.state = mode;
      // Give the system caret back over form fields.
      document.documentElement.dataset.globeCursor = typing ? 'off' : 'on';
    };

    const onPointerLeave = () => {
      state.hovering = false;
      show(false);
    };

    // Run only while the tab is in front; a canvas spinning behind a hidden
    // page is pure battery drain.
    const sync = () => {
      const shouldRun = !document.hidden;
      if (shouldRun === state.running) return;
      state.running = shouldRun;
      if (shouldRun) schedule();
      else cancelAnimationFrame(frame);
    };

    const onResize = () => {
      resize();
      if (reduced.matches) schedule();
    };

    const onTheme = () => {
      palette = readPalette();
      if (reduced.matches) schedule();
    };

    resize();
    schedule();
    if (custom) document.documentElement.dataset.globeCursor = 'on';

    window.addEventListener('resize', onResize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('blur', onPointerLeave);
    document.addEventListener('mouseleave', onPointerLeave);
    document.addEventListener('visibilitychange', sync);

    const themeObserver = new MutationObserver(onTheme);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    return () => {
      cancelAnimationFrame(frame);
      themeObserver.disconnect();
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('blur', onPointerLeave);
      document.removeEventListener('mouseleave', onPointerLeave);
      document.removeEventListener('visibilitychange', sync);
      delete document.documentElement.dataset.globeCursor;
    };
  }, []);

  return (
    <>
      <canvas ref={canvasRef} aria-hidden="true" data-globe-canvas />
      <div ref={ringRef} aria-hidden="true" data-globe-ring data-state="idle" />
      <div ref={dotRef} aria-hidden="true" data-globe-dot data-state="idle" />
    </>
  );
}
