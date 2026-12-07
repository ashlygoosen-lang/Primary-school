import { NextResponse } from 'next/server'
import { Readable } from 'node:stream'
import { deny, loadLesson } from '@/lib/lesson-auth'
import { getObject } from '@/lib/storage'

export const dynamic = 'force-dynamic'
/** Supporting documents, always as a download (never rendered inline) so they can be saved for offline study. */
export async function GET(_req: Request, ctx: { params: Promise<{ id: string; n: string }> }) {
  const { id, n } = await ctx.params
  const r = await loadLesson(id); if ('error' in r) return r.error
  const m = (r.lesson as unknown as { materials?: { key: string; name?: string; mime?: string }[] }).materials?.[Number(n)]
  if (!m) return deny('Not found.', 404)
  try { const o = await getObject(m.key); return new NextResponse(Readable.toWeb(o.Body as Readable) as ReadableStream, { headers: { 'Content-Type': m.mime || 'application/octet-stream', 'Content-Disposition': `attachment; filename="${(m.name ?? 'file').replace(/[^\w.\- ]/g, '_')}"`, 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' } }) } catch { return deny('Not found.', 404) }
}
