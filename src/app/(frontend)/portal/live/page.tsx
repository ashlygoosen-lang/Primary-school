import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { getPortal, idOf, navByRole } from '@/lib/portal'
import { ActionForm } from '../_components/ActionForm'
import { AutoRefresh } from '../_components/AutoRefresh'
import { cancelSession, scheduleSession, startSession } from '../live-actions'
import { btnCls, Card, inputCls, Notice, Page, Pill, Table } from '../_ui'

export const dynamic = 'force-dynamic'
const nm = (v: unknown) => (v && typeof v === 'object' ? ((v as { name?: string; fullName?: string }).name ?? (v as { fullName?: string }).fullName ?? '') : '')
const tone = { scheduled: 'blue', live: 'green', ended: 'grey', cancelled: 'red' } as const

export default async function LivePage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams
  const { payload, user, profile, role, pending } = await getPortal()
  if (pending || !navByRole[role].some(([s]) => s === 'live')) notFound()
  if ((profile as { mustChangePassword?: boolean }).mustChangePassword) redirect('/portal/account')
  const sessions = await payload.find({ collection: 'live-sessions', user, overrideAccess: false, depth: 1, limit: 100, sort: '-scheduledAt' })
  const alloc = role === 'teacher' ? await payload.find({ collection: 'teacher-assignments', user, overrideAccess: false, depth: 1, limit: 100 }) : null
  const canJoin = role !== 'parent'
  const rows = sessions.docs.map((s) => {
    const mine = String(idOf(s.teacher)) === String(profile.id)
    const when = new Date(s.scheduledAt).toLocaleString('en-ZA', { dateStyle: 'medium', timeStyle: 'short' })
    let action: React.ReactNode = null
    if (s.status === 'scheduled' && role === 'teacher' && mine) action = <div className="flex gap-3"><form action={startSession}><input name="id" type="hidden" value={String(s.id)} /><button className={btnCls} type="submit">Start lesson</button></form><form action={cancelSession}><input name="id" type="hidden" value={String(s.id)} /><button className="text-xs font-extrabold text-red-700" type="submit">Cancel</button></form></div>
    else if (s.status === 'live' && canJoin) action = <Link className={btnCls} href={`/portal/live/${s.id}`}>{role === 'learner' ? 'Join lesson' : mine ? 'Return to room' : 'Supervise'}</Link>
    else if (s.status === 'ended' && role !== 'parent' && role !== 'learner') action = <Link className="text-xs font-extrabold text-[#0080aa]" href={`/portal/live/${s.id}`}>Report</Link>
    return [<span key="t"><strong>{s.title}</strong>{s.description ? <small className="block text-[#637789]">{s.description}</small> : null}</span>, `${nm(s.class)} · ${nm(s.subject)}`, nm(s.teacher), when, <Pill key="p" tone={tone[s.status as keyof typeof tone]}>{s.status}</Pill>, action]
  })
  return <Page title={role === 'teacher' ? 'Live teaching' : role === 'parent' ? 'Live lesson schedule' : 'Live lessons'} subtitle={role === 'parent' ? "When your children's live lessons take place." : 'Only learners in the lesson’s class can join, and only once the teacher has started it.'}>
    <AutoRefresh seconds={15} />
    <Notice error={sp.error} ok={sp.ok} />
    {alloc && <Card className="mb-6" title="Schedule a live lesson">
      {alloc.docs.length ? <ActionForm action={scheduleSession} className="grid gap-4 sm:grid-cols-2" submit="Schedule lesson">
        <label className="text-sm font-bold">Class &amp; subject<select className={inputCls} name="target" required>{alloc.docs.map((a) => <option key={a.id} value={`${idOf(a.class)}:${idOf(a.subject)}`}>{nm(a.class)} – {nm(a.subject)}</option>)}</select></label>
        <label className="text-sm font-bold">Date &amp; time<input className={inputCls} name="scheduledAt" required type="datetime-local" /></label>
        <label className="text-sm font-bold sm:col-span-2">Lesson title<input className={inputCls} maxLength={140} name="title" required /></label>
        <label className="text-sm font-bold sm:col-span-2">Description<textarea className={inputCls} name="description" rows={2} /></label>
        <label className="flex items-center gap-2 text-sm font-bold sm:col-span-2"><input name="recordingEnabled" type="checkbox" /> Request recording <span className="font-normal text-[#637789]">(recording service not connected yet – this only flags the intent)</span></label>
      </ActionForm> : <p className="text-sm text-[#637789]">You have not been allocated to a class yet.</p>}
    </Card>}
    <Card title="Lessons"><Table head={['Lesson', 'Class · subject', 'Teacher', 'When', 'Status', '']} rows={rows} empty="No live lessons yet." /></Card>
  </Page>
}
