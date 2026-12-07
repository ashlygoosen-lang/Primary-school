import { notFound } from 'next/navigation'
import { getPortal, idOf } from '@/lib/portal'
import { ActionForm } from '../../_components/ActionForm'
import { QuestionBuilder } from '../../_components/QuestionBuilder'
import { createTest } from '../../test-actions'
import { Card, inputCls, Page } from '../../_ui'

export const dynamic = 'force-dynamic'
const nm = (v: unknown) => (v && typeof v === 'object' ? ((v as { name?: string }).name ?? '') : '')

export default async function NewTest() {
  const { payload, user, role, pending } = await getPortal(); if (pending || (role !== 'teacher' && role !== 'leadership')) notFound()
  const classes = await payload.find({ collection: 'classes', user, overrideAccess: false, depth: 0, limit: 100, sort: 'name' })
  const subjects = await payload.find({ collection: 'subjects', user, overrideAccess: false, depth: 0, limit: 100, sort: 'name' })
  const alloc = role === 'teacher' ? (await payload.find({ collection: 'teacher-assignments', user, overrideAccess: false, depth: 1, limit: 100 })).docs.map((a) => ({ v: `${idOf(a.class)}:${idOf(a.subject)}`, l: `${nm(a.class)} – ${nm(a.subject)}` })) : classes.docs.flatMap((c) => subjects.docs.map((s) => ({ v: `${c.id}:${s.id}`, l: `${c.name} – ${s.name}` })))
  return <Page title="New online test" subtitle="Add questions, set the time limit and opening window, then publish when ready.">
    <Card><ActionForm action={createTest} className="grid gap-4 sm:grid-cols-2" resetOnSuccess={false} submit="Save test">
      <label className="text-sm font-bold">Title<input className={inputCls} name="title" required /></label>
      <label className="text-sm font-bold">Class &amp; subject<select className={inputCls} name="target" required>{alloc.map((a) => <option key={a.v} value={a.v}>{a.l}</option>)}</select></label>
      <label className="text-sm font-bold">Type<select className={inputCls} name="kind"><option>test</option><option>quiz</option><option>exam</option></select></label>
      <label className="text-sm font-bold">Term<select className={inputCls} name="term"><option>1</option><option>2</option><option>3</option><option>4</option></select></label>
      <label className="text-sm font-bold">Time limit (minutes, optional)<input className={inputCls} max={240} min={1} name="timeLimit" type="number" /></label>
      <label className="text-sm font-bold">Opens (optional)<input className={inputCls} name="opensAt" type="datetime-local" /></label>
      <label className="text-sm font-bold">Closes (optional)<input className={inputCls} name="closesAt" type="datetime-local" /></label>
      <label className="text-sm font-bold sm:col-span-2">Instructions<textarea className={inputCls} name="instructions" rows={2} /></label>
      <QuestionBuilder />
      <label className="flex items-center gap-2 text-sm font-bold"><input name="showAnswers" type="checkbox" /> Show correct answers after marking</label>
      <label className="flex items-center gap-2 text-sm font-bold"><input name="publish" type="checkbox" /> Publish now (notifies learners &amp; parents)</label>
    </ActionForm></Card></Page>
}
