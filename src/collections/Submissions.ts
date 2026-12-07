import type { CollectionConfig } from 'payload'
import { hasSchoolRole, isStaff, roleScopedRead, schoolLeadership, staffOnlyField, isSuperAdmin } from '@/access/schoolAccess'
import { auditChange, stampSchool } from '@/lib/audit'
import { notify } from '@/lib/notify'
import { schoolField } from '@/lib/tenant'

export const Submissions: CollectionConfig = {
  slug: 'submissions',
  admin: { group: 'Academics', defaultColumns: ['assignment', 'learner', 'status', 'mark'] },
  access: {
    read: roleScopedRead({ learnerField: 'learner', classField: 'assignment.class', ownLearnerUserField: 'learner.user' }),
    create: ({ req }) => hasSchoolRole(req.user, ['learner', 'super-admin', 'principal', 'deputy-principal', 'administrator', 'hod', 'teacher']),
    update: ({ req }) => (hasSchoolRole(req.user, ['learner']) ? { 'learner.user': { equals: req.user!.id }, status: { not_in: ['marked'] } } : isStaff(req.user)),
    delete: schoolLeadership,
  },
  hooks: {
    beforeValidate: [
      async ({ data, req, operation }) => {
        if (operation !== 'create' || !data?.assignment || !data?.learner) return data
        const dup = await req.payload.find({ collection: 'submissions', limit: 1, depth: 0, overrideAccess: true, where: { assignment: { equals: data.assignment }, learner: { equals: data.learner } } })
        if (dup.totalDocs) throw new Error('A submission already exists for this learner and assignment.')
        return data
      },
    ],
    beforeChange: [
      stampSchool as never,
      async ({ data, req, operation, originalDoc }) => {
        const user = req.user
        if (user && hasSchoolRole(user, ['learner'])) {
          // A learner can only submit for themselves.
          const learnerId = data.learner ?? originalDoc?.learner
          const learner = await req.payload.findByID({ collection: 'learners', id: typeof learnerId === 'object' ? learnerId.id : learnerId, depth: 0, overrideAccess: true })
          if (String(typeof learner.user === 'object' ? (learner.user as { id: string | number } | null)?.id : learner.user) !== String(user.id)) throw new Error('You can only submit your own work.')
          if (data.status && !['in-progress', 'submitted'].includes(data.status)) throw new Error('Invalid status for a learner.')
        }
        if (data.status === 'submitted' && !data.submittedAt) data.submittedAt = new Date().toISOString()
        if (data.mark != null && operation !== 'create') data.status = 'marked'
        return data
      },
    ],
    afterChange: [
      auditChange('submissions'),
      async ({ doc, previousDoc, req }) => {
        if (doc.status === 'marked' && previousDoc?.status !== 'marked') {
          const learner = await req.payload.findByID({ collection: 'learners', id: typeof doc.learner === 'object' ? doc.learner.id : doc.learner, depth: 0, overrideAccess: true })
          const recipients = [...((learner.guardians ?? []) as unknown[]), learner.user].filter(Boolean).map((u) => (typeof u === 'object' ? (u as { id: string | number }).id : (u as string | number)))
          const school = typeof doc.school === 'object' ? doc.school.id : doc.school
          if (school != null) await notify(req.payload, { school, recipients, type: 'result', title: 'Assignment marked', body: `${learner.fullName}: ${doc.mark} marks`, link: '/portal/assignments' })
        }
        return doc
      },
    ],
  },
  fields: [
    schoolField,
    { name: 'assignment', type: 'relationship', relationTo: 'assignments', required: true, index: true },
    { name: 'learner', type: 'relationship', relationTo: 'learners', required: true, index: true },
    { name: 'answerText', type: 'textarea' },
    { name: 'files', type: 'relationship', relationTo: 'protected-documents', hasMany: true },
    { name: 'status', type: 'select', defaultValue: 'in-progress', options: ['not-started', 'in-progress', 'submitted', 'under-review', 'marked'], index: true },
    { name: 'submittedAt', type: 'date' },
    { name: 'mark', type: 'number', min: 0, access: { create: staffOnlyField, update: staffOnlyField } },
    { name: 'feedback', type: 'textarea', access: { create: staffOnlyField, update: staffOnlyField } },
  ],
}
