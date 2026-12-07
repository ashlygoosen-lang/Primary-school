import 'server-only'
import { NextResponse } from 'next/server'
import { appAuth } from '@/lib/app-auth'
import { getPayloadClient } from '@/lib/payload'
import { hasSchoolRole } from '@/access/schoolAccess'

export const deny = (error: string, status: number) => NextResponse.json({ error }, { status, headers: { 'Cache-Control': 'no-store' } })
const parseId = (id: string) => (/^\d+$/.test(id) ? Number(id) : id)

/** Resolve the caller + the lesson THROUGH the access layer. A lesson the caller may not read simply does not exist for them. */
export async function loadLesson(id: string, opts: { allowParent?: boolean; ownerOnly?: boolean } = {}) {
  const user = await appAuth.currentUser() as { id: string | number; roles?: string[]; status?: string; fullName?: string; school?: unknown } | null
  if (!user || user.status !== 'active') return { error: deny('Please sign in.', 401) } as const
  if (!opts.allowParent && hasSchoolRole(user, ['parent'])) return { error: deny('Not available to parents.', 403) } as const
  const payload = await getPayloadClient()
  const lesson = await payload.findByID({ collection: 'lessons', id: parseId(id), user: user as never, overrideAccess: false, depth: 0 }).catch(() => null)
  if (!lesson) return { error: deny('Lesson not found.', 404) } as const
  if (opts.ownerOnly && String((lesson.teacher as { id?: unknown })?.id ?? lesson.teacher) !== String(user.id)) return { error: deny('Only the lesson owner can do this.', 403) } as const
  // Storage keys are hidden from every API read (field access). Now that the caller is authorised, the SERVER re-reads them for its own use only.
  const secrets = await payload.findByID({ collection: 'lessons', id: lesson.id, overrideAccess: true, depth: 0 })
  return { user, payload, lesson: { ...lesson, hlsPrefix: secrets.hlsPrefix, thumbnailKey: secrets.thumbnailKey, videoKey: secrets.videoKey, materials: secrets.materials } } as const
}
export const sameOrigin = (req: Request) => { const o = req.headers.get('origin'), h = req.headers.get('host'); return !o || !h || new URL(o).host === h }
