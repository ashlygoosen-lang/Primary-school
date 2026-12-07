import { deriveStatus, idOf, statusLabel, type AssignmentStatus } from '@/lib/portal'
import { createAssignment, markSubmission, publishAssignment, submitWork } from '../actions'
import { btnCls, Card, inputCls, Notice, Page, Pill, Table } from '../_ui'
import type { Ctx } from './types'

const nm = (v: unknown) => (v && typeof v === 'object' ? ((v as { name?: string; fullName?: string }).name ?? (v as { fullName?: string }).fullName ?? '') : '')
const tone: Record<AssignmentStatus, 'grey' | 'blue' | 'amber' | 'green' | 'red'> = { 'not-started': 'grey', 'in-progress': 'blue', submitted: 'amber', 'under-review': 'amber', marked: 'green', overdue: 'red' }

export async function Assignments({ payload, user, role, sp }: Ctx) {
  const isStaff = role === 'teacher' || role === 'leadership' || role === 'hod' || role === 'super-admin'
  const [assignments, submissions] = await Promise.all([
    payload.find({ collection: 'assignments', user, overrideAccess: false, depth: 1, limit: 100, sort: 'dueDate' }),
    payload.find({ collection: 'submissions', user, overrideAccess: false, depth: 1, limit: 300, sort: '-createdAt' }),
  ])
  const subBy = new Map<string, (typeof submissions.docs)[number]>()
  for (const s of submissions.docs) subBy.set(String(idOf(s.assignment)), s)

  let createForm: React.ReactNode = null
  if (role === 'teacher') {
    const alloc = await payload.find({ collection: 'teacher-assignments', user, overrideAccess: false, depth: 1, limit: 100 })
    createForm = <Card className="mb-6" title="Set homework / assignment">
      {alloc.docs.length ? <form action={createAssignment} className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-bold">Class &amp; subject<select className={inputCls} name="target" required>{alloc.docs.map((a) => <option key={a.id} value={`${idOf(a.class)}:${idOf(a.subject)}`}>{nm(a.class)} – {nm(a.subject)}</option>)}</select></label>
        <label className="text-sm font-bold">Type<select className={inputCls} name="kind"><option value="homework">Homework</option><option value="assignment">Assignment</option><option value="test">Test</option></select></label>
        <label className="text-sm font-bold sm:col-span-2">Title<input className={inputCls} maxLength={140} name="title" required /></label>
        <label className="text-sm font-bold sm:col-span-2">Instructions<textarea className={inputCls} name="instructions" rows={3} /></label>
        <label className="text-sm font-bold">Due date<input className={inputCls} name="dueDate" required type="datetime-local" /></label>
        <label className="text-sm font-bold">Total marks<input className={inputCls} defaultValue={10} min={1} name="totalMarks" type="number" /></label>
        <label className="flex items-center gap-2 text-sm font-bold"><input name="publish" type="checkbox" /> Publish now (notifies learners &amp; parents)</label>
        <div><button className={btnCls} type="submit">Save</button></div>
      </form> : <p className="text-sm text-[#637789]">You have not been allocated to a class yet.</p>}
    </Card>
  }

  const toMark = submissions.docs.filter((s) => s.status === 'submitted')
  return <Page title="Homework & assignments" subtitle={role === 'parent' ? "Your children's homework and assignment progress." : role === 'learner' ? 'Your homework and assignments. Statuses update as you work and your teacher marks.' : 'Homework and assignments for your classes.'}>
    <Notice error={sp.error} ok={sp.ok} />
    {createForm}
    {role === 'teacher' && toMark.length > 0 && <Card className="mb-6" title={`To mark (${toMark.length})`}>
      <div className="divide-y divide-slate-100">{toMark.map((s) => <form action={markSubmission} className="grid gap-3 py-4 sm:grid-cols-[1fr_90px_1fr_auto] sm:items-end" key={s.id}>
        <input name="id" type="hidden" value={String(s.id)} />
        <div><strong className="text-sm">{nm(s.learner)}</strong><small className="block text-[#637789]">{nm(s.assignment)}</small><p className="mt-1 whitespace-pre-wrap text-sm">{s.answerText}</p></div>
        <label className="text-xs font-bold">Mark<input className={inputCls} min={0} name="mark" required type="number" /></label>
        <label className="text-xs font-bold">Feedback<input className={inputCls} name="feedback" /></label>
        <button className={btnCls} type="submit">Save mark</button>
      </form>)}</div>
    </Card>}
    <Card title="Work set">
      <Table head={['Title', 'Class / subject', 'Due', ...(isStaff ? ['State'] : ['Status', 'Mark']), '']} rows={assignments.docs.map((a) => {
        const sub = subBy.get(String(a.id))
        const st = deriveStatus(a.dueDate, sub)
        const due = new Date(a.dueDate).toLocaleString('en-ZA', { dateStyle: 'medium', timeStyle: 'short' })
        const head = [<span key="t"><strong>{a.title}</strong><small className="block text-[#637789]">{a.kind}</small></span>, `${nm(a.class)} · ${nm(a.subject)}`, due]
        if (isStaff) return [...head, <Pill key="p" tone={a.status === 'published' ? 'green' : 'grey'}>{a.status}</Pill>, a.status === 'draft' ? <form action={publishAssignment} key="f"><input name="id" type="hidden" value={String(a.id)} /><button className="text-xs font-extrabold text-[#0080aa]" type="submit">Publish</button></form> : null]
        const action = role === 'learner' && st !== 'marked' && st !== 'submitted' && st !== 'under-review' ? <form action={submitWork} className="grid gap-2" key="f"><input name="assignment" type="hidden" value={String(a.id)} /><textarea className={inputCls} defaultValue={sub?.answerText ?? ''} name="answer" placeholder="Type your answer…" required rows={2} /><div className="flex gap-2"><button className={btnCls} type="submit">Submit</button><button className="rounded-full border border-slate-300 px-4 text-xs font-extrabold" name="draft" type="submit" value="1">Save draft</button></div></form> : sub?.feedback ? <small key="fb" className="text-[#637789]">Feedback: {sub.feedback}</small> : null
        return [...head, <Pill key="p" tone={tone[st]}>{statusLabel[st]}</Pill>, sub?.mark != null ? `${sub.mark} / ${a.totalMarks}` : '—', action]
      })} empty="No homework or assignments yet." />
    </Card>
  </Page>
}
