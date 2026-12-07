import { NextResponse } from 'next/server'
import { timingSafeEqual } from 'node:crypto'
import { getPayloadClient } from '@/lib/payload'
import { notifyIfVisible } from '@/collections/Lessons'

export const dynamic = 'force-dynamic'
/** Run every minute: announces scheduled lessons the moment they become visible. Authorization: Bearer $CRON_SECRET */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET, given = (req.headers.get('authorization') ?? '').replace(/^Bearer /, '')
  if (!secret || given.length !== secret.length || !timingSafeEqual(Buffer.from(given), Buffer.from(secret))) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const payload = await getPayloadClient()
  const due = await payload.find({ collection: 'lessons', overrideAccess: true, depth: 0, limit: 200, pagination: false, where: { and: [{ publishStatus: { equals: 'published' } }, { approvalStatus: { equals: 'approved' } }, { status: { equals: 'ready' } }, { notified: { not_equals: true } }, { publishAt: { less_than_equal: new Date().toISOString() } }] } })
  for (const l of due.docs) await notifyIfVisible(payload, l as never)
  return NextResponse.json({ announced: due.docs.length })
}
