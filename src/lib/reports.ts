import type { Payload } from 'payload'
import { levelFor, TERMS_2027 } from '@/lib/tests'

const idOf = (v: unknown) => (v && typeof v === 'object' ? (v as { id: string | number }).id : (v as string | number))

/** Subject averages from the marks book + attendance for the term. Pure read; callers authorise first. */
export async function computeTerm(payload: Payload, learnerId: string | number, term: string) {
  const marks = await payload.find({ collection: 'assessments', where: { learner: { equals: learnerId }, term: { equals: term } }, limit: 500, pagination: false, depth: 0, overrideAccess: true })
  const by = new Map<string, number[]>()
  for (const m of marks.docs) { const p = m.total ? (m.score / m.total) * 100 : 0; by.set(m.subject, [...(by.get(m.subject) ?? []), p] ) }
  const subjects = [...by.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([subject, ps]) => { const avg = Math.round((ps.reduce((a, b) => a + b, 0) / ps.length) * 10) / 10; const lv = levelFor(avg); return { subject, percentage: avg, level: lv.level, descriptor: lv.label, assessmentCount: ps.length } })
  const overall = subjects.length ? Math.round((subjects.reduce((a, s) => a + s.percentage, 0) / subjects.length) * 10) / 10 : 0
  const [from, to] = TERMS_2027[term]
  const att = await payload.find({ collection: 'attendance', where: { and: [{ learner: { equals: learnerId } }, { date: { greater_than_equal: `${from}T00:00:00.000Z` } }, { date: { less_than_equal: `${to}T23:59:59.999Z` } }] }, limit: 1000, pagination: false, depth: 0, overrideAccess: true })
  const attendance = { present: 0, absent: 0, late: 0, excused: 0 }
  for (const a of att.docs) attendance[a.status as keyof typeof attendance]++
  return { subjects, overall, attendance }
}

/** Create or refresh a DRAFT report; teacher comments already written are kept. Published reports are never touched. */
export async function generateReport(payload: Payload, user: unknown, learner: { id: string | number; school?: unknown }, term: string) {
  const c = await computeTerm(payload, learner.id, term)
  const ex = (await payload.find({ collection: 'term-reports', where: { learner: { equals: learner.id }, term: { equals: term }, year: { equals: 2027 } }, limit: 1, depth: 0, overrideAccess: true })).docs[0]
  if (ex?.status === 'published') return { id: ex.id, skipped: true as const }
  const old = new Map((ex?.subjects ?? []).map((s) => [s.subject, s.comment]))
  const data = { learner: learner.id, term, year: 2027, school: idOf(learner.school), subjects: c.subjects.map((s) => ({ ...s, comment: old.get(s.subject) ?? '' })), overallPercentage: c.overall, attendance: c.attendance, generatedAt: new Date().toISOString() }
  if (ex) await payload.update({ collection: 'term-reports', id: ex.id, user: user as never, overrideAccess: false, data: data as never })
  else return { id: (await payload.create({ collection: 'term-reports', user: user as never, overrideAccess: false, data: data as never })).id, skipped: false as const }
  return { id: ex.id, skipped: false as const }
}
