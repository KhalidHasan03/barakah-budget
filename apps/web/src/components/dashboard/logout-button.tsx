'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { browserApi } from '../../lib/browser-api';

export function LogoutButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      className="secondary"
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        await browserApi('/auth/logout', null, { method: 'POST' });
        router.replace('/login');
        router.refresh();
      }}
    >
      Sign out
    </button>
  );
}
