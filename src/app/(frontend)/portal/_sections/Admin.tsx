import { idOf } from '@/lib/portal'
import { ActionForm } from '../_components/ActionForm'
import { addSubject, allocateTeacher, changePassword, registerLearner, registerTeacher, removeAllocation, resetPassword, transferLearner, verifyParent } from '../admin-actions'
import { Card, inputCls, Page, Pill, Table } from '../_ui'
import type { Ctx } from './types'

const nm = (v: unknown) => (v && typeof v === 'object' ? ((v as { name?: string; fullName?: string }).name ?? (v as { fullName?: string }).fullName ?? '') : '')
const L = ({ t, children }: { t: string; children: React.ReactNode }) => <label className="text-sm font-bold">{t}{children}</label>
const grid = 'grid gap-4 sm:grid-cols-2'

export async function SchoolPicker({ payload, user, role }: Pick<Ctx, 'payload' | 'user' | 'role'>) {
  if (role !== 'super-admin') return null
  const schools = await payload.find({ collection: 'schools', user, overrideAccess: false, depth: 0, limit: 100 })
  return <L t="School"><select className={inputCls} name="school" required>{schools.docs.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></L>
}

export async function RegisterLearnerCard({ payload, user }: Pick<Ctx, 'payload' | 'user'>) {
  const classes = await payload.find({ collection: 'classes', user, overrideAccess: false, depth: 0, limit: 100, sort: 'name' })
  return <Card className="mb-6" title="Register a learner">
    <ActionForm action={registerLearner} className={grid} submit="Register learner">
      <L t="Full name"><input className={inputCls} name="fullName" required /></L>
      <L t="Admission number"><input className={inputCls} name="admissionNumber" required /></L>
      <L t="Date of birth"><input className={inputCls} name="dateOfBirth" required type="date" /></L>
      <L t="Admission date"><input className={inputCls} name="admissionDate" type="date" /></L>
      <L t="Class (grade is set from the class)"><select className={inputCls} name="class" required>{classes.docs.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></L>
      <L t="Learner login e-mail (optional)"><input className={inputCls} name="learnerEmail" type="email" /></L>
      <L t="Parent / guardian name"><input className={inputCls} name="guardianName" /></L>
      <L t="Parent / guardian e-mail"><input className={inputCls} name="guardianEmail" type="email" /></L>
      <p className="text-xs text-[#637789] sm:col-span-2">A new guardian e-mail creates a verified parent account with a temporary password. If the guardian already self-registered, they stay unverified until you confirm them on the Parents page.</p>
    </ActionForm>
  </Card>
}

export async function TransferCell({ payload, user, learner, classes }: { payload?: never; user?: never; learner: { id: string | number; status?: string | null; class?: unknown }; classes: { id: string | number; name: string }[] }) {
  return <ActionForm action={transferLearner} className="flex flex-wrap items-center gap-2" resetOnSuccess={false} submit="Save">
    <input name="id" type="hidden" value={String(learner.id)} />
    <select aria-label="Class" className="rounded-lg border border-slate-200 px-2 py-1 text-xs" defaultValue={String(idOf(learner.class))} name="class">{classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
    <select aria-label="Status" className="rounded-lg border border-slate-200 px-2 py-1 text-xs" defaultValue={learner.status ?? 'active'} name="status">{['active', 'transferred', 'withdrawn', 'graduated'].map((s) => <option key={s}>{s}</option>)}</select>
  </ActionForm>
}

export async function Teachers(ctx: Ctx) {
  const { payload, user, role } = ctx
  const [teachers, classes, subjects, allocs] = await Promise.all([
    payload.find({ collection: 'users', user, overrideAccess: false, depth: 0, limit: 200, sort: 'fullName', where: { roles: { in: ['teacher', 'hod'] } } }),
    payload.find({ collection: 'classes', user, overrideAccess: false, depth: 0, limit: 100, sort: 'name' }),
    payload.find({ collection: 'subjects', user, overrideAccess: false, depth: 0, limit: 100, sort: 'name' }),
    payload.find({ collection: 'teacher-assignments', user, overrideAccess: false, depth: 1, limit: 500 }),
  ])
  const by = new Map<string, string[]>()
  for (const a of allocs.docs) { const k = String(idOf(a.teacher)); by.set(k, [...(by.get(k) ?? []), `${nm(a.class)} – ${nm(a.subject)}`]) }
  const picker = await SchoolPicker(ctx)
  return <Page kicker={`${teachers.totalDocs} staff`} title="Teachers" subtitle="Register teachers, allocate them to classes and subjects, and manage their access. A teacher can only ever see the classes allocated here.">
    <Card className="mb-6" title="Register a teacher">
      <ActionForm action={registerTeacher} className={grid} submit="Register teacher">
        {picker}
        <L t="Full name"><input className={inputCls} name="fullName" required /></L>
        <L t="E-mail (login)"><input className={inputCls} name="email" required type="email" /></L>
        <L t="Teacher ID"><input className={inputCls} name="teacherId" required /></L>
        <L t="Contact number"><input className={inputCls} name="phone" /></L>
        <L t="Qualifications"><input className={inputCls} name="qualifications" /></L>
        <L t="Employment type"><select className={inputCls} name="employmentType"><option value="">—</option><option>permanent</option><option>contract</option><option>sgb-paid</option><option>substitute</option></select></L>
        <L t="Employment start"><input className={inputCls} name="employmentStart" type="date" /></L>
        <L t="Account type"><select className={inputCls} name="role"><option value="teacher">Teacher</option><option value="hod">Head of Department</option></select></L>
        <label className="flex items-center gap-2 text-sm font-bold sm:col-span-2"><input name="publicProfile" type="checkbox" /> Add to the public teacher directory (contact details stay hidden)</label>
      </ActionForm>
    </Card>
    <Card className="mb-6" title="Allocate teacher to class & subject">
      <ActionForm action={allocateTeacher} className={grid} submit="Allocate">
        <L t="Teacher"><select className={inputCls} name="teacher" required>{teachers.docs.map((t) => <option key={t.id} value={t.id}>{t.fullName}</option>)}</select></L>
        <L t="Class"><select className={inputCls} name="class" required>{classes.docs.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></L>
        <L t="Subject"><select className={inputCls} name="subject" required>{subjects.docs.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></L>
      </ActionForm>
      <details className="mt-5"><summary className="cursor-pointer text-sm font-extrabold text-[#0080aa]">Add a subject</summary>
        <ActionForm action={addSubject} className={`${grid} mt-3`} submit="Add subject">{picker}<L t="Subject name"><input className={inputCls} name="name" required /></L><L t="Code"><input className={inputCls} name="code" /></L></ActionForm></details>
    </Card>
    <Card title="Staff & allocations">
      <Table head={['Teacher', 'ID', 'Allocations', 'Status', '']} rows={teachers.docs.map((t) => [<span key="n"><strong>{t.fullName}</strong><small className="block text-[#637789]">{t.email}</small></span>, t.teacherId ?? '—', (by.get(String(t.id)) ?? []).join(', ') || <span className="text-[#637789]" key="x">None yet</span>, <Pill key="s" tone={t.status === 'active' ? 'green' : 'amber'}>{t.status}</Pill>,
        <ActionForm action={resetPassword} className="" confirm={`Reset the password for ${t.fullName}?`} key="r" resetOnSuccess={false} submit="Reset password"><input name="id" type="hidden" value={String(t.id)} /></ActionForm>])} empty="No teachers registered yet." />
      {allocs.docs.length > 0 && <details className="mt-5"><summary className="cursor-pointer text-sm font-extrabold text-[#0080aa]">Remove an allocation</summary>
        <ul className="mt-3 space-y-2 text-sm">{allocs.docs.map((a) => <li className="flex items-center justify-between gap-3" key={a.id}><span>{nm(a.teacher)} → {nm(a.class)} · {nm(a.subject)}</span><ActionForm action={removeAllocation} className="" confirm="Remove this allocation?" resetOnSuccess={false} submit="Remove"><input name="id" type="hidden" value={String(a.id)} /></ActionForm></li>)}</ul></details>}
    </Card>
    <span hidden>{role}</span>
  </Page>
}

export async function Parents({ payload, user, profile }: Ctx) {
  const [parents, learners, pendingAll] = await Promise.all([
    payload.find({ collection: 'users', user, overrideAccess: false, depth: 0, limit: 300, sort: 'fullName', where: { roles: { contains: 'parent' } } }),
    payload.find({ collection: 'learners', user, overrideAccess: false, depth: 0, limit: 1000, pagination: false }),
    // Unassigned sign-ups. Only the ones whose e-mail one of OUR learners declares are shown to this school.
    payload.find({ collection: 'users', overrideAccess: true, depth: 0, limit: 500, where: { and: [{ roles: { contains: 'parent' } }, { status: { equals: 'pending' } }, { school: { exists: false } }] } }),
  ])
  void profile
  const declared = new Map<string, string[]>()
  for (const l of learners.docs) for (const g of (l.guardianEmails ?? []) as { email: string }[]) declared.set(g.email.toLowerCase(), [...(declared.get(g.email.toLowerCase()) ?? []), `${l.fullName} (${l.admissionNumber})`])
  const queue = pendingAll.docs.filter((p) => declared.has(String(p.email).toLowerCase()))
  const kids = new Map<string, string[]>()
  for (const l of learners.docs) for (const g of (l.guardians ?? []) as unknown[]) { const k = String(idOf(g)); kids.set(k, [...(kids.get(k) ?? []), l.fullName as string]) }
  return <Page kicker="Parent verification" title="Parents & guardians" subtitle="Self-registered parents see nothing until the office verifies who they are and links them to their children.">
    <Card className="mb-6" title={`Awaiting verification (${queue.length})`}>
      <Table head={['Parent', 'Declared as guardian of', '']} rows={queue.map((p) => [<span key="n"><strong>{p.fullName}</strong><small className="block text-[#637789]">{p.email}</small></span>, declared.get(String(p.email).toLowerCase())!.join(', '),
        <ActionForm action={verifyParent} className="" confirm={`Confirm you have checked ${p.fullName}'s identity (e.g. ID document) at the school office?`} key="v" resetOnSuccess={false} submit="Identity checked – verify & link"><input name="id" type="hidden" value={String(p.id)} /></ActionForm>])} empty="No sign-ups are waiting. A parent appears here when they register with the same e-mail address you recorded for their child." />
      <p className="mt-3 text-xs text-[#637789]">Sign-ups whose e-mail has not been recorded against one of your learners are not shown to you.</p>
    </Card>
    <Card title="Verified parents">
      <Table head={['Parent', 'Children', 'Status', '']} rows={parents.docs.map((p) => [<span key="n"><strong>{p.fullName}</strong><small className="block text-[#637789]">{p.email}</small></span>, (kids.get(String(p.id)) ?? []).join(', ') || '—', <Pill key="s" tone={p.status === 'active' ? 'green' : 'amber'}>{p.status}</Pill>,
        <ActionForm action={resetPassword} className="" confirm={`Reset the password for ${p.fullName}?`} key="r" resetOnSuccess={false} submit="Reset password"><input name="id" type="hidden" value={String(p.id)} /></ActionForm>])} empty="No parents yet." />
    </Card>
  </Page>
}

export function Account({ profile, forced }: { profile: { fullName?: string | null; email: string }; forced: boolean }) {
  return <Page title="My account" subtitle={`${profile.fullName} · ${profile.email}`}>
    {forced && <p className="mb-5 rounded-xl bg-amber-50 p-3 text-sm font-bold text-amber-800" role="alert">You are using a temporary password. Please choose your own before continuing.</p>}
    <Card title="Change password">
      <ActionForm action={changePassword} className="grid max-w-md gap-4" submit="Change password">
        <L t="Current password"><input autoComplete="current-password" className={inputCls} name="current" required type="password" /></L>
        <L t="New password (10+ characters)"><input autoComplete="new-password" className={inputCls} minLength={10} name="next" required type="password" /></L>
        <L t="Repeat new password"><input autoComplete="new-password" className={inputCls} minLength={10} name="again" required type="password" /></L>
      </ActionForm>
    </Card>
  </Page>
}
