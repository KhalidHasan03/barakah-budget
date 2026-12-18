import type { Metadata } from 'next';
import Link from 'next/link';
import { connection } from 'next/server';
import { Brand } from '../components/brand';
import { loadWebEnv } from '../config/env';
import { fetchHealth } from '../lib/api';

export const metadata: Metadata = {
  title: 'Barakah Budget — mindful budgeting',
};

const FEATURES = [
  {
    icon: '◎',
    title: 'Spend with intention',
    body: 'See where every taka goes across cash, bank and mobile wallets, and avoid waste before it happens.',
  },
  {
    icon: '◇',
    title: 'Privacy as amanah',
    body: 'Your budget is a trust. Passwords and sessions are hashed, and nobody outside your ledger can see it.',
  },
  {
    icon: '＝',
    title: 'Exact to the paisa',
    body: 'Amounts are stored as whole paisa, never rounded floating point, so your balances always add up.',
  },
];

export default async function HomePage() {
  await connection();
  const env = loadWebEnv();
  const health = await fetchHealth(env.API_INTERNAL_URL);
  const status = !health ? 'down' : health.db === 'up' ? 'up' : 'degraded';

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <div className="container">
        <header className="site-header">
          <Brand />
          <nav aria-label="Account" className="cluster">
            <Link href="/login" className="btn btn--ghost">
              Sign in
            </Link>
            <Link href="/register" className="btn btn--secondary">
              Create account
            </Link>
          </nav>
        </header>

        <main id="main">
          <section className="hero" aria-labelledby="hero-title">
            <p className="eyebrow">Budgeting guided by Islamic values</p>
            <h1 id="hero-title">
              Know your money. <em>Spend with barakah.</em>
            </h1>
            <p className="lede">
              A calm, private place to track income and spending across every account you use, so
              your money serves what matters: family, saving and giving.
            </p>
            <div className="cluster">
              <Link href="/register" className="btn">
                Start your budget
              </Link>
              <Link href="/login" className="btn btn--secondary">
                I already have an account
              </Link>
            </div>
          </section>

          <section aria-label="What you get" className="grid-cards">
            {FEATURES.map((f) => (
              <article key={f.title} className="card feature">
                <span className="feature-icon" aria-hidden="true">
                  {f.icon}
                </span>
                <h2>{f.title}</h2>
                <p className="muted">{f.body}</p>
              </article>
            ))}
          </section>
        </main>

        <footer className="site-footer cluster" style={{ justifyContent: 'space-between' }}>
          <span>© Barakah Budget</span>
          <span
            className={`badge ${status === 'up' ? 'badge--income' : status === 'down' ? 'badge--expense' : 'badge--gold'}`}
          >
            <span className="dot" aria-hidden="true" />
            {status === 'up'
              ? `All systems normal · ${health?.version}`
              : status === 'degraded'
                ? 'Database unavailable'
                : 'Service unreachable'}
            {env.APP_ENV !== 'production' && ` · ${env.APP_ENV}`}
          </span>
        </footer>
      </div>
    </>
  );
}
