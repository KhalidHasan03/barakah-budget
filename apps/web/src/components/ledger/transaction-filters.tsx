import type { Account, Category } from '@barakah/shared';
import Link from 'next/link';
import type { TransactionFilters as Filters } from '../../lib/filters';

/** Plain GET form: filters live in the URL, work without JavaScript, and can be bookmarked. */
export function TransactionFilters({
  filters,
  accounts,
  categories,
}: {
  filters: Filters;
  accounts: Account[];
  categories: Category[];
}) {
  const active = Boolean(filters.from || filters.to || filters.accountId || filters.categoryId);
  return (
    <form method="get" action="/transactions" className="form" aria-label="Filter transactions">
      <div className="form-row">
        <div className="field">
          <label className="field-label" htmlFor="f-from">
            From
          </label>
          <input
            id="f-from"
            className="input"
            type="date"
            name="from"
            defaultValue={filters.from}
          />
        </div>
        <div className="field">
          <label className="field-label" htmlFor="f-to">
            To
          </label>
          <input id="f-to" className="input" type="date" name="to" defaultValue={filters.to} />
        </div>
        <div className="field">
          <label className="field-label" htmlFor="f-account">
            Account
          </label>
          <select
            id="f-account"
            className="select"
            name="accountId"
            defaultValue={filters.accountId ?? ''}
          >
            <option value="">All accounts</option>
            {accounts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
                {a.archived ? ' (archived)' : ''}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label className="field-label" htmlFor="f-category">
            Category
          </label>
          <select
            id="f-category"
            className="select"
            name="categoryId"
            defaultValue={filters.categoryId ?? ''}
          >
            <option value="">All categories</option>
            <optgroup label="Spending">
              {categories
                .filter((c) => c.kind === 'EXPENSE')
                .map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
            </optgroup>
            <optgroup label="Income">
              {categories
                .filter((c) => c.kind === 'INCOME')
                .map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
            </optgroup>
          </select>
        </div>
      </div>
      <div className="cluster">
        <button type="submit" className="btn btn--secondary btn--sm">
          Apply filters
        </button>
        {active && (
          <Link href="/transactions" className="btn btn--ghost btn--sm">
            Clear
          </Link>
        )}
      </div>
    </form>
  );
}
