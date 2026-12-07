import type { CollectionConfig } from 'payload'
import { ALL_ROLES, hasSchoolRole, isSuperAdmin, ownProfileOrLeadership, schoolLeadership, userSchoolId, isLeadership } from '@/access/schoolAccess'
import { auditChange } from '@/lib/audit'

const manage = ({ req }: { req: { user?: unknown } }) => isLeadership(req.user)

export const Users: CollectionConfig = {
  slug: 'users',
  admin: { hidden: true, useAsTitle: 'fullName' },
  auth: {
    tokenExpiration: 14400,
    useSessions: false,
    maxLoginAttempts: 5, // brute-force protection
    lockTime: 10 * 60 * 1000,
  },
  access: {
    admin: () => false,
    create: () => true, // public parent self-registration; field access below stops privilege escalation
    delete: schoolLeadership,
    read: ownProfileOrLeadership,
    update: ownProfileOrLeadership,
  },
  hooks: {
    beforeValidate: [
      ({ data, req, operation }) => {
        const context = req.context
        if (!data) return data
        // Anonymous self-registration can only ever produce a *pending parent*.
        if (operation === 'create' && !req.user && !context?.seeding) {
          data.roles = ['parent']
          data.status = 'pending'
          delete data.school
          delete data.learnerProfile
        }
        // Leadership of a school can only create accounts inside their own school
        if (operation === 'create' && req.user && !isSuperAdmin(req.user)) {
          const mine = userSchoolId(req.user)
          if (data.school != null && String(data.school) !== String(mine)) throw new Error('You cannot create accounts for another school.')
          data.school = mine
        }
        return data
      },
    ],
    afterChange: [auditChange('users')],
  },
  fields: [
    { name: 'fullName', type: 'text', required: true },
    {
      name: 'roles',
      type: 'select',
      hasMany: true,
      required: true,
      defaultValue: ['parent'],
      saveToJWT: true,
      options: [
        { label: 'Super Admin', value: 'super-admin' },
        { label: 'Principal', value: 'principal' },
        { label: 'Deputy Principal', value: 'deputy-principal' },
        { label: 'School Administrator', value: 'administrator' },
        { label: 'Head of Department', value: 'hod' },
        { label: 'Teacher', value: 'teacher' },
        { label: 'Parent / Guardian', value: 'parent' },
        { label: 'Learner', value: 'learner' },
      ],
      validate: (value: unknown, { req }: { req: { user?: unknown; context?: Record<string, unknown> } }) => {
        const roles = (Array.isArray(value) ? value : [value]).filter(Boolean) as string[]
        if (!roles.every((r) => (ALL_ROLES as readonly string[]).includes(r))) return 'Unknown role.'
        if (req.context?.seeding) return true
        if (roles.includes('super-admin') && !isSuperAdmin(req.user)) return 'Only a Super Admin can grant the Super Admin role.'
        return true
      },
      access: {
        create: ({ req, siblingData }) => isLeadership(req.user) || (Array.isArray(siblingData?.roles) && siblingData.roles.length === 1 && siblingData.roles[0] === 'parent') || !req.user,
        update: manage,
      },
    },
    {
      name: 'school',
      type: 'relationship',
      relationTo: 'schools',
      index: true,
      saveToJWT: true,
      access: { update: ({ req }) => isSuperAdmin(req.user) },
    },
    { name: 'phone', type: 'text' },
    { name: 'qualifications', type: 'text', access: { read: ({ req, id }) => isLeadership(req.user) || String(req.user?.id) === String(id), update: manage } },
    { name: 'employmentType', type: 'select', options: ['permanent', 'contract', 'sgb-paid', 'substitute'], admin: { condition: (d) => d?.roles?.includes('teacher') }, access: { read: ({ req, id }) => isLeadership(req.user) || String(req.user?.id) === String(id), update: manage } },
    { name: 'employmentStart', type: 'date', admin: { condition: (d) => d?.roles?.includes('teacher') }, access: { read: ({ req, id }) => isLeadership(req.user) || String(req.user?.id) === String(id), update: manage } },
    // Admin-created accounts get a temporary password and must change it at first login.
    { name: 'mustChangePassword', type: 'checkbox', defaultValue: false, access: { create: manage, update: ({ req, id }) => isLeadership(req.user) || String(req.user?.id) === String(id) } },
    { name: 'teacherId', type: 'text', admin: { condition: (d) => d?.roles?.includes('teacher') } },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'active',
      options: ['active', 'pending', 'suspended'],
      access: { create: manage, update: manage },
    },
    // MFA flag: enforced for privileged roles by the app login flow (TOTP delivery is a pending work item).
    { name: 'mfaRequired', type: 'checkbox', defaultValue: false, access: { update: ({ req }) => isSuperAdmin(req.user) } },
  ],
}
void hasSchoolRole
