'use client';

import { useActionState } from 'react';
import type { ActionResult } from '@/lib/actions';

interface Props {
  action: (prev: ActionResult, form: FormData) => Promise<ActionResult>;
  children: React.ReactNode;
  submitLabel: string;
  successMessage?: string;
  danger?: boolean;
}

/** Generic admin form: posts to a server action, shows its result. */
export default function ActionForm({ action, children, submitLabel, successMessage, danger }: Props) {
  const [state, formAction, pending] = useActionState(action, { ok: false });
  return (
    <form action={formAction}>
      {children}
      {state.error && <div className="alert err">{state.error}</div>}
      {state.ok && successMessage && <div className="alert">{successMessage}</div>}
      <button type="submit" className={`btn${danger ? ' danger' : ''}`} disabled={pending}>
        {pending ? 'SAVING…' : submitLabel}
      </button>
    </form>
  );
}
