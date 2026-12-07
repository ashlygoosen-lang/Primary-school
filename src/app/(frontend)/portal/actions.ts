'use server'

import { redirect } from 'next/navigation'
import { getPortal, idOf, toId } from '@/lib/portal'

const str = (f: FormData, k: string) => (typeof f.get(k) === 'string' ? (f.get(k) as string).trim() : '')
const msg = (e: unknown) => (e instanceof Error ? e.message : 'Something went wrong.').replace(/^The following field is invalid: /, 'Invalid: ')
const back = (path: string, kind: 'ok' | 'error', text: string): never => redirect(`${path}?${kind}=${encodeURIComponent(text)}`)

/** Teacher/leadership: capture a whole class register for today (create or update per learner). */
export async function captureAttendance(formData: FormData) {
  const { payload, user } = await getPortal()
  const classId = toId(str(formData, 'class'))
  const date = new Date().toISOString().slice(0, 10)
  try {
    const learners = await payload.find({ collection: 'learners', user, overrideAccess: false, where: { class: { equals: classId }, status: { equals: 'active' } }, limit: 200, depth: 0, pagination: false })
    let n = 0
    for (const l of learners.docs) {
      const status = str(formData, `status-${l.id}`)
      if (!['present', 'absent', 'late', 'excused'].includes(status)) continue
      const existing = await payload.find({ collection: 'attendance', user, overrideAccess: false, depth: 0, limit: 1, where: { learner: { equals: l.id }, date: { greater_than_equal: `${date}T00:00:00.000Z`, less_than_equal: `${date}T23:59:59.999Z` } } })
      if (existing.docs[0]) await payload.update({ collection: 'attendance', id: existing.docs[0].id, user, overrideAccess: false, data: { status: status as never } })
      else await payload.create({ collection: 'attendance', user, overrideAccess: false, data: { date: `${date}T08:00:00.000Z`, learner: l.id, class: classId as never, status: status as never } as never })
      n++
    }
    back('/portal/attendance', 'ok', `Register saved for ${n} learners.`)
  } catch (e) {
    if ((e as { digest?: string }).digest?.startsWith('NEXT_REDIRECT')) throw e
    back('/portal/attendance', 'error', msg(e))
  }
}

export async function createAssignment(formData: FormData) {
  const { payload, user } = await getPortal()
  const [classId, subjectId] = str(formData, 'target').split(':')
  try {
    await payload.create({
      collection: 'assignments', user, overrideAccess: false,
      data: { title: str(formData, 'title'), kind: str(formData, 'kind') as never, instructions: str(formData, 'instructions'), class: toId(classId) as never, subject: toId(subjectId) as never, dueDate: new Date(str(formData, 'dueDate')).toISOString(), totalMarks: Number(str(formData, 'totalMarks')) || 10, status: formData.get('publish') ? 'published' : 'draft' } as never,
    })
    back('/portal/assignments', 'ok', formData.get('publish') ? 'Published. Learners and parents have been notified.' : 'Saved as draft.')
  } catch (e) {
    if ((e as { digest?: string }).digest?.startsWith('NEXT_REDIRECT')) throw e
    back('/portal/assignments', 'error', msg(e))
  }
}

export async function publishAssignment(formData: FormData) {
  const { payload, user } = await getPortal()
  try {
    await payload.update({ collection: 'assignments', id: toId(str(formData, 'id')), user, overrideAccess: false, data: { status: 'published' } })
    back('/portal/assignments', 'ok', 'Published and notifications sent.')
  } catch (e) {
    if ((e as { digest?: string }).digest?.startsWith('NEXT_REDIRECT')) throw e
    back('/portal/assignments', 'error', msg(e))
  }
}

export async function submitWork(formData: FormData) {
  const { payload, user } = await getPortal()
  const assignment = toId(str(formData, 'assignment'))
  try {
    const learner = await payload.find({ collection: 'learners', user, overrideAccess: false, where: { user: { equals: (user as { id: string | number }).id } }, limit: 1, depth: 0 })
    if (!learner.docs[0]) throw new Error('No learner profile is linked to your account.')
    const status = formData.get('draft') ? 'in-progress' : 'submitted'
    const existing = await payload.find({ collection: 'submissions', user, overrideAccess: false, where: { assignment: { equals: assignment }, learner: { equals: learner.docs[0].id } }, limit: 1, depth: 0 })
    if (existing.docs[0]) await payload.update({ collection: 'submissions', id: existing.docs[0].id, user, overrideAccess: false, data: { answerText: str(formData, 'answer'), status } as never })
    else await payload.create({ collection: 'submissions', user, overrideAccess: false, data: { assignment, learner: learner.docs[0].id, answerText: str(formData, 'answer'), status } as never })
    back('/portal/assignments', 'ok', status === 'submitted' ? 'Work submitted.' : 'Draft saved.')
  } catch (e) {
    if ((e as { digest?: string }).digest?.startsWith('NEXT_REDIRECT')) throw e
    back('/portal/assignments', 'error', msg(e))
  }
}

export async function markSubmission(formData: FormData) {
  const { payload, user } = await getPortal()
  try {
    await payload.update({ collection: 'submissions', id: toId(str(formData, 'id')), user, overrideAccess: false, data: { mark: Number(str(formData, 'mark')), feedback: str(formData, 'feedback') } as never })
    back('/portal/assignments', 'ok', 'Marked. The learner and parents have been notified.')
  } catch (e) {
    if ((e as { digest?: string }).digest?.startsWith('NEXT_REDIRECT')) throw e
    back('/portal/assignments', 'error', msg(e))
  }
}

export async function markAllRead() {
  const { payload, user } = await getPortal()
  const unread = await payload.find({ collection: 'notifications', user, overrideAccess: false, where: { readAt: { exists: false } }, limit: 200, depth: 0, pagination: false })
  for (const n of unread.docs) await payload.update({ collection: 'notifications', id: n.id, user, overrideAccess: false, data: { readAt: new Date().toISOString() } })
  redirect('/portal/notifications')
}
void idOf
