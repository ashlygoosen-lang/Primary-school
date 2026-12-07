import { notFound, redirect } from 'next/navigation'
import { getPortal, idOf, navByRole } from '@/lib/portal'
import { ActionForm } from '../_components/ActionForm'
import { captureMarks } from '../test-actions'
import { Card, inputCls, Page, Table } from '../_ui'

export const dynamic = 'force-dynamic'
const nm = (v: unknown) => (v && typeof v === 'object' ? ((v as { fullName?: string; name?: string }).fullName ?? (v as { name?: string }).name ?? '') : '')

export default async function MarksPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams; const { payload, user, profile, role, pending } = await getPortal()
  if (pending || !navByRole[role].some(([s]) => s === 'marks')) notFound()
  if ((profile as { mustChangePassword?: boolean }).mustChangePassword) redirect('/portal/account')
  const alloc = (await payload.find({ collection: 'teacher-assignments', user, overrideAccess: false, depth: 1, limit: 100 })).docs
  const sel = sp.target ?? (alloc[0] ? `${idOf(alloc[0].class)}:${idOf(alloc[0].subject)}` : '')
  const [classId] = sel.split(':')
  const learners = classId ? (await payload.find({ collection: 'learners', user, overrideAccess: false, depth: 0, limit: 200, sort: 'fullName', pagination: false, where: { class: { equals: /^\d+$/.test(classId) ? Number(classId) : classId }, status: { equals: 'active' } } })).docs : []
  const recent = await payload.find({ collection: 'assessments', user, overrideAccess: false, depth: 1, limit: 40, sort: '-createdAt' })
  return <Page title="Marks book" subtitle="Record marks for tests and tasks written on paper. Online tests add their marks here automatically. Term reports are built from this.">
    <Card className="mb-6" title="Capture marks for a class">
      <form className="mb-4 flex flex-wrap items-end gap-3"><label className="text-sm font-bold">Class &amp; subject<select className={inputCls} defaultValue={sel} name="target">{alloc.map((a) => <option key={a.id} value={`${idOf(a.class)}:${idOf(a.subject)}`}>{nm(a.class)} – {nm(a.subject)}</option>)}</select></label><button className="rounded-full border border-slate-300 px-5 py-2.5 text-sm font-extrabold" type="submit">Load class</button></form>
      {learners.length > 0 && <ActionForm action={captureMarks} className="grid gap-4 sm:grid-cols-3" submit="Save marks">
        <input name="target" type="hidden" value={sel} />
        <label className="text-sm font-bold">Assessment title<input className={inputCls} name="title" required /></label>
        <label className="text-sm font-bold">Term<select className={inputCls} name="term"><option>1</option><option>2</option><option>3</option><option>4</option></select></label>
        <label className="text-sm font-bold">Total marks<input className={inputCls} min={1} name="total" required type="number" /></label>
        <div className="divide-y divide-slate-100 sm:col-span-3">{learners.map((l) => <div className="flex items-center justify-between py-2" key={l.id}><span className="text-sm font-bold">{l.fullName}</span><input aria-label={`Mark for ${l.fullName}`} className="w-24 rounded-lg border border-slate-200 px-2 py-1 text-sm" min={0} name={`s-${l.id}`} step={0.5} type="number" /></div>)}</div>
      </ActionForm>}</Card>
    <Card title="Recent marks"><Table head={['Learner', 'Subject', 'Assessment', 'Term', 'Mark', '%']} rows={recent.docs.map((a) => [nm(a.learner), a.subject, a.title, a.term, `${a.score}/${a.total}`, `${a.percentage ?? 0}%`])} empty="No marks recorded yet." /></Card></Page>
}
