'use client';

export default function DashboardError({ reset }: { error: Error; reset: () => void }) {
  return (
    <main>
      <div className="card stack">
        <h1>Something went wrong</h1>
        <p className="muted">We couldn&apos;t load your budget. Please try again.</p>
        <div>
          <button type="button" onClick={reset}>
            Try again
          </button>
        </div>
      </div>
    </main>
  );
}
