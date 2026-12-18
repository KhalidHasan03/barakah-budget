import type { Metadata } from 'next';
import { AccountForm } from '../../../components/ledger/account-form';
import { ArchiveButton } from '../../../components/ledger/archive-button';
import { Card, EmptyState, PageHeader, StatCard } from '../../../components/ui/blocks';
import { Money } from '../../../components/ui/money';
import { ACCOUNT_TYPE_LABEL } from '../../../lib/labels';
import { getAccounts, getLedger } from '../../../lib/ledger-data';

export const metadata: Metadata = { title: 'Accounts · Barakah Budget' };

export default async function AccountsPage() {
  const ledger = await getLedger();
  const accounts = await getAccounts(ledger.id);
  const currency = ledger.currencyCode;
  const active = accounts.filter((a) => !a.archived);
  const archived = accounts.filter((a) => a.archived);
  const total = active.reduce((s, a) => s + a.balanceMinor, 0);

  return (
    <>
      <PageHeader
        eyebrow={`${ledger.name} budget`}
        title="Accounts"
        description="Cash, bank accounts, mobile wallets and cards: everywhere your money lives."
      />
      <div className="split">
        <div className="stack">
          {active.length === 0 ? (
            <EmptyState title="No accounts yet">
              <p>Add your first account with the form to start tracking balances.</p>
            </EmptyState>
          ) : (
            <section aria-label="Active accounts" className="grid-cards">
              <StatCard
                accent
                label="Total balance"
                value={<Money minor={total} currency={currency} />}
              />
              {active.map((a) => (
                <article key={a.id} className="card stat">
                  <div className="cluster" style={{ justifyContent: 'space-between' }}>
                    <span className="badge">{ACCOUNT_TYPE_LABEL[a.type]}</span>
                    <ArchiveButton
                      path={`/ledgers/${ledger.id}/accounts/${a.id}`}
                      archived={false}
                      name={a.name}
                    />
                  </div>
                  <h2>{a.name}</h2>
                  <span className="stat-value">
                    <Money minor={a.balanceMinor} currency={currency} />
                  </span>
                  <span className="stat-note">
                    Opening <Money minor={a.openingBalanceMinor} currency={currency} />
                  </span>
                </article>
              ))}
            </section>
          )}

          {archived.length > 0 && (
            <Card title="Archived" labelledBy="archived-accounts">
              <p className="muted" style={{ marginBottom: '0.5rem' }}>
                Archived accounts keep their history but can&apos;t be used for new transactions.
              </p>
              <ul className="list">
                {archived.map((a) => (
                  <li key={a.id} className="list-item">
                    <span className="list-item-main">
                      <span className="list-item-title">{a.name}</span>
                      <span className="list-item-meta">{ACCOUNT_TYPE_LABEL[a.type]}</span>
                    </span>
                    <span className="cluster">
                      <Money minor={a.balanceMinor} currency={currency} />
                      <ArchiveButton
                        path={`/ledgers/${ledger.id}/accounts/${a.id}`}
                        archived
                        name={a.name}
                      />
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
        <Card title="Add an account" labelledBy="add-account-title">
          <AccountForm ledgerId={ledger.id} currency={currency} />
        </Card>
      </div>
    </>
  );
}
