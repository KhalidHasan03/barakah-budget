import type { InputHTMLAttributes } from 'react';

/** Labelled input with its field error (from the API's 400 `errors`). */
export function Field({
  label,
  error,
  ...input
}: { label: string; error?: string[] } & InputHTMLAttributes<HTMLInputElement>) {
  const errorId = error?.length ? `${input.name}-error` : undefined;
  return (
    <label>
      {label}
      <input aria-invalid={errorId ? true : undefined} aria-describedby={errorId} {...input} />
      {errorId && (
        <span id={errorId} className="error">
          {error?.join(' ')}
        </span>
      )}
    </label>
  );
}

export function FormError({ message }: { message?: string }) {
  return message ? (
    <p className="error" role="alert">
      {message}
    </p>
  ) : null;
}
