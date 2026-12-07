'use server'

import { redirect } from 'next/navigation'
import type { FormState } from './_components/ActionForm'
import { getPortal, idOf, toId } from '@/lib/portal'
import { canControl, roomService } from '@/lib/live'

const str = (f: FormData, k: string) => (typeof f.get(k) === 'string' ? (f.get(k) as string).trim() : '')
const msg = (e: unknown) => (e instanceof Error ? e.message : 'Something went wrong.').replace(/^The following fields? (is|are) invalid: /, 'Invalid: ')
const isRedirect = (e: unknown) => (e as { digest?: string }).digest?.startsWith('NEXT_REDIRECT')

export async function scheduleSession(_: FormState, fd: FormData): Promise<FormState> {
  try {
    const { payload, user, role } = await getPortal()
    if (role !== 'teacher') throw new Error('Only teachers schedule live lessons.')
    const [classId, subjectId] = str(fd, 'target').split(':')
    const when = new Date(str(fd, 'scheduledAt')); if (Number.isNaN(+when)) throw new Error('Choose a date and time.')
    await payload.create({ collection: 'live-sessions', user, overrideAccess: false, data: { title: str(fd, 'title'), description: str(fd, 'description'), class: toId(classId), subject: toId(subjectId), scheduledAt: when.toISOString(), recordingEnabled: Boolean(fd.get('recordingEnabled')) } as never })
    return { ok: 'Lesson scheduled. Every learner in the class and their parents have been notified.' }
  } catch (e) { return { error: msg(e) } }
}

async function load(id: string) {
  const p = await getPortal()
  const session = await p.payload.findByID({ collection: 'live-sessions', id: toId(id), user: p.user, overrideAccess: false, depth: 0 })
  if (!canControl(p.profile, session as never)) throw new Error('Only the lesson host or school management can do this.')
  return { ...p, session }
}

export async function startSession(fd: FormData) {
  let target = '/portal/live'
  try {
    const { payload, user, session, profile } = await load(str(fd, 'id'))
    if (String(idOf(session.teacher)) !== String(profile.id)) throw new Error('Only the host teacher can start the lesson.')
    if (session.status !== 'scheduled') throw new Error('This lesson cannot be started.')
    await payload.update({ collection: 'live-sessions', id: session.id, user, overrideAccess: false, data: { status: 'live' } })
    target = `/portal/live/${session.id}`
  } catch (e) { if (isRedirect(e)) throw e; redirect(`/portal/live?error=${encodeURIComponent(msg(e))}`) }
  redirect(target)
}

export async function cancelSession(fd: FormData) {
  try { const { payload, user, session } = await load(str(fd, 'id')); if (session.status !== 'scheduled') throw new Error('Only scheduled lessons can be cancelled.'); await payload.update({ collection: 'live-sessions', id: session.id, user, overrideAccess: false, data: { status: 'cancelled' } }) }
  catch (e) { if (isRedirect(e)) throw e; redirect(`/portal/live?error=${encodeURIComponent(msg(e))}`) }
  redirect('/portal/live?ok=Lesson%20cancelled')
}

/** Ends the lesson for everyone: closes attendance, removes the LiveKit room (kicks all participants). */
export async function endSession(fd: FormData) {
  let id = str(fd, 'id')
  try {
    const { payload, user, session } = await load(id)
    if (session.status === 'live') {
      const end = new Date()
      await payload.update({ collection: 'live-sessions', id: session.id, user, overrideAccess: false, data: { status: 'ended', endedAt: end.toISOString() } })
      const open = await payload.find({ collection: 'live-attendance', where: { session: { equals: session.id } }, limit: 500, pagination: false, depth: 0, overrideAccess: true })
      const { recordLeave } = await import('@/lib/live')
      for (const row of open.docs) await recordLeave(payload, session.id, idOf(row.learner)!, end)
      await roomService()?.deleteRoom(session.roomName!).catch(() => null)
    }
    id = String(session.id)
  } catch (e) { if (isRedirect(e)) throw e; redirect(`/portal/live?error=${encodeURIComponent(msg(e))}`) }
  redirect(`/portal/live/${id}`)
}

/** Host-only, callable from the room UI: let a learner speak / take the speaking right away, or remove them. */
export async function moderate(sessionId: string, identity: string, action: 'allow' | 'revoke' | 'remove'): Promise<{ ok: boolean; error?: string }> {
  try {
    const { session } = await load(sessionId)
    if (session.status !== 'live') throw new Error('The lesson is not live.')
    if (!/^u\d+$/.test(identity)) throw new Error('Unknown participant.')
    const rs = roomService(); if (!rs) throw new Error('The live classroom is not configured.')
    if (action === 'remove') await rs.removeParticipant(session.roomName!, identity)
    else await rs.updateParticipant(session.roomName!, identity, undefined, { canSubscribe: true, canPublishData: true, canPublish: action === 'allow' })
    return { ok: true }
  } catch (e) { return { ok: false, error: msg(e) } }
}
