import type { Access, CollectionConfig } from 'payload'
import { familyClassIds, hasSchoolRole, inOwnSchool, isLeadership, isStaff, isSuperAdmin, LEADERSHIP_ROLES, schoolLeadership, teacherClassIds } from '@/access/schoolAccess'
import { auditChange, stampSchool } from '@/lib/audit'
import { schoolField } from '@/lib/tenant'

const read: Access = async ({ req }) => {
  const u = req.user as { id: string | number; status?: string } | null
  if (!u || u.status === 'suspended' || u.status === 'pending') return false
  if (isSuperAdmin(u)) return true
  const school = inOwnSchool(u)
  if (hasSchoolRole(u, [...LEADERSHIP_ROLES, 'hod'])) return school
  if (hasSchoolRole(u, ['teacher'])) { const c = await teacherClassIds(req); return { and: [school, { 'learner.class': { in: c.length ? c : [-1] } }] } }
  // learners & parents: only published reports of their own / their children
  if (hasSchoolRole(u, ['parent'])) { const kids = (await req.payload.find({ collection: 'learners', where: { guardians: { contains: u.id } }, depth: 0, limit: 100, pagination: false, overrideAccess: true })).docs.map((d) => d.id); return { and: [school, { status: { equals: 'published' } }, { learner: { in: kids.length ? kids : [-1] } }] } }
  if (hasSchoolRole(u, ['learner'])) return { and: [school, { status: { equals: 'published' } }, { 'learner.user': { equals: u.id } }] }
  return false
}
void familyClassIds

export const TermReports: CollectionConfig = {
  slug: 'term-reports',
  admin: { group: 'Academics', defaultColumns: ['learner', 'term', 'year', 'status'] },
  access: { read, create: ({ req }) => isStaff(req.user), update: ({ req }) => isStaff(req.user), delete: schoolLeadership },
  hooks: {
    beforeValidate: [async ({ data, req, operation }) => {
      if (operation === 'create' && data?.learner) {
        const dup = await req.payload.count({ collection: 'term-reports', overrideAccess: true, where: { learner: { equals: data.learner }, term: { equals: data.term }, year: { equals: data.year ?? 2027 } } })
        if (dup.totalDocs) throw new Error('A report for this learner and term already exists.')
      }
      return data
    }],
    beforeChange: [
      stampSchool as never,
      async ({ data, originalDoc, req }) => {
        // only school leadership may publish (approve) a report
        if (data.status === 'published' && originalDoc?.status !== 'published') {
          if (!isLeadership(req.user) && !req.context?.system) throw new Error('Only school management can publish reports.')
          data.publishedAt = new Date().toISOString(); data.publishedBy = req.user?.id
        }
        if (req.user && hasSchoolRole(req.user, ['teacher']) && !isSuperAdmin(req.user) && originalDoc?.status === 'published') throw new Error('A published report can only be changed by management.')
        return data
      },
    ],
    afterChange: [auditChange('term-reports'), async ({ doc, previousDoc, req }) => {
      if (doc.status === 'published' && previousDoc?.status !== 'published') {
        const l = await req.payload.findByID({ collection: 'learners', id: typeof doc.learner === 'object' ? doc.learner.id : doc.learner, depth: 0, overrideAccess: true })
        const { notify } = await import('@/lib/notify')
        const rec = [...((l.guardians ?? []) as unknown[]), l.user].filter(Boolean).map((u) => (typeof u === 'object' ? (u as { id: string | number }).id : (u as string | number)))
        await notify(req.payload, { school: typeof doc.school === 'object' ? doc.school.id : doc.school, recipients: rec, type: 'report', title: `Term ${doc.term} report available: ${l.fullName}`, link: '/portal/results' })
      }
      return doc
    }],
  },
  fields: [
    schoolField,
    { name: 'learner', type: 'relationship', relationTo: 'learners', required: true, index: true },
    { name: 'term', type: 'select', required: true, options: ['1', '2', '3', '4'] },
    { name: 'year', type: 'number', defaultValue: 2027 },
    { name: 'status', type: 'select', defaultValue: 'draft', options: ['draft', 'published'], index: true },
    { name: 'subjects', type: 'array', fields: [{ name: 'subject', type: 'text', required: true }, { name: 'percentage', type: 'number' }, { name: 'level', type: 'number' }, { name: 'descriptor', type: 'text' }, { name: 'assessmentCount', type: 'number' }, { name: 'comment', type: 'text' }] },
    { name: 'overallPercentage', type: 'number' },
    { name: 'attendance', type: 'group', fields: [{ name: 'present', type: 'number' }, { name: 'absent', type: 'number' }, { name: 'late', type: 'number' }, { name: 'excused', type: 'number' }] },
    { name: 'overallComment', type: 'textarea' },
    { name: 'generatedAt', type: 'date' },
    { name: 'publishedAt', type: 'date' },
    { name: 'publishedBy', type: 'relationship', relationTo: 'users' },
  ],
}
