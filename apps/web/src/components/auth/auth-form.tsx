'use client';

import { AuthUserSchema, PASSWORD_MIN } from '@barakah/shared';
import { useRouter } from 'next/navigation';
import { type FormEvent, useState } from 'react';
import { browserApi } from '../../lib/browser-api';
import { FormAlert, TextField } from '../ui/field';

/** Register/login form: posts to the API (which sets the session cookie), then opens the dashboard. */
export function AuthForm({ mode }: { mode: 'login' | 'register' }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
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

  const isRegister = mode === 'register';
  return (
    <form className="form" onSubmit={onSubmit} noValidate aria-busy={busy}>
      {isRegister && (
        <TextField label="Your name" name="name" autoComplete="name" required error={errors.name} />
      )}
      <TextField
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        inputMode="email"
        required
        error={errors.email}
      />
      <div className="field">
        <label className="field-label" htmlFor={`${mode}-password`}>
          Password
        </label>
        <div className="input-group">
          <input
            id={`${mode}-password`}
            className="input"
            name="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete={isRegister ? 'new-password' : 'current-password'}
            required
            aria-invalid={errors.password ? true : undefined}
            aria-describedby={
              [
                errors.password ? `${mode}-password-error` : '',
                isRegister ? `${mode}-password-hint` : '',
              ]
                .filter(Boolean)
                .join(' ') || undefined
            }
          />
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            aria-pressed={showPassword}
            aria-controls={`${mode}-password`}
            onClick={() => setShowPassword((v) => !v)}
          >
            {showPassword ? 'Hide' : 'Show'}
          </button>
        </div>
        {errors.password && (
          <span id={`${mode}-password-error`} className="field-error">
            {errors.password.join(' ')}
          </span>
        )}
        {isRegister && (
          <span id={`${mode}-password-hint`} className="field-hint">
            At least {PASSWORD_MIN} characters. A short phrase is easy to remember and hard to
            guess.
          </span>
        )}
      </div>
      <FormAlert message={message} />
      <button type="submit" className="btn btn--block" disabled={busy}>
        {busy ? 'Please wait…' : isRegister ? 'Create account' : 'Sign in'}
      </button>
    </form>
  );
}
