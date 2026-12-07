import type { CollectionConfig } from 'payload'
import { hasSchoolRole, isSuperAdmin, roleScopedRead, schoolLeadership, schoolStaff, teacherClassIds } from '@/access/schoolAccess'
import { auditChange, stampSchool } from '@/lib/audit'
import { schoolField } from '@/lib/tenant'

export const Assessments: CollectionConfig = {
  slug: 'assessments',
  admin: { group: 'Academics', useAsTitle: 'title', defaultColumns: ['title', 'learner', 'subject', 'term', 'percentage'] },
  access: {
    create: schoolStaff,
    delete: schoolLeadership,
    read: roleScopedRead({ learnerField: 'learner', classField: 'learner.class', ownLearnerUserField: 'learner.user' }),
    update: schoolStaff,
  },
  hooks: {
    beforeChange: [
      stampSchool as never,
      async ({ data, req }) => {
        // a teacher may only record marks for learners in classes they are allocated to
        if (req.user && hasSchoolRole(req.user, ['teacher']) && !isSuperAdmin(req.user) && data.learner != null) {
          const l = await req.payload.findByID({ collection: 'learners', id: typeof data.learner === 'object' ? data.learner.id : data.learner, depth: 0, overrideAccess: true })
          const cid = typeof l.class === 'object' ? (l.class as { id: number }).id : l.class
          if (!(await teacherClassIds(req)).map(String).includes(String(cid))) throw new Error('You can only record marks for your own classes.')
        }
        return data
      },
      ({ data }) => {
        if (data.score != null && data.total) data.percentage = Math.round((data.score / data.total) * 1000) / 10
        return data
      },
    ],
    afterChange: [auditChange('assessments')],
  },
  fields: [
    schoolField,
    { name: 'title', type: 'text', required: true },
    { name: 'learner', type: 'relationship', relationTo: 'learners', required: true, index: true },
    { name: 'subject', type: 'text', required: true },
    { name: 'term', type: 'select', required: true, options: ['1', '2', '3', '4'] },
    { name: 'score', type: 'number', required: true, min: 0 },
    { name: 'total', type: 'number', required: true, min: 1 },
    { name: 'percentage', type: 'number', min: 0, max: 100 },
    { name: 'teacherComment', type: 'textarea' },
    { name: 'test', type: 'relationship', relationTo: 'tests', index: true, access: { create: () => false, update: () => false }, admin: { description: 'Set automatically for marks that come from an online test.' } },
  ],
}
