import { NextResponse } from 'next/server'
import { appAuth } from '@/lib/app-auth'
import { getPayloadClient } from '@/lib/payload'
import { hasSchoolRole } from '@/access/schoolAccess'
import { TestError } from '@/lib/attempts'

export async function learnerCall(req: Request, run: (a: { payload: Awaited<ReturnType<typeof getPayloadClient>>; user: { id: string | number }; body: Record<string, unknown> }) => Promise<unknown>) {
  const o = req.headers.get('origin'), h = req.headers.get('host'); if (o && h && new URL(o).host !== h) return NextResponse.json({ error: 'Cross-site request refused.' }, { status: 403 })
  const user = await appAuth.currentUser() as { id: string | number; roles?: string[]; status?: string } | null
  if (!user || user.status !== 'active') return NextResponse.json({ error: 'Please sign in.' }, { status: 401 })
  if (!hasSchoolRole(user, ['learner'])) return NextResponse.json({ error: 'Only learners can take tests.' }, { status: 403 })
  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>
  try { return NextResponse.json(await run({ payload: await getPayloadClient(), user, body }), { headers: { 'Cache-Control': 'no-store' } }) }
  catch (e) { return NextResponse.json({ error: e instanceof TestError ? e.message : 'Something went wrong.' }, { status: e instanceof TestError ? 400 : 500 }) }
}
