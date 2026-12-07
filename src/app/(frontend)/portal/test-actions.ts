'use server'

import { redirect } from 'next/navigation'
import type { FormState } from './_components/ActionForm'
import { getPortal, idOf, toId } from '@/lib/portal'
import { markManual, startAttempt, TestError } from '@/lib/attempts'
import { generateReport } from '@/lib/reports'
import type { Question } from '@/lib/tests'

const str = (f: FormData, k: string) => (typeof f.get(k) === 'string' ? (f.get(k) as string).trim() : '')
const msg = (e: unknown) => (e instanceof Error ? e.message : 'Something went wrong.').replace(/^The following fields? (is|are) invalid: /, 'Invalid: ')
const isRedirect = (e: unknown) => (e as { digest?: string }).digest?.startsWith('NEXT_REDIRECT')
const dateOrNull = (s: string) => (s ? new Date(s).toISOString() : null)

export async function createTest(_: FormState, fd: FormData): Promise<FormState> {
  let id: string | number
  try {
    const { payload, user, role } = await getPortal(); if (role !== 'teacher' && role !== 'leadership') throw new Error('Only teachers and school management create tests.')
    const [classId, subjectId] = str(fd, 'target').split(':'); if (!classId || !subjectId) throw new Error('Choose a class and subject.')
    let questions: Question[]; try { questions = JSON.parse(str(fd, 'questions')) } catch { throw new Error('The questions could not be read.') }
    const doc = await payload.create({ collection: 'tests', user, overrideAccess: false, data: { title: str(fd, 'title'), kind: str(fd, 'kind') as never, instructions: str(fd, 'instructions'), class: toId(classId), subject: toId(subjectId), term: str(fd, 'term') as never, timeLimitMinutes: str(fd, 'timeLimit') ? Number(str(fd, 'timeLimit')) : null, opensAt: dateOrNull(str(fd, 'opensAt')), closesAt: dateOrNull(str(fd, 'closesAt')), showAnswers: Boolean(fd.get('showAnswers')), status: fd.get('publish') ? 'published' : 'draft', questions } as never })
    id = doc.id
  } catch (e) { return { error: msg(e) } }
  redirect(`/portal/tests/${id}`)
}

export async function setTestStatus(fd: FormData) {
  const id = str(fd, 'id'); let note = ''
  try { const { payload, user } = await getPortal(); const mode = str(fd, 'mode'); await payload.update({ collection: 'tests', id: toId(id), user, overrideAccess: false, data: { status: mode === 'publish' ? 'published' : mode === 'archive' ? 'archived' : 'draft' } as never }); note = `ok=${encodeURIComponent(mode === 'publish' ? 'Published. Learners and parents have been notified.' : 'Updated.')}` }
  catch (e) { if (isRedirect(e)) throw e; note = `error=${encodeURIComponent(msg(e))}` }
  redirect(`/portal/tests/${id}?${note}`)
}

export async function startTest(fd: FormData) {
  const id = str(fd, 'id'); let note = ''
  try { const { payload, user } = await getPortal(); await startAttempt(payload, user as never, toId(id)) }
  catch (e) { if (isRedirect(e)) throw e; note = `?error=${encodeURIComponent(e instanceof TestError ? e.message : 'Could not start the test.')}` }
  redirect(`/portal/tests/${id}${note}`)
}

export async function markAttemptAction(fd: FormData) {
  const test = str(fd, 'test'); let note = ''
  try {
    const { payload, user } = await getPortal(); const input: Record<string, { awarded: number; comment?: string }> = {}
    for (const [k, v] of fd.entries()) { const m = /^m-(\d+)$/.exec(k); if (m && String(v).trim() !== '') input[m[1]] = { awarded: Number(v), comment: str(fd, `c-${m[1]}`) } }
    await markManual(payload, user as never, toId(str(fd, 'attempt')), input); note = 'ok=Saved'
  } catch (e) { if (isRedirect(e)) throw e; note = `error=${encodeURIComponent(e instanceof TestError ? e.message : msg(e))}` }
  redirect(`/portal/tests/${test}/results?${note}`)
}

/** Marks book: one assessment (e.g. a class test written on paper) for a whole class. */
export async function captureMarks(_: FormState, fd: FormData): Promise<FormState> {
  try {
    const { payload, user, role } = await getPortal(); if (role !== 'teacher' && role !== 'leadership') throw new Error('Not allowed.')
    const [classId, subjectId] = str(fd, 'target').split(':'); const total = Number(str(fd, 'total')); if (!(total > 0)) throw new Error('Enter the total marks.')
    const subject = await payload.findByID({ collection: 'subjects', id: toId(subjectId), user, overrideAccess: false, depth: 0 })
    const learners = await payload.find({ collection: 'learners', user, overrideAccess: false, where: { class: { equals: toId(classId) }, status: { equals: 'active' } }, depth: 0, limit: 200, pagination: false })
    let n = 0
    for (const l of learners.docs) {
      const raw = str(fd, `s-${l.id}`); if (raw === '') continue
      const score = Number(raw); if (!Number.isFinite(score) || score < 0 || score > total) throw new Error(`${l.fullName}: the mark must be between 0 and ${total}.`)
      await payload.create({ collection: 'assessments', user, overrideAccess: false, data: { title: str(fd, 'title'), learner: l.id, subject: subject.name, term: str(fd, 'term') as never, score, total } as never }); n++
    }
    if (!n) throw new Error('Enter at least one mark.')
    return { ok: `Saved ${n} marks for “${str(fd, 'title')}”.` }
  } catch (e) { return { error: msg(e) } }
}

export async function generateReports(_: FormState, fd: FormData): Promise<FormState> {
  try {
    const { payload, user, role } = await getPortal(); if (role !== 'teacher' && role !== 'leadership') throw new Error('Not allowed.')
    const term = str(fd, 'term'); const learners = await payload.find({ collection: 'learners', user, overrideAccess: false, where: { class: { equals: toId(str(fd, 'class')) }, status: { equals: 'active' } }, depth: 0, limit: 200, pagination: false })
    let made = 0, skipped = 0; for (const l of learners.docs) { const r = await generateReport(payload, user, l as never, term); r.skipped ? skipped++ : made++ }
    return { ok: `Generated or refreshed ${made} draft report(s)${skipped ? `; ${skipped} already published were left untouched` : ''}.` }
  } catch (e) { return { error: msg(e) } }
}

export async function saveReportComments(_: FormState, fd: FormData): Promise<FormState> {
  try {
    const { payload, user } = await getPortal(); const r = await payload.findByID({ collection: 'term-reports', id: toId(str(fd, 'id')), user, overrideAccess: false, depth: 0 })
    const subjects = (r.subjects ?? []).map((s, i) => ({ ...s, comment: str(fd, `sc-${i}`).slice(0, 300) }))
    await payload.update({ collection: 'term-reports', id: r.id, user, overrideAccess: false, data: { subjects, overallComment: str(fd, 'overall').slice(0, 1000) } as never })
    return { ok: 'Comments saved.' }
  } catch (e) { return { error: msg(e) } }
}

export async function publishReports(_: FormState, fd: FormData): Promise<FormState> {
  try {
    const { payload, user, role } = await getPortal(); if (role !== 'leadership' && role !== 'super-admin') throw new Error('Only school management can publish reports.')
    const drafts = await payload.find({ collection: 'term-reports', user, overrideAccess: false, depth: 0, limit: 300, pagination: false, where: { and: [{ status: { equals: 'draft' } }, { term: { equals: str(fd, 'term') } }, { 'learner.class': { equals: toId(str(fd, 'class')) } }] } })
    for (const d of drafts.docs) await payload.update({ collection: 'term-reports', id: d.id, user, overrideAccess: false, data: { status: 'published' } as never })
    return { ok: `Published ${drafts.docs.length} report(s). Learners and parents have been notified.` }
  } catch (e) { return { error: msg(e) } }
}
void idOf
