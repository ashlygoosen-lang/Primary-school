'use server'

import { redirect } from 'next/navigation'
import type { FormState } from './_components/ActionForm'
import { getPortal, idOf, toId } from '@/lib/portal'

const str = (f: FormData, k: string) => (typeof f.get(k) === 'string' ? (f.get(k) as string).trim() : '')
const msg = (e: unknown) => (e instanceof Error ? e.message : 'Something went wrong.').replace(/^The following fields? (is|are) invalid: /, 'Invalid: ')
const isRedirect = (e: unknown) => (e as { digest?: string }).digest?.startsWith('NEXT_REDIRECT')
/** "75", "1:15" or "0:01:15" → seconds */
const parseTime = (s: string): number | null => { const p = s.trim().split(':').map(Number); if (!s.trim() || p.some((n) => !Number.isFinite(n) || n < 0) || p.length > 3) return null; return p.reduce((a, n) => a * 60 + n, 0) }

export async function createLesson(_: FormState, fd: FormData): Promise<FormState> {
  let id: string | number
  try {
    const { payload, user, role } = await getPortal(); if (role !== 'teacher') throw new Error('Only teachers create lessons.')
    const targets = fd.getAll('target').map(String).filter(Boolean).map((t) => t.split(':'))
    if (!targets.length) throw new Error('Choose at least one class.')
    if (new Set(targets.map((t) => t[1])).size > 1) throw new Error('Choose classes for one subject at a time.')
    const doc = await payload.create({ collection: 'lessons', user, overrideAccess: false, data: { title: str(fd, 'title'), description: str(fd, 'description'), topic: str(fd, 'topic'), subject: toId(targets[0][1]), classes: targets.map((t) => toId(t[0])) } as never })
    id = doc.id
  } catch (e) { return { error: msg(e) } }
  redirect(`/portal/lessons/${id}`)
}

export async function updateDetails(_: FormState, fd: FormData): Promise<FormState> {
  try { const { payload, user } = await getPortal(); await payload.update({ collection: 'lessons', id: toId(str(fd, 'id')), user, overrideAccess: false, data: { title: str(fd, 'title'), description: str(fd, 'description'), topic: str(fd, 'topic') } as never }); return { ok: 'Details saved.' } } catch (e) { return { error: msg(e) } }
}

/** Editing metadata: chapter markers + trim points. The source video is never modified. */
export async function saveEditing(_: FormState, fd: FormData): Promise<FormState> {
  try {
    const { payload, user } = await getPortal()
    const chapters = str(fd, 'chapters').split('\n').map((l) => l.trim()).filter(Boolean).map((l) => { const m = l.match(/^(\d+(?::\d+){0,2})\s+(.+)$/); if (!m) throw new Error(`Chapter line not understood: "${l}". Use "m:ss Title".`); return { atSeconds: parseTime(m[1])!, title: m[2].slice(0, 120) } }).sort((a, b) => a.atSeconds - b.atSeconds)
    const start = str(fd, 'trimStart') ? parseTime(str(fd, 'trimStart')) : null, end = str(fd, 'trimEnd') ? parseTime(str(fd, 'trimEnd')) : null
    if ((str(fd, 'trimStart') && start == null) || (str(fd, 'trimEnd') && end == null)) throw new Error('Trim times must look like 1:30 or 90.')
    if (start != null && end != null && end <= start) throw new Error('The end point must be after the start point.')
    await payload.update({ collection: 'lessons', id: toId(str(fd, 'id')), user, overrideAccess: false, data: { chapters, trimStartSeconds: start, trimEndSeconds: end } as never })
    return { ok: 'Chapters and trim points saved. They apply when learners watch.' }
  } catch (e) { return { error: msg(e) } }
}

export async function reviewLesson(_: FormState, fd: FormData): Promise<FormState> {
  try {
    const { payload, user, role } = await getPortal(); if (role === 'teacher' || role === 'parent' || role === 'learner') throw new Error('Only school management can review lessons.')
    const decision = str(fd, 'decision'), note = str(fd, 'note')
    if (decision === 'rejected' && !note) throw new Error('Please tell the teacher why the lesson was rejected.')
    const l = await payload.findByID({ collection: 'lessons', id: toId(str(fd, 'id')), user, overrideAccess: false, depth: 0 })
    if (l.status !== 'ready') throw new Error('Only fully processed videos can be reviewed.')
    await payload.update({ collection: 'lessons', id: l.id, user, overrideAccess: false, data: { approvalStatus: decision as never, reviewNote: note, ...(decision === 'rejected' ? { publishStatus: 'unpublished' } : {}) } as never })
    return { ok: decision === 'approved' ? 'Approved. The teacher can now publish it.' : 'Rejected. The teacher has been told why.' }
  } catch (e) { return { error: msg(e) } }
}

export async function setPublish(fd: FormData) {
  const id = str(fd, 'id'); let note = ''
  try {
    const { payload, user } = await getPortal(); const mode = str(fd, 'mode')
    const data: Record<string, unknown> = {}
    if (mode === 'publish') { data.publishStatus = 'published'; data.publishAt = null }
    else if (mode === 'schedule') { const at = new Date(str(fd, 'publishAt')); if (Number.isNaN(+at) || +at < Date.now()) throw new Error('Choose a date and time in the future.'); data.publishStatus = 'published'; data.publishAt = at.toISOString() }
    else if (mode === 'unpublish') data.publishStatus = 'unpublished'
    else if (mode === 'archive') data.publishStatus = 'archived'
    else throw new Error('Unknown action.')
    await payload.update({ collection: 'lessons', id: toId(id), user, overrideAccess: false, data: data as never })
    note = `ok=${encodeURIComponent(mode === 'schedule' ? 'Scheduled. Learners will be notified when it goes live.' : mode === 'publish' ? 'Published. Learners and parents have been notified.' : mode === 'archive' ? 'Archived.' : 'Unpublished.')}`
  } catch (e) { if (isRedirect(e)) throw e; note = `error=${encodeURIComponent(msg(e))}` }
  redirect(`/portal/lessons/${id}?${note}`)
}

export async function removeMaterial(fd: FormData) {
  const id = str(fd, 'id'); let note = 'ok=Removed'
  try { const { payload, user } = await getPortal(); const l = await payload.findByID({ collection: 'lessons', id: toId(id), user, overrideAccess: false, depth: 0 }); const mats = [...(l.materials ?? [])]; mats.splice(Number(str(fd, 'n')), 1); await payload.update({ collection: 'lessons', id: l.id, overrideAccess: true, context: { skipLessonNotify: true }, data: { materials: mats } as never }) }
  catch (e) { if (isRedirect(e)) throw e; note = `error=${encodeURIComponent(msg(e))}` }
  redirect(`/portal/lessons/${id}?${note}`)
}

export async function deleteLesson(fd: FormData) {
  try { const { payload, user } = await getPortal(); await payload.delete({ collection: 'lessons', id: toId(str(fd, 'id')), user, overrideAccess: false }) }
  catch (e) { if (isRedirect(e)) throw e; redirect(`/portal/lessons?error=${encodeURIComponent(msg(e))}`) }
  redirect('/portal/lessons?ok=Lesson%20deleted')
}
void idOf
