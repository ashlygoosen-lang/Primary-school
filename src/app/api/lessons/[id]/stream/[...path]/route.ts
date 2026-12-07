import { NextResponse } from 'next/server'
import { Readable } from 'node:stream'
import { deny, loadLesson } from '@/lib/lesson-auth'
import { getObject } from '@/lib/storage'

export const dynamic = 'force-dynamic'
const OK_PATH = /^(master\.m3u8|[a-z0-9_-]{1,20}\/(index\.m3u8|seg\d{1,6}\.ts))$/

/** Authorised HLS delivery. Every playlist and segment request is checked – the storage bucket stays private. */
export async function GET(_req: Request, ctx: { params: Promise<{ id: string; path: string[] }> }) {
  const { id, path } = await ctx.params
  const rel = path.join('/')
  if (!OK_PATH.test(rel)) return deny('Not found.', 404)
  const r = await loadLesson(id); if ('error' in r) return r.error
  if (r.lesson.status !== 'ready' || !(r.lesson as { hlsPrefix?: string }).hlsPrefix) return deny('Video is not ready.', 409)
  try {
    const obj = await getObject(`${(r.lesson as { hlsPrefix?: string }).hlsPrefix}/${rel}`)
    return new NextResponse(Readable.toWeb(obj.Body as Readable) as ReadableStream, { headers: { 'Content-Type': rel.endsWith('.m3u8') ? 'application/vnd.apple.mpegurl' : 'video/mp2t', 'Cache-Control': 'private, max-age=300', 'X-Content-Type-Options': 'nosniff', ...(obj.ContentLength ? { 'Content-Length': String(obj.ContentLength) } : {}) } })
  } catch { return deny('Not found.', 404) }
}
