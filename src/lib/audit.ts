import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'
import { userSchoolId } from '@/access/schoolAccess'

/** Writes an immutable audit-log row for create/update/delete on a collection. */
export const auditChange =
  (collection: string): CollectionAfterChangeHook =>
  async ({ doc, operation, req }) => {
    if (req.context?.skipAudit) return doc
    try {
      await req.payload.create({
        collection: 'audit-logs',
        overrideAccess: true,
        req: { context: { skipAudit: true } } as never,
        data: {
          action: operation,
          collectionSlug: collection,
          documentId: String(doc.id),
          actor: req.user?.id as never,
          school: (doc.school && typeof doc.school === 'object' ? doc.school.id : doc.school) ?? userSchoolId(req.user) ?? undefined,
          summary: `${operation} ${collection} ${doc.id}`,
        } as never,
      })
    } catch (e) {
      req.payload.logger.error({ err: e }, 'audit log write failed')
    }
    return doc
  }

export const auditDelete =
  (collection: string): CollectionAfterDeleteHook =>
  async ({ doc, req }) => {
    try {
      await req.payload.create({
        collection: 'audit-logs',
        overrideAccess: true,
        data: {
          action: 'delete',
          collectionSlug: collection,
          documentId: String(doc.id),
          actor: req.user?.id as never,
          school: (doc.school && typeof doc.school === 'object' ? doc.school.id : doc.school) ?? userSchoolId(req.user) ?? undefined,
          summary: `delete ${collection} ${doc.id}`,
        } as never,
      })
    } catch (e) {
      req.payload.logger.error({ err: e }, 'audit log write failed')
    }
    return doc
  }

/** beforeChange hook: stamp the caller's school on new records and block cross-school writes. */
export const stampSchool = ({ data, req, operation }: { data: Record<string, unknown>; req: { user?: unknown }; operation: string }) => {
  const mine = userSchoolId(req.user)
  const isSuper = Array.isArray((req.user as { roles?: string[] } | null)?.roles) && (req.user as { roles: string[] }).roles.includes('super-admin')
  if (!isSuper && mine != null) {
    if (operation === 'create' || data.school == null) data.school = mine
    else if (String(data.school) !== String(mine)) throw new Error('You cannot write records for another school.')
  }
  return data
}
