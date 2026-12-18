import type { Metadata } from 'next';
import Link from 'next/link';
import { AuthForm } from '../../../components/auth/auth-form';

export const metadata: Metadata = { title: 'Sign in · Barakah Budget' };

export default function LoginPage() {
  return (
    <main>
      <div className="card auth stack">
        <h1>Sign in</h1>
        <AuthForm mode="login" />
        <p className="muted">
          New here? <Link href="/register">Create an account</Link>
        </p>
      </div>
    </main>
  );
}
