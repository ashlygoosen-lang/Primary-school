import { redirect } from 'next/navigation'
import { getPortal } from '@/lib/portal'
import { Card, Kpi, Page, Pill } from './_ui'

export const dynamic = 'force-dynamic'

export default async function DashboardPage() {
  const { payload, user, profile, role, pending } = await getPortal()
  if (pending) return null
  if ((profile as { mustChangePassword?: boolean }).mustChangePassword) redirect('/portal/account')
  const c = (collection: string, where: object = {}) => payload.count({ collection: collection as never, user, overrideAccess: false, where: where as never }).then((r) => r.totalDocs).catch(() => 0)
  const today = new Date().toISOString().slice(0, 10)
  const todayRange = { date: { greater_than_equal: `${today}T00:00:00.000Z`, less_than_equal: `${today}T23:59:59.999Z` } }
  const unread = await c('notifications', { readAt: { exists: false } })
  let kpis: [string | number, string, string?][] = []
  if (role === 'super-admin' || role === 'leadership' || role === 'hod') {
    const [learners, classes, teachers, absent, pendingAdm, schools, live] = await Promise.all([
      c('learners', { status: { equals: 'active' } }), c('classes'), c('users', { roles: { contains: 'teacher' } }), c('attendance', { ...todayRange, status: { equals: 'absent' } }),
      role === 'hod' ? Promise.resolve(0) : c('admissions', { status: { in: ['submitted', 'under-review'] } }), role === 'super-admin' ? c('schools') : Promise.resolve(0), c('live-sessions', { status: { equals: 'live' } }),
    ])
    kpis = [[learners, 'Active learners'], [classes, 'Classes', '2 per grade, Grade R–7'], [teachers, 'Teachers'], [absent, 'Absent today'], [pendingAdm, 'Admissions to review'], [live, 'Live lessons now'], ...(role === 'super-admin' ? [[schools, 'Schools'] as [number, string]] : [])]
  } else if (role === 'teacher') {
    const [mine, learners, toMark, absent] = await Promise.all([c('teacher-assignments'), c('learners'), c('submissions', { status: { equals: 'submitted' } }), c('attendance', { ...todayRange, status: { equals: 'absent' } })])
    kpis = [[mine, 'Class/subject allocations'], [learners, 'My learners'], [toMark, 'Submissions to mark'], [absent, 'Absent today (my classes)']]
  } else if (role === 'parent') {
    const [kids, due, absences] = await Promise.all([c('learners'), c('assignments', { dueDate: { greater_than: new Date().toISOString() } }), c('attendance', { status: { equals: 'absent' } })])
    kpis = [[kids, 'Linked children'], [due, 'Open homework / assignments'], [absences, 'Recorded absences']]
  } else {
    const [open, submitted, marked] = await Promise.all([c('assignments', { dueDate: { greater_than: new Date().toISOString() } }), c('submissions', { status: { equals: 'submitted' } }), c('submissions', { status: { equals: 'marked' } })])
    kpis = [[open, 'Open homework / assignments'], [submitted, 'Submitted, awaiting marks'], [marked, 'Marked']]
  }
  kpis.push([unread, 'Unread notifications'])
  return <Page kicker="Live data" title={`Welcome, ${String(profile.fullName).split(' ')[0]}.`} subtitle="Every figure below is read from the school database through your role's permissions.">
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{kpis.map(([v, l, n]) => <Kpi key={l} value={v} label={l} note={n} />)}</div>
    <Card className="mt-6" title="Platform status"><div className="flex flex-wrap gap-2"><Pill tone="green">Authentication &amp; role access</Pill><Pill tone="green">Multi-school isolation</Pill><Pill tone="green">Attendance · Homework · Notifications</Pill><Pill tone="amber">Live classroom: not yet connected</Pill><Pill tone="amber">Recorded lessons: not yet built</Pill><Pill tone="amber">Email / SMS / push: not yet connected</Pill></div></Card>
  </Page>
}
