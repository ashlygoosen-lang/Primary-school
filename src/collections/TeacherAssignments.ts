import type { CollectionConfig } from 'payload'
import { hasSchoolRole, inOwnSchool, isLeadership, isSuperAdmin, schoolLeadership } from '@/access/schoolAccess'
import { auditChange, stampSchool } from '@/lib/audit'
import { schoolField } from '@/lib/tenant'

/** Which teacher teaches which subject to which class. Drives all teacher-level access. */
export const TeacherAssignments: CollectionConfig = {
  slug: 'teacher-assignments',
  admin: { group: 'People', defaultColumns: ['teacher', 'class', 'subject'] },
  access: {
    create: schoolLeadership,
    update: schoolLeadership,
    delete: schoolLeadership,
    read: ({ req }) => {
      if (isSuperAdmin(req.user)) return true
      if (isLeadership(req.user) || hasSchoolRole(req.user, ['hod'])) return inOwnSchool(req.user)
      if (hasSchoolRole(req.user, ['teacher'])) return { teacher: { equals: req.user!.id } }
      return false
    },
  },
  hooks: {
    beforeChange: [stampSchool as never],
    afterChange: [auditChange('teacher-assignments')],
    beforeValidate: [
      async ({ data, req }) => {
        if (!data?.teacher) return data
        const teacher = await req.payload.findByID({ collection: 'users', id: data.teacher, depth: 0, overrideAccess: true })
        if (!teacher.roles?.some((r: string) => ['teacher', 'hod'].includes(r))) throw new Error('Only teacher accounts can be assigned to classes.')
        return data
      },
    ],
  },
  fields: [
    schoolField,
    { name: 'teacher', type: 'relationship', relationTo: 'users', required: true, index: true },
    { name: 'class', type: 'relationship', relationTo: 'classes', required: true, index: true },
    { name: 'subject', type: 'relationship', relationTo: 'subjects', required: true },
  ],
}
