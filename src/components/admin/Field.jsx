'use client';

import { useId } from 'react';

/**
 * A labelled text input or textarea. `multiline` switches to a textarea;
 * everything else is a normal input of the given type.
 */
export default function Field({
  label,
  value,
  onChange,
  hint,
  placeholder,
  type = 'text',
  multiline = false,
  rows = 4,
  disabled = false,
  required = false,
  list,
}) {
  const id = useId();
  const shared = {
    id,
    className: 'input',
    value: value ?? '',
    placeholder,
    disabled,
    required,
    onChange: (event) => onChange(event.target.value),
  };

  return (
    <div className="flex flex-col gap-2">
      <label className="field-label" htmlFor={id}>
        {label}
      </label>
      {multiline ? (
        <textarea {...shared} rows={rows} className="input min-h-28 resize-y leading-relaxed" />
      ) : (
        <input {...shared} type={type} list={list} />
      )}
      {hint ? <p className="text-xs text-fg-subtle">{hint}</p> : null}
    </div>
  );
}
