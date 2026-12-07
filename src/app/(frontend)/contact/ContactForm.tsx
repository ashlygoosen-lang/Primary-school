'use client'

import { useActionState } from 'react'
import { submitContactMessage, type ContactState } from './actions'

const initialState: ContactState = {}

export function ContactForm() {
  const [state, formAction, pending] = useActionState(
    submitContactMessage,
    initialState,
  )

  if (state.success) {
    return (
      <div className="rounded-[2rem] bg-white p-8 text-center sm:p-10">
        <div className="mx-auto grid size-16 place-items-center rounded-full bg-emerald-100 text-2xl font-extrabold text-emerald-700">✓</div>
        <h2 className="mt-6 font-display text-4xl">Message received.</h2>
        <p className="mt-4 leading-7 text-[#637789]">Thank you. The school office will respond as soon as possible.</p>
        {state.reference && <p className="mt-6 rounded-xl bg-[#eef5f8] p-4 text-sm">Reference: <strong>{state.reference}</strong></p>}
      </div>
    )
  }

  return (
    <form action={formAction} className="rounded-[2rem] bg-white p-8">
      <h2 className="font-display text-3xl">Send a message</h2>
      <p className="mt-3 text-sm text-[#637789]">All fields are required.</p>
      <div className="mt-7 grid gap-5 sm:grid-cols-2">
        <label className="text-sm font-bold">Full name<input autoComplete="name" className="field mt-2" maxLength={120} name="name" required /></label>
        <label className="text-sm font-bold">Email<input autoComplete="email" className="field mt-2" maxLength={180} name="email" required type="email" /></label>
        <label className="text-sm font-bold sm:col-span-2">Subject<input className="field mt-2" maxLength={180} minLength={3} name="subject" required /></label>
        <label className="text-sm font-bold sm:col-span-2">Message<textarea className="field mt-2 min-h-36" maxLength={5000} minLength={10} name="message" required /></label>
      </div>
      {state.error && <p className="mt-5 rounded-xl bg-red-50 p-4 text-sm font-bold text-red-700" role="alert">{state.error}</p>}
      <button className="mt-6 rounded-full bg-[#f5c400] px-7 py-4 font-extrabold disabled:cursor-wait disabled:opacity-60" disabled={pending} type="submit">{pending ? 'Sending…' : 'Send message'}</button>
    </form>
  )
}
