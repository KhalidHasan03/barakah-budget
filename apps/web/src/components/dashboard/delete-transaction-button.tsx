'use client';

import { browserApi } from '../../lib/browser-api';
import { useMutation } from './use-mutation';

export function DeleteTransactionButton({ ledgerId, id }: { ledgerId: string; id: string }) {
  const { busy, message, run } = useMutation();
  return (
    <>
      <button
        type="button"
        className="link"
        disabled={busy}
        aria-label="Delete transaction"
        onClick={() => {
          if (!window.confirm('Delete this transaction? This cannot be undone.')) return;
          void run(() =>
            browserApi(`/ledgers/${ledgerId}/transactions/${id}`, null, { method: 'DELETE' }),
          );
        }}
      >
        Delete
      </button>
      {message && <span className="error">{message}</span>}
    </>
  );
}
