'use client'

import { useActionState } from 'react'
import { gradeData } from '@/lib/school-data'
import { submitAdmission, type AdmissionState } from './actions'

const initialState: AdmissionState = {}

export function AdmissionForm() {
  const [state, formAction, pending] = useActionState(submitAdmission, initialState)
  if (state.success) {
    return <div className="rounded-[2rem] bg-white p-10 text-center shadow-[0_18px_50px_rgba(8,47,85,.08)]"><div className="mx-auto grid size-16 place-items-center rounded-full bg-emerald-100 text-2xl font-extrabold text-emerald-700">✓</div><h2 className="mt-6 font-display text-4xl">Application received.</h2><p className="mt-4 leading-7 text-[#637789]">Thank you. Our admissions team will review your information and contact you about the next step.</p><p className="mt-6 rounded-xl bg-[#eef5f8] p-4 text-sm">Reference: <strong>{state.reference}</strong></p></div>
  }
  return <form action={formAction} className="rounded-[2rem] bg-white p-7 shadow-[0_18px_50px_rgba(8,47,85,.08)] sm:p-10"><h2 className="font-display text-4xl">Online application</h2><p className="mt-3 text-sm text-[#637789]">Fields marked with * are required.</p><div className="mt-8 grid gap-5 sm:grid-cols-2"><label className="text-sm font-bold sm:col-span-2">Learner full name *<input className="field mt-2" name="learnerFullName" /></label><label className="text-sm font-bold">Date of birth *<input className="field mt-2" name="learnerDateOfBirth" type="date" /></label><label className="text-sm font-bold">Grade applying for *<select className="field mt-2" name="grade" defaultValue=""><option disabled value="">Select grade</option>{gradeData.map((grade) => <option value={grade.slug} key={grade.slug}>{grade.name}</option>)}</select></label><label className="text-sm font-bold sm:col-span-2">Parent / guardian full name *<input className="field mt-2" name="parentFullName" /></label><label className="text-sm font-bold">Email address *<input className="field mt-2" name="parentEmail" type="email" /></label><label className="text-sm font-bold">Mobile number *<input className="field mt-2" name="parentPhone" type="tel" /></label><label className="text-sm font-bold sm:col-span-2">Home address *<textarea className="field mt-2 min-h-28" name="homeAddress" /></label></div>{state.error && <p className="mt-5 rounded-xl bg-red-50 p-4 text-sm font-bold text-red-700">{state.error}</p>}<label className="mt-6 flex gap-3 text-xs leading-5 text-[#637789]"><input className="mt-1" required type="checkbox" /> I confirm that the information supplied is accurate and consent to its processing for admission purposes.</label><button className="mt-7 rounded-full bg-[#f5c400] px-7 py-4 font-extrabold disabled:opacity-60" disabled={pending} type="submit">{pending ? 'Submitting…' : 'Submit application'}</button></form>
}
