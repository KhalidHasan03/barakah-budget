import { Skeleton } from '../../components/ui/blocks';

export default function Loading() {
  return (
    <div className="stack" role="status" aria-live="polite">
      <span className="sr-only">Loading your budget…</span>
      <Skeleton height="2.2rem" width="16rem" />
      <div className="grid-cards">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="card stack-sm">
            <Skeleton height="0.8rem" width="50%" />
            <Skeleton height="1.8rem" width="70%" />
          </div>
        ))}
      </div>
      <div className="card stack">
        {[0, 1, 2, 3, 4].map((i) => (
          <Skeleton key={i} height="1.4rem" />
        ))}
      </div>
    </div>
  );
}
