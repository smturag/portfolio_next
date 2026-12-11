'use client';

import { useId } from 'react';

/**
 * A labelled on/off switch backed by a real checkbox.
 *
 * `peer-*` variants only reach siblings, so the checked styles are declared
 * on the <label> (the checkbox's sibling) and target the track and thumb as
 * descendants from there.
 */
export default function Toggle({ label, description, checked, onChange }) {
  const id = useId();

  return (
    <div className="flex">
      <input
        id={id}
        type="checkbox"
        checked={Boolean(checked)}
        onChange={(event) => onChange(event.target.checked)}
        className="peer sr-only"
      />

      <label
        htmlFor={id}
        className="inline-flex cursor-pointer items-center gap-3 peer-checked:[&_[data-thumb]]:translate-x-4 peer-checked:[&_[data-thumb]]:bg-accent peer-checked:[&_[data-track]]:border-accent peer-checked:[&_[data-track]]:bg-accent-surface peer-focus-visible:[&_[data-track]]:outline peer-focus-visible:[&_[data-track]]:outline-2 peer-focus-visible:[&_[data-track]]:outline-offset-2 peer-focus-visible:[&_[data-track]]:outline-accent"
      >
        <span
          data-track
          aria-hidden="true"
          className="relative h-6 w-10 shrink-0 rounded-full border border-line-bold bg-bg-subtle transition-colors duration-150"
        >
          <span
            data-thumb
            className="absolute top-0.5 left-0.5 size-4 rounded-full bg-fg-subtle transition-[translate,background-color] duration-150"
          />
        </span>

        <span className="flex flex-col">
          <span className="text-xs font-medium">{label}</span>
          {description ? <span className="text-2xs text-fg-subtle">{description}</span> : null}
        </span>
      </label>
    </div>
  );
}
