import type { Access, FieldAccess, PayloadRequest, Where } from 'payload'

/**
 * Role model
 *  super-admin     platform owner, all schools
 *  principal / deputy-principal / administrator   "leadership" – full control of their own school
 *  hod             head of department – staff-level + academic oversight
 *  teacher         only their assigned classes / learners
 *  parent          only verified, linked children
 *  learner         only their own records
 *
 * Every school-owned record carries a `school` relationship. Access functions return
 * a `Where` query so the database itself enforces the tenant boundary.
 */
export const ALL_ROLES = [
  'super-admin',
  'principal',
  'deputy-principal',
  'administrator',
  'hod',
  'teacher',
  'parent',
  'learner',
] as const
export type Role = (typeof ALL_ROLES)[number]

export const LEADERSHIP_ROLES: Role[] = ['principal', 'deputy-principal', 'administrator']
export const STAFF_ROLES: Role[] = [...LEADERSHIP_ROLES, 'hod', 'teacher']

type SchoolUser = {
  id: string | number
  collection?: string
  roles?: string[] | null
  school?: string | number | { id: string | number } | null
  status?: string | null
}

export const isSchoolUser = (user: unknown): user is SchoolUser => {
  const u = user as SchoolUser | null
  return Boolean(
    u &&
      (u.collection === 'users' ||
        (Array.isArray(u.roles) && u.roles.length > 0 && u.roles.every((r) => (ALL_ROLES as readonly string[]).includes(r)))),
  )
}

export const hasSchoolRole = (user: unknown, roles: readonly string[]) =>
  isSchoolUser(user) && Boolean(user.roles?.some((role) => roles.includes(role)))

export const isSuperAdmin = (user: unknown) => hasSchoolRole(user, ['super-admin'])
export const isLeadership = (user: unknown) => hasSchoolRole(user, ['super-admin', ...LEADERSHIP_ROLES])
export const isStaff = (user: unknown) => hasSchoolRole(user, ['super-admin', ...STAFF_ROLES])

export const userSchoolId = (user: unknown): string | number | null => {
  const s = (user as SchoolUser | null)?.school
  if (s == null) return null
  return typeof s === 'object' ? s.id : s
}

/** Where-clause limiting a collection to the caller's own school. */
export const inOwnSchool = (user: unknown, field = 'school'): Where => {
  const id = userSchoolId(user)
  // No school on the account => matches nothing (fail closed).
  return id == null ? { id: { equals: -1 } } : { [field]: { equals: id } }
}

/** Class ids a teacher is assigned to (cached per request). */
export async function teacherClassIds(req: PayloadRequest): Promise<(string | number)[]> {
  const cache = (req.context ??= {}) as Record<string, unknown>
  if (cache.teacherClassIds) return cache.teacherClassIds as (string | number)[]
  const res = await req.payload.find({
    collection: 'teacher-assignments',
    depth: 0,
    limit: 500,
    pagination: false,
    overrideAccess: true,
    where: { teacher: { equals: req.user!.id } },
  })
  const ids = [...new Set(res.docs.map((d) => (typeof d.class === 'object' ? (d.class as { id: string | number }).id : d.class)))] as (string | number)[]
  cache.teacherClassIds = ids
  return ids
}

/** Learner ids belonging to the logged-in parent (verified guardians only). */
export async function guardianLearnerIds(req: PayloadRequest): Promise<(string | number)[]> {
  const res = await req.payload.find({
    collection: 'learners',
    depth: 0,
    limit: 100,
    pagination: false,
    overrideAccess: true,
    where: { guardians: { contains: req.user!.id } },
  })
  return res.docs.map((d) => d.id)
}

const active = (user: unknown) => (user as SchoolUser | null)?.status !== 'suspended' && (user as SchoolUser | null)?.status !== 'pending'

// ---------- generic access builders ----------

export const authenticatedSchoolUser: Access = ({ req }) => isSchoolUser(req.user) && active(req.user)

/** Staff may read their own school's records; super admin everything. */
export const schoolStaff: Access = ({ req }) => {
  if (!isStaff(req.user) || !active(req.user)) return false
  return isSuperAdmin(req.user) ? true : inOwnSchool(req.user)
}

export const schoolLeadership: Access = ({ req }) => {
  if (!isLeadership(req.user) || !active(req.user)) return false
  return isSuperAdmin(req.user) ? true : inOwnSchool(req.user)
}

export const superAdminOnly: Access = ({ req }) => isSuperAdmin(req.user)

/** Anyone who may see a profile row: leadership of that school, or the person themselves. */
export const ownProfileOrLeadership: Access = ({ req }) => {
  if (!isSchoolUser(req.user) || !active(req.user)) return false
  if (isSuperAdmin(req.user)) return true
  if (isLeadership(req.user)) return inOwnSchool(req.user)
  return { id: { equals: req.user.id } }
}

/**
 * Per-collection role-aware read. `learnerField` is the field that points at the
 * learner record(s) ('learner' or 'id'); `classField` the class relationship.
 */
export const roleScopedRead =
  (opts: { learnerField?: string; classField?: string; ownLearnerUserField?: string; staffOnly?: boolean }): Access =>
  async ({ req }) => {
    const user = req.user
    if (!isSchoolUser(user) || !active(user)) return false
    if (isSuperAdmin(user)) return true
    const school = inOwnSchool(user)
    if (hasSchoolRole(user, [...LEADERSHIP_ROLES, 'hod'])) return school
    if (hasSchoolRole(user, ['teacher'])) {
      if (!opts.classField) return school
      const classes = await teacherClassIds(req)
      return { and: [school, { [opts.classField]: { in: classes.length ? classes : [-1] } }] }
    }
    if (opts.staffOnly) return false
    if (hasSchoolRole(user, ['parent']) && opts.learnerField) {
      const kids = await guardianLearnerIds(req)
      return { and: [school, { [opts.learnerField]: { in: kids.length ? kids : [-1] } }] }
    }
    if (hasSchoolRole(user, ['learner']) && opts.ownLearnerUserField) {
      return { and: [school, { [opts.ownLearnerUserField]: { equals: user.id } }] }
    }
    return false
  }

export const staffOnlyField: FieldAccess = ({ req }) => isStaff(req.user)
export const leadershipOnlyField: FieldAccess = ({ req }) => isLeadership(req.user)
export const superAdminOnlyField: FieldAccess = ({ req }) => isSuperAdmin(req.user)

/** Pre-existing helper kept for backwards compatibility with earlier collections. */
export const linkedFamilyOrStaff: Access = roleScopedRead({
  learnerField: 'id',
  ownLearnerUserField: 'user',
})

/** Class ids a parent's children / a learner themselves belong to. */
export async function familyClassIds(req: PayloadRequest): Promise<(string | number)[]> {
  const user = req.user!
  const where: Where = hasSchoolRole(user, ['parent']) ? { guardians: { contains: user.id } } : { user: { equals: user.id } }
  const res = await req.payload.find({ collection: 'learners', depth: 0, limit: 100, pagination: false, overrideAccess: true, where })
  return [...new Set(res.docs.map((d) => (typeof d.class === 'object' ? (d.class as { id: string | number }).id : d.class)))] as (string | number)[]
}

/**
 * Content that belongs to a class (assignments, live sessions, lessons):
 *  - leadership/HOD: whole school; teachers: assigned classes;
 *  - learners & parents: only their class, and only once published.
 */
export const classContentRead =
  (opts: { classField?: string; publishedWhere?: Where } = {}): Access =>
  async ({ req }) => {
    const user = req.user
    const classField = opts.classField ?? 'class'
    if (!isSchoolUser(user) || !active(user)) return false
    if (isSuperAdmin(user)) return true
    const school = inOwnSchool(user)
    if (hasSchoolRole(user, [...LEADERSHIP_ROLES, 'hod'])) return school
    if (hasSchoolRole(user, ['teacher'])) {
      const classes = await teacherClassIds(req)
      return { and: [school, { [classField]: { in: classes.length ? classes : [-1] } }] }
    }
    if (hasSchoolRole(user, ['parent', 'learner'])) {
      const classes = await familyClassIds(req)
      const and: Where[] = [school, { [classField]: { in: classes.length ? classes : [-1] } }]
      if (opts.publishedWhere) and.push(opts.publishedWhere)
      return { and }
    }
    return false
  }
