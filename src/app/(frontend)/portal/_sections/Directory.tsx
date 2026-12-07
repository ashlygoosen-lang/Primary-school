import Link from 'next/link'
import { idOf } from '@/lib/portal'
import { Card, Page, Pill, Table } from '../_ui'
import { RegisterLearnerCard, TransferCell } from './Admin'
import type { Ctx } from './types'

const name = (v: unknown) => (v && typeof v === 'object' ? ((v as { name?: string; fullName?: string }).name ?? (v as { fullName?: string }).fullName ?? '') : '')

export async function Learners({ payload, user, role, sp }: Ctx) {
  const res = await payload.find({ collection: 'learners', user, overrideAccess: false, depth: 1, limit: 300, sort: 'fullName', where: sp.q ? { fullName: { contains: sp.q } } : {} })
  const isAdmin = role === 'leadership' || role === 'super-admin'
  const classes = isAdmin ? (await payload.find({ collection: 'classes', user, overrideAccess: false, depth: 0, limit: 100, sort: 'name' })).docs.map((c) => ({ id: c.id, name: c.name as string })) : []
  const title = role === 'parent' ? 'My children' : role === 'teacher' ? 'My learners' : 'Learners'
  return <Page kicker={`${res.totalDocs} record(s)`} title={title} subtitle={role === 'parent' ? 'Only children verified and linked to your account by the school are shown.' : role === 'teacher' ? 'Only learners in classes you are assigned to.' : 'Learners in your school.'}>
    {isAdmin && await RegisterLearnerCard({ payload, user })}
    {(role === 'leadership' || role === 'super-admin' || role === 'hod' || role === 'teacher') && <form className="mb-5"><input className="w-full max-w-sm rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm" defaultValue={sp.q} name="q" placeholder="Search by name…" /></form>}
    <Card><Table head={isAdmin ? ['Admission no.', 'Name', 'Grade', 'Class', 'Status', 'Transfer / status'] : ['Admission no.', 'Name', 'Grade', 'Class', 'Status']} rows={res.docs.map((l) => { const base = [l.admissionNumber, <strong key="n">{l.fullName}</strong>, name(l.grade), name(l.class), <Pill key="s" tone={l.status === 'active' ? 'green' : 'grey'}>{l.status}</Pill>]; return isAdmin ? [...base, <TransferCell key={`t${l.id}`} learner={l} classes={classes} />] : base })} empty={role === 'parent' ? 'No children are linked to your account yet. Contact the school office.' : 'No learners found.'} /></Card>
  </Page>
}

export async function Classes({ payload, user }: Ctx) {
  const [classes, learners] = await Promise.all([
    payload.find({ collection: 'classes', user, overrideAccess: false, depth: 1, limit: 100, sort: 'name' }),
    payload.find({ collection: 'learners', user, overrideAccess: false, depth: 0, limit: 1000, pagination: false, where: { status: { equals: 'active' } } }),
  ])
  const counts = new Map<string, number>()
  for (const l of learners.docs) counts.set(String(idOf(l.class)), (counts.get(String(idOf(l.class))) ?? 0) + 1)
  return <Page kicker={`${classes.totalDocs} classes`} title="Grades & classes" subtitle="Grade R to Grade 7, with a Class A and a Class B in every grade. Learner counts are live.">
    <Card><Table head={['Class', 'Grade', 'Learners', 'Capacity']} rows={classes.docs.map((c) => { const n = counts.get(String(c.id)) ?? 0; return [<strong key="n">{c.name}</strong>, name(c.grade), <Pill key="l" tone={n > (c.capacity ?? 35) ? 'red' : 'blue'}>{n}</Pill>, c.capacity ?? 35] })} /></Card>
  </Page>
}

export async function MyClasses({ payload, user }: Ctx) {
  const res = await payload.find({ collection: 'teacher-assignments', user, overrideAccess: false, depth: 1, limit: 100 })
  return <Page title="My classes" subtitle="Classes and subjects allocated to you by the school administrator.">
    <Card><Table head={['Class', 'Subject']} rows={res.docs.map((a) => [<strong key="c">{name(a.class)}</strong>, name(a.subject)])} empty="You have not been allocated to any class yet." /></Card>
  </Page>
}

export async function Schools({ payload, user }: Ctx) {
  const res = await payload.find({ collection: 'schools', user, overrideAccess: false, depth: 0, limit: 100 })
  return <Page kicker="Platform" title="Schools" subtitle="Every school on the platform. School data is isolated: staff of one school can never read another school's records.">
    <Card><Table head={['School', 'EMIS', 'Province', 'Plan', 'Status']} rows={res.docs.map((s) => [<strong key="n">{s.name}</strong>, s.emisNumber ?? '—', s.province, s.plan, <Pill key="s" tone={s.status === 'active' ? 'green' : 'amber'}>{s.status}</Pill>])} /></Card>
    <p className="mt-4 text-xs text-[#637789]">Create / suspend schools through the secure <Link className="font-bold underline" href="/admin">back-office admin</Link> until the dedicated screen is built.</p>
  </Page>
}
