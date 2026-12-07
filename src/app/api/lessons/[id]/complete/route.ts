import { NextResponse } from 'next/server'
import { deny, loadLesson, sameOrigin } from '@/lib/lesson-auth'
import { deleteObject, getObject, headObject } from '@/lib/storage'
import { safeName, sniffOk } from '@/lib/lessons'
import { idOf } from '@/lib/portal'

export const dynamic = 'force-dynamic'

/** POST { kind, key, filename, size, title? } – verifies the object really arrived in storage, then records it. */
export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(req)) return deny('Cross-site request refused.', 403)
  const r = await loadLesson((await ctx.params).id, { ownerOnly: true }); if ('error' in r) return r.error
  const { payload, lesson } = r
  const b = (await req.json().catch(() => null)) as { kind?: string; key?: string; filename?: string; size?: number; title?: string } | null
  if (!b?.key || !b.filename || !b.size) return deny('Missing fields.', 400)
  if (!b.key.startsWith(`schools/${idOf(lesson.school)}/lessons/${lesson.id}/${b.kind}/`) || b.key.includes('..')) return deny('Invalid key.', 400)
  const head = await headObject(b.key)
  if (!head || head.size !== b.size) return deny('The upload did not complete. Please try again.', 409)
  if (b.kind !== 'video') {
    const first = await getObject(b.key, 'bytes=0-11').then((o) => o.Body!.transformToByteArray()).catch(() => new Uint8Array())
    if (!sniffOk(head.type, first)) { await deleteObject(b.key); return deny('That file’s contents do not match its type, so it was rejected.', 415) }
  }
  const ctxFlags = { context: { skipLessonNotify: true } }
  if (b.kind === 'video') {
    await payload.update({ collection: 'lessons', id: lesson.id, overrideAccess: true, ...ctxFlags, data: { videoKey: b.key, videoName: safeName(b.filename), videoSize: b.size, status: 'uploaded', processingError: null, hlsPrefix: null, thumbnailKey: null, hasThumbnail: false, durationSeconds: null, renditions: null, approvalStatus: 'pending', reviewNote: null, publishStatus: 'unpublished', notified: false } as never })
  } else if (b.kind === 'material') {
    const materials = [...(lesson.materials ?? []), { title: (b.title || safeName(b.filename)).slice(0, 140), key: b.key, name: safeName(b.filename), mime: head.type, size: b.size }]
    if (materials.length > 20) return deny('A lesson can have at most 20 supporting files.', 400)
    await payload.update({ collection: 'lessons', id: lesson.id, overrideAccess: true, ...ctxFlags, data: { materials } as never })
  } else if (b.kind === 'thumbnail') {
    await payload.update({ collection: 'lessons', id: lesson.id, overrideAccess: true, ...ctxFlags, data: { thumbnailKey: b.key, hasThumbnail: true } as never })
  } else return deny('Unknown kind.', 400)
  return NextResponse.json({ ok: true })
}
