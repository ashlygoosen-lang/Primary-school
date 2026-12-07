import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { finalizeExpired } from '@/lib/attempts'
import { getPortal, idOf, navByRole } from '@/lib/portal'
import { Card, Notice, Page, Pill, Table } from '../_ui'

export const dynamic = 'force-dynamic'
const nm = (v: unknown) => (v && typeof v === 'object' ? ((v as { name?: string }).name ?? '') : '')

export default async function TestsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams; const { payload, user, profile, role, pending } = await getPortal()
  if (pending || !navByRole[role].some(([s]) => s === 'tests')) notFound()
  if ((profile as { mustChangePassword?: boolean }).mustChangePassword) redirect('/portal/account')
  await finalizeExpired(payload)
  const tests = await payload.find({ collection: 'tests', user, overrideAccess: false, depth: 1, limit: 200, sort: '-createdAt' })
  if (role === 'learner') {
    const att = await payload.find({ collection: 'test-attempts', user, overrideAccess: false, depth: 0, limit: 300, pagination: false })
    const by = new Map(att.docs.map((a) => [String(idOf(a.test)), a]))
    return <Page title="Online tests" subtitle="Timed tests and quizzes from your teachers. Answers save automatically.">
      <Notice error={sp.error} ok={sp.ok} />
      <Card><Table head={['Test', 'Subject', 'Opens / closes', 'Time', 'Status', '']} rows={tests.docs.map((t) => { const a = by.get(String(t.id)); const now = Date.now()
        const closed = t.closesAt && now > +new Date(t.closesAt); const notOpen = t.opensAt && now < +new Date(t.opensAt)
        const st = a ? (a.status === 'marked' ? <Pill key="s" tone="green">{`Marked: ${a.totalMarks}/${a.totalAvailable} (${a.percentage}%)`}</Pill> : a.status === 'submitted' ? <Pill key="s" tone="amber">Awaiting marking</Pill> : <Pill key="s" tone="blue">In progress</Pill>) : closed ? <Pill key="s" tone="red">Closed</Pill> : notOpen ? <Pill key="s">Not open yet</Pill> : <Pill key="s" tone="blue">Available</Pill>
        return [<strong key="t">{t.title}</strong>, nm(t.subject), `${t.opensAt ? new Date(t.opensAt).toLocaleString('en-ZA', { dateStyle: 'short', timeStyle: 'short' }) : 'now'} → ${t.closesAt ? new Date(t.closesAt).toLocaleString('en-ZA', { dateStyle: 'short', timeStyle: 'short' }) : 'no end'}`, t.timeLimitMinutes ? `${t.timeLimitMinutes} min` : 'untimed', st, <Link className="text-xs font-extrabold text-[#0080aa]" href={`/portal/tests/${t.id}`} key="l">{a?.status === 'in-progress' ? 'Continue' : a ? 'View' : 'Open'}</Link>] })} empty="No tests have been set for your class." /></Card>
    </Page>
  }
  return <Page title="Online tests" subtitle="Build tests with automatic marking for multiple choice, true/false and short answers; mark long answers by hand." action={role !== 'hod' ? <Link className="rounded-full bg-[#082f55] px-5 py-2.5 text-sm font-extrabold text-white" href="/portal/tests/new">New test</Link> : undefined}>
    <Notice error={sp.error} ok={sp.ok} />
    <Card><Table head={['Test', 'Class · subject', 'Term', 'Questions', 'Status', '']} rows={tests.docs.map((t) => [<strong key="t">{t.title}</strong>, `${nm(t.class)} · ${nm(t.subject)}`, `Term ${t.term}`, `${t.questionCount ?? 0} · ${t.totalMarks ?? 0} marks`, <Pill key="s" tone={t.status === 'published' ? 'green' : 'grey'}>{t.status}</Pill>, <span className="flex gap-3" key="l"><Link className="text-xs font-extrabold text-[#0080aa]" href={`/portal/tests/${t.id}`}>Open</Link><Link className="text-xs font-extrabold text-[#0080aa]" href={`/portal/tests/${t.id}/results`}>Marking &amp; results</Link></span>])} empty="No tests yet." /></Card>
  </Page>
}
