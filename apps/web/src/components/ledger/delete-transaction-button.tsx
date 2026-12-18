'use client';

import { useState } from 'react';
import { browserApi } from '../../lib/browser-api';
import { useMutation } from './use-mutation';

/** Two-step inline delete: no blocking browser dialog, and keyboard friendly. */
export function DeleteTransactionButton({
  ledgerId,
  id,
  label,
}: {
  ledgerId: string;
  id: string;
  label: string;
}) {
  const { busy, message, run } = useMutation();
  const [confirming, setConfirming] = useState(false);

  if (!confirming) {
    return (
      <button
        type="button"
        className="btn btn--ghost btn--sm"
        aria-label={`Delete ${label}`}
        onClick={() => setConfirming(true)}
      >
        Delete
      </button>
    );
  }
  return (
    <span className="cluster" style={{ gap: '0.4rem', justifyContent: 'flex-end' }}>
      <button
        type="button"
        className="btn btn--danger btn--sm"
        disabled={busy}
        autoFocus
        aria-label={`Confirm deleting ${label}`}
        onClick={() =>
          void run(() =>
            browserApi(`/ledgers/${ledgerId}/transactions/${id}`, null, { method: 'DELETE' }),
          )
        }
      >
        {busy ? 'Deleting…' : 'Confirm'}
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
