'use client';

import { useActionState } from 'react';
import { loginAction } from '@/lib/actions';

/** Admin sign-in form. Credentials are checked server-side only. */
export default function LoginForm() {
  const [state, formAction, pending] = useActionState(loginAction, { ok: false });
  return (
    <form action={formAction}>
      <div className="field">
        <label htmlFor="login-email">Email</label>
        <input id="login-email" name="email" type="email" required autoComplete="username" />
      </div>
      <div className="field">
        <label htmlFor="login-password">Password</label>
        <input
          id="login-password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
        />
      </div>
      {state.error && <div className="alert err">{state.error}</div>}
      <button type="submit" className="btn" style={{ width: '100%' }} disabled={pending}>
        {pending ? 'SIGNING IN…' : 'SIGN IN'}
      </button>
    </form>
  );
}
