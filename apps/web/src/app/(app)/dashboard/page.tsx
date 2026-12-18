import type { Metadata } from 'next';
import Link from 'next/link';
import { TransactionForm } from '../../../components/ledger/transaction-form';
import { TransactionsTable } from '../../../components/ledger/transactions-table';
import { Card, EmptyState, PageHeader, StatCard } from '../../../components/ui/blocks';
import { Money } from '../../../components/ui/money';
import {
  getAccounts,
  getAllTransactions,
  getCategories,
  getLedger,
  getMe,
  getTransactionPage,
} from '../../../lib/ledger-data';
import { ACCOUNT_TYPE_LABEL } from '../../../lib/labels';
import { monthRange, summarize } from '../../../lib/summary';

export const metadata: Metadata = { title: 'Overview · Barakah Budget' };

export default async function DashboardPage() {
  const [user, ledger] = await Promise.all([getMe(), getLedger()]);
  const month = monthRange(new Date());
  const [accounts, categories, recent, monthTx] = await Promise.all([
    getAccounts(ledger.id),
    getCategories(ledger.id),
    getTransactionPage(ledger.id, {}, 8),
    getAllTransactions(ledger.id, { from: month.from, to: month.to }),
  ]);

  const currency = ledger.currencyCode;
  const active = accounts.filter((a) => !a.archived);
  const total = active.reduce((sum, a) => sum + a.balanceMinor, 0);
  const m = summarize(monthTx.items);
  const firstName = user.name.split(/\s+/)[0];

  return (
    <>
      <PageHeader
        eyebrow={`${ledger.name} budget`}
        title={`Assalamu alaikum, ${firstName}`}
        description={`Here is where things stand for ${month.label}.`}
        actions={
          <Link href="/transactions" className="btn btn--secondary">
            All transactions
          </Link>
        }
      />

      <section aria-label="Summary" className="grid-cards">
        <StatCard
          accent
          label="Total balance"
          value={<Money minor={total} currency={currency} />}
          note={`Across ${active.length} ${active.length === 1 ? 'account' : 'accounts'}`}
        />
        <StatCard
          label={`Income · ${month.label}`}
          value={<Money minor={m.incomeMinor} currency={currency} tone="income" />}
        />
        <StatCard
          label={`Spending · ${month.label}`}
          value={<Money minor={m.expenseMinor} currency={currency} tone="expense" />}
        />
        <StatCard
          label="Net this month"
          value={<Money minor={m.netMinor} currency={currency} />}
          note={
            monthTx.complete
              ? `${m.count} ${m.count === 1 ? 'transaction' : 'transactions'}`
              : 'Showing the first 2,000 transactions'
          }
        />
      </section>

      <div className="split">
        <div className="stack">
          <Card
            title="Recent activity"
            labelledBy="recent-title"
            action={<Link href="/transactions">View all</Link>}
          >
            {recent.items.length === 0 ? (
              <EmptyState title="Nothing recorded yet">
                <p>Your first income or expense will appear here.</p>
              </EmptyState>
            ) : (
              <TransactionsTable
                ledgerId={ledger.id}
                currency={currency}
                items={recent.items}
                accounts={accounts}
                categories={categories}
                caption="Most recent transactions"
              />
            )}
          </Card>
          <Card
            title="Accounts"
            labelledBy="accounts-title"
            action={<Link href="/accounts">Manage</Link>}
          >
            {active.length === 0 ? (
              <EmptyState title="No accounts yet">
                <p>Add your cash, bank account or mobile wallet to start.</p>
                <Link href="/accounts" className="btn btn--sm">
                  Add an account
                </Link>
              </EmptyState>
            ) : (
              <ul className="list">
                {active.map((a) => (
                  <li key={a.id} className="list-item">
                    <span className="list-item-main">
                      <span className="list-item-title">{a.name}</span>
                      <span className="list-item-meta">{ACCOUNT_TYPE_LABEL[a.type]}</span>
                    </span>
                    <Money minor={a.balanceMinor} currency={currency} />
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
        <Card title="Quick add" labelledBy="quick-add-title">
          <TransactionForm
            ledgerId={ledger.id}
            currency={currency}
            accounts={accounts}
            categories={categories}
          />
        </Card>
      </div>
    </>
  );
}
