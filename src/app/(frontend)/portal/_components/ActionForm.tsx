'use client'

import { startTransition, useActionState, useEffect, useRef, type ReactNode } from 'react'
import { useRouter } from 'next/navigation'

export type FormState = { ok?: string; error?: string; credentials?: { label: string; email: string; password: string }[] } | null
type Action = (prev: FormState, fd: FormData) => Promise<FormState>

/** Generic form bound to a server action; shows result + one-time credentials; refreshes server data on success. */
export function ActionForm({ action, children, submit, className = '', resetOnSuccess = true, confirm }: { action: Action; children: ReactNode; submit: string; className?: string; resetOnSuccess?: boolean; confirm?: string }) {
  const [state, run, pending] = useActionState(action, null)
  const router = useRouter()
  const ref = useRef<HTMLFormElement>(null)
  useEffect(() => { if (state?.ok) { if (resetOnSuccess) ref.current?.reset(); router.refresh() } }, [state, router, resetOnSuccess])
  return (
    // Submitted manually (not via <form action>) so React does NOT wipe the fields when the server returns an error.
    <form className={className} onSubmit={(e) => { e.preventDefault(); if (confirm && !window.confirm(confirm)) return; const fd = new FormData(e.currentTarget); startTransition(() => run(fd)) }} ref={ref}>
      {children}
      <div className="flex items-center gap-3 sm:col-span-2">
        <button className="rounded-full bg-[#082f55] px-5 py-2.5 text-sm font-extrabold text-white disabled:opacity-60" disabled={pending} type="submit">{pending ? 'Working…' : submit}</button>
      </div>
      <div aria-live="polite" className="sm:col-span-2">
        {state?.error && <p className="rounded-xl bg-red-50 p-3 text-sm font-bold text-red-700" role="alert">{state.error}</p>}
        {state?.ok && <p className="rounded-xl bg-emerald-50 p-3 text-sm font-bold text-emerald-700" role="status">{state.ok}</p>}
        {state?.credentials?.length ? (
          <div className="mt-3 rounded-xl border-2 border-dashed border-amber-400 bg-amber-50 p-4" data-testid="credentials">
            <p className="text-sm font-extrabold">Temporary login details – shown once. Hand them over securely; the user must change the password at first login.</p>
            <ul className="mt-2 space-y-1 text-sm">{state.credentials.map((c) => <li key={c.email}><strong>{c.label}:</strong> <code data-field="email">{c.email}</code> / <code data-field="password">{c.password}</code></li>)}</ul>
          </div>
        ) : null}
      </div>
    </form>
  )
}
