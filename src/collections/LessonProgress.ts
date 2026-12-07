import type { CollectionConfig } from 'payload'
import { roleScopedRead } from '@/access/schoolAccess'
import { schoolField } from '@/lib/tenant'

/** One row per learner per recorded lesson. Written only by /api/lessons/progress. */
export const LessonProgress: CollectionConfig = {
  slug: 'lesson-progress',
  admin: { group: 'Teaching', defaultColumns: ['lesson', 'learner', 'percent', 'completed'] },
  access: { create: () => false, update: () => false, delete: () => false, read: roleScopedRead({ learnerField: 'learner', classField: 'learner.class', ownLearnerUserField: 'learner.user' }) },
  fields: [
    schoolField,
    { name: 'lesson', type: 'relationship', relationTo: 'lessons', required: true, index: true },
    { name: 'learner', type: 'relationship', relationTo: 'learners', required: true, index: true },
    { name: 'positionSeconds', type: 'number', defaultValue: 0 },
    { name: 'percent', type: 'number', defaultValue: 0 },
    { name: 'completed', type: 'checkbox', defaultValue: false },
    { name: 'lastWatchedAt', type: 'date' },
  ],
}
