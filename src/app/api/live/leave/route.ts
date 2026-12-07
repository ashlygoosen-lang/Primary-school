import { NextResponse } from 'next/server'
import { appAuth } from '@/lib/app-auth'
import { getPayloadClient } from '@/lib/payload'
import { recordLeave } from '@/lib/live'

export const dynamic = 'force-dynamic'

/** Called when a learner's browser disconnects. Only ever closes the caller's OWN attendance row. */
export async function POST(req: Request) {
  const user = await appAuth.currentUser(); if (!user) return NextResponse.json({ ok: false }, { status: 401 })
  const body = (await req.json().catch(() => null)) as { sessionId?: string | number } | null
  if (!body?.sessionId) return NextResponse.json({ ok: false }, { status: 400 })
  const payload = await getPayloadClient()
  const l = await payload.find({ collection: 'learners', where: { user: { equals: (user as { id: string | number }).id } }, limit: 1, depth: 0, overrideAccess: true })
  if (l.docs[0]) await recordLeave(payload, body.sessionId, l.docs[0].id)
  return NextResponse.json({ ok: true })
}
