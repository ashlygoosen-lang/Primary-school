'use server'

import { getPortal, idOf, toId } from '@/lib/portal'
import { tempPassword } from '@/lib/credentials'
import type { FormState } from './_components/ActionForm'

type Creds = NonNullable<NonNullable<FormState>['credentials']>
const str = (f: FormData, k: string) => (typeof f.get(k) === 'string' ? (f.get(k) as string).trim() : '')
const email = (f: FormData, k: string) => str(f, k).toLowerCase()
const msg = (e: unknown) => {
  const m = e instanceof Error ? e.message : 'Something went wrong.'
  if (/unique|already exists|duplicate/i.test(m)) return 'A record with those details already exists (e-mail or admission number).'
  return m.replace(/^The following fields? (is|are) invalid: /, 'Invalid: ')
}
const ctx = { context: { seeding: false } }

async function requireAdmin() {
  const p = await getPortal()
  if (p.role !== 'leadership' && p.role !== 'super-admin') throw new Error('Only school administrators can do this.')
  return p
}
const schoolOf = (p: Awaited<ReturnType<typeof requireAdmin>>, f: FormData) => {
  if (p.role === 'super-admin') {
    const s = str(f, 'school'); if (!s) throw new Error('Choose a school.'); return toId(s)
  }
  return idOf((p.profile as { school?: unknown }).school)!
}

/** Find-or-create a verified guardian account. Never auto-activates a self-registered (unverified) account. */
async function ensureParent(p: Awaited<ReturnType<typeof requireAdmin>>, schoolId: string | number, name: string, mail: string, creds: Creds, created: (string | number)[]) {
  const { payload, user } = p
  const ex = await payload.find({ collection: 'users', where: { email: { equals: mail } }, limit: 1, depth: 0, overrideAccess: true })
  const found = ex.docs[0]
  if (found) {
    if (!found.roles?.includes('parent')) throw new Error(`${mail} belongs to a non-parent account.`)
    const s = idOf(found.school)
    if (s != null && String(s) !== String(schoolId)) throw new Error(`${mail} is already registered with another school.`)
    if (s == null || found.status === 'pending') return { id: found.id, pendingVerification: true }
    return { id: found.id, pendingVerification: false }
  }
  const password = tempPassword()
  const doc = await payload.create({ collection: 'users', user, overrideAccess: false, data: { email: mail, fullName: name || mail, password, roles: ['parent'], status: 'active', school: schoolId, mustChangePassword: true } as never })
  created.push(doc.id); creds.push({ label: 'Parent', email: mail, password })
  return { id: doc.id, pendingVerification: false }
}

export async function registerLearner(_: FormState, fd: FormData): Promise<FormState> {
  const created: (string | number)[] = []
  try {
    const p = await requireAdmin(); const { payload, user } = p
    const cls = await payload.findByID({ collection: 'classes', id: toId(str(fd, 'class')), user, overrideAccess: false, depth: 0 })
    const schoolId = idOf(cls.school); if (schoolId == null) throw new Error('This class is not attached to a school.')
    const active = await payload.count({ collection: 'learners', overrideAccess: true, where: { class: { equals: cls.id }, status: { equals: 'active' } } })
    if (active.totalDocs >= (cls.capacity ?? 35)) throw new Error(`${cls.name} is full (${cls.capacity ?? 35} learners). Choose another class.`)
    const admissionNumber = str(fd, 'admissionNumber')
    if ((await payload.count({ collection: 'learners', overrideAccess: true, where: { admissionNumber: { equals: admissionNumber } } })).totalDocs) throw new Error('That admission number is already in use.')
    const creds: Creds = []
    const gMail = email(fd, 'guardianEmail')
    let guardian: { id: string | number; pendingVerification: boolean } | null = null
    if (gMail) guardian = await ensureParent(p, schoolId, str(fd, 'guardianName'), gMail, creds, created)
    let learnerUser: string | number | undefined
    const lMail = email(fd, 'learnerEmail')
    if (lMail) {
      const password = tempPassword()
      const u = await payload.create({ collection: 'users', user, overrideAccess: false, data: { email: lMail, fullName: str(fd, 'fullName'), password, roles: ['learner'], status: 'active', school: schoolId, mustChangePassword: true } as never })
      created.push(u.id); learnerUser = u.id; creds.push({ label: 'Learner', email: lMail, password })
    }
    await payload.create({ collection: 'learners', user, overrideAccess: false, data: {
      fullName: str(fd, 'fullName'), admissionNumber, dateOfBirth: new Date(str(fd, 'dateOfBirth')).toISOString(), admissionDate: new Date(str(fd, 'admissionDate') || Date.now()).toISOString(),
      grade: idOf(cls.grade), class: cls.id, school: schoolId, user: learnerUser, guardians: guardian && !guardian.pendingVerification ? [guardian.id] : [], guardianEmails: gMail ? [{ email: gMail }] : [],
    } as never })
    const note = guardian?.pendingVerification ? ' A self-registered account already exists for the guardian e-mail – verify it on the Parents page.' : ''
    return { ok: `${str(fd, 'fullName')} registered in ${cls.name}.${note}`, credentials: creds }
  } catch (e) {
    // roll back accounts created in this attempt so nothing is orphaned
    for (const id of created) await (await getPortal()).payload.delete({ collection: 'users', id, overrideAccess: true }).catch(() => null)
    return { error: msg(e) }
  }
}

export async function registerTeacher(_: FormState, fd: FormData): Promise<FormState> {
  try {
    const p = await requireAdmin(); const { payload, user } = p
    const schoolId = schoolOf(p, fd); const mail = email(fd, 'email'); const password = tempPassword()
    const role = str(fd, 'role') === 'hod' ? 'hod' : 'teacher'
    const doc = await payload.create({ collection: 'users', user, overrideAccess: false, data: {
      email: mail, fullName: str(fd, 'fullName'), password, roles: [role], status: 'active', school: schoolId, phone: str(fd, 'phone'), teacherId: str(fd, 'teacherId'),
      qualifications: str(fd, 'qualifications'), employmentType: str(fd, 'employmentType') || undefined, employmentStart: str(fd, 'employmentStart') ? new Date(str(fd, 'employmentStart')).toISOString() : undefined, mustChangePassword: true,
    } as never })
    if (fd.get('publicProfile')) {
      await payload.create({ collection: 'staff', user, overrideAccess: false, data: { fullName: str(fd, 'fullName'), position: 'teacher', user: doc.id, school: schoolId, showContactDetails: false } as never }).catch(() => null)
    }
    return { ok: `${str(fd, 'fullName')} registered.`, credentials: [{ label: 'Teacher', email: mail, password }] }
  } catch (e) { return { error: msg(e) } }
}

export async function allocateTeacher(_: FormState, fd: FormData): Promise<FormState> {
  try {
    const { payload, user } = await requireAdmin()
    const data = { teacher: toId(str(fd, 'teacher')), class: toId(str(fd, 'class')), subject: toId(str(fd, 'subject')) }
    const dup = await payload.count({ collection: 'teacher-assignments', overrideAccess: true, where: { and: [{ teacher: { equals: data.teacher } }, { class: { equals: data.class } }, { subject: { equals: data.subject } }] } })
    if (dup.totalDocs) throw new Error('That allocation already exists.')
    const cls = await payload.findByID({ collection: 'classes', id: data.class, user, overrideAccess: false, depth: 0 })
    await payload.create({ collection: 'teacher-assignments', user, overrideAccess: false, data: { ...data, school: idOf(cls.school) } as never })
    return { ok: 'Teacher allocated. Their access to that class starts immediately.' }
  } catch (e) { return { error: msg(e) } }
}

export async function removeAllocation(_: FormState, fd: FormData): Promise<FormState> {
  try { const { payload, user } = await requireAdmin(); await payload.delete({ collection: 'teacher-assignments', id: toId(str(fd, 'id')), user, overrideAccess: false }); return { ok: 'Allocation removed.' } }
  catch (e) { return { error: msg(e) } }
}

export async function addSubject(_: FormState, fd: FormData): Promise<FormState> {
  try {
    const p = await requireAdmin(); const schoolId = schoolOf(p, fd)
    await p.payload.create({ collection: 'subjects', user: p.user, overrideAccess: false, data: { name: str(fd, 'name'), code: str(fd, 'code'), school: schoolId } as never })
    return { ok: 'Subject added.' }
  } catch (e) { return { error: msg(e) } }
}

export async function transferLearner(_: FormState, fd: FormData): Promise<FormState> {
  try {
    const { payload, user } = await requireAdmin()
    const status = str(fd, 'status'); const classId = str(fd, 'class')
    const learner = await payload.findByID({ collection: 'learners', id: toId(str(fd, 'id')), user, overrideAccess: false, depth: 0 })
    const data: Record<string, unknown> = {}
    if (classId && String(classId) !== String(idOf(learner.class))) {
      const cls = await payload.findByID({ collection: 'classes', id: toId(classId), user, overrideAccess: false, depth: 0 })
      const n = await payload.count({ collection: 'learners', overrideAccess: true, where: { class: { equals: cls.id }, status: { equals: 'active' } } })
      if (n.totalDocs >= (cls.capacity ?? 35)) throw new Error(`${cls.name} is full.`)
      data.class = cls.id; data.grade = idOf(cls.grade)
    }
    if (status && status !== learner.status) data.status = status
    if (!Object.keys(data).length) return { error: 'Nothing to change.' }
    await payload.update({ collection: 'learners', id: learner.id, user, overrideAccess: false, data: data as never })
    return { ok: `${learner.fullName} updated.` }
  } catch (e) { return { error: msg(e) } }
}

/** Verify a self-registered parent: identity has been checked at the school office; link to learners that declare this e-mail. */
export async function verifyParent(_: FormState, fd: FormData): Promise<FormState> {
  try {
    const { payload, user, profile } = await requireAdmin()
    const parent = await payload.findByID({ collection: 'users', id: toId(str(fd, 'id')), depth: 0, overrideAccess: true })
    if (!parent.roles?.includes('parent') || (parent.status !== 'pending' && parent.school != null)) throw new Error('This account cannot be verified here.')
    const mine = idOf((profile as { school?: unknown }).school)
    const matches = await payload.find({ collection: 'learners', user, overrideAccess: false, depth: 0, limit: 20, where: { 'guardianEmails.email': { equals: String(parent.email).toLowerCase() } } })
    if (!matches.docs.length) throw new Error('No learner in your school declares this e-mail address as a guardian contact.')
    await payload.update({ collection: 'users', id: parent.id, overrideAccess: true, context: { seeding: true }, data: { status: 'active', school: mine ?? idOf(matches.docs[0].school) } as never })
    for (const l of matches.docs) {
      const ids = ((l.guardians ?? []) as unknown[]).map((g) => idOf(g)!)
      if (!ids.map(String).includes(String(parent.id))) await payload.update({ collection: 'learners', id: l.id, user, overrideAccess: false, data: { guardians: [...ids, parent.id] } as never })
    }
    return { ok: `${parent.fullName} verified and linked to ${matches.docs.map((l) => l.fullName).join(', ')}.` }
  } catch (e) { return { error: msg(e) } }
}

export async function resetPassword(_: FormState, fd: FormData): Promise<FormState> {
  try {
    const { payload, user } = await requireAdmin()
    const target = await payload.findByID({ collection: 'users', id: toId(str(fd, 'id')), user, overrideAccess: false, depth: 0 })
    if (target.roles?.includes('super-admin')) throw new Error('Not allowed.')
    const password = tempPassword()
    await payload.update({ collection: 'users', id: target.id, user, overrideAccess: false, data: { password, mustChangePassword: true } as never })
    return { ok: `Password reset for ${target.fullName}.`, credentials: [{ label: target.fullName ?? 'User', email: target.email, password }] }
  } catch (e) { return { error: msg(e) } }
}

export async function changePassword(_: FormState, fd: FormData): Promise<FormState> {
  try {
    const { payload, user, profile } = await getPortal()
    const current = String(fd.get('current') ?? ''), next = String(fd.get('next') ?? ''), again = String(fd.get('again') ?? '')
    if (next !== again) throw new Error('The new passwords do not match.')
    if (next.length < 10) throw new Error('Use at least 10 characters.')
    if (next.toLowerCase().includes(String(profile.email).split('@')[0].toLowerCase())) throw new Error('The password must not contain your e-mail name.')
    if (next === current) throw new Error('Choose a password different from the current one.')
    try { await payload.login({ collection: 'users', data: { email: profile.email, password: current } }) } catch { throw new Error('Your current password is incorrect.') }
    await payload.update({ collection: 'users', id: profile.id, user, overrideAccess: false, data: { password: next, mustChangePassword: false } as never })
    return { ok: 'Password changed.' }
  } catch (e) { return { error: msg(e) } }
}
void ctx
