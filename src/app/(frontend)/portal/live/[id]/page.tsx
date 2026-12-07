import { notFound, redirect } from 'next/navigation'
import { getPortal, idOf, navByRole } from '@/lib/portal'
import { liveConfig } from '@/lib/live'
import { AutoRefresh } from '../../_components/AutoRefresh'
import { LiveRoom } from '../../_components/LiveRoom'
import { Card, Kpi, Page, Pill, Table, btnCls } from '../../_ui'
import { startSession } from '../../live-actions'

export const dynamic = 'force-dynamic'
const nm = (v: unknown) => (v && typeof v === 'object' ? ((v as { name?: string; fullName?: string }).name ?? (v as { fullName?: string }).fullName ?? '') : '')
const fmt = (d?: string | null) => (d ? new Date(d).toLocaleString('en-ZA', { dateStyle: 'medium', timeStyle: 'medium' }) : '—')
const dur = (s: number) => `${Math.floor(s / 3600) ? Math.floor(s / 3600) + ' h ' : ''}${Math.floor((s % 3600) / 60)} min ${s % 60} s`

export default async function LiveSessionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const { payload, user, profile, role, pending } = await getPortal()
  if (pending || !navByRole[role].some(([s]) => s === 'live')) notFound()
  if ((profile as { mustChangePassword?: boolean }).mustChangePassword) redirect('/portal/account')
  const session = await payload.findByID({ collection: 'live-sessions', id: /^\d+$/.test(id) ? Number(id) : id, user, overrideAccess: false, depth: 1 }).catch(() => null)
  if (!session) notFound()
  const host = String(idOf(session.teacher)) === String(profile.id)
  const meta = <>{nm(session.class)} · {nm(session.subject)} · {nm(session.teacher)}</>

  if (session.status === 'live' && role !== 'parent') {
    if (!liveConfig()) return <Page title={session.title} kicker="Live now"><p className="rounded-xl bg-amber-50 p-4 text-sm font-bold text-amber-800">The live classroom service is not configured on this server (LIVEKIT_URL / LIVEKIT_API_KEY / LIVEKIT_API_SECRET).</p></Page>
    return <Page kicker="Live now" title={session.title}><p className="-mt-4 mb-5 text-sm text-[#637789]">{meta}</p><LiveRoom sessionId={String(session.id)} title={session.title} /></Page>
  }
  if (session.status === 'live' && role === 'parent') return <Page kicker="Live now" title={session.title} subtitle="This lesson is in progress. Parents and guardians cannot enter the classroom; you can follow attendance and progress from your dashboard."><Card><p className="text-sm text-[#637789]">{meta}</p></Card></Page>
  if (session.status === 'scheduled') {
    return <Page kicker="Scheduled" title={session.title} subtitle={`${new Date(session.scheduledAt).toLocaleString('en-ZA', { dateStyle: 'full', timeStyle: 'short' })}`}>
      <AutoRefresh seconds={8} />
      <Card><p className="text-sm text-[#637789]">{meta}</p>{session.description && <p className="mt-3 text-sm">{session.description}</p>}
        {host ? <form action={startSession} className="mt-5"><input name="id" type="hidden" value={String(session.id)} /><button className={btnCls} type="submit">Start lesson now</button></form> : <p className="mt-5 text-sm font-bold">{role === 'learner' ? 'Waiting for your teacher to start the lesson. This page updates automatically.' : 'The teacher has not started this lesson yet.'}</p>}</Card>
    </Page>
  }
  if (session.status === 'cancelled') return <Page kicker="Cancelled" title={session.title}><Card><p className="text-sm">This lesson was cancelled.</p></Card></Page>

  // ---- ended: report (staff only) ----
  if (role === 'learner' || role === 'parent') return <Page kicker="Ended" title={session.title}><Card><p className="text-sm">This lesson has ended. {session.recordingEnabled ? 'A recording is not available yet.' : ''}</p></Card></Page>
  const classId = idOf(session.class)!
  const [roster, att] = await Promise.all([
    payload.find({ collection: 'learners', user, overrideAccess: false, depth: 0, limit: 500, pagination: false, sort: 'fullName', where: { class: { equals: classId }, status: { equals: 'active' } } }),
    payload.find({ collection: 'live-attendance', user, overrideAccess: false, depth: 0, limit: 500, pagination: false, where: { session: { equals: session.id } } }),
  ])
  const by = new Map(att.docs.map((a) => [String(idOf(a.learner)), a]))
  const present = roster.docs.filter((l) => by.has(String(l.id)))
  const absent = roster.docs.filter((l) => !by.has(String(l.id)))
  const secs = session.startedAt && session.endedAt ? Math.round((+new Date(session.endedAt) - +new Date(session.startedAt)) / 1000) : 0
  return <Page kicker="Lesson report" title={session.title} subtitle={`${nm(session.class)} · ${nm(session.subject)} · taught by ${nm(session.teacher)}`}>
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Kpi label="Invited learners" value={roster.totalDocs} /><Kpi label="Attended" value={present.length} /><Kpi label="Absent" value={absent.length} /><Kpi label="Duration" value={dur(secs)} />
    </div>
    <Card className="mt-6" title="Session"><dl className="grid gap-3 text-sm sm:grid-cols-2">
      <div><dt className="font-bold text-[#637789]">Scheduled</dt><dd>{fmt(session.scheduledAt)}</dd></div><div><dt className="font-bold text-[#637789]">Status</dt><dd><Pill tone="grey">{session.status}</Pill></dd></div>
      <div><dt className="font-bold text-[#637789]">Started</dt><dd data-testid="report-start">{fmt(session.startedAt)}</dd></div><div><dt className="font-bold text-[#637789]">Ended</dt><dd>{fmt(session.endedAt)}</dd></div>
      <div><dt className="font-bold text-[#637789]">Recording</dt><dd>{session.recordingEnabled ? 'Requested, but no recording service is connected – none available.' : 'Not requested.'}</dd></div></dl></Card>
    <Card className="mt-6" title="Attendance"><Table head={['Learner', 'Result', 'First joined', 'Time in lesson']} rows={roster.docs.map((l) => { const a = by.get(String(l.id)); return [<strong key="n">{l.fullName}</strong>, a ? <Pill key="p" tone="green">Attended</Pill> : <Pill key="p" tone="red">Absent</Pill>, a ? fmt(a.joinedAt) : '—', a ? dur(a.totalSeconds ?? 0) : '—'] })} empty="No learners in this class." /></Card>
  </Page>
}
