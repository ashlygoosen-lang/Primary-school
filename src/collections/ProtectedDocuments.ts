import type { CollectionConfig } from 'payload'
import { inOwnSchool, isLeadership, isSchoolUser, isSuperAdmin, schoolStaff } from '@/access/schoolAccess'
import { auditChange, stampSchool } from '@/lib/audit'
import { schoolField } from '@/lib/tenant'

export const ProtectedDocuments: CollectionConfig = {
  slug: 'protected-documents',
  admin: { group: 'Documents', useAsTitle: 'title' },
  access: {
    create: ({ req }) => isSchoolUser(req.user),
    delete: ({ req }) => (isLeadership(req.user) ? (isSuperAdmin(req.user) ? true : inOwnSchool(req.user)) : { owner: { equals: req.user?.id ?? -1 } }),
    // Previously ANY logged-in school user could read ANY document. Now: leadership (own school) or the owner only.
    read: ({ req }) => {
      if (!isSchoolUser(req.user)) return false
      if (isSuperAdmin(req.user)) return true
      if (isLeadership(req.user)) return inOwnSchool(req.user)
      return { owner: { equals: req.user.id } }
    },
    update: schoolStaff,
  },
  hooks: {
    beforeChange: [stampSchool as never, ({ data, req, operation }) => { if (operation === 'create') data.owner ??= req.user?.id; return data }],
    afterChange: [auditChange('protected-documents')],
  },
  fields: [
    schoolField,
    { name: 'title', type: 'text', required: true },
    { name: 'category', type: 'select', required: true, options: ['learner-record', 'teacher-document', 'report', 'admission-document', 'school-notice', 'assignment-file', 'submission-file'] },
    { name: 'owner', type: 'relationship', relationTo: 'users' },
  ],
  upload: {
    mimeTypes: ['application/pdf', 'image/*', 'text/plain', 'application/vnd.openxmlformats-officedocument.*', 'application/msword', 'application/vnd.ms-powerpoint'],
    modifyResponseHeaders: ({ headers }) => {
      headers.set('Cache-Control', 'private, no-store')
      headers.set('X-Content-Type-Options', 'nosniff')
      return headers
    },
  },
}
