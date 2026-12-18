import { connection } from 'next/server';
import { loadWebEnv } from '../config/env';
import { fetchHealth } from '../lib/api';

export default async function HomePage() {
  await connection();
  const env = loadWebEnv();
  const health = await fetchHealth(env.API_INTERNAL_URL);

  return (
    <main style={{ fontFamily: 'system-ui, sans-serif', padding: '3rem', maxWidth: 640 }}>
      <h1>Barakah Budget</h1>
      <p>Environment: {env.APP_ENV}</p>
      {health ? (
        <p>
          API: {health.db === 'up' ? 'up' : 'up (database down)'} · version {health.version}
        </p>
      ) : (
        <p>API: unreachable at {env.API_INTERNAL_URL}</p>
      )}
    </main>
  );
}
