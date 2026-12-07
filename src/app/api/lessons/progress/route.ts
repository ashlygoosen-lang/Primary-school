import { NextResponse } from 'next/server'
import { deny, loadLesson } from '@/lib/lesson-auth'
import { hasSchoolRole } from '@/access/schoolAccess'
import { idOf } from '@/lib/portal'

export const dynamic = 'force-dynamic'
/** POST { lessonId, position, duration } – a learner records how far they have watched. Identity comes from the session, never the body. */
export async function POST(req: Request) {
  const b = (await req.json().catch(() => null)) as { lessonId?: string | number; position?: number; duration?: number } | null
  if (!b?.lessonId) return deny('lessonId required.', 400)
  const r = await loadLesson(String(b.lessonId)); if ('error' in r) return r.error
  if (!hasSchoolRole(r.user, ['learner'])) return NextResponse.json({ ok: true, ignored: true })
  const { payload, lesson, user } = r
  const learner = (await payload.find({ collection: 'learners', where: { user: { equals: user.id }, status: { equals: 'active' } }, limit: 1, depth: 0, overrideAccess: true })).docs[0]
  if (!learner) return deny('No learner profile.', 403)
  const dur = Math.max(1, Math.min(Number(b.duration) || lesson.durationSeconds || 1, 6 * 3600))
  const pos = Math.max(0, Math.min(Number(b.position) || 0, dur))
  const percent = Math.round((pos / dur) * 100)
  const ex = (await payload.find({ collection: 'lesson-progress', where: { lesson: { equals: lesson.id }, learner: { equals: learner.id } }, limit: 1, depth: 0, overrideAccess: true })).docs[0]
  const data = { positionSeconds: pos, percent: Math.max(percent, ex?.percent ?? 0), completed: Boolean(ex?.completed) || percent >= 90, lastWatchedAt: new Date().toISOString() }
  if (ex) await payload.update({ collection: 'lesson-progress', id: ex.id, overrideAccess: true, data })
  else await payload.create({ collection: 'lesson-progress', overrideAccess: true, data: { ...data, school: idOf(lesson.school), lesson: lesson.id, learner: learner.id } as never })
  return NextResponse.json({ ok: true, completed: data.completed })
}
