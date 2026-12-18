'use client';

import {
  type Account,
  type Category,
  type CategoryKind,
  parseMajorToMinor,
  TransactionSchema,
} from '@barakah/shared';
import { type FormEvent, useState } from 'react';
import { browserApi } from '../../lib/browser-api';
import { Field, FormError } from '../field';
import { useMutation } from './use-mutation';

/** Today as YYYY-MM-DD in the person's own time zone. */
function today(): string {
  return new Date().toLocaleDateString('en-CA');
}

export function AddTransactionForm({
  ledgerId,
  accounts,
  categories,
}: {
  ledgerId: string;
  accounts: Account[];
  categories: Category[];
}) {
  const { busy, message, errors, run } = useMutation();
  const [kind, setKind] = useState<CategoryKind>('EXPENSE');
  const usable = accounts.filter((a) => !a.archived);
  const choices = categories.filter((c) => c.kind === kind && !c.archived);

  if (usable.length === 0) {
    return (
      <div className="stack">
        <h2>Add a transaction</h2>
        <p className="muted">Add an account first.</p>
      </div>
    );
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const amountMinor = parseMajorToMinor(String(data.get('amount') ?? ''));
    if (!amountMinor) {
      await run(async () => ({
        ok: false as const,
        status: 400,
        message: 'Check the form',
        errors: { amountMinor: ['Enter an amount greater than 0, like 250 or 250.50'] },
      }));
      return;
    }
    const ok = await run(() =>
      browserApi(`/ledgers/${ledgerId}/transactions`, TransactionSchema, {
        method: 'POST',
        body: {
          kind,
          accountId: data.get('accountId'),
          categoryId: data.get('categoryId') || null,
          amountMinor,
          occurredOn: data.get('occurredOn'),
          note: data.get('note'),
        },
      }),
    );
    if (ok) {
      form.reset();
      setKind('EXPENSE');
    }
  }

  return (
    <form className="stack" onSubmit={onSubmit} noValidate>
      <h2>Add a transaction</h2>
      <label>
        Type
        <select name="kind" value={kind} onChange={(e) => setKind(e.target.value as CategoryKind)}>
          <option value="EXPENSE">Expense (money out)</option>
          <option value="INCOME">Income (money in)</option>
        </select>
      </label>
      <Field
        label="Amount"
        name="amount"
        inputMode="decimal"
        required
        placeholder="0.00"
        error={errors.amountMinor}
      />
      <label>
        Account
        <select name="accountId">
          {usable.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </select>
        {errors.accountId && <span className="error">{errors.accountId.join(' ')}</span>}
      </label>
      <label>
        Category
        <select name="categoryId" key={kind} defaultValue="">
          <option value="">No category</option>
          {choices.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        {errors.categoryId && <span className="error">{errors.categoryId.join(' ')}</span>}
      </label>
      <Field
        label="Date"
        name="occurredOn"
        type="date"
        required
        defaultValue={today()}
        suppressHydrationWarning
        error={errors.occurredOn}
      />
      <Field label="Note" name="note" maxLength={500} error={errors.note} />
      <FormError message={message} />
      <button type="submit" disabled={busy}>
        Add transaction
      </button>
    </form>
  );
}
