import type { CollectionConfig, FieldAccess } from 'payload'
import { classContentRead, hasSchoolRole, isStaff, isSuperAdmin, schoolLeadership, teacherClassIds } from '@/access/schoolAccess'
import { auditChange, stampSchool } from '@/lib/audit'
import { totalAvailable, type Question } from '@/lib/tests'
import { schoolField } from '@/lib/tenant'

/** The question bank (with answer keys) is staff-only. Learners get questions from the server during an attempt, with keys stripped. */
const staffField: FieldAccess = ({ req }) => isStaff(req.user)
const idOf = (v: unknown) => (v && typeof v === 'object' ? (v as { id: string | number }).id : (v as string | number))

export const Tests: CollectionConfig = {
  slug: 'tests',
  admin: { group: 'Academics', useAsTitle: 'title', defaultColumns: ['title', 'class', 'term', 'status'] },
  access: {
    read: classContentRead({ publishedWhere: { status: { equals: 'published' } } }),
    create: ({ req }) => hasSchoolRole(req.user, ['teacher', 'super-admin', 'principal', 'deputy-principal', 'administrator']),
    update: ({ req }) => isStaff(req.user),
    delete: schoolLeadership,
  },
  hooks: {
    beforeChange: [
      stampSchool as never,
      async ({ data, originalDoc, operation, req }) => {
        if (operation === 'create' && req.user) data.teacher ??= req.user.id
        if (req.user && hasSchoolRole(req.user, ['teacher']) && !isSuperAdmin(req.user) && data.class != null) {
          if (!(await teacherClassIds(req)).map(String).includes(String(idOf(data.class)))) throw new Error('You are not assigned to this class.')
        }
        if (data.questions) {
          const qs = data.questions as Question[]
          if (!qs.length) throw new Error('Add at least one question.')
          qs.forEach((q, i) => {
            if (!q.prompt?.trim()) throw new Error(`Question ${i + 1} has no text.`)
            if (q.type === 'mcq') { if ((q.options?.length ?? 0) < 2) throw new Error(`Question ${i + 1} needs at least two options.`); if (q.correctIndex == null || q.correctIndex < 0 || q.correctIndex >= q.options!.length) throw new Error(`Question ${i + 1}: choose the correct option.`) }
            if (q.type === 'truefalse' && !q.correctBool) throw new Error(`Question ${i + 1}: choose true or false.`)
          })
          data.questionCount = qs.length; data.totalMarks = totalAvailable(qs)
          // once a learner has started, the questions are frozen so existing marks stay meaningful
          if (operation === 'update' && originalDoc?.id) {
            const started = await req.payload.count({ collection: 'test-attempts', overrideAccess: true, req, where: { test: { equals: originalDoc.id } } })
            if (started.totalDocs && JSON.stringify(originalDoc.questions?.map((q: Question) => [q.type, q.prompt, q.marks, q.correctIndex, q.correctBool, q.acceptedAnswers])) !== JSON.stringify(qs.map((q) => [q.type, q.prompt, q.marks, q.correctIndex, q.correctBool, q.acceptedAnswers]))) throw new Error('Learners have already started this test, so its questions can no longer be changed.')
          }
        }
        if (data.opensAt && data.closesAt && new Date(data.closesAt) <= new Date(data.opensAt)) throw new Error('The closing time must be after the opening time.')
        if ((data.status ?? originalDoc?.status) === 'published' && !(data.questions ?? originalDoc?.questions)?.length) throw new Error('Add questions before publishing.')
        return data
      },
    ],
    afterChange: [
      auditChange('tests'),
      async ({ doc, previousDoc, req }) => {
        if (doc.status === 'published' && previousDoc?.status !== 'published') {
          const { notifyClass } = await import('@/lib/notify')
          await notifyClass(req.payload, idOf(doc.class), idOf(doc.school), { type: 'assignment', title: `New online ${doc.kind}: ${doc.title}`, body: doc.timeLimitMinutes ? `${doc.timeLimitMinutes} minutes` : undefined, link: `/portal/tests/${doc.id}` })
        }
        return doc
      },
    ],
  },
  fields: [
    schoolField,
    { name: 'title', type: 'text', required: true },
    { name: 'kind', type: 'select', defaultValue: 'test', options: ['quiz', 'test', 'exam'] },
    { name: 'instructions', type: 'textarea' },
    { name: 'class', type: 'relationship', relationTo: 'classes', required: true, index: true },
    { name: 'subject', type: 'relationship', relationTo: 'subjects', required: true },
    { name: 'teacher', type: 'relationship', relationTo: 'users' },
    { name: 'term', type: 'select', required: true, options: ['1', '2', '3', '4'] },
    { name: 'timeLimitMinutes', type: 'number', min: 1, max: 240 },
    { name: 'opensAt', type: 'date' },
    { name: 'closesAt', type: 'date' },
    { name: 'showAnswers', type: 'checkbox', defaultValue: false, admin: { description: 'After marking, let learners see the correct answers.' } },
    { name: 'status', type: 'select', defaultValue: 'draft', options: ['draft', 'published', 'archived'], index: true },
    { name: 'questionCount', type: 'number', access: { create: () => false, update: () => false } },
    { name: 'totalMarks', type: 'number', access: { create: () => false, update: () => false } },
    {
      name: 'questions', type: 'array', access: { read: staffField },
      fields: [
        { name: 'type', type: 'select', required: true, options: ['mcq', 'truefalse', 'short', 'long'] },
        { name: 'prompt', type: 'textarea', required: true },
        { name: 'marks', type: 'number', required: true, min: 0.5, defaultValue: 1 },
        { name: 'options', type: 'array', fields: [{ name: 'text', type: 'text', required: true }] },
        { name: 'correctIndex', type: 'number' },
        { name: 'correctBool', type: 'select', options: ['true', 'false'] },
        { name: 'acceptedAnswers', type: 'textarea', admin: { description: 'One accepted answer per line (short answers, auto-marked). Leave empty for teacher marking.' } },
        { name: 'modelAnswer', type: 'textarea' },
      ],
    },
  ],
}
