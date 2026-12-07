import { learnerCall } from '../../_auth'
import { submitAttempt, saveAnswers } from '@/lib/attempts'
export const dynamic = 'force-dynamic'
export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const id = (await ctx.params).id; const tid = /^\d+$/.test(id) ? Number(id) : id
  return learnerCall(req, async ({ payload, user, body }) => {
    const r = await saveAnswers(payload, user, tid, body.answers) // validates ownership, window and deadline
    const a = (await payload.find({ collection: 'test-attempts', where: { test: { equals: tid }, 'learner.user': { equals: user.id } }, limit: 1, depth: 0, overrideAccess: true })).docs[0]
    if (!a) return { error: 'No attempt.' }
    const out = await submitAttempt(payload, a.id, r.saved ? body.answers : null)
    return { status: out.status }
  })
}
