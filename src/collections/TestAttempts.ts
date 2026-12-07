import type { CollectionConfig, FieldAccess } from 'payload'
import { isStaff, roleScopedRead } from '@/access/schoolAccess'
import { schoolField } from '@/lib/tenant'

/** Written ONLY by the server (start / autosave / submit / marking routes). Marks are hidden from learners and parents until fully marked. */
const afterMarked: FieldAccess = ({ req, doc }) => isStaff(req.user) || doc?.status === 'marked'
export const TestAttempts: CollectionConfig = {
  slug: 'test-attempts',
  admin: { group: 'Academics', defaultColumns: ['test', 'learner', 'status', 'totalMarks'] },
  access: { create: () => false, update: () => false, delete: () => false, read: roleScopedRead({ learnerField: 'learner', classField: 'test.class', ownLearnerUserField: 'learner.user' }) },
  fields: [
    schoolField,
    { name: 'test', type: 'relationship', relationTo: 'tests', required: true, index: true },
    { name: 'learner', type: 'relationship', relationTo: 'learners', required: true, index: true },
    { name: 'status', type: 'select', defaultValue: 'in-progress', options: ['in-progress', 'submitted', 'marked'], index: true },
    { name: 'startedAt', type: 'date', required: true },
    { name: 'deadlineAt', type: 'date' },
    { name: 'submittedAt', type: 'date' },
    { name: 'answers', type: 'json' },
    { name: 'marks', type: 'json', access: { read: afterMarked } },
    { name: 'totalMarks', type: 'number', access: { read: afterMarked } },
    { name: 'totalAvailable', type: 'number' },
    { name: 'percentage', type: 'number', access: { read: afterMarked } },
    { name: 'pendingManual', type: 'number', access: { read: ({ req }) => isStaff(req.user) } },
    { name: 'autoSubmitted', type: 'checkbox', defaultValue: false },
  ],
}
