import 'server-only'
import { redirect } from 'next/navigation'
import { appAuth } from '@/lib/app-auth'
import { getPayloadClient } from '@/lib/payload'

export type PortalRole = 'super-admin' | 'leadership' | 'hod' | 'teacher' | 'parent' | 'learner'

export const toId = (v: FormDataEntryValue | string | null | undefined): string | number => {
  const s = String(v ?? '')
  return /^\d+$/.test(s) ? Number(s) : s
}
export const idOf = (v: unknown): string | number | undefined =>
  v && typeof v === 'object' ? (v as { id: string | number }).id : (v as string | number | undefined)

export function roleOf(roles: string[] | null | undefined): PortalRole {
  const r = roles ?? []
  if (r.includes('super-admin')) return 'super-admin'
  if (r.some((x) => ['principal', 'deputy-principal', 'administrator'].includes(x))) return 'leadership'
  if (r.includes('hod')) return 'hod'
  if (r.includes('teacher')) return 'teacher'
  if (r.includes('learner')) return 'learner'
  return 'parent'
}

export async function getPortal() {
  const user = await appAuth.currentUser()
  if (!user) redirect('/login')
  const payload = await getPayloadClient()
  const role = roleOf(user.roles as string[])
  return { payload, user: user as never, profile: user, role, pending: (user as { status?: string }).status === 'pending' }
}

export const navByRole: Record<PortalRole, [string, string][]> = {
  'super-admin': [['dashboard', 'Dashboard'], ['schools', 'Schools'], ['learners', 'Learners'], ['teachers', 'Teachers'], ['parents', 'Parents'], ['grades-classes', 'Grades & Classes'], ['live', 'Live Lessons'], ['lessons', 'Recorded Lessons'], ['assignments', 'Assignments'], ['notifications', 'Notifications'], ['audit', 'Audit log']],
  leadership: [['dashboard', 'Dashboard'], ['learners', 'Learners'], ['teachers', 'Teachers'], ['parents', 'Parents'], ['grades-classes', 'Grades & Classes'], ['attendance', 'Attendance'], ['live', 'Live Supervision'], ['lessons', 'Recorded Lessons'], ['assignments', 'Assignments'], ['tests', 'Online Tests'], ['reports', 'Reports'], ['calendar', 'Calendar'], ['notifications', 'Notifications'], ['audit', 'Audit log']],
  hod: [['dashboard', 'Dashboard'], ['learners', 'Learners'], ['grades-classes', 'Grades & Classes'], ['attendance', 'Attendance'], ['live', 'Live Supervision'], ['lessons', 'Recorded Lessons'], ['assignments', 'Assignments'], ['tests', 'Online Tests'], ['reports', 'Reports'], ['notifications', 'Notifications']],
  teacher: [['dashboard', 'Dashboard'], ['my-classes', 'My Classes'], ['learners', 'My Learners'], ['live', 'Live Teaching'], ['lessons', 'Recorded Lessons'], ['attendance', 'Attendance'], ['assignments', 'Homework & Assignments'], ['tests', 'Online Tests'], ['marks', 'Marks Book'], ['reports', 'Term Reports'], ['notifications', 'Notifications']],
  parent: [['dashboard', 'Dashboard'], ['learners', 'My Children'], ['live', 'Live Lesson Schedule'], ['lessons', 'Lesson Progress'], ['attendance', 'Attendance'], ['assignments', 'Homework & Assignments'], ['results', 'Results & Reports'], ['notifications', 'Notifications']],
  learner: [['dashboard', 'Dashboard'], ['live', 'Live Lessons'], ['lessons', 'Recorded Lessons'], ['assignments', 'Homework & Assignments'], ['tests', 'Online Tests'], ['results', 'Academic Results'], ['attendance', 'My Attendance'], ['notifications', 'Notifications']],
}

export type AssignmentStatus = 'not-started' | 'in-progress' | 'submitted' | 'under-review' | 'marked' | 'overdue'
export function deriveStatus(dueDate: string, submission?: { status?: string | null } | null): AssignmentStatus {
  const overdue = new Date(dueDate).getTime() < Date.now()
  const s = submission?.status
  if (s === 'marked' || s === 'under-review' || s === 'submitted') return s
  return overdue ? 'overdue' : s === 'in-progress' ? 'in-progress' : 'not-started'
}
export const statusLabel: Record<AssignmentStatus, string> = {
  'not-started': 'Not started', 'in-progress': 'In progress', submitted: 'Submitted', 'under-review': 'Under review', marked: 'Marked', overdue: 'Overdue',
}
