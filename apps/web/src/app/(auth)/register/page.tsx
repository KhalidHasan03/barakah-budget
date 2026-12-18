import type { Metadata } from 'next';
import Link from 'next/link';
import { AuthForm } from '../../../components/auth/auth-form';
import { Brand } from '../../../components/brand';

export const metadata: Metadata = { title: 'Create account · Barakah Budget' };

export default function RegisterPage() {
  return (
    <div className="auth-card">
      <Brand />
      <div className="stack-sm">
        <h1>Create your account</h1>
        <p className="muted">A personal budget is set up for you, with starter categories.</p>
      </div>
      <AuthForm mode="register" />
      <p className="muted">
        Already have an account? <Link href="/login">Sign in</Link>
      </p>
    </div>
  );
}
