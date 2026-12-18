'use client';

import {
  type Account,
  type Category,
  type CategoryKind,
  parseMajorToMinor,
  TransactionSchema,
} from '@barakah/shared';
import Link from 'next/link';
import { type FormEvent, useState } from 'react';
import { browserApi } from '../../lib/browser-api';
import { toDateString } from '../../lib/summary';
import { FormAlert, SelectField, TextField } from '../ui/field';
import { useMutation } from './use-mutation';

export function TransactionForm({
  ledgerId,
  currency,
  accounts,
  categories,
}: {
  ledgerId: string;
  currency: string;
  accounts: Account[];
  categories: Category[];
}) {
  const { busy, message, errors, run, fail } = useMutation();
  const [kind, setKind] = useState<CategoryKind>('EXPENSE');
  const [saved, setSaved] = useState<string>();
  const usable = accounts.filter((a) => !a.archived);
  const choices = categories.filter((c) => c.kind === kind && !c.archived);

  if (usable.length === 0) {
    return (
      <p className="muted">
        Add an account first. <Link href="/accounts">Go to accounts</Link>
      </p>
    );
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaved(undefined);
    const form = e.currentTarget;
    const data = new FormData(form);
    const amountMinor = parseMajorToMinor(String(data.get('amount') ?? ''));
    if (!amountMinor) {
      fail({ amountMinor: ['Enter an amount greater than 0, like 250 or 250.50'] });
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
      setSaved(kind === 'INCOME' ? 'Income recorded.' : 'Expense recorded.');
    }
  }

  return (
    <form className="form" onSubmit={onSubmit} noValidate aria-busy={busy}>
      <fieldset className="field" style={{ border: 0, padding: 0, margin: 0 }}>
        <legend className="field-label" style={{ marginBottom: '0.4rem' }}>
          Type
        </legend>
        <div className="segmented">
          {(['EXPENSE', 'INCOME'] as const).map((k) => (
            <label key={k}>
              <input
                type="radio"
                name="kind"
                value={k}
                checked={kind === k}
                onChange={() => setKind(k)}
              />
              <span>{k === 'EXPENSE' ? 'Money out' : 'Money in'}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <TextField
        label={`Amount (${currency})`}
        name="amount"
        inputMode="decimal"
        autoComplete="off"
        placeholder="0.00"
        className="input--money"
        required
        error={errors.amountMinor}
      />
      <div className="form-row">
        <SelectField label="Account" name="accountId" error={errors.accountId}>
          {usable.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </SelectField>
        <SelectField
          key={kind}
          label="Category"
          name="categoryId"
          defaultValue=""
          error={errors.categoryId}
        >
          <option value="">No category</option>
          {choices.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </SelectField>
      </div>
      <div className="form-row">
        <TextField
          label="Date"
          name="occurredOn"
          type="date"
          required
          defaultValue={toDateString(new Date())}
          suppressHydrationWarning
          error={errors.occurredOn}
        />
        <TextField
          label="Note"
          name="note"
          maxLength={500}
          placeholder="Optional"
          error={errors.note}
        />
      </div>
      <FormAlert message={message} />
      <FormAlert message={saved} tone="success" />
      <button type="submit" className="btn" disabled={busy}>
        {busy ? 'Saving…' : kind === 'INCOME' ? 'Record income' : 'Record expense'}
      </button>
    </form>
  );
}
