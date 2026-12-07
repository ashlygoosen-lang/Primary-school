import { NextResponse } from 'next/server'
import { Readable } from 'node:stream'
import { deny, loadLesson } from '@/lib/lesson-auth'
import { getObject } from '@/lib/storage'

export const dynamic = 'force-dynamic'
export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const r = await loadLesson((await ctx.params).id, { allowParent: true }); if ('error' in r) return r.error
  const key = (r.lesson as { thumbnailKey?: string }).thumbnailKey; if (!key) return deny('No thumbnail.', 404)
  try { const o = await getObject(key); return new NextResponse(Readable.toWeb(o.Body as Readable) as ReadableStream, { headers: { 'Content-Type': o.ContentType ?? 'image/jpeg', 'Cache-Control': 'private, max-age=600', 'X-Content-Type-Options': 'nosniff' } }) } catch { return deny('Not found.', 404) }
}
