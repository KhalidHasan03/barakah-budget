import type { ApiError } from './api-client';

/** One user-facing sentence for a failed API call. */
export function describeFailure(
  res: ApiError,
  { offline = false }: { offline?: boolean } = {},
): string {
  if (res.status === 0) {
    return offline
      ? 'You appear to be offline. Check your connection and try again.'
      : 'We couldn’t reach the Barakah Budget server. It may be restarting; please try again in a moment.';
  }
  if (res.status === 429) return 'Too many attempts. Please wait a minute and try again.';
  if (res.errors) return 'Please fix the highlighted fields.';
  if (res.status >= 500) return 'Something went wrong on our side. Please try again.';
  return res.message;
}

export function isOffline(): boolean {
  return typeof navigator !== 'undefined' && navigator.onLine === false;
}
