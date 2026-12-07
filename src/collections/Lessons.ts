import type { Access, CollectionConfig } from 'payload'
import { hasSchoolRole, inOwnSchool, isLeadership, isSuperAdmin, familyClassIds, teacherClassIds, LEADERSHIP_ROLES } from '@/access/schoolAccess'
import { auditChange, stampSchool } from '@/lib/audit'
import { visibleWhere } from '@/lib/lessons'
import { notify, notifyClass } from '@/lib/notify'
import { schoolField } from '@/lib/tenant'

const serverOnly = { create: () => false, update: () => false }
const reviewers = ({ req }: { req: { user?: unknown } }) => hasSchoolRole(req.user, ['super-admin', ...LEADERSHIP_ROLES, 'hod'])
const idOf = (v: unknown) => (v && typeof v === 'object' ? (v as { id: string | number }).id : (v as string | number))

const read: Access = async ({ req }) => {
  const u = req.user
  if (!u || (u as { status?: string }).status === 'suspended' || (u as { status?: string }).status === 'pending') return false
  if (isSuperAdmin(u)) return true
  const school = inOwnSchool(u)
  if (hasSchoolRole(u, [...LEADERSHIP_ROLES, 'hod'])) return school
  if (hasSchoolRole(u, ['teacher'])) return { and: [school, { teacher: { equals: u.id } }] }
  if (hasSchoolRole(u, ['learner', 'parent'])) {
    const classes = await familyClassIds(req)
    return { and: [school, { classes: { in: classes.length ? classes : [-1] } }, visibleWhere()] }
  }
  return false
}

export const Lessons: CollectionConfig = {
  slug: 'lessons',
  admin: { group: 'Teaching', useAsTitle: 'title', defaultColumns: ['title', 'status', 'approvalStatus', 'publishStatus'] },
  access: {
    read,
    create: ({ req }) => hasSchoolRole(req.user, ['teacher', 'super-admin']),
    update: ({ req }) => {
      if (isSuperAdmin(req.user)) return true
      if (isLeadership(req.user) || hasSchoolRole(req.user, ['hod'])) return inOwnSchool(req.user)
      if (hasSchoolRole(req.user, ['teacher'])) return { and: [inOwnSchool(req.user), { teacher: { equals: req.user!.id } }] }
      return false
    },
    delete: ({ req }) => {
      if (isSuperAdmin(req.user)) return true
      if (isLeadership(req.user)) return inOwnSchool(req.user)
      return hasSchoolRole(req.user, ['teacher']) ? { and: [inOwnSchool(req.user), { teacher: { equals: req.user!.id } }, { publishStatus: { not_equals: 'published' } }] } : false
    },
  },
  hooks: {
    beforeChange: [
      stampSchool as never,
      async ({ data, originalDoc, operation, req }) => {
        if (operation === 'create' && req.user) data.teacher ??= req.user.id
        // teachers may only target classes they are allocated to
        if (req.user && hasSchoolRole(req.user, ['teacher']) && !isSuperAdmin(req.user) && data.classes) {
          const allowed = (await teacherClassIds(req)).map(String)
          for (const c of data.classes as unknown[]) if (!allowed.includes(String(idOf(c)))) throw new Error('You are not allocated to one of the selected classes.')
        }
        // publishing is only possible for processed AND approved lessons
        const was = originalDoc?.publishStatus, now = data.publishStatus ?? was
        if (now === 'published' && was !== 'published') {
          const status = data.status ?? originalDoc?.status, approval = data.approvalStatus ?? originalDoc?.approvalStatus
          if (status !== 'ready') throw new Error('The video has not finished processing yet.')
          if (approval !== 'approved') throw new Error('This lesson must be approved by school management before it can be published.')
        }
        if (data.approvalStatus && data.approvalStatus !== originalDoc?.approvalStatus && data.approvalStatus !== 'pending') { data.reviewedBy = req.user?.id; data.reviewedAt = new Date().toISOString() }
        return data
      },
    ],
    afterChange: [
      auditChange('lessons'),
      async ({ doc, previousDoc, req }) => {
        if (req.context?.skipLessonNotify) return doc
        const school = idOf(doc.school)
        // decision → tell the teacher
        if (previousDoc && doc.approvalStatus !== previousDoc.approvalStatus && doc.approvalStatus !== 'pending' && school != null)
          await notify(req.payload, { school, recipients: [idOf(doc.teacher)], type: 'lesson', title: `Lesson ${doc.approvalStatus}: ${doc.title}`, body: doc.reviewNote ?? undefined, link: `/portal/lessons/${doc.id}` })
        await notifyIfVisible(req.payload, doc, req)
        return doc
      },
    ],
  },
  fields: [
    schoolField,
    { name: 'title', type: 'text', required: true },
    { name: 'description', type: 'textarea' },
    { name: 'teacher', type: 'relationship', relationTo: 'users', index: true },
    { name: 'classes', type: 'relationship', relationTo: 'classes', hasMany: true, required: true, index: true },
    { name: 'subject', type: 'relationship', relationTo: 'subjects', required: true },
    { name: 'topic', type: 'text' },
    // ---- server-managed processing state ----
    { name: 'status', type: 'select', defaultValue: 'draft', options: ['draft', 'uploaded', 'processing', 'ready', 'failed'], index: true, access: serverOnly },
    { name: 'processingError', type: 'text', access: serverOnly },
    { name: 'videoKey', type: 'text', access: { ...serverOnly, read: () => false } },
    { name: 'videoName', type: 'text', access: serverOnly },
    { name: 'videoSize', type: 'number', access: serverOnly },
    { name: 'hlsPrefix', type: 'text', access: { ...serverOnly, read: () => false } },
    { name: 'thumbnailKey', type: 'text', access: { ...serverOnly, read: () => false } },
    { name: 'hasThumbnail', type: 'checkbox', defaultValue: false, access: serverOnly },
    { name: 'durationSeconds', type: 'number', access: serverOnly },
    { name: 'renditions', type: 'text', access: serverOnly },
    {
      name: 'materials', type: 'array', access: serverOnly,
      fields: [{ name: 'title', type: 'text', required: true }, { name: 'key', type: 'text', required: true, access: { read: () => false } }, { name: 'name', type: 'text' }, { name: 'mime', type: 'text' }, { name: 'size', type: 'number' }],
    },
    // ---- editing metadata (applied at playback; the source video is never altered) ----
    { name: 'chapters', type: 'array', fields: [{ name: 'atSeconds', type: 'number', required: true, min: 0 }, { name: 'title', type: 'text', required: true }] },
    { name: 'trimStartSeconds', type: 'number', min: 0 },
    { name: 'trimEndSeconds', type: 'number', min: 0 },
    // ---- approval & publishing ----
    { name: 'approvalStatus', type: 'select', defaultValue: 'pending', options: ['pending', 'approved', 'rejected'], index: true, access: { create: () => false, update: reviewers } },
    { name: 'reviewNote', type: 'textarea', access: { create: () => false, update: reviewers } },
    { name: 'reviewedBy', type: 'relationship', relationTo: 'users', access: serverOnly },
    { name: 'reviewedAt', type: 'date', access: serverOnly },
    { name: 'publishStatus', type: 'select', defaultValue: 'unpublished', options: ['unpublished', 'published', 'archived'], index: true },
    { name: 'publishAt', type: 'date', index: true, admin: { description: 'Schedule: learners see the lesson from this time.' } },
    { name: 'notified', type: 'checkbox', defaultValue: false, access: serverOnly },
  ],
}

/** Notify the class exactly once, the moment a lesson becomes visible to learners. */
export async function notifyIfVisible(payload: import('payload').Payload, doc: Record<string, any>, req?: import('payload').PayloadRequest) { // eslint-disable-line @typescript-eslint/no-explicit-any
  if (doc.notified || doc.status !== 'ready' || doc.approvalStatus !== 'approved' || doc.publishStatus !== 'published') return
  if (doc.publishAt && new Date(doc.publishAt).getTime() > Date.now()) return
  const school = idOf(doc.school); if (school == null) return
  // When called from a hook, the parent UPDATE holds a lock on this row: the nested write must share its transaction (req) or Postgres deadlocks.
  await payload.update({ collection: 'lessons', id: doc.id, overrideAccess: true, data: { notified: true } as never, context: { skipLessonNotify: true, skipAudit: true }, ...(req ? { req } : {}) })
  for (const c of (doc.classes ?? []) as unknown[]) await notifyClass(payload, idOf(c), school, { type: 'lesson', title: `New recorded lesson: ${doc.title}`, body: doc.topic ?? undefined, link: `/portal/lessons/${doc.id}` })
}
