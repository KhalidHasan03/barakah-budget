import type { Account, Category, Transaction } from '@barakah/shared';
import { Money } from '../ui/money';
import { DeleteTransactionButton } from './delete-transaction-button';

const dateFmt = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

export function formatDate(d: string): string {
  return dateFmt.format(new Date(`${d}T00:00:00Z`));
}

export function TransactionsTable({
  ledgerId,
  currency,
  items,
  accounts,
  categories,
  caption,
}: {
  ledgerId: string;
  currency: string;
  items: Transaction[];
  accounts: Account[];
  categories: Category[];
  caption: string;
}) {
  const accountName = new Map(accounts.map((a) => [a.id, a.name]));
  const categoryName = new Map(categories.map((c) => [c.id, c.name]));
  return (
    <div className="table-wrap">
      <table className="table">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            <th scope="col">Date</th>
            <th scope="col">Details</th>
            <th scope="col">Account</th>
            <th scope="col" className="num">
              Amount
            </th>
            <th scope="col">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {items.map((t) => {
            const category = t.categoryId ? categoryName.get(t.categoryId) : undefined;
            const label = `${category ?? 'uncategorised'} ${t.kind === 'INCOME' ? 'income' : 'expense'} on ${formatDate(t.occurredOn)}`;
            return (
              <tr key={t.id}>
                <td className="faint" style={{ whiteSpace: 'nowrap' }}>
                  {formatDate(t.occurredOn)}
                </td>
                <td>
                  <div className="list-item-main">
                    <span>{category ?? <span className="faint">Uncategorised</span>}</span>
                    {t.note && <span className="list-item-meta">{t.note}</span>}
                  </div>
                </td>
                <td className="muted">{accountName.get(t.accountId) ?? '—'}</td>
                <td className="num">
                  <Money minor={t.amountMinor} currency={currency} kind={t.kind} />
                </td>
                <td className="actions">
                  <DeleteTransactionButton ledgerId={ledgerId} id={t.id} label={label} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
