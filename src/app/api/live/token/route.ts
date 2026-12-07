import { NextResponse } from 'next/server'
import { appAuth } from '@/lib/app-auth'
import { getPayloadClient } from '@/lib/payload'
import { decideJoin, liveConfig, mintToken, recordJoin } from '@/lib/live'

export const dynamic = 'force-dynamic'
const no = (error: string, status: number) => NextResponse.json({ error }, { status, headers: { 'Cache-Control': 'no-store' } })

/** POST { sessionId } → { token, url, mode }. The ONLY way into a live room. */
export async function POST(req: Request) {
  const origin = req.headers.get('origin'); const host = req.headers.get('host')
  if (origin && host && new URL(origin).host !== host) return no('Cross-site request refused.', 403)
  const cfg = liveConfig(); if (!cfg) return no('The live classroom is not configured on this server.', 503)
  const user = await appAuth.currentUser(); if (!user || (user as { status?: string }).status !== 'active') return no('Please sign in.', 401)
  const body = (await req.json().catch(() => null)) as { sessionId?: string | number } | null
  if (!body?.sessionId) return no('sessionId is required.', 400)
  const payload = await getPayloadClient()
  // Read through the access layer: a user who cannot see the session (other class / other school) gets a plain 404.
  const session = await payload.findByID({ collection: 'live-sessions', id: body.sessionId, user: user as never, overrideAccess: false, depth: 0 }).catch(() => null)
  if (!session) return no('Lesson not found.', 404)
  const d = await decideJoin(payload, user as never, session as never)
  if ('error' in d) return no(d.error, d.status)
  if (d.mode === 'learner') await recordJoin(payload, session as never, d.learnerId!)
  const token = await mintToken(session as never, user as never, d.mode, d.learnerId)
  return NextResponse.json({ token, url: cfg.publicUrl, mode: d.mode, hostIdentity: `u${typeof session.teacher === 'object' ? (session.teacher as { id: number }).id : session.teacher}` }, { headers: { 'Cache-Control': 'no-store' } })
}
