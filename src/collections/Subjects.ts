import type { CollectionConfig } from 'payload'
import { authenticatedSchoolUser, isSuperAdmin, inOwnSchool, schoolLeadership } from '@/access/schoolAccess'
import { auditChange, stampSchool } from '@/lib/audit'
import { schoolField } from '@/lib/tenant'

export const Subjects: CollectionConfig = {
  slug: 'subjects',
  admin: { group: 'Academics', useAsTitle: 'name', defaultColumns: ['name', 'code', 'school'] },
  access: {
    create: schoolLeadership,
    update: schoolLeadership,
    delete: schoolLeadership,
    read: ({ req }) => (authenticatedSchoolUser({ req } as never) ? (isSuperAdmin(req.user) ? true : inOwnSchool(req.user)) : false),
  },
  hooks: { beforeChange: [stampSchool as never], afterChange: [auditChange('subjects')] },
  fields: [
    schoolField,
    { name: 'name', type: 'text', required: true },
    { name: 'code', type: 'text' },
    { name: 'grades', type: 'relationship', relationTo: 'grades', hasMany: true },
  ],
}
