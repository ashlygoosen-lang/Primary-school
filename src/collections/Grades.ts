import type { CollectionConfig } from 'payload'
import { revalidateTag } from 'next/cache'
import { isStaff, schoolLeadership } from '@/access/schoolAccess'
import { schoolField } from '@/lib/tenant'

export const Grades: CollectionConfig = {
  slug: 'grades',
  admin: {
    group: 'School Structure',
    useAsTitle: 'name',
    defaultColumns: ['name', 'phase', 'capacity'],
  },
  access: {
    create: schoolLeadership,
    delete: schoolLeadership,
    read: () => true,
    update: schoolLeadership,
  },
  orderable: true,
  hooks: {
    afterChange: [() => revalidateTag('school-grades', 'max')],
    afterDelete: [() => revalidateTag('school-grades', 'max')],
  },
  fields: [
    schoolField,
    { name: 'name', type: 'text', required: true },
    { name: 'slug', type: 'slug', useAsSlug: 'name' },
    {
      name: 'phase',
      type: 'select',
      required: true,
      options: [
        { label: 'Foundation Phase', value: 'foundation' },
        { label: 'Intermediate Phase', value: 'intermediate' },
        { label: 'Senior Primary', value: 'senior-primary' },
        { label: 'Grade R (Reception)', value: 'grade-r' },
      ],
    },
    { name: 'capacity', type: 'number', defaultValue: 70, min: 1 },
    {
      name: 'description',
      type: 'textarea',
    },
    {
      name: 'subjects',
      type: 'array',
      fields: [{ name: 'name', type: 'text', required: true }],
    },
    {
      name: 'internalNotes',
      type: 'textarea',
      access: { read: ({ req }) => isStaff(req.user) },
    },
  ],
}
