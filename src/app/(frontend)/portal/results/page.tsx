import { notFound, redirect } from 'next/navigation'
import { getPortal, idOf, navByRole } from '@/lib/portal'
import { Card, Page, Pill, Table } from '../_ui'

export const dynamic = 'force-dynamic'
const nm = (v: unknown) => (v && typeof v === 'object' ? ((v as { fullName?: string }).fullName ?? '') : '')

export default async function ResultsPage() {
  const { payload, user, profile, role, pending } = await getPortal()
  if (pending || !navByRole[role].some(([s]) => s === 'results')) notFound()
  if ((profile as { mustChangePassword?: boolean }).mustChangePassword) redirect('/portal/account')
  const [marks, reports] = await Promise.all([
    payload.find({ collection: 'assessments', user, overrideAccess: false, depth: 1, limit: 500, pagination: false, sort: 'subject' }),
    payload.find({ collection: 'term-reports', user, overrideAccess: false, depth: 1, limit: 100, pagination: false, sort: '-term' }),
  ])
  return <Page title={role === 'parent' ? 'Results & reports' : 'Academic results'} subtitle="Marks from tests and tasks, and term reports once your school has published them.">
    <Card className="mb-6" title="Term reports">{reports.docs.length ? <ul className="space-y-3 text-sm" data-testid="reports">{reports.docs.map((r) => <li className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-4" key={r.id}><span><strong>{nm(r.learner)}</strong> · Term {r.term} {r.year} · overall <strong>{r.overallPercentage}%</strong></span><a className="rounded-full bg-[#082f55] px-4 py-2 text-xs font-extrabold text-white" href={`/api/reports/${r.id}/pdf`}>Download PDF</a></li>)}</ul> : <p className="text-sm text-[#637789]">No term reports have been published yet.</p>}</Card>
    <Card title="Marks"><Table head={role === 'parent' ? ['Learner', 'Subject', 'Assessment', 'Term', 'Mark', '%'] : ['Subject', 'Assessment', 'Term', 'Mark', '%']} rows={marks.docs.map((a) => { const row = [a.subject, a.title, `Term ${a.term}`, `${a.score}/${a.total}`, <Pill key="p" tone={(a.percentage ?? 0) >= 50 ? 'green' : 'red'}>{a.percentage ?? 0}%</Pill>]; return role === 'parent' ? [nm(a.learner), ...row] : row })} empty="No marks have been recorded yet." /></Card></Page>
}
