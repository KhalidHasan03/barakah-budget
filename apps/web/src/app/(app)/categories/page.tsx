import type { Category } from '@barakah/shared';
import type { Metadata } from 'next';
import { ArchiveButton } from '../../../components/ledger/archive-button';
import { CategoryForm } from '../../../components/ledger/category-form';
import { Card, EmptyState, PageHeader } from '../../../components/ui/blocks';
import { getCategories, getLedger } from '../../../lib/ledger-data';

export const metadata: Metadata = { title: 'Categories · Barakah Budget' };

function CategoryList({ ledgerId, items }: { ledgerId: string; items: Category[] }) {
  if (items.length === 0) return <EmptyState title="None yet" />;
  return (
    <ul className="list">
      {items.map((c) => (
        <li key={c.id} className="list-item">
          <span className="list-item-title" style={{ opacity: c.archived ? 0.6 : 1 }}>
            {c.name}
            {c.archived && (
              <span className="badge" style={{ marginLeft: '0.5rem' }}>
                Archived
              </span>
            )}
          </span>
          <ArchiveButton
            path={`/ledgers/${ledgerId}/categories/${c.id}`}
            archived={c.archived}
            name={c.name}
          />
        </li>
      ))}
    </ul>
  );
}

export default async function CategoriesPage() {
  const ledger = await getLedger();
  const categories = await getCategories(ledger.id);
  const byKind = (k: Category['kind']) =>
    categories.filter((c) => c.kind === k).sort((a, b) => Number(a.archived) - Number(b.archived));

  return (
    <>
      <PageHeader
        eyebrow={`${ledger.name} budget`}
        title="Categories"
        description="Group spending and income the way you think about it. Archived categories stay on past transactions."
      />
      <div className="split">
        <div className="grid-cards" style={{ alignItems: 'start' }}>
          <Card
            title="Spending"
            labelledBy="cat-expense"
            action={<span className="badge badge--expense">Money out</span>}
          >
            <CategoryList ledgerId={ledger.id} items={byKind('EXPENSE')} />
          </Card>
          <Card
            title="Income"
            labelledBy="cat-income"
            action={<span className="badge badge--income">Money in</span>}
          >
            <CategoryList ledgerId={ledger.id} items={byKind('INCOME')} />
          </Card>
        </div>
        <Card title="Add a category" labelledBy="add-cat-title">
          <CategoryForm ledgerId={ledger.id} />
        </Card>
      </div>
    </>
  );
}
