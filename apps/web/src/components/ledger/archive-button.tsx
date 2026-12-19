'use client';

import { useState } from 'react';
import { browserApi } from '../../lib/browser-api';
import { useMutation } from './use-mutation';

/**
 * Archive (two-step) or restore (one click) an account or category. History is always kept;
 * archived items just can't be used for new transactions.
 */
export function ArchiveButton({
  path,
  archived,
  name,
}: {
  path: string;
  archived: boolean;
  name: string;
}) {
  const { busy, message, run } = useMutation();
  const [confirming, setConfirming] = useState(false);
  const toggle = () =>
    void run(() => browserApi(path, null, { method: 'PATCH', body: { archived: !archived } })).then(
      (ok) => {
        if (ok) setConfirming(false);
      },
    );

  if (archived) {
    return (
      <span className="cluster" style={{ gap: '0.4rem' }}>
        <button
          type="button"
          className="btn btn--ghost btn--sm"
          disabled={busy}
          aria-label={`Restore ${name}`}
          onClick={toggle}
        >
          {busy ? 'Restoring…' : 'Restore'}
        </button>
        {message && (
          <span className="field-error" role="alert">
            {message}
          </span>
        )}
      </span>
    );
  }

  if (!confirming) {
    return (
      <button
        type="button"
        className="btn btn--ghost btn--sm"
        aria-label={`Archive ${name}`}
        onClick={() => setConfirming(true)}
      >
        Archive
      </button>
    );
  }

  return (
    <span className="cluster confirm" style={{ gap: '0.4rem' }}>
      <button
        type="button"
        className="btn btn--danger btn--sm"
        disabled={busy}
        autoFocus
        aria-label={`Confirm archiving ${name}`}
        onClick={toggle}
      >
        {busy ? 'Archiving…' : 'Confirm'}
      </button>
      <button type="button" className="btn btn--ghost btn--sm" onClick={() => setConfirming(false)}>
        Cancel
      </button>
      {message && (
        <span className="field-error" role="alert">
          {message}
        </span>
      )}
    </span>
  );
}
