import { notFound, redirect } from 'next/navigation'
import { getPortal, idOf, navByRole } from '@/lib/portal'
import { ActionForm } from '../_components/ActionForm'
import { generateReports, publishReports, saveReportComments } from '../test-actions'
import { Card, inputCls, Page, Pill, Table } from '../_ui'

export const dynamic = 'force-dynamic'
const nm = (v: unknown) => (v && typeof v === 'object' ? ((v as { fullName?: string; name?: string }).fullName ?? (v as { name?: string }).name ?? '') : '')

export default async function ReportsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams; const { payload, user, profile, role, pending } = await getPortal()
  if (pending || !navByRole[role].some(([s]) => s === 'reports')) notFound()
  if ((profile as { mustChangePassword?: boolean }).mustChangePassword) redirect('/portal/account')
  const classes = (await payload.find({ collection: 'classes', user, overrideAccess: false, depth: 0, limit: 100, sort: 'name' })).docs
  const allowed = role === 'teacher' ? new Set((await payload.find({ collection: 'teacher-assignments', user, overrideAccess: false, depth: 0, limit: 200 })).docs.map((a) => String(idOf(a.class)))) : null
  const mine = classes.filter((c) => !allowed || allowed.has(String(c.id)))
  const cls = sp.class ?? String(mine[0]?.id ?? ''), term = sp.term ?? '1'
  const cid = /^\d+$/.test(cls) ? Number(cls) : cls
  const reports = cls ? await payload.find({ collection: 'term-reports', user, overrideAccess: false, depth: 1, limit: 200, pagination: false, where: { and: [{ term: { equals: term } }, { 'learner.class': { equals: cid } }] } }) : { docs: [] }
  const canPublish = role === 'leadership' || role === 'super-admin'
  // class performance: subject averages for this class and term
  const marks = cls ? await payload.find({ collection: 'assessments', user, overrideAccess: false, depth: 0, limit: 2000, pagination: false, where: { and: [{ term: { equals: term } }, { 'learner.class': { equals: cid } }] } }) : { docs: [] }
  const bySubject = new Map<string, number[]>(); for (const m of marks.docs) bySubject.set(m.subject, [...(bySubject.get(m.subject) ?? []), m.percentage ?? 0])
  return <Page title="Term reports" subtitle="Generate draft reports from the marks book, add comments, then management publishes them to learners and parents.">
    <Card className="mb-6"><form className="flex flex-wrap items-end gap-3"><label className="text-sm font-bold">Class<select className={inputCls} defaultValue={cls} name="class">{mine.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label><label className="text-sm font-bold">Term<select className={inputCls} defaultValue={term} name="term"><option>1</option><option>2</option><option>3</option><option>4</option></select></label><button className="rounded-full border border-slate-300 px-5 py-2.5 text-sm font-extrabold" type="submit">Load</button></form></Card>
    <Card className="mb-6" title="Class performance (subject averages)"><Table head={['Subject', 'Assessments', 'Average']} rows={[...bySubject.entries()].map(([s, p]) => [s, p.length, <Pill key="a" tone={p.reduce((a, b) => a + b, 0) / p.length >= 50 ? 'green' : 'red'}>{Math.round((p.reduce((a, b) => a + b, 0) / p.length) * 10) / 10}%</Pill>])} empty="No marks recorded for this class and term." /></Card>
    <Card className="mb-6" title="Generate / publish"><div className="grid gap-4 sm:grid-cols-2">
      <ActionForm action={generateReports} className="grid gap-3" resetOnSuccess={false} submit="Generate draft reports"><input name="class" type="hidden" value={cls} /><input name="term" type="hidden" value={term} /><p className="text-sm text-[#637789]">Builds each learner’s subject averages, CAPS levels and attendance. Comments you already wrote are kept.</p></ActionForm>
      {canPublish && <ActionForm action={publishReports} className="grid gap-3" confirm="Publish every draft report for this class and term? Learners and parents will be notified." resetOnSuccess={false} submit="Publish all drafts"><input name="class" type="hidden" value={cls} /><input name="term" type="hidden" value={term} /><p className="text-sm text-[#637789]">Only management can publish. Published reports are locked.</p></ActionForm>}</div></Card>
    {reports.docs.map((r) => <Card className="mb-4" key={r.id} title={`${nm(r.learner)} – Term ${r.term}`}>
      <div className="mb-3 flex flex-wrap items-center gap-3"><Pill tone={r.status === 'published' ? 'green' : 'amber'}>{r.status}</Pill><span className="text-sm">Overall {r.overallPercentage}% · present {r.attendance?.present ?? 0}, absent {r.attendance?.absent ?? 0}, late {r.attendance?.late ?? 0}</span><a className="text-xs font-extrabold text-[#0080aa]" href={`/api/reports/${r.id}/pdf`}>PDF</a></div>
      <ActionForm action={saveReportComments} className="grid gap-2" resetOnSuccess={false} submit="Save comments"><input name="id" type="hidden" value={String(r.id)} />
        {(r.subjects ?? []).map((s, i) => <div className="grid gap-2 sm:grid-cols-[180px_90px_1fr]" key={i}><strong className="text-sm">{s.subject}</strong><span className="text-sm">{s.percentage}% · L{s.level}</span><input aria-label={`Comment ${s.subject}`} className={inputCls} defaultValue={s.comment ?? ''} disabled={r.status === 'published' && !canPublish} name={`sc-${i}`} placeholder="Comment" /></div>)}
        <label className="text-sm font-bold">Overall comment<textarea className={inputCls} defaultValue={r.overallComment ?? ''} name="overall" rows={2} /></label></ActionForm></Card>)}
    {!reports.docs.length && <p className="text-sm text-[#637789]">No reports yet for this class and term.</p>}
  </Page>
}
