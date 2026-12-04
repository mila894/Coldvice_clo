import { isAdminConfigured } from '@/lib/auth';
import LoginForm from '@/components/LoginForm';

export default async function AdminLoginPage() {
  const configured = isAdminConfigured();
  return (
    <main className="login-wrap">
      <div className="login-box">
        <div className="mono" style={{ color: 'var(--frost)', fontSize: 11, letterSpacing: '.28em' }}>
          COLDVICE // HQ
        </div>
        <h1 className="display" style={{ margin: '14px 0 8px', fontSize: 26 }}>
          ADMIN SIGN IN
        </h1>
        <p style={{ color: 'var(--mut)', fontSize: 14, lineHeight: 1.6, marginBottom: 20 }}>
          Sign in to manage the COLDVICE store.
        </p>
        {!configured && (
          <div className="alert warn">
            Admin login is not configured yet. Set <span className="mono">ADMIN_EMAIL</span>,{' '}
            <span className="mono">ADMIN_PASSWORD_HASH</span> and{' '}
            <span className="mono">ADMIN_SESSION_SECRET</span> in the environment — see
            README.md for the exact steps.
          </div>
        )}
        <LoginForm />
        <p className="mono" style={{ color: 'var(--dim)', fontSize: 11, marginTop: 16 }}>
          Only the store owner has these credentials.
        </p>
      </div>
    </main>
  );
}
