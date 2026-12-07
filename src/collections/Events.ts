import type { Access, CollectionConfig } from 'payload'
import { revalidateTag } from 'next/cache'
import { inOwnSchool, isStaff, isSuperAdmin, schoolLeadership, schoolStaff } from '@/access/schoolAccess'
import { auditChange, stampSchool } from '@/lib/audit'
import { schoolField } from '@/lib/tenant'

export const Events: CollectionConfig = {
  slug: 'events',
  admin: {
    group: 'Communication',
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', 'startDate', 'published'],
  },
  access: {
    create: schoolStaff,
    delete: schoolLeadership,
    read: (({ req }) => {
      if (isSuperAdmin(req.user)) return true
      if (isStaff(req.user)) return { or: [{ published: { equals: true } }, inOwnSchool(req.user)] }
      return { published: { equals: true } }
    }) as Access,
    update: schoolStaff,
  },
  fields: [
    schoolField,
    { name: 'title', type: 'text', required: true },
    { name: 'slug', type: 'slug', useAsSlug: 'title' },
    {
      name: 'category',
      type: 'select',
      required: true,
      options: ['academic', 'assessment', 'parent-meeting', 'sport', 'cultural', 'holiday', 'announcement'],
    },
    { name: 'startDate', type: 'date', required: true },
    { name: 'endDate', type: 'date' },
    { name: 'location', type: 'text' },
    { name: 'description', type: 'textarea' },
    { name: 'published', type: 'checkbox', defaultValue: false },
  ],
  hooks: {
    beforeChange: [stampSchool as never],
    afterChange: [auditChange('events'), ({ doc }) => { revalidateTag('school-events', 'max'); return doc }],
    afterDelete: [() => revalidateTag('school-events', 'max')],
  },
}
