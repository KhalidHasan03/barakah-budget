import type { Metadata } from 'next';
import Link from 'next/link';
import { AuthForm } from '../../../components/auth/auth-form';

export const metadata: Metadata = { title: 'Create account · Barakah Budget' };

export default function RegisterPage() {
  return (
    <main>
      <div className="card auth stack">
        <h1>Create your account</h1>
        <AuthForm mode="register" />
        <p className="muted">
          Already have an account? <Link href="/login">Sign in</Link>
        </p>
      </div>
    </main>
  );
}
