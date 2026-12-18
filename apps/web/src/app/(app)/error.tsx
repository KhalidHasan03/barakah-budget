'use client';

import Link from 'next/link';

export default function AppError({ error, retry }: { error: unknown; retry: () => void }) {
  const digest = error instanceof Error && 'digest' in error ? String(error.digest) : undefined;
  return (
    <div className="card stack" role="alert">
      <p className="eyebrow">Something went wrong</p>
      <h1>We couldn&apos;t load this page</h1>
      <p className="muted">
        Your data is safe. This is usually a brief connection problem with the server.
      </p>
      {digest && <p className="faint">Reference: {digest}</p>}
      <div className="cluster">
        <button type="button" className="btn" onClick={() => retry()}>
          Try again
        </button>
        <Link href="/dashboard" className="btn btn--secondary">
          Back to overview
        </Link>
      </div>
    </div>
  );
}
