'use client';

import { AccountSchema, parseMajorToMinor } from '@barakah/shared';
import type { FormEvent } from 'react';
import { browserApi } from '../../lib/browser-api';
import { ACCOUNT_TYPE_LABEL } from '../../lib/labels';
import { FormAlert, SelectField, TextField } from '../ui/field';
import { useMutation } from './use-mutation';

export function AccountForm({ ledgerId, currency }: { ledgerId: string; currency: string }) {
  const { busy, message, errors, run, fail } = useMutation();

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const opening = String(data.get('opening') ?? '').trim();
    const negative = opening.startsWith('-');
    const minor = opening === '' ? 0 : parseMajorToMinor(negative ? opening.slice(1) : opening);
    if (minor === null) {
      fail({ openingBalanceMinor: ['Enter an amount like 1250 or 1250.50 (use - for card debt)'] });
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
    <form className="form" onSubmit={onSubmit} noValidate aria-busy={busy}>
      <TextField
        label="Name"
        name="name"
        required
        placeholder="e.g. bKash, City Bank"
        error={errors.name}
      />
      <SelectField label="Type" name="type" defaultValue="CASH" error={errors.type}>
        {Object.entries(ACCOUNT_TYPE_LABEL).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </SelectField>
      <TextField
        label={`Opening balance (${currency})`}
        name="opening"
        inputMode="decimal"
        autoComplete="off"
        placeholder="0.00"
        className="input--money"
        hint="What the account holds today. Leave empty for zero."
        error={errors.openingBalanceMinor}
      />
      <FormAlert message={message} />
      <button type="submit" className="btn" disabled={busy}>
        {busy ? 'Adding…' : 'Add account'}
      </button>
    </form>
  );
}
