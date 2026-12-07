import type { CollectionConfig } from 'payload'
import { classContentRead, hasSchoolRole, schoolStaff, teacherClassIds, isSuperAdmin, schoolLeadership } from '@/access/schoolAccess'
import { auditChange, stampSchool } from '@/lib/audit'
import { notify } from '@/lib/notify'
import { schoolField } from '@/lib/tenant'

export const Assignments: CollectionConfig = {
  slug: 'assignments',
  admin: { group: 'Academics', useAsTitle: 'title', defaultColumns: ['title', 'kind', 'class', 'dueDate', 'status'] },
  access: {
    create: schoolStaff,
    read: classContentRead({ publishedWhere: { status: { equals: 'published' } } }),
    update: schoolStaff,
    delete: schoolLeadership,
  },
  hooks: {
    beforeChange: [
      stampSchool as never,
      async ({ data, req, operation }) => {
        if (operation === 'create' && req.user) data.teacher ??= req.user.id
        // teachers may only set work for classes they are assigned to
        if (req.user && hasSchoolRole(req.user, ['teacher']) && !isSuperAdmin(req.user) && data.class != null) {
          const allowed = await teacherClassIds(req)
          if (!allowed.map(String).includes(String(typeof data.class === 'object' ? data.class.id : data.class))) {
            throw new Error('You are not assigned to this class.')
          }
        }
        return data
      },
    ],
    afterChange: [
      auditChange('assignments'),
      async ({ doc, previousDoc, req }) => {
        const justPublished = doc.status === 'published' && previousDoc?.status !== 'published'
        if (!justPublished || req.context?.skipNotify) return doc
        const classId = typeof doc.class === 'object' ? doc.class.id : doc.class
        const learners = await req.payload.find({ collection: 'learners', where: { class: { equals: classId }, status: { equals: 'active' } }, depth: 0, limit: 500, pagination: false, overrideAccess: true })
        const recipients: (string | number)[] = []
        for (const l of learners.docs) {
          if (l.user) recipients.push(typeof l.user === 'object' ? (l.user as { id: string | number }).id : l.user)
          for (const g of (l.guardians ?? []) as unknown[]) recipients.push(typeof g === 'object' ? (g as { id: string | number }).id : (g as string | number))
        }
        const school = typeof doc.school === 'object' ? doc.school.id : doc.school
        if (school != null) {
          await notify(req.payload, { school, recipients, type: 'assignment', title: `New ${doc.kind}: ${doc.title}`, body: `Due ${new Date(doc.dueDate).toLocaleDateString('en-ZA')}`, link: '/portal/assignments' })
        }
        return doc
      },
    ],
  },
  fields: [
    schoolField,
    { name: 'title', type: 'text', required: true },
    { name: 'kind', type: 'select', defaultValue: 'homework', required: true, options: ['homework', 'assignment', 'test'] },
    { name: 'instructions', type: 'textarea' },
    { name: 'class', type: 'relationship', relationTo: 'classes', required: true, index: true },
    { name: 'subject', type: 'relationship', relationTo: 'subjects', required: true },
    { name: 'teacher', type: 'relationship', relationTo: 'users' },
    { name: 'dueDate', type: 'date', required: true },
    { name: 'totalMarks', type: 'number', min: 1, defaultValue: 10 },
    { name: 'attachments', type: 'relationship', relationTo: 'protected-documents', hasMany: true },
    { name: 'status', type: 'select', defaultValue: 'draft', options: ['draft', 'published', 'archived'], index: true },
  ],
}
