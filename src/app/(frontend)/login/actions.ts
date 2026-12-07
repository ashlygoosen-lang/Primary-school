'use server'

import { redirect } from 'next/navigation'
import { appAuth } from '@/lib/app-auth'
import { getPayloadClient } from '@/lib/payload'

export type AuthState = { error?: string }

const text = (value: FormDataEntryValue | null) =>
  typeof value === 'string' ? value.trim() : ''

export async function loginAction(_state: AuthState, formData: FormData): Promise<AuthState> {
  const email = text(formData.get('email')).toLowerCase()
  const password = text(formData.get('password'))
  if (!email || !password) return { error: 'Enter your email address and password.' }
  try {
    await appAuth.login(email, password)
  } catch {
    return { error: 'The email address or password is incorrect.' }
  }
  redirect('/portal')
}

export async function registerAction(_state: AuthState, formData: FormData): Promise<AuthState> {
  const fullName = text(formData.get('fullName'))
  const email = text(formData.get('email')).toLowerCase()
  const password = text(formData.get('password'))
  if (fullName.length < 3) return { error: 'Enter your full name.' }
  if (!email.includes('@')) return { error: 'Enter a valid email address.' }
  if (password.length < 8) return { error: 'Use a password with at least 8 characters.' }

  try {
    const payload = await getPayloadClient()
    await payload.create({
      collection: 'users',
      data: { email, fullName, password, roles: ['parent'] },
      draft: false,
      overrideAccess: false,
    })
    await appAuth.login(email, password)
  } catch {
    return { error: 'We could not create this account. The email may already be registered.' }
  }
  redirect('/portal')
}

export async function logoutAction() {
  await appAuth.logout()
  redirect('/login')
}
