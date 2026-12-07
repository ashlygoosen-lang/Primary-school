'use client'
import { useState } from 'react'
import type { Question } from '@/lib/tests'

const blank = (type: Question['type']): Question => ({ type, prompt: '', marks: 1, options: type === 'mcq' ? [{ text: '' }, { text: '' }] : undefined, correctIndex: type === 'mcq' ? 0 : null, correctBool: type === 'truefalse' ? 'true' : null, acceptedAnswers: '' })
const cls = 'mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm'
const LABEL = { mcq: 'Multiple choice', truefalse: 'True / false', short: 'Short answer', long: 'Long answer' } as const

/** Builds the question list and submits it as JSON in a hidden field (parsed and re-validated on the server). */
export function QuestionBuilder({ initial = [] }: { initial?: Question[] }) {
  const [qs, setQs] = useState<Question[]>(initial.length ? initial : [blank('mcq')])
  const set = (i: number, patch: Partial<Question>) => setQs((a) => a.map((q, j) => (j === i ? { ...q, ...patch } : q)))
  const total = qs.reduce((n, q) => n + (Number(q.marks) || 0), 0)
  return (
    <div className="sm:col-span-2" data-testid="builder">
      <input name="questions" type="hidden" value={JSON.stringify(qs)} />
      <ol className="space-y-4">{qs.map((q, i) => (
        <li className="rounded-2xl border border-slate-200 p-4" data-q={i} key={i}>
          <div className="flex flex-wrap items-center gap-3"><strong className="text-sm">Question {i + 1}</strong>
            <select aria-label="Type" className="rounded-lg border border-slate-200 px-2 py-1 text-sm" onChange={(e) => setQs((a) => a.map((x, j) => (j === i ? { ...blank(e.target.value as Question['type']), prompt: x.prompt, marks: x.marks } : x)))} value={q.type}>{(Object.keys(LABEL) as (keyof typeof LABEL)[]).map((t) => <option key={t} value={t}>{LABEL[t]}</option>)}</select>
            <label className="text-sm">Marks <input aria-label="Marks" className="w-16 rounded-lg border border-slate-200 px-2 py-1" min={0.5} onChange={(e) => set(i, { marks: Number(e.target.value) })} step={0.5} type="number" value={q.marks} /></label>
            {qs.length > 1 && <button className="ml-auto text-xs font-extrabold text-red-700" onClick={() => setQs((a) => a.filter((_, j) => j !== i))} type="button">Remove</button>}</div>
          <textarea aria-label="Question text" className={cls} onChange={(e) => set(i, { prompt: e.target.value })} placeholder="Question text" rows={2} value={q.prompt} />
          {q.type === 'mcq' && <div className="mt-2 space-y-2">{q.options!.map((o, k) => <div className="flex items-center gap-2" key={k}><input aria-label={`Correct option ${k + 1}`} checked={q.correctIndex === k} name={`correct-${i}`} onChange={() => set(i, { correctIndex: k })} type="radio" /><input aria-label={`Option ${k + 1}`} className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm" onChange={(e) => set(i, { options: q.options!.map((x, j) => (j === k ? { text: e.target.value } : x)) })} placeholder={`Option ${k + 1}`} value={o.text} />{q.options!.length > 2 && <button className="text-xs font-bold text-red-700" onClick={() => set(i, { options: q.options!.filter((_, j) => j !== k), correctIndex: 0 })} type="button">✕</button>}</div>)}
            {q.options!.length < 6 && <button className="text-xs font-extrabold text-[#0080aa]" onClick={() => set(i, { options: [...q.options!, { text: '' }] })} type="button">+ Add option</button>}<p className="text-xs text-[#637789]">Select the radio button next to the correct option.</p></div>}
          {q.type === 'truefalse' && <div className="mt-2 flex gap-4 text-sm">{(['true', 'false'] as const).map((v) => <label key={v}><input checked={q.correctBool === v} name={`tf-${i}`} onChange={() => set(i, { correctBool: v })} type="radio" /> Correct answer: {v}</label>)}</div>}
          {q.type === 'short' && <label className="mt-2 block text-sm font-bold">Accepted answers (one per line) – leave empty to mark by hand<textarea className={cls} onChange={(e) => set(i, { acceptedAnswers: e.target.value })} rows={2} value={q.acceptedAnswers ?? ''} /></label>}
          {q.type === 'long' && <label className="mt-2 block text-sm font-bold">Model answer (only you see this)<textarea className={cls} onChange={(e) => set(i, { modelAnswer: e.target.value })} rows={2} value={q.modelAnswer ?? ''} /></label>}
        </li>))}</ol>
      <div className="mt-3 flex items-center gap-4"><button className="rounded-full border border-slate-300 px-4 py-2 text-sm font-extrabold" data-testid="add-q" onClick={() => setQs((a) => [...a, blank('mcq')])} type="button">+ Add question</button><span className="text-sm font-bold" data-testid="total">{qs.length} question(s) · {total} marks</span></div>
    </div>
  )
}
