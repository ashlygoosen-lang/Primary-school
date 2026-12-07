import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { fmtDuration } from '@/lib/lessons'
import { getPortal, idOf, navByRole } from '@/lib/portal'
import { ActionForm } from '../_components/ActionForm'
import { AutoRefresh } from '../_components/AutoRefresh'
import { createLesson } from '../lesson-actions'
import { Card, inputCls, Notice, Page, Pill, Table } from '../_ui'

export const dynamic = 'force-dynamic'
const nm = (v: unknown) => (v && typeof v === 'object' ? ((v as { name?: string; fullName?: string }).name ?? (v as { fullName?: string }).fullName ?? '') : '')
const names = (v: unknown) => (Array.isArray(v) ? v.map(nm).join(', ') : '')
const proc = { draft: ['No video yet', 'grey'], uploaded: ['Queued', 'amber'], processing: ['Processing', 'amber'], ready: ['Ready', 'green'], failed: ['Failed', 'red'] } as const
const appr = { pending: 'amber', approved: 'green', rejected: 'red' } as const

export default async function LessonsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams
  const { payload, user, profile, role, pending } = await getPortal()
  if (pending || !navByRole[role].some(([s]) => s === 'lessons')) notFound()
  if ((profile as { mustChangePassword?: boolean }).mustChangePassword) redirect('/portal/account')
  const lessons = await payload.find({ collection: 'lessons', user, overrideAccess: false, depth: 1, limit: 200, sort: '-updatedAt' })
  const busy = lessons.docs.some((l) => l.status === 'uploaded' || l.status === 'processing')

  if (role === 'learner') {
    const progress = await payload.find({ collection: 'lesson-progress', user, overrideAccess: false, depth: 0, limit: 500, pagination: false })
    const pm = new Map(progress.docs.map((p) => [String(idOf(p.lesson)), p]))
    return <Page title="Recorded lessons" subtitle="Watch, pause, rewatch and continue where you stopped.">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{lessons.docs.map((l) => { const p = pm.get(String(l.id)); return <Link className="overflow-hidden rounded-2xl border border-slate-200 bg-white" data-testid="lesson-card" href={`/portal/lessons/${l.id}`} key={l.id}>
        <div className="aspect-video bg-slate-100">{l.hasThumbnail && /* eslint-disable-next-line @next/next/no-img-element */ <img alt="" className="size-full object-cover" src={`/api/lessons/${l.id}/thumbnail`} />}</div>
        <div className="p-4"><strong className="block">{l.title}</strong><small className="text-[#637789]">{nm(l.subject)} · {nm(l.teacher)} · {fmtDuration(l.durationSeconds)}</small>
          <div aria-label="Progress" className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full bg-[#0080aa]" style={{ width: `${p?.percent ?? 0}%` }} /></div>
          <small className="mt-1 block text-xs font-bold text-[#637789]">{p?.completed ? 'Completed ✓' : p ? `${p.percent}% watched` : 'Not started'}</small></div></Link> })}
        {!lessons.docs.length && <p className="text-sm text-[#637789]">No recorded lessons have been published for your class yet.</p>}</div>
    </Page>
  }

  if (role === 'parent') {
    const [kids, progress] = await Promise.all([
      payload.find({ collection: 'learners', user, overrideAccess: false, depth: 0, limit: 50, pagination: false }),
      payload.find({ collection: 'lesson-progress', user, overrideAccess: false, depth: 0, limit: 1000, pagination: false }),
    ])
    const key = (lessonId: unknown, learnerId: unknown) => `${idOf(lessonId)}:${idOf(learnerId)}`
    const pm = new Map(progress.docs.map((p) => [key(p.lesson, p.learner), p]))
    return <Page title="Lesson progress" subtitle="How your children are getting on with their recorded lessons.">
      {kids.docs.map((k) => <Card className="mb-6" key={k.id} title={k.fullName as string}>
        <Table head={['Lesson', 'Subject', 'Progress', 'Last watched']} rows={lessons.docs.filter((l) => ((l.classes ?? []) as unknown[]).some((c) => String(idOf(c)) === String(idOf(k.class)))).map((l) => { const p = pm.get(key(l.id, k.id)); return [<strong key="t">{l.title}</strong>, nm(l.subject), p?.completed ? <Pill key="p" tone="green">Completed</Pill> : p ? <Pill key="p" tone="blue">{p.percent}%</Pill> : <Pill key="p">Not started</Pill>, p?.lastWatchedAt ? new Date(p.lastWatchedAt).toLocaleString('en-ZA') : '—'] })} empty="No lessons published for this class yet." /></Card>)}
      {!kids.docs.length && <p className="text-sm text-[#637789]">No children are linked to your account yet.</p>}
    </Page>
  }

  const alloc = role === 'teacher' ? await payload.find({ collection: 'teacher-assignments', user, overrideAccess: false, depth: 1, limit: 100 }) : null
  const queue = lessons.docs.filter((l) => l.status === 'ready' && l.approvalStatus === 'pending')
  const row = (l: (typeof lessons.docs)[number]) => [<span key="t"><Link className="font-extrabold text-[#0080aa]" href={`/portal/lessons/${l.id}`}>{l.title}</Link><small className="block text-[#637789]">{nm(l.subject)} · {names(l.classes)}</small></span>, nm(l.teacher), <Pill key="s" tone={proc[l.status as keyof typeof proc][1]}>{proc[l.status as keyof typeof proc][0]}</Pill>, <Pill key="a" tone={appr[l.approvalStatus as keyof typeof appr]}>{l.approvalStatus}</Pill>, <Pill key="p" tone={l.publishStatus === 'published' ? 'green' : 'grey'}>{l.publishStatus}{l.publishStatus === 'published' && l.publishAt && new Date(l.publishAt) > new Date() ? ` · from ${new Date(l.publishAt).toLocaleString('en-ZA', { dateStyle: 'short', timeStyle: 'short' })}` : ''}</Pill>]
  return <Page title="Recorded lessons" subtitle={role === 'teacher' ? 'Upload a video, wait for processing, get it approved, then publish or schedule it for your classes.' : 'Review processed lessons before teachers can publish them.'}>
    {busy && <AutoRefresh seconds={6} />}
    <Notice error={sp.error} ok={sp.ok} />
    {alloc && <Card className="mb-6" title="Create a lesson">
      {alloc.docs.length ? <ActionForm action={createLesson} className="grid gap-4 sm:grid-cols-2" submit="Create lesson & continue to upload">
        <label className="text-sm font-bold sm:col-span-2">Title<input className={inputCls} maxLength={140} name="title" required /></label>
        <label className="text-sm font-bold">Topic<input className={inputCls} name="topic" placeholder="e.g. Equivalent fractions" /></label>
        <fieldset className="text-sm font-bold"><legend>Classes &amp; subject</legend><div className="mt-1 space-y-1 font-normal">{alloc.docs.map((a) => <label className="flex items-center gap-2" key={a.id}><input name="target" type="checkbox" value={`${idOf(a.class)}:${idOf(a.subject)}`} /> {nm(a.class)} – {nm(a.subject)}</label>)}</div></fieldset>
        <label className="text-sm font-bold sm:col-span-2">Description<textarea className={inputCls} name="description" rows={2} /></label>
      </ActionForm> : <p className="text-sm text-[#637789]">You have not been allocated to a class yet.</p>}
    </Card>}
    {role !== 'teacher' && <Card className="mb-6" title={`Awaiting approval (${queue.length})`}><Table head={['Lesson', 'Teacher', 'Video', 'Approval', 'Publishing']} rows={queue.map(row)} empty="Nothing is waiting for review." /></Card>}
    <Card title={role === 'teacher' ? 'My lessons' : 'All lessons'}><Table head={['Lesson', 'Teacher', 'Video', 'Approval', 'Publishing']} rows={lessons.docs.map(row)} empty="No recorded lessons yet." /></Card>
  </Page>
}
