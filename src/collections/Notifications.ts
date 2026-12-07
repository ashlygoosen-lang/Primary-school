import type { CollectionConfig, Field } from 'payload'
import { isSchoolUser, isSuperAdmin } from '@/access/schoolAccess'

const readOnlyExceptReadAt = (fields: Field[]): Field[] => fields.map((f) => ('name' in f && f.name === 'readAt' ? f : ({ ...f, access: { update: () => false, create: () => false } } as Field)))

export const Notifications: CollectionConfig = {
  slug: 'notifications',
  admin: { group: 'Communication', useAsTitle: 'title', defaultColumns: ['title', 'recipient', 'type', 'readAt'] },
  access: {
    create: () => false, // only created server-side via lib/notify.ts
    delete: ({ req }) => (isSuperAdmin(req.user) ? true : isSchoolUser(req.user) ? { recipient: { equals: req.user!.id } } : false),
    read: ({ req }) => (isSuperAdmin(req.user) ? true : isSchoolUser(req.user) ? { recipient: { equals: req.user!.id } } : false),
    update: ({ req }) => (isSchoolUser(req.user) ? { recipient: { equals: req.user!.id } } : false),
  },
  fields: readOnlyExceptReadAt([
    { name: 'school', type: 'relationship', relationTo: 'schools', index: true },
    { name: 'recipient', type: 'relationship', relationTo: 'users', required: true, index: true },
    { name: 'type', type: 'select', options: ['assignment', 'result', 'live-lesson', 'lesson', 'absence', 'announcement', 'meeting', 'report', 'system'], required: true },
    { name: 'title', type: 'text', required: true },
    { name: 'body', type: 'text' },
    { name: 'link', type: 'text' },
    { name: 'readAt', type: 'date' },
  ]),
}
