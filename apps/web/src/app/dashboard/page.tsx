import {
  AccountSchema,
  AuthUserSchema,
  CategorySchema,
  formatMinor,
  LedgerSchema,
  TransactionPageSchema,
} from '@barakah/shared';
import type { Metadata } from 'next';
import { AddAccountForm } from '../../components/dashboard/add-account-form';
import { AddTransactionForm } from '../../components/dashboard/add-transaction-form';
import { DeleteTransactionButton } from '../../components/dashboard/delete-transaction-button';
import { LogoutButton } from '../../components/dashboard/logout-button';
import { serverGet } from '../../lib/server-api';

export const metadata: Metadata = { title: 'Dashboard · Barakah Budget' };

export default async function DashboardPage() {
  const [user, ledgers] = await Promise.all([
    serverGet('/auth/me', AuthUserSchema),
    serverGet('/ledgers', LedgerSchema.array()),
  ]);
  const ledger = ledgers[0];
  if (!ledger) throw new Error('No ledger found for this account');

  const base = `/ledgers/${ledger.id}`;
  const [accounts, categories, recent] = await Promise.all([
    serverGet(`${base}/accounts`, AccountSchema.array()),
    serverGet(`${base}/categories`, CategorySchema.array()),
    serverGet(`${base}/transactions?limit=20`, TransactionPageSchema),
  ]);

  const money = (minor: number) => formatMinor(minor, ledger.currencyCode);
  const accountName = new Map(accounts.map((a) => [a.id, a.name]));
  const categoryName = new Map(categories.map((c) => [c.id, c.name]));
  const active = accounts.filter((a) => !a.archived);
  const total = active.reduce((sum, a) => sum + a.balanceMinor, 0);

  return (
    <main className="stack">
      <div className="row">
        <div>
          <h1>Assalamu alaikum, {user.name}</h1>
          <p className="muted">{ledger.name} budget</p>
        </div>
        <LogoutButton />
      </div>

      <section className="card">
        <div className="row">
          <h2>Accounts</h2>
          <strong className="amount">Total {money(total)}</strong>
        </div>
        {active.length === 0 ? (
          <p className="muted">No accounts yet. Add your cash, bank or mobile wallet below.</p>
        ) : (
          <ul className="plain">
            {active.map((a) => (
              <li key={a.id}>
                <span>{a.name}</span>
                <span className={`amount ${a.balanceMinor < 0 ? 'expense' : ''}`}>
                  {money(a.balanceMinor)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="grid">
        <section className="card">
          <AddTransactionForm ledgerId={ledger.id} accounts={accounts} categories={categories} />
        </section>
        <section className="card">
          <AddAccountForm ledgerId={ledger.id} />
        </section>
      </div>

      <section className="card">
        <h2>Recent transactions</h2>
        {recent.items.length === 0 ? (
          <p className="muted">Nothing recorded yet.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Category</th>
                <th>Account</th>
                <th>Note</th>
                <th className="amount">Amount</th>
                <th>
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {recent.items.map((t) => (
                <tr key={t.id}>
                  <td>{t.occurredOn}</td>
                  <td>{t.categoryId ? categoryName.get(t.categoryId) : '—'}</td>
                  <td>{accountName.get(t.accountId)}</td>
                  <td>{t.note}</td>
                  <td className={`amount ${t.kind === 'INCOME' ? 'income' : 'expense'}`}>
                    {t.kind === 'INCOME' ? '+' : '−'}
                    {money(t.amountMinor)}
                  </td>
                  <td>
                    <DeleteTransactionButton ledgerId={ledger.id} id={t.id} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </main>
  );
}
