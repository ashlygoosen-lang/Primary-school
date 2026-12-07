import type { CollectionConfig } from 'payload'
import { leadershipOnlyField, schoolLeadership } from '@/access/schoolAccess'
import { defaultSchoolOnCreate, schoolField } from '@/lib/tenant'

export const Admissions: CollectionConfig = {
  slug: 'admissions',
  admin: {
    group: 'Admissions',
    useAsTitle: 'learnerFullName',
    defaultColumns: ['reference', 'learnerFullName', 'gradeApplyingFor', 'status', 'createdAt'],
  },
  access: {
    create: () => true,
    delete: schoolLeadership,
    read: schoolLeadership,
    update: schoolLeadership,
  },
  fields: [
    { ...schoolField, access: { create: () => false, update: () => false } },
    { name: 'reference', type: 'text', unique: true, index: true },
    { name: 'learnerFullName', type: 'text', required: true },
    { name: 'learnerDateOfBirth', type: 'date', required: true },
    { name: 'gradeApplyingFor', type: 'relationship', relationTo: 'grades', required: true },
    { name: 'parentFullName', type: 'text', required: true },
    { name: 'parentEmail', type: 'email', required: true },
    { name: 'parentPhone', type: 'text', required: true },
    { name: 'homeAddress', type: 'textarea', required: true },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'submitted',
      options: ['submitted', 'under-review', 'approved', 'waitlisted', 'rejected'],
      access: {
        create: () => false,
        update: leadershipOnlyField,
      },
    },
    {
      name: 'reviewNotes',
      type: 'textarea',
      access: {
        create: () => false,
        read: leadershipOnlyField,
        update: leadershipOnlyField,
      },
    },
  ],
  hooks: {
    beforeChange: [
      defaultSchoolOnCreate,
      ({ data, operation }) => {
        if (operation === 'create' && !data.reference) {
          data.reference = `PSP-${new Date().getFullYear()}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`
        }
        return data
      },
    ],
  },
}
