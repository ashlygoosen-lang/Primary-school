// @ts-nocheck
/** Access-control & workflow tests against the real database (Local API, overrideAccess:false). */
import { getPayload } from 'payload'
import config from '@payload-config'

const payload = await getPayload({ config: await config })
let pass = 0, fail = 0
const ok = (name: string, cond: boolean, extra = '') => { cond ? pass++ : fail++; console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${cond ? '' : '  ' + extra}`) }
const rejects = async (name: string, fn: () => Promise<unknown>) => { try { await fn(); ok(name, false, '(was allowed)') } catch { ok(name, true) } }

async function as(email: string) {
  const r = await payload.find({ collection: 'users', where: { email: { equals: email } }, limit: 1, depth: 1, overrideAccess: true })
  return { ...r.docs[0], collection: 'users' } as any // eslint-disable-line
}
const find = (collection: string, user: unknown, where: object = {}) =>
  payload.find({ collection: collection as never, user: user as never, overrideAccess: false, where: where as never, limit: 100, depth: 0 })

const sa = await as('superadmin@platform.test'), pr = await as('principal@prestwich.test'), prOther = await as('principal@other.test')
const t4a = await as('teacher.4a@prestwich.test'), t4b = await as('teacher.4b@prestwich.test')
const parentA = await as('parent.a@family.test'), parentB = await as('parent.b@family.test')
const lA = await as('learner.a@prestwich.test'), lB = await as('learner.b@prestwich.test')

const classes = await payload.find({ collection: 'classes', limit: 100, depth: 0, overrideAccess: false })
ok('16 classes exist (8 grades x A/B)', classes.totalDocs === 16, String(classes.totalDocs))
ok('only streams A and B', classes.docs.every((c) => ['A', 'B'].includes(c.stream as string)))

// ---- tenant isolation
ok('principal sees own-school learners (2)', (await find('learners', pr)).totalDocs === 2)
ok('other-school principal sees 0 learners', (await find('learners', prOther)).totalDocs === 0)
ok('super admin sees all learners', (await find('learners', sa)).totalDocs === 2)
ok('other-school principal cannot see Prestwich school record', (await find('schools', prOther)).docs.every((s) => s.slug !== 'prestwich-street-primary'))
ok('other-school principal sees 0 subjects', (await find('subjects', prOther)).totalDocs === 0)
const cls4a = classes.docs.find((c) => c.name === 'Grade 4 A')!
const grade4 = typeof cls4a.grade === 'object' ? (cls4a.grade as { id: number }).id : cls4a.grade
await rejects('other-school principal cannot register a learner into Prestwich class', () => payload.create({ collection: 'learners', user: prOther, overrideAccess: false, data: { fullName: 'X', admissionNumber: 'HACK-1', dateOfBirth: '2017-01-01', admissionDate: '2027-01-01', grade: grade4 as number, class: cls4a.id as number, guardians: [parentA.id] } as never }))

// ---- teacher scoping
const t4aLearners = await find('learners', t4a)
ok('teacher 4A sees only their class learner (1)', t4aLearners.totalDocs === 1 && t4aLearners.docs[0].admissionNumber === 'PSP-2701')
ok('teacher 4B cannot read 4A learner', (await find('learners', t4b, { admissionNumber: { equals: 'PSP-2701' } })).totalDocs === 0)
const subjects = await find('subjects', t4a)
const maths = subjects.docs.find((s) => s.name === 'Mathematics')!
const cls4b = classes.docs.find((c) => c.name === 'Grade 4 B')!
await rejects('teacher 4A cannot set work for class 4B', () => payload.create({ collection: 'assignments', user: t4a, overrideAccess: false, data: { title: 'Sneaky', class: cls4b.id, subject: maths.id, dueDate: '2027-03-01T00:00:00.000Z', school: pr.school?.id ?? pr.school } as never }))
await rejects('teacher cannot register learners', () => payload.create({ collection: 'learners', user: t4a, overrideAccess: false, data: { fullName: 'Y', admissionNumber: 'T-1', dateOfBirth: '2017-01-01', admissionDate: '2027-01-01', grade: grade4, class: cls4a.id, guardians: [parentA.id] } as never }))

// ---- parent / learner scoping
const pA = await find('learners', parentA)
ok('parent A sees only own child', pA.totalDocs === 1 && pA.docs[0].admissionNumber === 'PSP-2701')
ok('parent A cannot read other child by query', (await find('learners', parentA, { admissionNumber: { equals: 'PSP-2702' } })).totalDocs === 0)
ok('learner A sees only own record', (await find('learners', lA)).totalDocs === 1)
ok('learner B cannot see learner A', (await find('learners', lB, { admissionNumber: { equals: 'PSP-2701' } })).totalDocs === 0)
ok('parent sees assignment of child class', (await find('assignments', parentA)).totalDocs === 1)
ok('parent B does NOT see 4A assignment', (await find('assignments', parentB)).totalDocs === 0)
ok('learner B does NOT see 4A assignment', (await find('assignments', lB)).totalDocs === 0)
const medical = await payload.find({ collection: 'learners', user: parentA, overrideAccess: false, limit: 1, depth: 0 })
ok('parent cannot read medicalNotes field', !('medicalNotes' in (medical.docs[0] as object)))

// ---- registration / privilege escalation
const reg = await payload.create({ collection: 'users', overrideAccess: false, data: { email: `evil${Date.now()}@x.test`, fullName: 'Evil Mallory', password: 'Sup3r-secret-pw!', roles: ['super-admin'], status: 'active' } as never })
ok('anonymous sign-up cannot become super-admin', JSON.stringify(reg.roles) === '["parent"]', JSON.stringify(reg.roles))
ok('anonymous sign-up is pending verification', reg.status === 'pending', String(reg.status))
const pendingUser = { ...reg, collection: 'users' }
await rejects('pending (unverified) parent is denied all learner data', () => find('learners', pendingUser))
await rejects('principal cannot grant super-admin', () => payload.create({ collection: 'users', user: pr, overrideAccess: false, data: { email: `esc${Date.now()}@x.test`, fullName: 'Escalate', password: 'Sup3r-secret-pw!', roles: ['super-admin'] } as never }))
await rejects('principal cannot create user in another school', () => payload.create({ collection: 'users', user: pr, overrideAccess: false, data: { email: `xs${Date.now()}@x.test`, fullName: 'XS', password: 'Sup3r-secret-pw!', roles: ['teacher'], school: 2 } as never }))

// ---- assignment → submission → marking → notification
const asg = (await find('assignments', t4a)).docs[0]
const learnerA = (await find('learners', lA)).docs[0], learnerB = (await find('learners', lB)).docs[0]
await rejects('learner B cannot submit as learner A', () => payload.create({ collection: 'submissions', user: lB, overrideAccess: false, data: { assignment: asg.id, learner: learnerA.id, answerText: 'cheat', status: 'submitted' } as never }))
const sub = await payload.create({ collection: 'submissions', user: lA, overrideAccess: false, data: { assignment: asg.id, learner: learnerA.id, answerText: '1/2 + 1/4 = 3/4', status: 'submitted' } as never })
ok('learner A can submit own work', sub.status === 'submitted' && Boolean(sub.submittedAt))
await rejects('duplicate submission refused', () => payload.create({ collection: 'submissions', user: lA, overrideAccess: false, data: { assignment: asg.id, learner: learnerA.id, answerText: 'again' } as never }))
ok('learner B cannot see A submission', (await find('submissions', lB)).totalDocs === 0)
ok('parent B cannot see A submission', (await find('submissions', parentB)).totalDocs === 0)
ok('teacher 4B cannot see A submission', (await find('submissions', t4b)).totalDocs === 0)
ok('teacher 4A sees submission', (await find('submissions', t4a)).totalDocs === 1)
const marked = await payload.update({ collection: 'submissions', id: sub.id, user: t4a, overrideAccess: false, data: { mark: 9, feedback: 'Well done' } as never })
ok('teacher marks submission → status marked', marked.status === 'marked' && marked.mark === 9)
const stillMark = await payload.update({ collection: 'submissions', id: sub.id, user: lA, overrideAccess: false, data: { mark: 10 } as never }).catch(() => null)
ok('learner cannot change mark after marking', !stillMark || stillMark.mark === 9)
ok('parent A notified of result', (await find('notifications', parentA, { type: { equals: 'result' } })).totalDocs >= 1)
ok('parent B has no foreign notifications', (await find('notifications', parentB, { type: { equals: 'result' } })).totalDocs === 0)

// ---- attendance
const today = new Date().toISOString()
const att = await payload.create({ collection: 'attendance', user: t4a, overrideAccess: false, data: { date: today, learner: learnerA.id, class: cls4a.id, status: 'absent' } as never })
ok('teacher captures attendance', att.status === 'absent')
await rejects('duplicate attendance same day refused', () => payload.create({ collection: 'attendance', user: t4a, overrideAccess: false, data: { date: today, learner: learnerA.id, class: cls4a.id, status: 'present' } as never }))
await rejects('teacher 4A cannot capture attendance for class 4B', () => payload.create({ collection: 'attendance', user: t4a, overrideAccess: false, data: { date: today, learner: learnerB.id, class: cls4b.id, status: 'present' } as never }))
ok('parent A notified of absence', (await find('notifications', parentA, { type: { equals: 'absence' } })).totalDocs === 1)
ok('parent A sees child attendance', (await find('attendance', parentA)).totalDocs === 1)
ok('parent B cannot see A attendance', (await find('attendance', parentB)).totalDocs === 0)

// ---- audit
ok('audit rows written', (await payload.find({ collection: 'audit-logs', overrideAccess: true, limit: 1 })).totalDocs > 0)
await rejects('teacher cannot read audit logs', () => find('audit-logs', t4a))
ok('principal reads audit logs of own school', (await find('audit-logs', pr)).totalDocs > 0)
ok('other-school principal sees no Prestwich audit logs', (await find('audit-logs', prOther)).docs.every((l) => String(typeof l.school === 'object' ? (l.school as { id: number }).id : l.school) !== '1'))
await rejects('audit logs cannot be deleted even by super admin', async () => { const a = await payload.find({ collection: 'audit-logs', limit: 1, overrideAccess: true }); await payload.delete({ collection: 'audit-logs', id: a.docs[0].id, user: sa, overrideAccess: false }) })

// ---- documents + public data
const doc = await payload.create({ collection: 'protected-documents', user: pr, overrideAccess: false, data: { title: 'Confidential report', category: 'report', owner: pr.id } as never, file: { data: Buffer.from('confidential'), mimetype: 'text/plain', name: 'r.txt', size: 12 } as never })
ok('other learner cannot read a protected document', (await find('protected-documents', lB)).totalDocs === 0)
ok('teacher cannot read leadership document', (await find('protected-documents', t4a)).totalDocs === 0)
void doc
await payload.create({ collection: 'staff', overrideAccess: true, data: { fullName: 'Hidden Contact', position: 'teacher', email: 'private@school.test', phone: '0820000000', showContactDetails: false } as never })
const pub = await payload.find({ collection: 'staff', overrideAccess: false, where: { fullName: { equals: 'Hidden Contact' } }, limit: 1 })
ok('public staff listing hides email/phone unless opted in', !('email' in (pub.docs[0] as object)) && !('phone' in (pub.docs[0] as object)), JSON.stringify(pub.docs[0]))
await rejects('anonymous cannot read admissions', () => payload.find({ collection: 'admissions', overrideAccess: false }))
await rejects('anonymous cannot read learners', () => payload.find({ collection: 'learners', overrideAccess: false }))


// ---- recorded lessons: approval, publishing, visibility
{
  const subj = (await find('subjects', t4a)).docs.find((x) => x.name === 'Mathematics')!
  const mk = (extra = {}) => payload.create({ collection: 'lessons', user: t4a, overrideAccess: false, data: { title: 'Lesson X', subject: subj.id, classes: [cls4a.id], ...extra } as never })
  await rejects('teacher cannot create a lesson for a class they do not teach', () => payload.create({ collection: 'lessons', user: t4a, overrideAccess: false, data: { title: 'Nope', subject: subj.id, classes: [cls4b.id] } as never }))
  const les = await mk()
  ok('new lesson starts draft / pending / unpublished', les.status === 'draft' && les.approvalStatus === 'pending' && les.publishStatus === 'unpublished')
  const tryStatus = await payload.update({ collection: 'lessons', id: les.id, user: t4a, overrideAccess: false, data: { status: 'ready', approvalStatus: 'approved' } as never })
  ok('teacher cannot self-approve or fake "ready"', tryStatus.status === 'draft' && tryStatus.approvalStatus === 'pending', JSON.stringify([tryStatus.status, tryStatus.approvalStatus]))
  await payload.update({ collection: 'lessons', id: les.id, overrideAccess: true, data: { status: 'ready', hlsPrefix: 'secret/prefix', videoKey: 'secret/video.mp4', thumbnailKey: 'secret/t.jpg', durationSeconds: 60 } as never, context: { skipLessonNotify: true } })
  await rejects('cannot publish before management approval', () => payload.update({ collection: 'lessons', id: les.id, user: t4a, overrideAccess: false, data: { publishStatus: 'published' } as never }))
  ok('unapproved lesson invisible to the class learner', (await find('lessons', lA)).totalDocs === 0)
  ok('another teacher cannot see my lesson', (await find('lessons', t4b)).totalDocs === 0)
  ok('other-school principal cannot see the lesson', (await find('lessons', prOther)).totalDocs === 0)
  ok('principal sees it for review', (await find('lessons', pr)).totalDocs === 1)
  await rejects('teacher cannot approve (field access)', async () => { const r = await payload.update({ collection: 'lessons', id: les.id, user: t4a, overrideAccess: false, data: { approvalStatus: 'approved' } as never }); if (r.approvalStatus !== 'approved') throw new Error('unchanged') })
  const appd = await payload.update({ collection: 'lessons', id: les.id, user: pr, overrideAccess: false, data: { approvalStatus: 'approved', reviewNote: 'Good' } as never, context: { skipLessonNotify: true } })
  ok('principal approves; reviewer + time recorded', appd.approvalStatus === 'approved' && Boolean(appd.reviewedAt))
  ok('approved but unpublished is still invisible to learners', (await find('lessons', lA)).totalDocs === 0)
  const pub = await payload.update({ collection: 'lessons', id: les.id, user: t4a, overrideAccess: false, data: { publishStatus: 'published' } as never })
  ok('teacher can publish once approved', pub.publishStatus === 'published')
  ok('learner A (class 4A) sees published lesson', (await find('lessons', lA)).totalDocs === 1)
  ok('learner B (class 4B) does not', (await find('lessons', lB)).totalDocs === 0)
  ok('parent A can see the lesson listing for progress', (await find('lessons', parentA)).totalDocs === 1)
  ok('parent B cannot', (await find('lessons', parentB)).totalDocs === 0)
  const seen = (await find('lessons', lA)).docs[0] as Record<string, unknown>
  ok('storage keys never leave the server (videoKey/hlsPrefix/thumbnailKey)', !('videoKey' in seen) && !('hlsPrefix' in seen) && !('thumbnailKey' in seen), Object.keys(seen).join(','))
  ok('learner was notified of the new lesson', (await find('notifications', lA, { type: { equals: 'lesson' } })).docs.some((n) => String(n.title).includes('New recorded lesson')))
  ok('parent was notified of the new lesson', (await find('notifications', parentA, { type: { equals: 'lesson' } })).totalDocs >= 1)
  await payload.update({ collection: 'lessons', id: les.id, user: t4a, overrideAccess: false, data: { publishAt: new Date(Date.now() + 86400000).toISOString() } as never })
  ok('scheduled for the future → hidden from learners', (await find('lessons', lA)).totalDocs === 0)
  await payload.update({ collection: 'lessons', id: les.id, overrideAccess: true, data: { publishAt: new Date(Date.now() - 1000).toISOString() } as never, context: { skipLessonNotify: true } })
  ok('schedule time reached → visible', (await find('lessons', lA)).totalDocs === 1)
  await payload.update({ collection: 'lessons', id: les.id, user: t4a, overrideAccess: false, data: { publishStatus: 'archived' } as never })
  ok('archived → hidden from learners', (await find('lessons', lA)).totalDocs === 0)
  await rejects('progress rows cannot be created through the API', () => payload.create({ collection: 'lesson-progress', user: lA, overrideAccess: false, data: { lesson: les.id, learner: learnerA.id, percent: 100 } as never }))
  await payload.update({ collection: 'lessons', id: les.id, user: t4a, overrideAccess: false, data: { publishStatus: 'unpublished' } as never })
  await payload.delete({ collection: 'lessons', id: les.id, user: t4a, overrideAccess: false })
  ok('teacher can delete an unpublished lesson', (await find('lessons', t4a)).totalDocs === 0)
}

// ---- online tests: secrecy of answer keys, timing, marking
{
  const { startAttempt, saveAnswers, submitAttempt, markManual, finalizeExpired, learnerQuestions, sanitizeAnswers } = await import('../src/lib/attempts')
  const subj = (await find('subjects', t4a)).docs.find((x) => x.name === 'Mathematics')!
  const qs = [
    { type: 'mcq', prompt: '1/2 + 1/4 = ?', marks: 2, options: [{ text: '1/6' }, { text: '3/4' }, { text: '2/6' }], correctIndex: 1 },
    { type: 'truefalse', prompt: '2/4 equals 1/2', marks: 1, correctBool: 'true' },
    { type: 'short', prompt: '2 + 2 = ?', marks: 2, acceptedAnswers: '4\nfour' },
    { type: 'long', prompt: 'Explain equivalent fractions.', marks: 5, modelAnswer: 'Same value, different numerator/denominator' },
  ]
  const mk = (extra = {}) => payload.create({ collection: 'tests', user: t4a, overrideAccess: false, data: { title: 'Fractions test', class: cls4a.id, subject: subj.id, term: '1', questions: qs, ...extra } as never })
  await rejects('test for a class the teacher does not teach is refused', () => payload.create({ collection: 'tests', user: t4a, overrideAccess: false, data: { title: 'x', class: cls4b.id, subject: subj.id, term: '1', questions: qs } as never }))
  await rejects('MCQ without a correct option is refused', () => mk({ questions: [{ type: 'mcq', prompt: 'q', marks: 1, options: [{ text: 'a' }, { text: 'b' }] }] }))
  await rejects('publishing a test with no questions is refused', () => payload.create({ collection: 'tests', user: t4a, overrideAccess: false, data: { title: 'empty', class: cls4a.id, subject: subj.id, term: '1', status: 'published' } as never }))
  const draft = await mk()
  ok('total marks and question count computed (10 marks, 4 questions)', draft.totalMarks === 10 && draft.questionCount === 4)
  ok('draft test invisible to learners', (await find('tests', lA)).totalDocs === 0)
  const test = await payload.update({ collection: 'tests', id: draft.id, user: t4a, overrideAccess: false, data: { status: 'published' } as never })
  ok('learner A sees the published test', (await find('tests', lA)).totalDocs === 1)
  ok('learner B (other class) does not', (await find('tests', lB)).totalDocs === 0)
  const asLearner = (await find('tests', lA)).docs[0] as Record<string, unknown>
  ok('ANSWER KEYS HIDDEN: learner API read carries no question content or keys', !(asLearner.questions as unknown[] | undefined)?.length && !/correctIndex|correctBool|acceptedAnswers|modelAnswer|1\/2 \+ 1\/4/.test(JSON.stringify(asLearner)), JSON.stringify(asLearner.questions)?.slice(0, 200))
  { const pv = (await find('tests', parentA)).docs[0] as Record<string, unknown>; ok('parent API read carries no question content or keys either', !(pv.questions as unknown[] | undefined)?.length && !/correctIndex|correctBool|acceptedAnswers|modelAnswer|1\/2 \+ 1\/4/.test(JSON.stringify(pv)), JSON.stringify(pv.questions)?.slice(0, 200)) }
  ok('teacher can read questions with the keys', (await find('tests', t4a)).docs[0].questions?.[0]?.correctIndex === 1)
  const lq = JSON.stringify(await learnerQuestions(payload, test.id))
  ok('learner question payload has no correctIndex / correctBool / acceptedAnswers / modelAnswer', !/correctIndex|correctBool|acceptedAnswers|modelAnswer/.test(lq), lq.slice(0, 200))
  ok('learners notified of the new test', (await find('notifications', lA)).docs.some((n) => String(n.title).includes('New online test')))
  await rejects('learner in another class cannot start the test', () => startAttempt(payload, lB, test.id))
  await rejects('learner cannot freeze/alter the test', () => payload.update({ collection: 'tests', id: test.id, user: lA, overrideAccess: false, data: { title: 'hacked' } as never }))
  const att = await startAttempt(payload, lA, test.id)
  ok('attempt started in-progress', att.status === 'in-progress')
  ok('a second start returns the same attempt (one attempt per learner)', (await startAttempt(payload, lA, test.id)).id === att.id)
  await rejects('teacher cannot edit questions once a learner has started', () => payload.update({ collection: 'tests', id: test.id, user: t4a, overrideAccess: false, data: { questions: [{ ...qs[0], correctIndex: 0 }, ...qs.slice(1)] } as never }))
  const clean = sanitizeAnswers(qs as never, { 0: { choice: 99 }, 1: { bool: 'maybe' }, 2: { text: 'x'.repeat(2000) }, 3: { text: 'ok' }, 9: { text: 'phantom' } })
  ok('answer sanitising: invalid choice/bool dropped, text truncated, unknown question ignored', !clean['0'] && !clean['1'] && clean['2'].text!.length === 500 && clean['3'].text === 'ok' && !clean['9'])
  await saveAnswers(payload, lA, test.id, { 0: { choice: 1 } })
  const done = await submitAttempt(payload, att.id, { 0: { choice: 1 }, 1: { bool: 'true' }, 2: { text: '  FOUR ' }, 3: { text: 'They name the same amount.' } })
  ok('auto-marking: MCQ + true/false + short = 5/10, long awaits teacher', done.totalMarks === 5 && done.pendingManual === 1 && done.status === 'submitted', JSON.stringify([done.totalMarks, done.pendingManual, done.status]))
  const view = (await find('test-attempts', lA)).docs[0] as Record<string, unknown>
  ok('learner cannot see marks while awaiting teacher marking', !('marks' in view) && !('totalMarks' in view) && !('percentage' in view), Object.keys(view).join(','))
  ok('teacher sees the marks', (await find('test-attempts', t4a)).docs[0].totalMarks === 5)
  ok('other learner / other teacher cannot read the attempt', (await find('test-attempts', lB)).totalDocs === 0 && (await find('test-attempts', t4b)).totalDocs === 0)
  ok('parent B cannot read it', (await find('test-attempts', parentB)).totalDocs === 0)
  await rejects('another teacher cannot mark it', () => markManual(payload, t4b, att.id, { 3: { awarded: 4 } }))
  await rejects('a learner cannot mark it', () => markManual(payload, lA, att.id, { 3: { awarded: 5 } }))
  await rejects('marks above the question maximum are refused', () => markManual(payload, t4a, att.id, { 3: { awarded: 6 } }))
  await rejects('auto-marked questions cannot be overridden', () => markManual(payload, t4a, att.id, { 0: { awarded: 0 } }))
  const marked = await markManual(payload, t4a, att.id, { 3: { awarded: 4, comment: 'Good, add an example' } })
  ok('teacher marks the long answer → status marked, 9/10 = 90%', marked.status === 'marked' && marked.totalMarks === 9 && marked.percentage === 90, JSON.stringify([marked.status, marked.totalMarks, marked.percentage]))
  const after = (await find('test-attempts', lA)).docs[0] as Record<string, unknown>
  ok('learner now sees marks and percentage', after.totalMarks === 9 && after.percentage === 90)
  const mb = (await find('assessments', lA)).docs.find((a) => a.title === 'Fractions test')
  ok('result flows into the marks book (9/10, term 1, Mathematics)', mb && mb.score === 9 && mb.total === 10 && mb.term === '1' && mb.subject === 'Mathematics', JSON.stringify(mb))
  ok('parent A notified of the result', (await find('notifications', parentA, { type: { equals: 'result' } })).docs.some((n) => String(n.title).includes('Result: Fractions test')))
  ok('parent B cannot see the mark', (await find('assessments', parentB)).docs.every((a) => a.title !== 'Fractions test'))
  // timed test: learner walks away
  const timed = await mk({ title: 'Timed quiz', timeLimitMinutes: 5, status: 'published', questions: [{ type: 'mcq', prompt: 'q', marks: 1, options: [{ text: 'a' }, { text: 'b' }], correctIndex: 0 }] })
  const ta = await startAttempt(payload, lA, timed.id)
  ok('deadline = start + time limit (5 min)', Math.abs(+new Date(ta.deadlineAt) - +new Date(ta.startedAt) - 5 * 60000) < 1000)
  await saveAnswers(payload, lA, timed.id, { 0: { choice: 0 } })
  await payload.update({ collection: 'test-attempts', id: ta.id, overrideAccess: true, data: { deadlineAt: new Date(Date.now() - 120000).toISOString() } as never })
  const late = await saveAnswers(payload, lA, timed.id, { 0: { choice: 1 } })
  ok('autosave after the deadline closes the attempt instead', late.saved === false && late.expired === true)
  const fin = (await find('test-attempts', t4a, { test: { equals: timed.id } })).docs[0]
  ok('late answer ignored; last in-time autosave counted (1/1)', fin.totalMarks === 1 && fin.autoSubmitted === true && fin.status === 'marked', JSON.stringify([fin.totalMarks, fin.autoSubmitted, fin.status]))
  // closed / not yet open
  const future = await mk({ title: 'Future test', status: 'published', opensAt: new Date(Date.now() + 3600000).toISOString(), closesAt: new Date(Date.now() + 7200000).toISOString() })
  await rejects('cannot start before the test opens', () => startAttempt(payload, lA, future.id))
  const closed = await mk({ title: 'Closed test', status: 'published', opensAt: new Date(Date.now() - 7200000).toISOString(), closesAt: new Date(Date.now() - 3600000).toISOString() })
  await rejects('cannot start after the test closed', () => startAttempt(payload, lA, closed.id))
  // abandoned attempt gets finalised lazily
  const ab = await mk({ title: 'Abandoned', status: 'published', timeLimitMinutes: 1, questions: [{ type: 'truefalse', prompt: 'q', marks: 2, correctBool: 'true' }] })
  const aa = await startAttempt(payload, lA, ab.id); await saveAnswers(payload, lA, ab.id, { 0: { bool: 'true' } })
  await payload.update({ collection: 'test-attempts', id: aa.id, overrideAccess: true, data: { deadlineAt: new Date(Date.now() - 300000).toISOString() } as never })
  ok('abandoned attempt is finalised on the next sweep', (await finalizeExpired(payload, ab.id)) === 1 && (await find('test-attempts', t4a, { test: { equals: ab.id } })).docs[0].totalMarks === 2)
}

console.log(`\n${pass} passed, ${fail} failed`)
process.exit(fail ? 1 : 0)
