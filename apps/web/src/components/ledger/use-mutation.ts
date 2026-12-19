'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import type { ApiResult } from '../../lib/api-client';
import { describeFailure, isOffline } from '../../lib/messages';

/** Runs an API mutation, tracks busy/errors, and refreshes the server-rendered page on success. */
export function useMutation() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string>();
  const [errors, setErrors] = useState<Record<string, string[]>>({});

  function fail(fieldErrors: Record<string, string[]>) {
    setErrors(fieldErrors);
    setMessage('Please fix the highlighted fields.');
  }

  async function run<T>(call: () => Promise<ApiResult<T>>): Promise<boolean> {
    setBusy(true);
    setMessage(undefined);
    setErrors({});
    const res = await call();
    setBusy(false);
    if (res.ok) {
      router.refresh();
      return true;
    }
    if (res.status === 401) {
      router.replace('/login');
      return false;
    }
    setErrors(res.errors ?? {});
    setMessage(describeFailure(res, { offline: isOffline() }));
    return false;
  }

  return { busy, message, errors, run, fail };
}
