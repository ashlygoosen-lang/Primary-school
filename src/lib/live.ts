import 'server-only'
import type { Payload } from 'payload'
import { AccessToken, RoomServiceClient, type VideoGrant } from 'livekit-server-sdk'
import { hasSchoolRole, isLeadership, isSuperAdmin } from '@/access/schoolAccess'
import { idOf } from '@/lib/portal'

export function liveConfig() {
  const url = process.env.LIVEKIT_URL, key = process.env.LIVEKIT_API_KEY, secret = process.env.LIVEKIT_API_SECRET
  return url && key && secret ? { url, key, secret, publicUrl: process.env.LIVEKIT_PUBLIC_URL || url } : null
}
export const roomService = () => { const c = liveConfig(); return c ? new RoomServiceClient(c.url.replace(/^ws/, 'http'), c.key, c.secret) : null }

export type JoinMode = 'host' | 'observer' | 'learner'
type Session = { id: string | number; status?: string | null; teacher?: unknown; class?: unknown; roomName?: string | null; school?: unknown }

/**
 * Who may enter a live room?  Nobody gets a token unless the lesson is live.
 *  host      – the teacher who owns the session
 *  observer  – school leadership / HOD / super admin (supervision, cannot publish)
 *  learner   – an ACTIVE learner whose class is the session's class
 * Parents and every other teacher are refused.
 */
export async function decideJoin(payload: Payload, user: { id: string | number; roles?: string[] | null; fullName?: string | null }, session: Session): Promise<{ mode: JoinMode; learnerId?: string | number } | { error: string; status: number }> {
  if (session.status !== 'live') return { error: session.status === 'scheduled' ? 'The teacher has not started this lesson yet.' : 'This lesson is not live.', status: 409 }
  if (String(idOf(session.teacher)) === String(user.id) && hasSchoolRole(user, ['teacher', 'hod'])) return { mode: 'host' }
  if (isLeadership(user) || hasSchoolRole(user, ['hod', 'super-admin'])) return { mode: 'observer' }
  if (hasSchoolRole(user, ['learner'])) {
    const l = await payload.find({ collection: 'learners', where: { user: { equals: user.id }, status: { equals: 'active' } }, limit: 1, depth: 0, overrideAccess: true })
    const learner = l.docs[0]
    if (learner && String(idOf(learner.class)) === String(idOf(session.class))) return { mode: 'learner', learnerId: learner.id }
    return { error: 'You are not in this class.', status: 403 }
  }
  return { error: 'You are not allowed to join this lesson.', status: 403 }
}

export async function mintToken(session: Session, user: { id: string | number; fullName?: string | null }, mode: JoinMode, learnerId?: string | number) {
  const c = liveConfig()!
  const at = new AccessToken(c.key, c.secret, { identity: `u${user.id}`, name: user.fullName ?? 'Participant', ttl: '4h', metadata: JSON.stringify({ role: mode, learnerId }) })
  const grant: VideoGrant = {
    room: session.roomName!, roomJoin: true, canSubscribe: true, canUpdateOwnMetadata: true,
    canPublishData: mode !== 'observer', // chat, hand-raise, whiteboard
    canPublish: mode === 'host', // learners start muted; teacher grants the microphone/camera
    ...(mode === 'host' ? { roomAdmin: true } : {}),
  }
  at.addGrant(grant)
  return at.toJwt()
}

/** Open/close an attendance row for a learner. */
export async function recordJoin(payload: Payload, session: Session, learnerId: string | number) {
  const now = new Date().toISOString()
  const ex = await payload.find({ collection: 'live-attendance', where: { session: { equals: session.id }, learner: { equals: learnerId } }, limit: 1, depth: 0, overrideAccess: true })
  const ctx = { context: { skipAudit: true } }
  if (ex.docs[0]) await payload.update({ collection: 'live-attendance', id: ex.docs[0].id, overrideAccess: true, data: { lastJoinedAt: now, leftAt: null } as never, ...ctx })
  else await payload.create({ collection: 'live-attendance', overrideAccess: true, data: { school: idOf(session.school), session: session.id, learner: learnerId, joinedAt: now, lastJoinedAt: now } as never, ...ctx })
}
export async function recordLeave(payload: Payload, sessionId: string | number, learnerId: string | number, at = new Date()) {
  const ex = await payload.find({ collection: 'live-attendance', where: { session: { equals: sessionId }, learner: { equals: learnerId } }, limit: 1, depth: 0, overrideAccess: true })
  const row = ex.docs[0]; if (!row || (row.leftAt && row.lastJoinedAt && new Date(row.leftAt) >= new Date(row.lastJoinedAt))) return
  const secs = row.lastJoinedAt ? Math.max(0, Math.round((at.getTime() - new Date(row.lastJoinedAt).getTime()) / 1000)) : 0
  await payload.update({ collection: 'live-attendance', id: row.id, overrideAccess: true, data: { leftAt: at.toISOString(), totalSeconds: (row.totalSeconds ?? 0) + secs } as never, context: { skipAudit: true } })
}
export const canControl = (user: unknown, session: Session) => String(idOf(session.teacher)) === String((user as { id: string | number }).id) || isLeadership(user) || isSuperAdmin(user)
