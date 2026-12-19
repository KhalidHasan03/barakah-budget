import type { Metadata } from 'next';
import Link from 'next/link';
import { connection } from 'next/server';
import { Brand } from '../components/brand';
import { RunwayCalculator } from '../components/landing/runway-calculator';
import { loadWebEnv } from '../config/env';
import { fetchHealth } from '../lib/api';

export const metadata: Metadata = {
  title: 'Barakah Budget: mindful, halal-conscious budgeting',
};

const PILLARS = [
  {
    icon: '◎',
    title: 'Clarity without judgment',
    body: 'See every taka across cash, bank and mobile wallets, plainly. No shaming, no streaks, just an honest picture.',
  },
  {
    icon: '◈',
    title: 'Halal stewardship',
    body: 'Plans built on what you hold and what you need, never on interest. Room for sadaqah is part of the budget, not an afterthought.',
  },
  {
    icon: '◇',
    title: 'Privacy by design',
    body: 'Your budget is an amanah. Passwords and sessions are hashed, and nobody outside your ledger can see it.',
  },
];

const STEPS = [
  {
    title: 'Add where your money lives',
    body: 'Cash, bank accounts, bKash and cards, each with its opening balance.',
  },
  {
    title: 'Record what comes in and goes out',
    body: 'A few seconds per entry, grouped into categories that make sense to you.',
  },
  {
    title: 'See your month and your runway',
    body: 'Balances, monthly totals and how long your savings carry you, exact to the paisa.',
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
            <div className="hero-copy">
              <p className="eyebrow">Budgeting guided by Islamic values</p>
              <h1 id="hero-title">
                Know your money. <em>Spend with barakah.</em>
              </h1>
              <p className="lede">
                A calm, private place to track income and spending across every account you use, and
                to see how long your savings would carry your family.
              </p>
              <ul className="hero-points">
                <li>No interest-based projections</li>
                <li>Amounts exact to the paisa</li>
                <li>Your data stays yours</li>
              </ul>
            </div>
            <RunwayCalculator />
          </section>

          <section className="section" aria-labelledby="pillars-title">
            <h2 id="pillars-title" className="section-title">
              Built on three promises
            </h2>
            <div className="grid-cards">
              {PILLARS.map((p) => (
                <article key={p.title} className="card feature">
                  <span className="feature-icon" aria-hidden="true">
                    {p.icon}
                  </span>
                  <h3>{p.title}</h3>
                  <p className="muted">{p.body}</p>
                </article>
              ))}
            </div>
          </section>

          <section className="section" aria-labelledby="how-title">
            <h2 id="how-title" className="section-title">
              How it works
            </h2>
            <ol className="steps">
              {STEPS.map((s, i) => (
                <li key={s.title} className="step">
                  <span className="step-num step-num--lg" aria-hidden="true">
                    {i + 1}
                  </span>
                  <h3>{s.title}</h3>
                  <p className="muted">{s.body}</p>
                </li>
              ))}
            </ol>
            <div className="cluster" style={{ marginTop: 'var(--space-5)' }}>
              <Link href="/register" className="btn">
                Start your budget
              </Link>
              <Link href="/login" className="btn btn--secondary">
                I already have an account
              </Link>
            </div>
          </section>
        </main>

        <footer className="site-footer">
          <span>© Barakah Budget · A planning aid, not financial or religious advice.</span>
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
