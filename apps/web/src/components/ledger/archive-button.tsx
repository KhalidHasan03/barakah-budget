'use client';

import { browserApi } from '../../lib/browser-api';
import { useMutation } from './use-mutation';

/** Archive or restore an account or category (history is always kept). */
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
  return (
    <>
      <button
        type="button"
        className="btn btn--ghost btn--sm"
        disabled={busy}
        aria-label={`${archived ? 'Restore' : 'Archive'} ${name}`}
        onClick={() =>
          void run(() => browserApi(path, null, { method: 'PATCH', body: { archived: !archived } }))
        }
      >
        {archived ? 'Restore' : 'Archive'}
      </button>
      {message && (
        <span className="field-error" role="alert">
          {message}
        </span>
      )}
    </>
  );
}
