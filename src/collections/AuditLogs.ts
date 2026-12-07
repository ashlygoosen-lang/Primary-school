import type { CollectionConfig } from 'payload'
import { isLeadership, isSuperAdmin, inOwnSchool } from '@/access/schoolAccess'

export const AuditLogs: CollectionConfig = {
  slug: 'audit-logs',
  admin: { group: 'Platform', defaultColumns: ['createdAt', 'action', 'collectionSlug', 'actor'] },
  access: {
    create: () => false,
    update: () => false,
    delete: () => false, // immutable
    read: ({ req }) => (isSuperAdmin(req.user) ? true : isLeadership(req.user) ? inOwnSchool(req.user) : false),
  },
  fields: [
    { name: 'school', type: 'relationship', relationTo: 'schools', index: true },
    { name: 'actor', type: 'relationship', relationTo: 'users' },
    { name: 'action', type: 'text', required: true },
    { name: 'collectionSlug', type: 'text', required: true, index: true },
    { name: 'documentId', type: 'text', index: true },
    { name: 'summary', type: 'text' },
  ],
}
