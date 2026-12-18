import Link from 'next/link';
import { connection } from 'next/server';
import { loadWebEnv } from '../config/env';
import { fetchHealth } from '../lib/api';

export default async function HomePage() {
  await connection();
  const env = loadWebEnv();
  const health = await fetchHealth(env.API_INTERNAL_URL);

  return (
    <main className="stack">
      <h1>Barakah Budget</h1>
      <p>Mindful budgeting guided by Islamic values.</p>
      <p>
        <Link href="/register">Create an account</Link> · <Link href="/login">Sign in</Link> ·{' '}
        <Link href="/dashboard">Dashboard</Link>
      </p>
      <p className="muted">Environment: {env.APP_ENV}</p>
      {health ? (
        <p className="muted">
          API: {health.db === 'up' ? 'up' : 'up (database down)'} · version {health.version}
        </p>
      ) : (
        <p>API: unreachable at {env.API_INTERNAL_URL}</p>
      )}
    </main>
  );
}
