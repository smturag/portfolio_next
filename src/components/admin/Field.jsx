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
    <div className="field">
      <label className="field__label" htmlFor={id}>
        {label}
      </label>
      {multiline ? (
        <textarea {...shared} rows={rows} />
      ) : (
        <input {...shared} type={type} list={list} />
      )}
      {hint ? <p className="field__hint">{hint}</p> : null}
    </div>
  );
}
