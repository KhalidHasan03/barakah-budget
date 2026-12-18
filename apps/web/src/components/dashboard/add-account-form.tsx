'use client';

import { AccountSchema, parseMajorToMinor } from '@barakah/shared';
import type { FormEvent } from 'react';
import { browserApi } from '../../lib/browser-api';
import { Field, FormError } from '../field';
import { useMutation } from './use-mutation';

const TYPES = [
  ['CASH', 'Cash'],
  ['BANK', 'Bank'],
  ['MOBILE_WALLET', 'Mobile wallet (bKash, Nagad…)'],
  ['CARD', 'Card'],
] as const;

export function AddAccountForm({ ledgerId }: { ledgerId: string }) {
  const { busy, message, errors, run } = useMutation();

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const opening = String(data.get('opening') ?? '').trim();
    const negative = opening.startsWith('-');
    const minor = opening === '' ? 0 : parseMajorToMinor(negative ? opening.slice(1) : opening);
    if (minor === null) {
      await run(async () => ({
        ok: false as const,
        status: 400,
        message: 'Check the form',
        errors: { openingBalanceMinor: ['Enter an amount like 1250 or 1250.50'] },
      }));
      return;
    }
    const ok = await run(() =>
      browserApi(`/ledgers/${ledgerId}/accounts`, AccountSchema, {
        method: 'POST',
        body: {
          name: data.get('name'),
          type: data.get('type'),
          openingBalanceMinor: negative ? -minor : minor,
        },
      }),
    );
    if (ok) form.reset();
  }

  return (
    <form className="stack" onSubmit={onSubmit} noValidate>
      <h2>Add an account</h2>
      <Field label="Name" name="name" required placeholder="e.g. Wallet" error={errors.name} />
      <label>
        Type
        <select name="type" defaultValue="CASH">
          {TYPES.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <Field
        label="Opening balance"
        name="opening"
        inputMode="decimal"
        placeholder="0.00"
        error={errors.openingBalanceMinor}
      />
      <FormError message={message} />
      <button type="submit" disabled={busy}>
        Add account
      </button>
    </form>
  );
}
