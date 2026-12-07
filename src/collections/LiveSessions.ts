import type { CollectionConfig } from 'payload'
import { classContentRead, hasSchoolRole, isSuperAdmin, schoolStaff, teacherClassIds, schoolLeadership } from '@/access/schoolAccess'
import { notifyClass } from '@/lib/notify'
import { auditChange, stampSchool } from '@/lib/audit'
import { schoolField } from '@/lib/tenant'

export const LiveSessions: CollectionConfig = {
  slug: 'live-sessions',
  admin: { group: 'Teaching', useAsTitle: 'title', defaultColumns: ['title', 'class', 'scheduledAt', 'status'] },
  access: {
    create: schoolStaff,
    update: schoolStaff,
    delete: schoolLeadership,
    read: classContentRead(),
  },
  hooks: {
    beforeChange: [
      stampSchool as never,
      async ({ data, req, operation }) => {
        if (operation === 'create') {
          data.teacher ??= req.user?.id
          data.roomName ??= `psp-${crypto.randomUUID()}`
        }
        if (req.user && hasSchoolRole(req.user, ['teacher']) && !isSuperAdmin(req.user) && data.class != null) {
          const allowed = await teacherClassIds(req)
          if (!allowed.map(String).includes(String(typeof data.class === 'object' ? data.class.id : data.class))) throw new Error('You are not assigned to this class.')
        }
        if (data.status === 'live' && !data.startedAt) data.startedAt = new Date().toISOString()
        if (data.status === 'ended' && !data.endedAt) data.endedAt = new Date().toISOString()
        return data
      },
    ],
    afterChange: [
      auditChange('live-sessions'),
      async ({ doc, previousDoc, operation, req }) => {
        const classId = typeof doc.class === 'object' ? doc.class.id : doc.class
        const school = typeof doc.school === 'object' ? doc.school.id : doc.school
        if (school == null || req.context?.skipNotify) return doc
        if (operation === 'create' && doc.status === 'scheduled')
          await notifyClass(req.payload, classId, school, { type: 'live-lesson', title: `New live lesson: ${doc.title}`, body: new Date(doc.scheduledAt).toLocaleString('en-ZA', { dateStyle: 'medium', timeStyle: 'short' }), link: '/portal/live' })
        if (previousDoc?.status !== 'live' && doc.status === 'live')
          await notifyClass(req.payload, classId, school, { type: 'live-lesson', title: `Live now: ${doc.title}`, body: 'Your teacher has started the lesson.', link: `/portal/live/${doc.id}` })
        return doc
      },
    ],
  },
  fields: [
    schoolField,
    { name: 'title', type: 'text', required: true },
    { name: 'description', type: 'textarea' },
    { name: 'class', type: 'relationship', relationTo: 'classes', required: true, index: true },
    { name: 'subject', type: 'relationship', relationTo: 'subjects', required: true },
    { name: 'teacher', type: 'relationship', relationTo: 'users' },
    { name: 'scheduledAt', type: 'date', required: true, index: true },
    { name: 'status', type: 'select', defaultValue: 'scheduled', options: ['scheduled', 'live', 'ended', 'cancelled'], index: true },
    { name: 'startedAt', type: 'date' },
    { name: 'endedAt', type: 'date' },
    { name: 'roomName', type: 'text', unique: true, admin: { readOnly: true } },
    { name: 'recordingEnabled', type: 'checkbox', defaultValue: false },
    { name: 'reminderSent', type: 'checkbox', defaultValue: false, admin: { readOnly: true } },
  ],
}
