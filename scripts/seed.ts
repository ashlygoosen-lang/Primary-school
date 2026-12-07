/**
 * Idempotent seed: safe to run repeatedly, never deletes or overwrites existing records.
 *   SQLITE_PATH=... PAYLOAD_SECRET=... SEED_PASSWORD=... pnpm payload run scripts/seed.ts
 */
import { getPayload } from 'payload'
import config from '@payload-config'
import { gradeData } from '../src/lib/school-data'

const PASSWORD = process.env.SEED_PASSWORD
if (!PASSWORD || PASSWORD.length < 12) throw new Error('Set SEED_PASSWORD (min 12 chars). Seed accounts are for non-production use.')

const payload = await getPayload({ config: await config })
const ctx = { seeding: true, skipAudit: true, skipNotify: true }

async function ensure<T extends { id: string | number }>(collection: string, where: Record<string, unknown>, data: Record<string, unknown>): Promise<T> {
  const found = await payload.find({ collection: collection as never, where: where as never, limit: 1, depth: 0, overrideAccess: true })
  if (found.docs[0]) return found.docs[0] as unknown as T
  return (await payload.create({ collection: collection as never, data: data as never, overrideAccess: true, context: ctx })) as unknown as T
}
const user = (email: string, fullName: string, roles: string[], school?: string | number, extra: Record<string, unknown> = {}) =>
  ensure<{ id: string | number }>('users', { email: { equals: email } }, { email, fullName, roles, password: PASSWORD, status: 'active', ...(school ? { school } : {}), ...extra })

const school = await ensure<{ id: string | number }>('schools', { slug: { equals: 'prestwich-street-primary' } }, { name: 'Prestwich Street Primary School', province: 'Western Cape', status: 'active' })
const other = await ensure<{ id: string | number }>('schools', { slug: { equals: 'demo-other-school' } }, { name: 'Demo Other School (tenant isolation test)', status: 'trial' })

await user('superadmin@platform.test', 'Platform Super Admin', ['super-admin'])
await user('principal@prestwich.test', 'Pat Principal', ['principal'], school.id)
await user('admin@prestwich.test', 'Ada Administrator', ['administrator'], school.id)
await user('principal@other.test', 'Olive Other-Principal', ['principal'], other.id)

const gradeIds: Record<string, string | number> = {}
const classIds: Record<string, string | number> = {}
for (const g of gradeData) {
  const grade = await ensure<{ id: string | number }>('grades', { slug: { equals: g.slug }, school: { equals: school.id } }, {
    name: g.name, slug: g.slug, school: school.id,
    phase: g.phase.startsWith('Foundation') ? 'foundation' : g.phase.startsWith('Intermediate') ? 'intermediate' : 'senior-primary',
    capacity: 70, subjects: g.subjects.map((name) => ({ name })),
  })
  gradeIds[g.slug] = grade.id
  for (const stream of ['A', 'B']) {
    const cls = await ensure<{ id: string | number }>('classes', { name: { equals: `${g.name} ${stream}` }, school: { equals: school.id } }, { name: `${g.name} ${stream}`, school: school.id, grade: grade.id, stream, capacity: 35, learnerCount: 0 })
    classIds[`${g.slug}-${stream}`] = cls.id
  }
}

const maths = await ensure<{ id: string | number }>('subjects', { name: { equals: 'Mathematics' }, school: { equals: school.id } }, { name: 'Mathematics', code: 'MATH', school: school.id })
const english = await ensure<{ id: string | number }>('subjects', { name: { equals: 'English' }, school: { equals: school.id } }, { name: 'English', code: 'ENG', school: school.id })

const t4a = await user('teacher.4a@prestwich.test', 'Thandi Teacher (Grade 4A)', ['teacher'], school.id, { teacherId: 'T-0001' })
const t4b = await user('teacher.4b@prestwich.test', 'Brian Teacher (Grade 4B)', ['teacher'], school.id, { teacherId: 'T-0002' })
for (const [teacher, cls, subject] of [[t4a, 'grade-4-A', maths], [t4a, 'grade-4-A', english], [t4b, 'grade-4-B', maths]] as const) {
  await ensure('teacher-assignments', { teacher: { equals: teacher.id }, class: { equals: classIds[cls] }, subject: { equals: subject.id } }, { teacher: teacher.id, class: classIds[cls], subject: subject.id, school: school.id })
}

const parentA = await user('parent.a@family.test', 'Pam Parent (child in 4A)', ['parent'], school.id)
const parentB = await user('parent.b@family.test', 'Peter Parent (child in 4B)', ['parent'], school.id)
const learnerUserA = await user('learner.a@prestwich.test', 'Lerato Learner', ['learner'], school.id)
const learnerUserB = await user('learner.b@prestwich.test', 'Lwazi Learner', ['learner'], school.id)

const learnerA = await ensure<{ id: string | number }>('learners', { admissionNumber: { equals: 'PSP-2701' } }, { fullName: 'Lerato Learner', admissionNumber: 'PSP-2701', dateOfBirth: '2017-03-02', admissionDate: '2024-01-15', grade: gradeIds['grade-4'], class: classIds['grade-4-A'], school: school.id, user: learnerUserA.id, guardians: [parentA.id] })
const learnerB = await ensure<{ id: string | number }>('learners', { admissionNumber: { equals: 'PSP-2702' } }, { fullName: 'Lwazi Learner', admissionNumber: 'PSP-2702', dateOfBirth: '2017-06-11', admissionDate: '2024-01-15', grade: gradeIds['grade-4'], class: classIds['grade-4-B'], school: school.id, user: learnerUserB.id, guardians: [parentB.id] })

await ensure('assignments', { title: { equals: 'Fractions worksheet' }, school: { equals: school.id } }, { title: 'Fractions worksheet', kind: 'homework', instructions: 'Complete questions 1–10.', class: classIds['grade-4-A'], subject: maths.id, teacher: t4a.id, dueDate: '2027-02-05T12:00:00.000Z', totalMarks: 10, status: 'published', school: school.id })

console.log(JSON.stringify({ school: school.id, other: other.id, learnerA: learnerA.id, learnerB: learnerB.id, classes: Object.keys(classIds).length }, null, 2))
process.exit(0)
