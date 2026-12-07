import type { CollectionConfig } from 'payload'
import { isSuperAdmin, superAdminOnly, userSchoolId, isLeadership } from '@/access/schoolAccess'
import { auditChange } from '@/lib/audit'

export const Schools: CollectionConfig = {
  slug: 'schools',
  admin: { group: 'Platform', useAsTitle: 'name', defaultColumns: ['name', 'emisNumber', 'status'] },
  access: {
    create: superAdminOnly,
    delete: superAdminOnly,
    read: ({ req }) => {
      if (isSuperAdmin(req.user)) return true
      const id = userSchoolId(req.user)
      return req.user && id != null ? { id: { equals: id } } : false
    },
    update: ({ req }) => {
      if (isSuperAdmin(req.user)) return true
      const id = userSchoolId(req.user)
      return isLeadership(req.user) && id != null ? { id: { equals: id } } : false
    },
  },
  hooks: { afterChange: [auditChange('schools')] },
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'slug', type: 'slug', useAsSlug: 'name' },
    { name: 'emisNumber', type: 'text', index: true },
    { name: 'province', type: 'text', defaultValue: 'Gauteng' },
    { name: 'address', type: 'textarea' },
    { name: 'email', type: 'email' },
    { name: 'phone', type: 'text' },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'active',
      options: ['active', 'suspended', 'trial'],
      access: { update: ({ req }) => isSuperAdmin(req.user) },
    },
    {
      name: 'plan',
      type: 'select',
      defaultValue: 'standard',
      options: ['trial', 'standard', 'premium'],
      access: { update: ({ req }) => isSuperAdmin(req.user) },
    },
    { name: 'liveRecordingEnabled', type: 'checkbox', defaultValue: false },
    { name: 'storageQuotaGb', type: 'number', defaultValue: 50, access: { update: ({ req }) => isSuperAdmin(req.user) } },
  ],
}
