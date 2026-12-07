import type { CollectionConfig } from 'payload'
import { revalidateTag } from 'next/cache'
import { schoolLeadership } from '@/access/schoolAccess'
import { auditChange, stampSchool } from '@/lib/audit'
import { schoolField } from '@/lib/tenant'

export const Classes: CollectionConfig = {
  slug: 'classes',
  admin: {
    group: 'School Structure',
    useAsTitle: 'name',
    defaultColumns: ['name', 'grade', 'classTeacher', 'learnerCount'],
  },
  access: {
    create: schoolLeadership,
    delete: schoolLeadership,
    read: () => true,
    update: schoolLeadership,
  },
  hooks: {
    beforeChange: [stampSchool as never],
    afterChange: [
      auditChange('classes'),
      ({ doc, previousDoc }) => {
        revalidateTag('school-classes', 'max')
        if (previousDoc?.slug) revalidateTag(`school-class:${previousDoc.slug}`, 'max')
        if (doc?.slug) revalidateTag(`school-class:${doc.slug}`, 'max')
        return doc
      },
    ],
    afterDelete: [
      ({ doc }) => {
        revalidateTag('school-classes', 'max')
        if (doc?.slug) revalidateTag(`school-class:${doc.slug}`, 'max')
      },
    ],
  },
  fields: [
    schoolField,
    { name: 'name', type: 'text', required: true },
    { name: 'slug', type: 'slug', useAsSlug: 'name' },
    {
      name: 'grade',
      type: 'relationship',
      relationTo: 'grades',
      required: true,
      admin: { position: 'sidebar' },
    },
    {
      name: 'stream',
      type: 'select',
      required: true,
      options: ['A', 'B'], // every grade has exactly two classes
      admin: { position: 'sidebar' },
    },
    {
      name: 'classTeacher',
      type: 'relationship',
      relationTo: 'staff',
    },
    { name: 'capacity', type: 'number', defaultValue: 35, min: 1 },
    { name: 'learnerCount', type: 'number', defaultValue: 0, min: 0 },
    {
      name: 'subjects',
      type: 'array',
      fields: [{ name: 'name', type: 'text', required: true }],
    },
    {
      name: 'announcements',
      type: 'array',
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'message', type: 'textarea', required: true },
        { name: 'publishedAt', type: 'date', required: true },
      ],
    },
    {
      name: 'homework',
      type: 'array',
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'subject', type: 'text', required: true },
        { name: 'dueDate', type: 'date', required: true },
      ],
    },
  ],
}
