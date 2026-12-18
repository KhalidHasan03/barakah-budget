import { formatMinor } from '@barakah/shared';

/** An amount in minor units. `kind` adds a +/− sign and colour; otherwise negatives turn red. */
export function Money({
  minor,
  currency,
  kind,
  tone,
}: {
  minor: number;
  currency: string;
  kind?: 'INCOME' | 'EXPENSE';
  /** Colour without a sign (e.g. monthly income/spending totals). */
  tone?: 'income' | 'expense';
}) {
  if (kind) {
    return (
      <span className={`money money--${kind.toLowerCase()}`}>
        <span aria-hidden="true">{kind === 'INCOME' ? '+' : '−'}</span>
        <span className="sr-only">{kind === 'INCOME' ? 'income ' : 'expense '}</span>
        {formatMinor(minor, currency)}
      </span>
    );
  }
  const cls = tone ? `money--${tone}` : minor < 0 ? 'money--negative' : '';
  return <span className={`money ${cls}`}>{formatMinor(minor, currency)}</span>;
}
