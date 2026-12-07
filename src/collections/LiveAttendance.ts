import type { CollectionConfig } from 'payload'
import { roleScopedRead } from '@/access/schoolAccess'
import { schoolField } from '@/lib/tenant'

/** One row per learner per live lesson. Written only by the server when a join token is issued / the learner leaves. */
export const LiveAttendance: CollectionConfig = {
  slug: 'live-attendance',
  admin: { group: 'Teaching', defaultColumns: ['session', 'learner', 'joinedAt', 'totalSeconds'] },
  access: {
    create: () => false,
    update: () => false,
    delete: () => false,
    read: roleScopedRead({ learnerField: 'learner', classField: 'session.class', ownLearnerUserField: 'learner.user' }),
  },
  fields: [
    schoolField,
    { name: 'session', type: 'relationship', relationTo: 'live-sessions', required: true, index: true },
    { name: 'learner', type: 'relationship', relationTo: 'learners', required: true, index: true },
    { name: 'joinedAt', type: 'date', required: true },
    { name: 'lastJoinedAt', type: 'date' },
    { name: 'leftAt', type: 'date' },
    { name: 'totalSeconds', type: 'number', defaultValue: 0 },
  ],
}
