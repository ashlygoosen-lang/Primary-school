import { NextResponse } from 'next/server'
import { timingSafeEqual } from 'node:crypto'
import { getPayloadClient } from '@/lib/payload'
import { notifyClass } from '@/lib/notify'
import { idOf } from '@/lib/portal'

export const dynamic = 'force-dynamic'

/** Schedule every minute (cron / platform scheduler):  GET with  Authorization: Bearer $CRON_SECRET */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET
  const given = (req.headers.get('authorization') ?? '').replace(/^Bearer /, '')
  const ok = secret && given.length === secret.length && timingSafeEqual(Buffer.from(given), Buffer.from(secret))
  if (!ok) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const payload = await getPayloadClient()
  const now = Date.now()
  const due = await payload.find({ collection: 'live-sessions', overrideAccess: true, depth: 0, limit: 200, pagination: false, where: { and: [{ status: { equals: 'scheduled' } }, { reminderSent: { not_equals: true } }, { scheduledAt: { greater_than: new Date(now).toISOString() } }, { scheduledAt: { less_than_equal: new Date(now + 15 * 60_000).toISOString() } }] } })
  for (const s of due.docs) {
    await notifyClass(payload, idOf(s.class)!, idOf(s.school)!, { type: 'live-lesson', title: `Starting soon: ${s.title}`, body: `Begins at ${new Date(s.scheduledAt).toLocaleTimeString('en-ZA', { timeStyle: 'short' })}`, link: '/portal/live' })
    await payload.update({ collection: 'live-sessions', id: s.id, overrideAccess: true, data: { reminderSent: true }, context: { skipAudit: true, skipNotify: true } })
  }
  return NextResponse.json({ reminded: due.docs.length })
}
