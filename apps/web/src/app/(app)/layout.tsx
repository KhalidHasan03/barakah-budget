import type { ReactNode } from 'react';
import { AppNav } from '../../components/app/app-nav';
import { SignOutButton } from '../../components/app/sign-out-button';
import { Brand } from '../../components/brand';
import { getMe } from '../../lib/ledger-data';

export default async function AppLayout({ children }: { children: ReactNode }) {
  const user = await getMe();
  const initials = user.name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <header className="topbar">
        <div className="container topbar-inner">
          <Brand href="/dashboard" />
          <AppNav />
          <div className="user">
            <span className="avatar" aria-hidden="true">
              {initials}
            </span>
            <span className="user-name muted">{user.name}</span>
            <SignOutButton />
          </div>
        </div>
      </header>
      <main id="main" className="container page" tabIndex={-1}>
        {children}
      </main>
    </>
  );
}
