'use client';

import { useRef, useState } from 'react';
import Icon from '@/components/ui/Icon';
import styles from './Admin.module.css';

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
    <div className="field">
      <span className="field__label">{label}</span>

      <div className={styles.upload}>
        <span className={styles.uploadPreview}>
          {value && preview === 'image' ? (
            // Arbitrary user-supplied URL — plain <img> avoids the optimizer's
            // host allowlist for files that have only just been uploaded.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="" />
          ) : (
            <Icon name={preview === 'image' ? 'image' : 'file'} size="1.25rem" />
          )}
        </span>

        <div className={styles.uploadBody}>
          <p className={styles.uploadMeta}>{value || 'No file set'}</p>

          <div className={styles.uploadActions}>
            <button
              type="button"
              className="btn btn--ghost"
              onClick={() => inputRef.current?.click()}
              disabled={busy}
            >
              <Icon name="upload" />
              {busy ? 'Uploading…' : 'Choose file'}
            </button>

            {value ? (
              <a href={value} target="_blank" rel="noopener noreferrer" className="btn btn--quiet">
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
            className={styles.fileInput}
            tabIndex={-1}
            aria-hidden="true"
          />
        </div>
      </div>

      {hint ? <p className="field__hint">{hint}</p> : null}
    </div>
  );
}
