import type { CollectionConfig } from 'payload'
import { hasSchoolRole, isSuperAdmin, roleScopedRead, schoolLeadership, schoolStaff, teacherClassIds } from '@/access/schoolAccess'
import { auditChange, stampSchool } from '@/lib/audit'
import { notify } from '@/lib/notify'
import { schoolField } from '@/lib/tenant'

export const Attendance: CollectionConfig = {
  slug: 'attendance',
  admin: { group: 'Learner Management', useAsTitle: 'date', defaultColumns: ['date', 'class', 'learner', 'status'] },
  access: {
    create: schoolStaff,
    delete: schoolLeadership,
    read: roleScopedRead({ learnerField: 'learner', classField: 'class', ownLearnerUserField: 'learner.user' }),
    update: schoolStaff,
  },
  hooks: {
    beforeValidate: [
      async ({ data, req, operation }) => {
        if (operation !== 'create' || !data?.learner || !data?.date) return data
        const day = new Date(data.date).toISOString().slice(0, 10)
        const dup = await req.payload.find({
          collection: 'attendance', limit: 1, depth: 0, overrideAccess: true,
          where: { learner: { equals: data.learner }, date: { greater_than_equal: `${day}T00:00:00.000Z`, less_than_equal: `${day}T23:59:59.999Z` } },
        })
        if (dup.totalDocs) throw new Error('Attendance is already captured for this learner on this date.')
        return data
      },
    ],
    beforeChange: [
      stampSchool as never,
      async ({ data, req, operation }) => {
        if (operation === 'create') data.capturedBy ??= req.user?.id
        if (req.user && hasSchoolRole(req.user, ['teacher']) && !isSuperAdmin(req.user) && data.class != null) {
          const allowed = await teacherClassIds(req)
          if (!allowed.map(String).includes(String(typeof data.class === 'object' ? data.class.id : data.class))) throw new Error('You can only capture attendance for your own classes.')
        }
        return data
      },
    ],
    afterChange: [
      auditChange('attendance'),
      async ({ doc, previousDoc, req }) => {
        if (doc.status !== 'absent' || previousDoc?.status === 'absent') return doc
        const learner = await req.payload.findByID({ collection: 'learners', id: typeof doc.learner === 'object' ? doc.learner.id : doc.learner, depth: 0, overrideAccess: true })
        const recipients = ((learner.guardians ?? []) as unknown[]).map((g) => (typeof g === 'object' ? (g as { id: string | number }).id : (g as string | number)))
        const school = typeof doc.school === 'object' ? doc.school.id : doc.school
        if (school != null) await notify(req.payload, { school, recipients, type: 'absence', title: `${learner.fullName} was marked absent`, body: new Date(doc.date).toLocaleDateString('en-ZA'), link: '/portal/attendance' })
        return doc
      },
    ],
  },
  fields: [
    schoolField,
    { name: 'date', type: 'date', required: true, index: true },
    { name: 'learner', type: 'relationship', relationTo: 'learners', required: true, index: true },
    { name: 'class', type: 'relationship', relationTo: 'classes', required: true, index: true },
    { name: 'status', type: 'select', required: true, options: ['present', 'absent', 'late', 'excused'] },
    { name: 'note', type: 'text' },
    { name: 'capturedBy', type: 'relationship', relationTo: 'users' },
  ],
}
