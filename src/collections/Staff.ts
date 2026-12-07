import type { CollectionConfig } from 'payload'
import { revalidateTag } from 'next/cache'
import { isStaff, schoolLeadership } from '@/access/schoolAccess'
import { schoolField } from '@/lib/tenant'
import { stampSchool } from '@/lib/audit'

export const Staff: CollectionConfig = {
  slug: 'staff',
  admin: {
    group: 'People',
    useAsTitle: 'fullName',
    defaultColumns: ['fullName', 'position', 'phase', 'email'],
  },
  access: {
    create: schoolLeadership,
    delete: schoolLeadership,
    read: () => true,
    update: schoolLeadership,
  },
  orderable: true,
  hooks: {
    beforeChange: [stampSchool as never],
    afterChange: [() => revalidateTag('school-staff', 'max')],
    afterDelete: [() => revalidateTag('school-staff', 'max')],
  },
  fields: [
    schoolField,
    { name: 'user', type: 'relationship', relationTo: 'users', admin: { description: 'Login account for this staff member' } },
    { name: 'fullName', type: 'text', required: true },
    { name: 'slug', type: 'slug', useAsSlug: 'fullName' },
    {
      name: 'position',
      type: 'select',
      required: true,
      options: [
        'principal',
        'deputy-principal',
        'head-of-department',
        'grade-head',
        'teacher',
        'administrator',
        'finance-officer',
        'governing-body',
      ],
    },
    {
      name: 'phase',
      type: 'select',
      options: ['foundation', 'intermediate', 'grade-7', 'management'],
    },
    { name: 'photo', type: 'upload', relationTo: 'media' },
    { name: 'biography', type: 'textarea' },
    {
      name: 'qualifications',
      type: 'array',
      fields: [{ name: 'qualification', type: 'text', required: true }],
    },
    {
      name: 'subjects',
      type: 'array',
      fields: [{ name: 'subject', type: 'text', required: true }],
    },
    // POPIA: contact details are only exposed publicly when the staff member has opted in.
    { name: 'email', type: 'email', access: { read: ({ req, doc }) => isStaff(req.user) || Boolean(doc?.showContactDetails) } },
    { name: 'phone', type: 'text', access: { read: ({ req, doc }) => isStaff(req.user) || Boolean(doc?.showContactDetails) } },
    { name: 'showContactDetails', type: 'checkbox', defaultValue: false },
  ],
}
