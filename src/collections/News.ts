import type { CollectionConfig } from 'payload'
import { revalidateTag } from 'next/cache'
import { schoolLeadership, schoolStaff } from '@/access/schoolAccess'

export const News: CollectionConfig = {
  slug: 'news',
  admin: {
    group: 'Communication',
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', 'publishedAt', '_status'],
  },
  access: {
    create: schoolStaff,
    delete: schoolLeadership,
    read: ({ req }) =>
      req.user ? true : { _status: { equals: 'published' } },
    update: schoolStaff,
  },
  versions: { drafts: true },
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'slug', type: 'slug', useAsSlug: 'title' },
    {
      name: 'category',
      type: 'select',
      required: true,
      options: ['school-news', 'academics', 'sport', 'culture', 'achievement', 'parent-notice'],
    },
    { name: 'excerpt', type: 'textarea', required: true },
    { name: 'body', type: 'richText' },
    { name: 'featuredImage', type: 'upload', relationTo: 'media' },
    { name: 'publishedAt', type: 'date', required: true },
  ],
  hooks: {
    afterChange: [
      ({ doc, previousDoc }) => {
        revalidateTag('school-news', 'max')
        if (previousDoc?.slug) revalidateTag(`school-news:${previousDoc.slug}`, 'max')
        if (doc?.slug) revalidateTag(`school-news:${doc.slug}`, 'max')
      },
    ],
    afterDelete: [
      ({ doc }) => {
        revalidateTag('school-news', 'max')
        if (doc?.slug) revalidateTag(`school-news:${doc.slug}`, 'max')
      },
    ],
  },
}
