import { idOf } from '@/lib/portal'
import { captureAttendance } from '../actions'
import { btnCls, Card, inputCls, Notice, Page, Pill, Table } from '../_ui'
import type { Ctx } from './types'

const tone = { present: 'green', absent: 'red', late: 'amber', excused: 'blue' } as const
const nm = (v: unknown) => (v && typeof v === 'object' ? ((v as { name?: string; fullName?: string }).name ?? (v as { fullName?: string }).fullName ?? '') : '')

export async function Attendance({ payload, user, role, sp }: Ctx) {
  const canCapture = role === 'teacher' || role === 'leadership' || role === 'super-admin'
  const today = new Date().toISOString().slice(0, 10)
  let register: React.ReactNode = null
  if (canCapture) {
    const classes = await payload.find({ collection: 'classes', user, overrideAccess: false, depth: 0, limit: 100, sort: 'name' })
    // teachers only see classes they are assigned to
    const assigned = role === 'teacher' ? new Set((await payload.find({ collection: 'teacher-assignments', user, overrideAccess: false, depth: 0, limit: 200 })).docs.map((a) => String(idOf(a.class)))) : null
    const options = classes.docs.filter((c) => !assigned || assigned.has(String(c.id)))
    const selected = sp.class ?? String(options[0]?.id ?? '')
    const learners = selected ? await payload.find({ collection: 'learners', user, overrideAccess: false, depth: 0, limit: 200, sort: 'fullName', where: { class: { equals: /^\d+$/.test(selected) ? Number(selected) : selected }, status: { equals: 'active' } } }) : { docs: [] }
    const existing = new Map((await payload.find({ collection: 'attendance', user, overrideAccess: false, depth: 0, limit: 300, pagination: false, where: { date: { greater_than_equal: `${today}T00:00:00.000Z`, less_than_equal: `${today}T23:59:59.999Z` } } })).docs.map((a) => [String(idOf(a.learner)), a.status]))
    register = <Card title={`Daily register – ${new Date().toLocaleDateString('en-ZA', { dateStyle: 'full' })}`}>
      <form className="mb-5 flex flex-wrap items-end gap-3"><label className="text-sm font-bold">Class<select className={inputCls} defaultValue={selected} name="class">{options.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label><button className="rounded-full border border-slate-300 px-5 py-2.5 text-sm font-extrabold" type="submit">Load class</button></form>
      {learners.docs.length ? <form action={captureAttendance}>
        <input name="class" type="hidden" value={selected} />
        <div className="divide-y divide-slate-100">{learners.docs.map((l) => <div className="flex flex-wrap items-center justify-between gap-3 py-3" key={l.id}><strong className="text-sm">{l.fullName}</strong><div className="flex gap-4 text-sm">{(['present', 'absent', 'late', 'excused'] as const).map((s) => <label className="flex items-center gap-1.5" key={s}><input defaultChecked={(existing.get(String(l.id)) ?? 'present') === s} name={`status-${l.id}`} type="radio" value={s} />{s}</label>)}</div></div>)}</div>
        <button className={`${btnCls} mt-5`} type="submit">Save register</button>
        <p className="mt-2 text-xs text-[#637789]">Marking a learner absent notifies their parents / guardians automatically.</p>
      </form> : <p className="text-sm text-[#637789]">No active learners in this class.</p>}
    </Card>
  }
  const history = await payload.find({ collection: 'attendance', user, overrideAccess: false, depth: 1, limit: 60, sort: '-date' })
  return <Page title={role === 'learner' ? 'My attendance' : 'Attendance'} subtitle={role === 'parent' ? "Your children's recorded attendance." : 'Recorded attendance.'}>
    <Notice error={sp.error} ok={sp.ok} />
    {register}
    <Card className={register ? 'mt-6' : ''} title="Recent records"><Table head={['Date', 'Learner', 'Class', 'Status']} rows={history.docs.map((a) => [new Date(a.date).toLocaleDateString('en-ZA'), nm(a.learner), nm(a.class), <Pill key="s" tone={tone[a.status as keyof typeof tone]}>{a.status}</Pill>])} empty="No attendance has been recorded yet." /></Card>
  </Page>
}
