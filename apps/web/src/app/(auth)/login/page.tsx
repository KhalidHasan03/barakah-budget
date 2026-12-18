import type { Metadata } from 'next';
import Link from 'next/link';
import { AuthForm } from '../../../components/auth/auth-form';
import { Brand } from '../../../components/brand';

export const metadata: Metadata = { title: 'Sign in · Barakah Budget' };

export default function LoginPage() {
  return (
    <div className="auth-card">
      <Brand />
      <div className="stack-sm">
        <h1>Welcome back</h1>
        <p className="muted">Sign in to see your budget.</p>
      </div>
      <AuthForm mode="login" />
      <p className="muted">
        New to Barakah Budget? <Link href="/register">Create an account</Link>
      </p>
    </div>
  );
}
