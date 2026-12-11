'use client';

import { useRef, useState } from 'react';
import Icon from '@/components/ui/Icon';

/**
 * Uploads one file to /api/upload and reports the stored URL back. Also shows
 * the current value, with an inline preview for images.
 */
export default function UploadField({
  label,
  value,
  onChange,
  uploadType,
  accept,
  preview = 'image',
  hint,
  onStatus,
}) {
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);

  const handleFile = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setBusy(true);
    try {
      const body = new FormData();
      body.append('file', file);
      if (uploadType) body.append('type', uploadType);

      const response = await fetch('/api/upload', { method: 'POST', body });
      const result = await response.json().catch(() => ({}));

      if (response.ok && result.success) {
        onChange(result.url);
        onStatus?.({ type: 'success', text: `Uploaded ${file.name}.` });
      } else {
        onStatus?.({ type: 'error', text: result.error || 'Upload failed.' });
      }
    } catch {
      onStatus?.({ type: 'error', text: 'Upload failed — the server could not be reached.' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <span className="field-label">{label}</span>

      <div className="flex flex-wrap items-center gap-4 rounded-md border border-dashed border-line-bold bg-bg-subtle p-4">
        <span className="grid size-18 shrink-0 place-items-center overflow-hidden rounded-sm border border-line bg-surface text-fg-subtle">
          {value && preview === 'image' ? (
            // An arbitrary user-supplied URL — a plain <img> avoids the
            // optimizer's host allowlist for a file just uploaded.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="" className="size-full object-cover" />
          ) : (
            <Icon name={preview === 'image' ? 'image' : 'file'} size="1.25rem" />
          )}
        </span>

        <div className="flex min-w-0 flex-1 basis-56 flex-col gap-2">
          <p className="font-mono text-2xs [overflow-wrap:anywhere] text-fg-subtle">
            {value || 'No file set'}
          </p>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => inputRef.current?.click()}
              disabled={busy}
            >
              <Icon name="upload" />
              {busy ? 'Uploading…' : 'Choose file'}
            </button>

            {value ? (
              <a href={value} target="_blank" rel="noopener noreferrer" className="btn btn-quiet">
                <Icon name="arrowUpRight" />
                Open
              </a>
            ) : null}
          </div>

          <input
            ref={inputRef}
            type="file"
            accept={accept}
            onChange={handleFile}
            tabIndex={-1}
            aria-hidden="true"
            className="pointer-events-none absolute size-px opacity-0"
          />
        </div>
      </div>

      {hint ? <p className="text-xs text-fg-subtle">{hint}</p> : null}
    </div>
  );
}
