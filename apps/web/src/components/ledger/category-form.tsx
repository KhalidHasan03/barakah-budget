'use client';

import { CategorySchema } from '@barakah/shared';
import type { FormEvent } from 'react';
import { browserApi } from '../../lib/browser-api';
import { FormAlert, SelectField, TextField } from '../ui/field';
import { useMutation } from './use-mutation';

export function CategoryForm({ ledgerId }: { ledgerId: string }) {
  const { busy, message, errors, run } = useMutation();

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const ok = await run(() =>
      browserApi(`/ledgers/${ledgerId}/categories`, CategorySchema, {
        method: 'POST',
        body: { name: data.get('name'), kind: data.get('kind') },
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
        placeholder="e.g. Zakat, Eid gifts"
        error={errors.name}
      />
      <SelectField label="Used for" name="kind" defaultValue="EXPENSE" error={errors.kind}>
        <option value="EXPENSE">Spending (money out)</option>
        <option value="INCOME">Income (money in)</option>
      </SelectField>
      <FormAlert message={message} />
      <button type="submit" className="btn" disabled={busy}>
        {busy ? 'Adding…' : 'Add category'}
      </button>
    </form>
  );
}
