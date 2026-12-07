'use client'

import { useActionState, useState } from 'react'
import { loginAction, registerAction, type AuthState } from './actions'

const initialState: AuthState = {}

export function AuthForms() {
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [loginState, loginFormAction, loginPending] = useActionState(loginAction, initialState)
  const [registerState, registerFormAction, registerPending] = useActionState(registerAction, initialState)
  const state = mode === 'login' ? loginState : registerState
  const pending = mode === 'login' ? loginPending : registerPending

  return (
    <div className="rounded-[2rem] bg-white p-7 shadow-[0_24px_70px_rgba(8,47,85,.14)] sm:p-10">
      <div className="grid grid-cols-2 rounded-xl bg-[#eef5f8] p-1 text-sm font-extrabold">
        <button className={`rounded-lg px-4 py-3 ${mode === 'login' ? 'bg-white shadow-sm' : ''}`} onClick={() => setMode('login')} type="button">Sign in</button>
        <button className={`rounded-lg px-4 py-3 ${mode === 'register' ? 'bg-white shadow-sm' : ''}`} onClick={() => setMode('register')} type="button">Parent account</button>
      </div>
      <form action={mode === 'login' ? loginFormAction : registerFormAction} className="mt-7 space-y-5">
        {mode === 'register' && <label className="block text-sm font-bold">Full name<input className="field mt-2" name="fullName" autoComplete="name" /></label>}
        <label className="block text-sm font-bold">Email address<input className="field mt-2" name="email" type="email" autoComplete="email" /></label>
        <label className="block text-sm font-bold">Password<input className="field mt-2" name="password" type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} /></label>
        {state.error && <p className="rounded-xl bg-red-50 p-3 text-sm font-bold text-red-700" role="alert">{state.error}</p>}
        <button className="w-full rounded-full bg-[#f5c400] px-6 py-4 font-extrabold disabled:opacity-60" disabled={pending} type="submit">{pending ? 'Please wait…' : mode === 'login' ? 'Sign in securely' : 'Create parent account'}</button>
      </form>
      <p className="mt-5 text-center text-xs leading-5 text-[#637789]">School staff and learner accounts are issued by the school administrator. Parent accounts use approved family records.</p>
    </div>
  )
}
