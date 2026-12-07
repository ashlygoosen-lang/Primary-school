import type { CollectionConfig } from 'payload'
import { isSuperAdmin, leadershipOnlyField, roleScopedRead, schoolLeadership, userSchoolId } from '@/access/schoolAccess'
import { auditChange, auditDelete, stampSchool } from '@/lib/audit'
import { schoolField } from '@/lib/tenant'

export const Learners: CollectionConfig = {
  slug: 'learners',
  admin: {
    group: 'Learner Management',
    useAsTitle: 'fullName',
    defaultColumns: ['admissionNumber', 'fullName', 'grade', 'class', 'status'],
  },
  access: {
    create: schoolLeadership, // learner registration is an administrator task
    delete: schoolLeadership,
    read: roleScopedRead({ learnerField: 'id', classField: 'class', ownLearnerUserField: 'user' }),
    update: schoolLeadership,
  },
  hooks: {
    beforeChange: [
      stampSchool as never,
      async ({ data, req }) => {
        // Class must exist, belong to the chosen grade and to the same school.
        if (data.class != null) {
          const cls = await req.payload.findByID({ collection: 'classes', id: typeof data.class === 'object' ? data.class.id : data.class, depth: 0, overrideAccess: true })
          const gradeId = typeof data.grade === 'object' ? data.grade?.id : data.grade
          if (gradeId != null && String(cls.grade) !== String(gradeId)) throw new Error('The selected class does not belong to the selected grade.')
          const mine = userSchoolId(req.user)
          if (!isSuperAdmin(req.user) && cls.school != null && mine != null && String(cls.school) !== String(mine)) throw new Error('Class belongs to another school.')
        }
        return data
      },
    ],
    afterChange: [auditChange('learners')],
    afterDelete: [auditDelete('learners')],
  },
  fields: [
    schoolField,
    { name: 'fullName', type: 'text', required: true },
    { name: 'admissionNumber', type: 'text', required: true, unique: true, index: true },
    { name: 'dateOfBirth', type: 'date', required: true },
    { name: 'admissionDate', type: 'date', required: true },
    { name: 'grade', type: 'relationship', relationTo: 'grades', required: true },
    { name: 'class', type: 'relationship', relationTo: 'classes', required: true, index: true },
    { name: 'user', type: 'relationship', relationTo: 'users', index: true, admin: { description: "The learner's own login account (created by an administrator)." } },
    { name: 'guardians', type: 'relationship', relationTo: 'users', hasMany: true, admin: { description: 'Verified guardians (linked after the school verifies identity).' } },
    // Guardian e-mails declared by the school at registration; used to match self-registered parents for verification.
    { name: 'guardianEmails', type: 'array', access: { read: leadershipOnlyField, update: leadershipOnlyField, create: leadershipOnlyField }, fields: [{ name: 'email', type: 'email', required: true }] },
    { name: 'status', type: 'select', defaultValue: 'active', options: ['active', 'transferred', 'withdrawn', 'graduated'] },
    { name: 'medicalNotes', type: 'textarea', access: { read: leadershipOnlyField, update: leadershipOnlyField } },
    { name: 'documents', type: 'relationship', relationTo: 'protected-documents', hasMany: true },
  ],
}
