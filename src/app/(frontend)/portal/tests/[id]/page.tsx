import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { finalizeExpired, learnerQuestions } from '@/lib/attempts'
import { getPortal, idOf, navByRole } from '@/lib/portal'
import type { Answers, Marks, Question } from '@/lib/tests'
import { TestTaker } from '../../_components/TestTaker'
import { setTestStatus, startTest } from '../../test-actions'
import { btnCls, Card, Kpi, Notice, Page, Pill } from '../../_ui'

export const dynamic = 'force-dynamic'
const nm = (v: unknown) => (v && typeof v === 'object' ? ((v as { name?: string }).name ?? '') : '')
const fmt = (d?: string | null) => (d ? new Date(d).toLocaleString('en-ZA', { dateStyle: 'medium', timeStyle: 'short' }) : '—')

export default async function TestPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | undefined>> }) {
  const { id } = await params; const sp = await searchParams; const { payload, user, profile, role, pending } = await getPortal()
  if (pending || role === 'parent' || !navByRole[role].some(([s]) => s === 'tests')) notFound()
  if ((profile as { mustChangePassword?: boolean }).mustChangePassword) redirect('/portal/account')
  const tid = /^\d+$/.test(id) ? Number(id) : id
  await finalizeExpired(payload, tid)
  const t = await payload.findByID({ collection: 'tests', id: tid, user, overrideAccess: false, depth: 1 }).catch(() => null); if (!t) notFound()
  const head = <p className="-mt-4 mb-5 text-sm text-[#637789]">{nm(t.class)} · {nm(t.subject)} · Term {t.term} · {t.questionCount} questions · {t.totalMarks} marks{t.timeLimitMinutes ? ` · ${t.timeLimitMinutes} minutes` : ''}</p>

  if (role !== 'learner') {
    const qs = (t.questions ?? []) as Question[]
    return <Page kicker={`Online ${t.kind} · ${t.status}`} title={t.title}>{head}<Notice error={sp.error} ok={sp.ok} />
      <div className="mb-6 flex flex-wrap gap-3">
        {t.status !== 'published' && <form action={setTestStatus}><input name="id" type="hidden" value={String(t.id)} /><input name="mode" type="hidden" value="publish" /><button className={btnCls} type="submit">Publish</button></form>}
        {t.status === 'published' && <form action={setTestStatus}><input name="id" type="hidden" value={String(t.id)} /><input name="mode" type="hidden" value="archive" /><button className={btnCls} type="submit">Archive</button></form>}
        <Link className="rounded-full border border-slate-300 px-5 py-2.5 text-sm font-extrabold" href={`/portal/tests/${t.id}/results`}>Marking &amp; results</Link></div>
      <Card title={`Questions (${qs.length}) – answer key visible to staff only`}><ol className="space-y-4 text-sm">{qs.map((q, i) => <li key={i}><strong>{i + 1}. {q.prompt}</strong> <span className="text-[#637789]">[{q.marks}]</span>
        {q.type === 'mcq' && <ul className="ml-4 mt-1 list-disc">{q.options?.map((o, k) => <li className={k === q.correctIndex ? 'font-bold text-emerald-700' : ''} key={k}>{o.text}{k === q.correctIndex ? ' ✓' : ''}</li>)}</ul>}
        {q.type === 'truefalse' && <p className="ml-4 font-bold text-emerald-700">Answer: {q.correctBool}</p>}
        {q.type === 'short' && <p className="ml-4 text-emerald-700">{q.acceptedAnswers ? `Accepted: ${q.acceptedAnswers.split('\n').join(' | ')}` : 'Marked by hand'}</p>}
        {q.type === 'long' && <p className="ml-4 text-[#637789]">Marked by hand{q.modelAnswer ? ` · model: ${q.modelAnswer}` : ''}</p>}</li>)}</ol></Card></Page>
  }

  // ---------- learner ----------
  const attempt = (await payload.find({ collection: 'test-attempts', user, overrideAccess: false, depth: 0, limit: 1, where: { test: { equals: t.id } } })).docs[0]
  const open = !(t.opensAt && Date.now() < +new Date(t.opensAt)) && !(t.closesAt && Date.now() > +new Date(t.closesAt))
  if (!attempt) return <Page kicker={`Online ${t.kind}`} title={t.title}>{head}<Notice error={sp.error} ok={sp.ok} />
    <Card>{t.instructions && <p className="mb-4 text-sm">{t.instructions}</p>}
      <ul className="mb-5 list-disc pl-5 text-sm text-[#637789]"><li>Opens: {fmt(t.opensAt)} · Closes: {fmt(t.closesAt)}</li>{t.timeLimitMinutes && <li>You have <strong>{t.timeLimitMinutes} minutes</strong> once you start. The clock cannot be paused.</li>}<li>You can only attempt this test once.</li></ul>
      <form action={startTest}><input name="id" type="hidden" value={String(t.id)} /><button className={btnCls} data-testid="start-test" disabled={!open} type="submit">{open ? 'Start test' : 'Not available'}</button></form></Card></Page>
  const questions = await learnerQuestions(payload, t.id)
  if (attempt.status === 'in-progress') return <Page kicker={`Online ${t.kind}`} title={t.title}>{head}{t.instructions && <p className="mb-4 text-sm">{t.instructions}</p>}<TestTaker deadlineAt={attempt.deadlineAt ?? null} initial={(attempt.answers ?? {}) as Answers} questions={questions} testId={String(t.id)} /></Page>
  if (attempt.status === 'submitted') return <Page kicker="Submitted" title={t.title}>{head}<Card><p className="text-sm font-bold" data-testid="awaiting">Your answers are in. Some questions need your teacher to mark them; you will be notified when your result is ready.</p></Card></Page>
  // marked: show result (+ correct answers only if the teacher allowed it)
  const marks = (attempt.marks ?? {}) as Marks, answers = (attempt.answers ?? {}) as Answers
  const keys = t.showAnswers ? ((await payload.findByID({ collection: 'tests', id: t.id, depth: 0, overrideAccess: true })).questions as Question[]) : null
  return <Page kicker="Result" title={t.title}>{head}
    <div className="grid gap-4 sm:grid-cols-3"><Kpi label="Marks" value={`${attempt.totalMarks} / ${attempt.totalAvailable}`} /><Kpi label="Percentage" value={`${attempt.percentage}%`} /></div>
    <Card className="mt-6" title="Your answers"><ol className="space-y-4 text-sm" data-testid="review">{questions.map((q, i) => { const a = answers[i], m = marks[i]; const ans = q.type === 'mcq' ? (a?.choice !== undefined ? q.options?.[a.choice] : '—') : q.type === 'truefalse' ? (a?.bool ?? '—') : (a?.text || '—')
      return <li key={i}><strong>{i + 1}. {q.prompt}</strong><p className="mt-1">Your answer: {ans}</p><p className="text-[#637789]">Marks: {m?.awarded ?? 0} / {q.marks}{m?.comment ? ` · Teacher: ${m.comment}` : ''}</p>
        {keys && <p className="text-emerald-700">Correct: {keys[i].type === 'mcq' ? keys[i].options?.[keys[i].correctIndex ?? 0]?.text : keys[i].type === 'truefalse' ? keys[i].correctBool : keys[i].acceptedAnswers?.split('\n').join(' / ') || keys[i].modelAnswer || '—'}</p>}</li> })}</ol></Card></Page>
}
