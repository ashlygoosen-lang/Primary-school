'use client'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'

type Q = { type: 'mcq' | 'truefalse' | 'short' | 'long'; prompt: string; marks: number; options?: string[] }
type A = Record<string, { choice?: number; bool?: 'true' | 'false'; text?: string }>
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

/** Learner attempt UI: autosave every few seconds, server-enforced countdown, auto-submit at the deadline. */
export function TestTaker({ testId, questions, initial, deadlineAt }: { testId: string; questions: Q[]; initial: A; deadlineAt: string | null }) {
  const router = useRouter(); const [a, setA] = useState<A>(initial); const ref = useRef(a); ref.current = a
  const [left, setLeft] = useState<number | null>(deadlineAt ? Math.max(0, Math.round((+new Date(deadlineAt) - Date.now()) / 1000)) : null)
  const [state, setState] = useState<'idle' | 'saving' | 'saved' | 'submitting' | 'error'>('idle'); const [err, setErr] = useState(''); const dirty = useRef(false); const done = useRef(false)
  const post = (path: string) => fetch(`/api/tests/${testId}/${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ answers: ref.current }) })
  const save = useCallback(async () => { if (!dirty.current || done.current) return; dirty.current = false; setState('saving'); const r = await post('save').catch(() => null); if (!r?.ok) { setState('error'); dirty.current = true; return } const j = await r.json(); if (j.expired) { done.current = true; router.refresh() } else setState('saved') }, [testId]) // eslint-disable-line react-hooks/exhaustive-deps
  const submit = useCallback(async () => { if (done.current) return; done.current = true; setState('submitting'); const r = await post('submit').catch(() => null); if (!r?.ok) { done.current = false; setState('error'); setErr((await r?.json().catch(() => ({})))?.error ?? 'Could not submit. Check your connection and try again.'); return } router.refresh() }, [testId]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const t = setInterval(save, 5000); return () => clearInterval(t) }, [save])
  useEffect(() => { if (left === null) return; if (left <= 0) { submit(); return } const t = setTimeout(() => setLeft(left - 1), 1000); return () => clearTimeout(t) }, [left, submit])
  const upd = (i: number, v: A[string]) => { dirty.current = true; setA((x) => ({ ...x, [i]: v })) }
  return (
    <div data-testid="taker">
      <div className="sticky top-0 z-10 -mx-5 mb-5 flex items-center justify-between border-b border-slate-200 bg-white/95 px-5 py-3 backdrop-blur sm:-mx-8 sm:px-8">
        <span className="text-xs font-bold text-[#637789]" data-testid="save-state">{state === 'saving' ? 'Saving…' : state === 'saved' ? 'All answers saved' : state === 'error' ? 'Not saved – check connection' : 'Answers save automatically'}</span>
        {left !== null && <span aria-live="off" className={`rounded-full px-4 py-1.5 text-sm font-extrabold ${left < 60 ? 'bg-red-100 text-red-700' : 'bg-slate-100'}`} data-testid="timer">{fmt(left)}</span>}
      </div>
      <ol className="space-y-5">{questions.map((q, i) => (
        <li className="rounded-2xl border border-slate-200 bg-white p-5" data-q={i} key={i}>
          <p className="text-sm font-extrabold"><span className="text-[#637789]">{i + 1}.</span> {q.prompt} <span className="ml-2 text-xs font-bold text-[#637789]">[{q.marks} mark{q.marks === 1 ? '' : 's'}]</span></p>
          {q.type === 'mcq' && <div className="mt-3 space-y-2">{q.options!.map((o, k) => <label className="flex items-center gap-2 text-sm" key={k}><input checked={a[i]?.choice === k} name={`q${i}`} onChange={() => upd(i, { choice: k })} type="radio" /> {o}</label>)}</div>}
          {q.type === 'truefalse' && <div className="mt-3 flex gap-6 text-sm">{(['true', 'false'] as const).map((v) => <label key={v}><input checked={a[i]?.bool === v} name={`q${i}`} onChange={() => upd(i, { bool: v })} type="radio" /> {v === 'true' ? 'True' : 'False'}</label>)}</div>}
          {q.type === 'short' && <input aria-label={`Answer ${i + 1}`} className="mt-3 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" maxLength={500} onChange={(e) => upd(i, { text: e.target.value })} value={a[i]?.text ?? ''} />}
          {q.type === 'long' && <textarea aria-label={`Answer ${i + 1}`} className="mt-3 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" maxLength={8000} onChange={(e) => upd(i, { text: e.target.value })} rows={6} value={a[i]?.text ?? ''} />}
        </li>))}</ol>
      {err && <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm font-bold text-red-700" role="alert">{err}</p>}
      <button className="mt-6 rounded-full bg-[#082f55] px-8 py-3 text-sm font-extrabold text-white disabled:opacity-60" data-testid="submit-test" disabled={state === 'submitting'} onClick={() => { if (confirm('Submit your answers? You cannot change them afterwards.')) submit() }} type="button">{state === 'submitting' ? 'Submitting…' : 'Submit test'}</button>
    </div>
  )
}
