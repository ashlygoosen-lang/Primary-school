import { notFound, redirect } from 'next/navigation'
import { fmtDuration } from '@/lib/lessons'
import { getPortal, idOf, navByRole } from '@/lib/portal'
import { ActionForm } from '../../_components/ActionForm'
import { AutoRefresh } from '../../_components/AutoRefresh'
import { LessonPlayer } from '../../_components/LessonPlayer'
import { UploadBox } from '../../_components/UploadBox'
import { deleteLesson, removeMaterial, reviewLesson, saveEditing, setPublish, updateDetails } from '../../lesson-actions'
import { btnCls, Card, inputCls, Notice, Page, Pill } from '../../_ui'

export const dynamic = 'force-dynamic'
const nm = (v: unknown) => (v && typeof v === 'object' ? ((v as { name?: string; fullName?: string }).name ?? (v as { fullName?: string }).fullName ?? '') : '')
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
const mb = (n?: number | null) => (n ? `${(n / 1048576).toFixed(1)} MB` : '')

export default async function LessonPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | undefined>> }) {
  const { id } = await params; const sp = await searchParams
  const { payload, user, profile, role, pending } = await getPortal()
  if (pending || role === 'parent' || !navByRole[role].some(([s]) => s === 'lessons')) notFound()
  if ((profile as { mustChangePassword?: boolean }).mustChangePassword) redirect('/portal/account')
  const l = await payload.findByID({ collection: 'lessons', id: /^\d+$/.test(id) ? Number(id) : id, user, overrideAccess: false, depth: 1 }).catch(() => null)
  if (!l) notFound()
  const owner = role === 'teacher' && String(idOf(l.teacher)) === String(profile.id)
  const lid = String(l.id); const ready = l.status === 'ready'
  const materials = (l.materials ?? []) as { title: string; name?: string; size?: number }[]
  const chapters = (l.chapters ?? []) as { atSeconds: number; title: string }[]
  const meta = <>{nm(l.subject)}{l.topic ? ` · ${l.topic}` : ''} · {((l.classes ?? []) as unknown[]).map(nm).join(', ')} · {nm(l.teacher)} · {fmtDuration(l.durationSeconds)}</>

  // ---------- learner ----------
  if (role === 'learner') {
    const learner = (await payload.find({ collection: 'learners', user, overrideAccess: false, depth: 0, limit: 1 })).docs[0]
    const prog = learner ? (await payload.find({ collection: 'lesson-progress', user, overrideAccess: false, depth: 0, limit: 1, where: { lesson: { equals: l.id } } })).docs[0] : null
    return <Page kicker="Recorded lesson" title={l.title} subtitle={undefined}>
      <p className="-mt-4 mb-5 text-sm text-[#637789]">{meta}</p>
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]"><div><LessonPlayer chapters={chapters} lessonId={lid} startAt={prog?.completed ? 0 : (prog?.positionSeconds ?? 0)} track trimEnd={l.trimEndSeconds} trimStart={l.trimStartSeconds} />
        {l.description && <p className="mt-4 text-sm">{l.description}</p>}</div>
        <div className="space-y-4"><Card title="My progress"><p className="text-2xl font-extrabold" data-testid="my-progress">{prog?.completed ? 'Completed ✓' : `${prog?.percent ?? 0}%`}</p><p className="text-xs text-[#637789]">Your place is saved automatically.</p></Card>
          <Card title="Supporting materials">{materials.length ? <ul className="space-y-2 text-sm">{materials.map((m, i) => <li key={i}><a className="font-bold text-[#0080aa] underline" download href={`/api/lessons/${lid}/material/${i}`}>{m.title}</a> <small className="text-[#637789]">{mb(m.size)}</small></li>)}</ul> : <p className="text-sm text-[#637789]">None for this lesson.</p>}<p className="mt-2 text-xs text-[#637789]">Download documents while on Wi-Fi to study offline.</p></Card></div></div>
    </Page>
  }

  // ---------- teacher (owner) / management ----------
  const reviewer = role !== 'teacher'
  return <Page kicker={`Recorded lesson · ${l.status}`} title={l.title}>
    {(l.status === 'uploaded' || l.status === 'processing') && <AutoRefresh seconds={4} />}
    <p className="-mt-4 mb-5 text-sm text-[#637789]">{meta}</p>
    <Notice error={sp.error} ok={sp.ok} />
    <div className="mb-5 flex flex-wrap gap-2" data-testid="states"><Pill tone={l.status === 'ready' ? 'green' : l.status === 'failed' ? 'red' : 'amber'}>Video: {l.status}</Pill><Pill tone={l.approvalStatus === 'approved' ? 'green' : l.approvalStatus === 'rejected' ? 'red' : 'amber'}>Approval: {l.approvalStatus}</Pill><Pill tone={l.publishStatus === 'published' ? 'green' : 'grey'}>{l.publishStatus}{l.publishAt ? ` from ${new Date(l.publishAt).toLocaleString('en-ZA')}` : ''}</Pill></div>
    {l.processingError && <p className="mb-5 rounded-xl bg-red-50 p-3 text-sm font-bold text-red-700" data-testid="proc-error" role="alert">Processing failed: {l.processingError}</p>}
    {l.approvalStatus === 'rejected' && l.reviewNote && <p className="mb-5 rounded-xl bg-red-50 p-3 text-sm" data-testid="reject-note"><strong>Management feedback:</strong> {l.reviewNote}</p>}
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="space-y-6">
        {ready && <Card title="Preview"><LessonPlayer chapters={chapters} lessonId={lid} startAt={0} track={false} trimEnd={l.trimEndSeconds} trimStart={l.trimStartSeconds} /></Card>}
        {reviewer && <Card title="Management review">{ready ? <ActionForm action={reviewLesson} className="grid gap-3" resetOnSuccess={false} submit="Save decision"><input name="id" type="hidden" value={lid} />
          <label className="text-sm font-bold">Decision<select className={inputCls} defaultValue="approved" name="decision"><option value="approved">Approve</option><option value="rejected">Reject</option></select></label>
          <label className="text-sm font-bold">Note to the teacher (required when rejecting)<textarea className={inputCls} defaultValue={l.reviewNote ?? ''} name="note" rows={2} /></label></ActionForm> : <p className="text-sm text-[#637789]">The video must finish processing before it can be reviewed.</p>}</Card>}
        {owner && <Card title="Publishing"><div className="flex flex-wrap items-end gap-3">
          {l.publishStatus !== 'published' && <form action={setPublish}><input name="id" type="hidden" value={lid} /><input name="mode" type="hidden" value="publish" /><button className={btnCls} disabled={!(ready && l.approvalStatus === 'approved')} type="submit">Publish now</button></form>}
          {l.publishStatus !== 'published' && <form action={setPublish} className="flex items-end gap-2"><input name="id" type="hidden" value={lid} /><input name="mode" type="hidden" value="schedule" /><label className="text-xs font-bold">Or schedule<input className={inputCls} name="publishAt" required type="datetime-local" /></label><button className={btnCls} disabled={!(ready && l.approvalStatus === 'approved')} type="submit">Schedule</button></form>}
          {l.publishStatus === 'published' && <form action={setPublish}><input name="id" type="hidden" value={lid} /><input name="mode" type="hidden" value="unpublish" /><button className={btnCls} type="submit">Unpublish</button></form>}
          {l.publishStatus !== 'archived' && <form action={setPublish}><input name="id" type="hidden" value={lid} /><input name="mode" type="hidden" value="archive" /><button className="rounded-full border border-slate-300 px-5 py-2.5 text-sm font-extrabold" type="submit">Archive</button></form>}
        </div>{!(ready && l.approvalStatus === 'approved') && <p className="mt-3 text-xs text-[#637789]">Publishing unlocks once the video is processed and management has approved it.</p>}</Card>}
      </div>
      <div className="space-y-6">
        {owner && <>
          <Card title="Video">{l.videoName ? <p className="mb-3 text-sm"><strong>{l.videoName}</strong> <span className="text-[#637789]">{mb(l.videoSize)}{l.renditions ? ` · ${l.renditions}` : ''}</span></p> : <p className="mb-3 text-sm text-[#637789]">No video uploaded yet.</p>}
            <UploadBox accept="video/mp4,video/quicktime,video/webm,video/x-matroska,.mp4,.mov,.webm,.mkv,.m4v" kind="video" label={l.videoName ? 'Replace video' : 'Choose a video'} lessonId={lid} note={l.videoName ? 'Replacing the video resets approval and unpublishes the lesson.' : 'MP4, MOV, WebM or MKV. It is converted to adaptive streaming automatically.'} /></Card>
          <Card title="Thumbnail (optional)">{l.hasThumbnail && /* eslint-disable-next-line @next/next/no-img-element */ <img alt="Thumbnail" className="mb-3 w-48 rounded-lg" src={`/api/lessons/${lid}/thumbnail?v=${Date.parse(l.updatedAt)}`} />}<UploadBox accept="image/jpeg,image/png,image/webp" kind="thumbnail" label="Upload your own" lessonId={lid} note="A frame from the video is used if you don’t upload one." /></Card>
          <Card title="Supporting documents"><ul className="mb-3 space-y-2 text-sm">{materials.map((m, i) => <li className="flex items-center justify-between gap-3" key={i}><span><a className="font-bold text-[#0080aa] underline" download href={`/api/lessons/${lid}/material/${i}`}>{m.title}</a> <small className="text-[#637789]">{mb(m.size)}</small></span><form action={removeMaterial}><input name="id" type="hidden" value={lid} /><input name="n" type="hidden" value={i} /><button className="text-xs font-extrabold text-red-700" type="submit">Remove</button></form></li>)}{!materials.length && <li className="text-[#637789]">None yet.</li>}</ul>
            <UploadBox accept="application/pdf,.pdf,.ppt,.pptx,.docx" kind="material" label="Add a PDF or presentation" lessonId={lid} /></Card>
          <Card title="Details"><ActionForm action={updateDetails} className="grid gap-3" resetOnSuccess={false} submit="Save details"><input name="id" type="hidden" value={lid} /><label className="text-sm font-bold">Title<input className={inputCls} defaultValue={l.title} name="title" required /></label><label className="text-sm font-bold">Topic<input className={inputCls} defaultValue={l.topic ?? ''} name="topic" /></label><label className="text-sm font-bold">Description<textarea className={inputCls} defaultValue={l.description ?? ''} name="description" rows={2} /></label></ActionForm></Card>
          <Card title="Chapters & trim (editing)"><ActionForm action={saveEditing} className="grid gap-3" resetOnSuccess={false} submit="Save"><input name="id" type="hidden" value={lid} />
            <label className="text-sm font-bold">Chapters – one per line, “m:ss Title”<textarea className={inputCls} defaultValue={chapters.map((c) => `${mmss(c.atSeconds)} ${c.title}`).join('\n')} name="chapters" rows={4} /></label>
            <div className="grid grid-cols-2 gap-3"><label className="text-sm font-bold">Start at<input className={inputCls} defaultValue={l.trimStartSeconds != null ? mmss(l.trimStartSeconds) : ''} name="trimStart" placeholder="0:00" /></label><label className="text-sm font-bold">Stop at<input className={inputCls} defaultValue={l.trimEndSeconds != null ? mmss(l.trimEndSeconds) : ''} name="trimEnd" placeholder="end" /></label></div></ActionForm></Card>
          {l.publishStatus !== 'published' && <form action={deleteLesson}><input name="id" type="hidden" value={lid} /><button className="text-xs font-extrabold text-red-700" type="submit">Delete this lesson</button></form>}
        </>}
        {reviewer && <Card title="Supporting documents">{materials.length ? <ul className="space-y-2 text-sm">{materials.map((m, i) => <li key={i}><a className="font-bold text-[#0080aa] underline" download href={`/api/lessons/${lid}/material/${i}`}>{m.title}</a></li>)}</ul> : <p className="text-sm text-[#637789]">None.</p>}</Card>}
      </div>
    </div>
  </Page>
}
