import type { CollectionConfig } from 'payload'
import {
  leadershipOnlyField,
  schoolLeadership,
  schoolStaff,
  staffOnlyField,
} from '@/access/schoolAccess'
import { defaultSchoolOnCreate, schoolField } from '@/lib/tenant'

export const ContactMessages: CollectionConfig = {
  slug: 'contact-messages',
  admin: {
    group: 'Communication',
    useAsTitle: 'subject',
    defaultColumns: ['reference', 'name', 'subject', 'status', 'createdAt'],
  },
  access: {
    create: () => true,
    delete: schoolLeadership,
    read: schoolStaff,
    update: schoolStaff,
  },
  fields: [
    { ...schoolField, access: { create: () => false, update: () => false } },
    { name: 'reference', type: 'text', unique: true, index: true },
    { name: 'name', type: 'text', required: true },
    { name: 'email', type: 'email', required: true },
    { name: 'subject', type: 'text', required: true },
    { name: 'message', type: 'textarea', required: true },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'new',
      options: ['new', 'in-progress', 'resolved', 'spam'],
      access: {
        create: () => false,
        update: staffOnlyField,
      },
    },
    {
      name: 'internalNotes',
      type: 'textarea',
      access: {
        create: () => false,
        read: staffOnlyField,
        update: staffOnlyField,
      },
    },
  ],
  hooks: {
    beforeChange: [
      defaultSchoolOnCreate,
      ({ data, operation }) => {
        if (operation === 'create' && !data.reference) {
          data.reference = `PSP-CONTACT-${new Date().getFullYear()}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`
        }
        return data
      },
    ],
  },
}
