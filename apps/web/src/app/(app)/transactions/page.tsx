import type { Metadata } from 'next';
import Link from 'next/link';
import { TransactionFilters } from '../../../components/ledger/transaction-filters';
import { TransactionForm } from '../../../components/ledger/transaction-form';
import { TransactionsTable } from '../../../components/ledger/transactions-table';
import { Card, EmptyState, PageHeader } from '../../../components/ui/blocks';
import { Money } from '../../../components/ui/money';
import { filtersToQuery, parseTransactionFilters } from '../../../lib/filters';
import {
  getAccounts,
  getCategories,
  getLedger,
  getTransactionPage,
} from '../../../lib/ledger-data';
import { summarize } from '../../../lib/summary';

export const metadata: Metadata = { title: 'Transactions · Barakah Budget' };

const PAGE_SIZE = 25;

export default async function TransactionsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { filters, invalid } = parseTransactionFilters(await searchParams);
  const ledger = await getLedger();
  const [accounts, categories, page] = await Promise.all([
    getAccounts(ledger.id),
    getCategories(ledger.id),
    getTransactionPage(ledger.id, filters, PAGE_SIZE),
  ]);
  const currency = ledger.currencyCode;
  const { cursor, ...withoutCursor } = filters;
  const filtered = Object.keys(withoutCursor).length > 0;
  const shown = summarize(page.items);

  return (
    <>
      <PageHeader
        eyebrow={`${ledger.name} budget`}
        title="Transactions"
        description="Every taka in and out, newest first."
      />

      <div className="split">
        <div className="stack">
          <Card>
            <TransactionFilters filters={filters} accounts={accounts} categories={categories} />
            {invalid.length > 0 && (
              <p className="field-error" role="status" style={{ marginTop: '0.75rem' }}>
                Some filters in the link were not valid and were ignored ({invalid.join(', ')}).
              </p>
            )}
          </Card>

          <Card
            title={filtered ? 'Matching transactions' : 'All transactions'}
            labelledBy="tx-title"
            action={
              page.items.length > 0 && (
                <span className="cluster" style={{ gap: '0.5rem', fontSize: '0.85rem' }}>
                  <Money minor={shown.incomeMinor} currency={currency} kind="INCOME" />
                  <Money minor={shown.expenseMinor} currency={currency} kind="EXPENSE" />
                  <span className="faint">on this page</span>
                </span>
              )
            }
          >
            {page.items.length === 0 ? (
              <EmptyState
                title={filtered ? 'No transactions match these filters' : 'No transactions yet'}
              >
                {filtered ? (
                  <Link href="/transactions">Clear filters</Link>
                ) : (
                  <p>Record your first income or expense with the form.</p>
                )}
              </EmptyState>
            ) : (
              <TransactionsTable
                ledgerId={ledger.id}
                currency={currency}
                items={page.items}
                accounts={accounts}
                categories={categories}
                caption={filtered ? 'Filtered transactions' : 'All transactions'}
              />
            )}
            {(cursor || page.nextCursor) && (
              <nav
                aria-label="Pages"
                className="cluster"
                style={{ justifyContent: 'space-between', marginTop: '1rem' }}
              >
                {cursor ? (
                  <Link
                    href={`/transactions?${filtersToQuery(withoutCursor)}`}
                    className="btn btn--ghost btn--sm"
                  >
                    ← Back to newest
                  </Link>
                ) : (
                  <span />
                )}
                {page.nextCursor && (
                  <Link
                    href={`/transactions?${filtersToQuery({ ...withoutCursor, cursor: page.nextCursor })}`}
                    className="btn btn--secondary btn--sm"
                  >
                    Older →
                  </Link>
                )}
              </nav>
            )}
          </Card>
        </div>

        <Card title="Add a transaction" labelledBy="add-tx-title">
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
