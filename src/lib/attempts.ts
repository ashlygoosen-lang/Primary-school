import type { Payload } from 'payload'
import { autoMark, pct, recompute, totalAvailable, type Answers, type Marks, type Question } from '@/lib/tests'
import { notify } from '@/lib/notify'

const GRACE_MS = 30_000
const idOf = (v: unknown) => (v && typeof v === 'object' ? (v as { id: string | number }).id : (v as string | number))
type U = { id: string | number }

export class TestError extends Error {}
const fail = (m: string): never => { throw new TestError(m) }

/** Strip anything that is not a legitimate answer, whatever the client sent. */
export function sanitizeAnswers(qs: Question[], raw: unknown): Answers {
  const out: Answers = {}; const src = (raw && typeof raw === 'object' ? raw : {}) as Record<string, { choice?: unknown; bool?: unknown; text?: unknown }>
  qs.forEach((q, i) => {
    const a = src[String(i)]; if (!a) return
    if (q.type === 'mcq' && Number.isInteger(a.choice) && (a.choice as number) >= 0 && (a.choice as number) < (q.options?.length ?? 0)) out[String(i)] = { choice: a.choice as number }
    else if (q.type === 'truefalse' && (a.bool === 'true' || a.bool === 'false')) out[String(i)] = { bool: a.bool }
    else if ((q.type === 'short' || q.type === 'long') && typeof a.text === 'string') out[String(i)] = { text: a.text.slice(0, q.type === 'short' ? 500 : 8000) }
  })
  return out
}

async function learnerOf(payload: Payload, user: U) {
  const l = (await payload.find({ collection: 'learners', where: { user: { equals: user.id }, status: { equals: 'active' } }, limit: 1, depth: 0, overrideAccess: true })).docs[0]
  return l ?? fail('No active learner profile is linked to your account.')
}

/** Learner view of a test: questions WITHOUT answer keys. */
export async function learnerQuestions(payload: Payload, testId: string | number) {
  const t = await payload.findByID({ collection: 'tests', id: testId, depth: 0, overrideAccess: true })
  return (t.questions as Question[]).map((q) => ({ type: q.type, prompt: q.prompt, marks: q.marks, options: q.type === 'mcq' ? (q.options ?? []).map((o) => o.text) : undefined }))
}

export async function startAttempt(payload: Payload, user: U, testId: string | number) {
  // Reading through the access layer proves the learner's class + that the test is published.
  const test = await payload.findByID({ collection: 'tests', id: testId, user: user as never, overrideAccess: false, depth: 0 }).catch(() => null)
  if (!test) return fail('Test not found.')
  const learner = await learnerOf(payload, user)
  const existing = (await payload.find({ collection: 'test-attempts', where: { test: { equals: test.id }, learner: { equals: learner.id } }, limit: 1, depth: 0, overrideAccess: true })).docs[0]
  if (existing) return existing
  const now = Date.now()
  if (test.opensAt && now < +new Date(test.opensAt)) fail(`This test opens on ${new Date(test.opensAt).toLocaleString('en-ZA')}.`)
  if (test.closesAt && now > +new Date(test.closesAt)) fail('This test has closed.')
  let deadline: number | null = test.timeLimitMinutes ? now + test.timeLimitMinutes * 60_000 : null
  if (test.closesAt) deadline = Math.min(deadline ?? Infinity, +new Date(test.closesAt))
  return payload.create({ collection: 'test-attempts', overrideAccess: true, context: { skipAudit: true }, data: { school: idOf(test.school), test: test.id, learner: learner.id, status: 'in-progress', startedAt: new Date(now).toISOString(), deadlineAt: deadline ? new Date(deadline).toISOString() : null, answers: {} } as never })
}

async function mine(payload: Payload, user: U, testId: string | number) {
  const learner = await learnerOf(payload, user)
  const a = (await payload.find({ collection: 'test-attempts', where: { test: { equals: testId }, learner: { equals: learner.id } }, limit: 1, depth: 0, overrideAccess: true })).docs[0]
  return a ?? fail('You have not started this test.')
}
const expired = (a: { deadlineAt?: string | null }) => Boolean(a.deadlineAt && Date.now() > +new Date(a.deadlineAt) + GRACE_MS)

export async function saveAnswers(payload: Payload, user: U, testId: string | number, raw: unknown) {
  const a = await mine(payload, user, testId)
  if (a.status !== 'in-progress') return { saved: false, status: a.status }
  if (expired(a)) { await submitAttempt(payload, a.id, null, true); return { saved: false, status: 'submitted' as const, expired: true } }
  const test = await payload.findByID({ collection: 'tests', id: testId, depth: 0, overrideAccess: true })
  await payload.update({ collection: 'test-attempts', id: a.id, overrideAccess: true, context: { skipAudit: true }, data: { answers: sanitizeAnswers(test.questions as Question[], raw) } as never })
  return { saved: true, status: 'in-progress' as const }
}

export async function submitAttempt(payload: Payload, attemptId: string | number, raw: unknown | null, auto = false) {
  const a = await payload.findByID({ collection: 'test-attempts', id: attemptId, depth: 0, overrideAccess: true })
  if (a.status !== 'in-progress') return a
  const test = await payload.findByID({ collection: 'tests', id: idOf(a.test), depth: 0, overrideAccess: true })
  const qs = test.questions as Question[]
  // answers sent after the deadline (+grace) are ignored; the last autosave counts
  const answers = raw != null && !expired(a) ? sanitizeAnswers(qs, raw) : ((a.answers ?? {}) as Answers)
  const { marks, pendingManual, total } = autoMark(qs, answers)
  const avail = totalAvailable(qs)
  const submittedAt = new Date(Math.min(Date.now(), a.deadlineAt ? +new Date(a.deadlineAt) : Infinity)).toISOString()
  const updated = await payload.update({ collection: 'test-attempts', id: a.id, overrideAccess: true, context: { skipAudit: true }, data: { answers, marks, totalMarks: total, totalAvailable: avail, percentage: pct(total, avail), pendingManual, status: pendingManual ? 'submitted' : 'marked', submittedAt, autoSubmitted: auto } as never })
  if (!pendingManual) await finalizeMarked(payload, updated, test)
  return updated
}

/** Lazily closes attempts whose time ran out (learner closed the tab / lost connection). */
export async function finalizeExpired(payload: Payload, testId?: string | number) {
  const open = await payload.find({ collection: 'test-attempts', overrideAccess: true, depth: 0, limit: 500, pagination: false, where: { and: [{ status: { equals: 'in-progress' } }, { deadlineAt: { less_than: new Date(Date.now() - GRACE_MS).toISOString() } }, ...(testId ? [{ test: { equals: testId } }] : [])] } })
  for (const a of open.docs) await submitAttempt(payload, a.id, null, true)
  return open.docs.length
}

export async function markManual(payload: Payload, user: U, attemptId: string | number, input: Record<string, { awarded: number; comment?: string }>) {
  const a = await payload.findByID({ collection: 'test-attempts', id: attemptId, depth: 0, overrideAccess: true })
  // authorisation = the caller can read this test through the access layer (class teachers / school leadership)
  const test = await payload.findByID({ collection: 'tests', id: idOf(a.test), user: user as never, overrideAccess: false, depth: 0 }).catch(() => null)
  const u = await payload.findByID({ collection: 'users', id: user.id, depth: 0, overrideAccess: true })
  if (!test || !u.roles?.some((r) => ['teacher', 'hod', 'principal', 'deputy-principal', 'administrator', 'super-admin'].includes(r))) return fail('You cannot mark this test.')
  if (a.status === 'in-progress') return fail('The learner has not submitted yet.')
  const qs = test.questions as Question[]; const marks = { ...((a.marks ?? {}) as Marks) }
  for (const [i, v] of Object.entries(input)) {
    const q = qs[Number(i)]; if (!q) fail('Unknown question.')
    if (marks[i]?.auto) fail(`Question ${Number(i) + 1} is marked automatically.`)
    const n = Number(v.awarded); if (!Number.isFinite(n) || n < 0 || n > q.marks) fail(`Question ${Number(i) + 1}: marks must be between 0 and ${q.marks}.`)
    marks[i] = { awarded: Math.round(n * 2) / 2, auto: false, comment: (v.comment ?? '').slice(0, 500) }
  }
  const { total, pending } = recompute(qs, marks); const avail = totalAvailable(qs)
  const updated = await payload.update({ collection: 'test-attempts', id: a.id, overrideAccess: true, context: { skipAudit: true }, data: { marks, totalMarks: total, percentage: pct(total, avail), pendingManual: pending, status: pending ? 'submitted' : 'marked' } as never })
  if (!pending && a.status !== 'marked') await finalizeMarked(payload, updated, test)
  else if (a.status === 'marked') await upsertMark(payload, updated, test) // correction after the fact
  return updated
}

async function upsertMark(payload: Payload, attempt: { learner: unknown; totalMarks?: number | null; totalAvailable?: number | null }, test: { id: string | number; title: string; subject: unknown; term: string; school?: unknown }) {
  const subject = await payload.findByID({ collection: 'subjects', id: idOf(test.subject), depth: 0, overrideAccess: true })
  const ex = (await payload.find({ collection: 'assessments', where: { test: { equals: test.id }, learner: { equals: idOf(attempt.learner) } }, limit: 1, depth: 0, overrideAccess: true })).docs[0]
  const data = { title: test.title, learner: idOf(attempt.learner), subject: subject.name, term: test.term, score: attempt.totalMarks ?? 0, total: attempt.totalAvailable ?? 1, school: idOf(test.school), test: test.id }
  if (ex) await payload.update({ collection: 'assessments', id: ex.id, overrideAccess: true, data: data as never, context: { skipAudit: true } })
  else await payload.create({ collection: 'assessments', overrideAccess: true, data: data as never, context: { skipAudit: true } })
}

/** A fully-marked attempt feeds the marks book (→ term reports) and tells the learner + guardians. */
async function finalizeMarked(payload: Payload, attempt: { id: string | number; learner: unknown; totalMarks?: number | null; totalAvailable?: number | null }, test: { id: string | number; title: string; subject: unknown; term: string; school?: unknown; kind?: string | null }) {
  await upsertMark(payload, attempt, test)
  const l = await payload.findByID({ collection: 'learners', id: idOf(attempt.learner), depth: 0, overrideAccess: true })
  const rec = [...((l.guardians ?? []) as unknown[]), l.user].filter(Boolean).map(idOf) as (string | number)[]
  await notify(payload, { school: idOf(test.school), recipients: rec, type: 'result', title: `Result: ${test.title}`, body: `${l.fullName}: ${attempt.totalMarks}/${attempt.totalAvailable}`, link: `/portal/tests/${test.id}` })
}
