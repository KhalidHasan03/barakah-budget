'use client';

import { AuthUserSchema } from '@barakah/shared';
import { useRouter } from 'next/navigation';
import { type FormEvent, useState } from 'react';
import { browserApi } from '../../lib/browser-api';
import { Field, FormError } from '../field';

/** Shared register/login form: posts to the API, which sets the session cookie, then opens the dashboard. */
export function AuthForm({ mode }: { mode: 'login' | 'register' }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string>();
  const [errors, setErrors] = useState<Record<string, string[]>>({});

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setMessage(undefined);
    setErrors({});
    const body = Object.fromEntries(new FormData(e.currentTarget));
    const res = await browserApi(`/auth/${mode}`, AuthUserSchema, { method: 'POST', body });
    if (res.ok) {
      router.replace('/dashboard');
      router.refresh();
      return;
    }
    setBusy(false);
    setErrors(res.errors ?? {});
    setMessage(
      res.status === 429
        ? 'Too many attempts. Please wait a minute and try again.'
        : res.errors
          ? 'Please fix the highlighted fields.'
          : res.message,
    );
  }

  return (
    <form className="stack" onSubmit={onSubmit} noValidate>
      {mode === 'register' && (
        <Field label="Name" name="name" autoComplete="name" required error={errors.name} />
      )}
      <Field
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        required
        error={errors.email}
      />
      <Field
        label="Password"
        name="password"
        type="password"
        autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
        minLength={mode === 'register' ? 8 : undefined}
        required
        error={errors.password}
      />
      {mode === 'register' && <p className="muted">At least 8 characters.</p>}
      <FormError message={message} />
      <button type="submit" disabled={busy}>
        {mode === 'register' ? 'Create account' : 'Sign in'}
      </button>
    </form>
  );
}
