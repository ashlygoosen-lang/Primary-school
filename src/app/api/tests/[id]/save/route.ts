import { learnerCall } from '../../_auth'
import { saveAnswers } from '@/lib/attempts'
export const dynamic = 'force-dynamic'
export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const id = (await ctx.params).id
  return learnerCall(req, ({ payload, user, body }) => saveAnswers(payload, user, /^\d+$/.test(id) ? Number(id) : id, body.answers))
}
