import type { ReactNode } from 'react';
import { Brand } from '../../components/brand';

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="auth-shell">
      <aside className="auth-aside">
        <Brand />
        <blockquote>
          Spend with intention, save with purpose, and give with an open hand.
          <p
            className="muted"
            style={{ fontFamily: 'var(--font-sans)', fontSize: '0.95rem', marginTop: '1rem' }}
          >
            Barakah Budget helps you see your money clearly, without judgement.
          </p>
        </blockquote>
        <p className="faint">Private by design · amounts exact to the paisa</p>
      </aside>
      <main id="main" className="auth-main">
        {children}
      </main>
    </div>
  );
}
