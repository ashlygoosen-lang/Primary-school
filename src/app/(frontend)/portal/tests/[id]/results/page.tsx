import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { finalizeExpired } from '@/lib/attempts'
import { getPortal, idOf } from '@/lib/portal'
import type { Answers, Marks, Question } from '@/lib/tests'
import { markAttemptAction } from '../../../test-actions'
import { btnCls, Card, inputCls, Kpi, Notice, Page, Pill, Table } from '../../../_ui'

export const dynamic = 'force-dynamic'
const nm = (v: unknown) => (v && typeof v === 'object' ? ((v as { fullName?: string; name?: string }).fullName ?? (v as { name?: string }).name ?? '') : '')

export default async function TestResults({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | undefined>> }) {
  const { id } = await params; const sp = await searchParams; const { payload, user, profile, role, pending } = await getPortal()
  if (pending || !['teacher', 'leadership', 'hod', 'super-admin'].includes(role)) notFound()
  if ((profile as { mustChangePassword?: boolean }).mustChangePassword) redirect('/portal/account')
  const tid = /^\d+$/.test(id) ? Number(id) : id; await finalizeExpired(payload, tid)
  const t = await payload.findByID({ collection: 'tests', id: tid, user, overrideAccess: false, depth: 1 }).catch(() => null); if (!t) notFound()
  const qs = (t.questions ?? []) as Question[]
  const [attempts, roster] = await Promise.all([
    payload.find({ collection: 'test-attempts', user, overrideAccess: false, depth: 1, limit: 300, pagination: false, where: { test: { equals: t.id } } }),
    payload.find({ collection: 'learners', user, overrideAccess: false, depth: 0, limit: 300, pagination: false, sort: 'fullName', where: { class: { equals: idOf(t.class)! }, status: { equals: 'active' } } }),
  ])
  const done = attempts.docs.filter((a) => a.status !== 'in-progress'); const marked = done.filter((a) => a.status === 'marked')
  const pcts = marked.map((a) => a.percentage ?? 0)
  const avg = pcts.length ? Math.round((pcts.reduce((a, b) => a + b, 0) / pcts.length) * 10) / 10 : 0
  const seen = new Set(attempts.docs.map((a) => String(idOf(a.learner))))
  // per-question success rate (auto + hand-marked)
  const qstat = qs.map((q, i) => { const got = marked.map((a) => ((a.marks ?? {}) as Marks)[i]?.awarded ?? 0); return { q, pct: got.length ? Math.round((got.reduce((a, b) => a + b, 0) / (got.length * q.marks)) * 100) : null } })
  const pending2 = done.filter((a) => a.status === 'submitted')
  return <Page kicker="Assessment report" title={t.title} subtitle={`${nm(t.class)} · ${nm(t.subject)} · Term ${t.term}`}>
    <Notice error={sp.error} ok={sp.ok} />
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5" data-testid="stats"><Kpi label="Class size" value={roster.totalDocs} /><Kpi label="Submitted" value={done.length} /><Kpi label="Marked" value={marked.length} /><Kpi label="Class average" value={`${avg}%`} /><Kpi label="Highest / lowest" value={pcts.length ? `${Math.max(...pcts)}% / ${Math.min(...pcts)}%` : '—'} /></div>
    {pending2.length > 0 && <Card className="mt-6" title={`To mark by hand (${pending2.length})`}><div className="space-y-6">{pending2.map((a) => { const marks = (a.marks ?? {}) as Marks, ans = (a.answers ?? {}) as Answers
      return <form action={markAttemptAction} className="rounded-2xl border border-slate-200 p-4" data-attempt={String(a.id)} key={a.id}><input name="attempt" type="hidden" value={String(a.id)} /><input name="test" type="hidden" value={String(t.id)} />
        <p className="mb-3 text-sm font-extrabold">{nm(a.learner)} <span className="font-normal text-[#637789]">· auto-marked so far: {a.totalMarks}/{t.totalMarks}</span></p>
        {qs.map((q, i) => marks[i]?.awarded === null ? <div className="mb-3 grid gap-2 sm:grid-cols-[1fr_110px_1fr]" key={i}><div className="text-sm"><strong>Q{i + 1}. {q.prompt}</strong><p className="mt-1 whitespace-pre-wrap rounded-lg bg-slate-50 p-2" data-testid="learner-answer">{ans[i]?.text}</p>{q.modelAnswer && <p className="mt-1 text-xs text-emerald-700">Model: {q.modelAnswer}</p>}</div>
          <label className="text-xs font-bold">Mark (max {q.marks})<input className={inputCls} max={q.marks} min={0} name={`m-${i}`} required step={0.5} type="number" /></label><label className="text-xs font-bold">Comment<input className={inputCls} name={`c-${i}`} /></label></div> : null)}
        <button className={btnCls} type="submit">Save marks</button></form> })}</div></Card>}
    <Card className="mt-6" title="Learners"><Table head={['Learner', 'Status', 'Marks', '%']} rows={roster.docs.map((l) => { const a = attempts.docs.find((x) => String(idOf(x.learner)) === String(l.id)); return [<strong key="n">{l.fullName}</strong>, a ? <Pill key="s" tone={a.status === 'marked' ? 'green' : a.status === 'submitted' ? 'amber' : 'blue'}>{a.status}{a.autoSubmitted ? ' (auto)' : ''}</Pill> : <Pill key="s">Not attempted</Pill>, a?.status === 'marked' ? `${a.totalMarks}/${a.totalAvailable}` : '—', a?.status === 'marked' ? `${a.percentage}%` : '—'] })} /></Card>
    {marked.length > 0 && <Card className="mt-6" title="Question analysis"><Table head={['Question', 'Type', 'Marks', 'Class success']} rows={qstat.map((s, i) => [`${i + 1}. ${s.q.prompt.slice(0, 70)}`, s.q.type, s.q.marks, s.pct == null ? '—' : <Pill key="p" tone={s.pct >= 70 ? 'green' : s.pct >= 40 ? 'amber' : 'red'}>{s.pct}%</Pill>])} /></Card>}
    <p className="mt-6 text-sm"><Link className="font-bold text-[#0080aa]" href={`/portal/tests/${t.id}`}>← Back to the test</Link>{seen.size < roster.totalDocs && ` · ${roster.totalDocs - seen.size} learner(s) have not attempted it`}</p>
  </Page>
}
