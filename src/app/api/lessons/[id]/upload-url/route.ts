import { NextResponse } from 'next/server'
import { randomUUID } from 'node:crypto'
import { deny, loadLesson, sameOrigin } from '@/lib/lesson-auth'
import { presignPut, storageConfig } from '@/lib/storage'
import { extOf, MATERIAL_MIME, MAX_MATERIAL_BYTES, MAX_THUMB_BYTES, MAX_VIDEO_BYTES, safeName, THUMB_MIME, VIDEO_EXT, VIDEO_MIME } from '@/lib/lessons'
import { idOf } from '@/lib/portal'

export const dynamic = 'force-dynamic'

/** POST { kind: 'video'|'material'|'thumbnail', filename, contentType, size } → { url, key } (browser then PUTs the file straight to storage) */
export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(req)) return deny('Cross-site request refused.', 403)
  if (!storageConfig()) return deny('File storage is not configured on this server.', 503)
  const r = await loadLesson((await ctx.params).id, { ownerOnly: true }); if ('error' in r) return r.error
  const b = (await req.json().catch(() => null)) as { kind?: string; filename?: string; contentType?: string; size?: number } | null
  if (!b?.filename || !b.contentType || !Number.isFinite(b.size) || b.size! <= 0) return deny('filename, contentType and size are required.', 400)
  const ext = extOf(b.filename)
  let limit = 0
  if (b.kind === 'video') { if (!VIDEO_MIME.includes(b.contentType) || !VIDEO_EXT.includes(ext)) return deny('Upload an MP4, MOV, WebM or MKV video.', 415); limit = MAX_VIDEO_BYTES }
  else if (b.kind === 'material') { if (!MATERIAL_MIME[b.contentType]?.includes(ext)) return deny('Supporting files must be PDF, PowerPoint (.ppt/.pptx) or Word (.docx).', 415); limit = MAX_MATERIAL_BYTES }
  else if (b.kind === 'thumbnail') { if (!THUMB_MIME[b.contentType]?.includes(ext)) return deny('Thumbnails must be JPG, PNG or WebP.', 415); limit = MAX_THUMB_BYTES }
  else return deny('Unknown upload kind.', 400)
  if (b.size! > limit) return deny(`File too large (maximum ${Math.round(limit / 1048576)} MB).`, 413)
  const key = `schools/${idOf(r.lesson.school)}/lessons/${r.lesson.id}/${b.kind}/${randomUUID()}.${ext}`
  return NextResponse.json({ url: await presignPut(key, b.contentType, b.size!), key }, { headers: { 'Cache-Control': 'no-store' } })
}
