/**
 * Production bootstrap – safe to run on every start (idempotent, never overwrites, never deletes).
 * Creates, only if missing: the school, grades + 16 classes (A & B), a Super Admin and the school's Principal.
 * NO demo data. Accounts are created with a temporary password and must change it at first login.
 *
 *   BOOTSTRAP_ADMIN_EMAIL / BOOTSTRAP_ADMIN_PASSWORD         platform Super Admin
 *   BOOTSTRAP_PRINCIPAL_EMAIL / BOOTSTRAP_PRINCIPAL_PASSWORD school Principal (optional)
 *   BOOTSTRAP_SCHOOL (default "Prestwich Street Primary School")
 * Remove the *_PASSWORD variables after first login.
 */
import { getPayload } from 'payload'
import config from '@payload-config'
import { gradeData } from '../src/lib/school-data'

const env = (k: string) => (process.env[k] ?? '').trim()
const adminEmail = env('BOOTSTRAP_ADMIN_EMAIL').toLowerCase()
if (!adminEmail) { console.log('[bootstrap] BOOTSTRAP_ADMIN_EMAIL not set – nothing to do.'); process.exit(0) }

const payload = await getPayload({ config: await config })
const ctx = { seeding: true, skipAudit: true, skipNotify: true }
async function ensure<T extends { id: string | number }>(collection: string, where: Record<string, unknown>, data: Record<string, unknown>, label: string): Promise<T> {
  const found = await payload.find({ collection: collection as never, where: where as never, limit: 1, depth: 0, overrideAccess: true })
  if (found.docs[0]) return found.docs[0] as unknown as T
  console.log(`[bootstrap] created ${label}`)
  return (await payload.create({ collection: collection as never, data: data as never, overrideAccess: true, context: ctx })) as unknown as T
}

const schoolName = env('BOOTSTRAP_SCHOOL') || 'Prestwich Street Primary School'
const slug = schoolName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const school = await ensure<{ id: string | number }>('schools', { slug: { equals: slug } }, { name: schoolName, status: 'active', province: env('BOOTSTRAP_PROVINCE') || 'Western Cape' }, `school "${schoolName}"`)

// The temporary password is only needed to CREATE an account. After first login delete it from the environment; the app keeps starting.
const exists = async (email: string) => (await payload.find({ collection: 'users', where: { email: { equals: email } }, limit: 1, depth: 0, overrideAccess: true })).totalDocs > 0
if (!(await exists(adminEmail)) && env('BOOTSTRAP_ADMIN_PASSWORD').length < 12) { console.error('[bootstrap] BOOTSTRAP_ADMIN_PASSWORD (12+ characters) is required to create the first administrator.'); process.exit(1) }
await ensure('users', { email: { equals: adminEmail } }, { email: adminEmail, fullName: env('BOOTSTRAP_ADMIN_NAME') || 'Platform Administrator', roles: ['super-admin'], password: env('BOOTSTRAP_ADMIN_PASSWORD'), status: 'active', mustChangePassword: true }, `super admin ${adminEmail}`)
const pe = env('BOOTSTRAP_PRINCIPAL_EMAIL').toLowerCase()
if (pe) {
  if (!(await exists(pe)) && env('BOOTSTRAP_PRINCIPAL_PASSWORD').length < 12) { console.error('[bootstrap] BOOTSTRAP_PRINCIPAL_PASSWORD must be at least 12 characters.'); process.exit(1) }
  await ensure('users', { email: { equals: pe } }, { email: pe, fullName: env('BOOTSTRAP_PRINCIPAL_NAME') || 'School Principal', roles: ['principal'], password: env('BOOTSTRAP_PRINCIPAL_PASSWORD'), status: 'active', school: school.id, mustChangePassword: true }, `principal ${pe}`)
}
for (const g of gradeData) {
  const grade = await ensure<{ id: string | number }>('grades', { slug: { equals: g.slug }, school: { equals: school.id } }, {
    name: g.name, slug: g.slug, school: school.id, phase: g.phase.startsWith('Foundation') ? 'foundation' : g.phase.startsWith('Intermediate') ? 'intermediate' : 'senior-primary', capacity: 70, subjects: g.subjects.map((name) => ({ name })),
  }, `grade ${g.name}`)
  for (const stream of ['A', 'B']) await ensure('classes', { name: { equals: `${g.name} ${stream}` }, school: { equals: school.id } }, { name: `${g.name} ${stream}`, school: school.id, grade: grade.id, stream, capacity: 35, learnerCount: 0 }, `class ${g.name} ${stream}`)
}
console.log('[bootstrap] done.')
process.exit(0)
