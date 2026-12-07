'use server'

import { getPayloadClient } from '@/lib/payload'

export type ContactState = {
  success?: boolean
  reference?: string
  error?: string
}

const text = (formData: FormData, key: string) => {
  const entry = formData.get(key)
  return typeof entry === 'string' ? entry.trim() : ''
}

export async function submitContactMessage(
  _state: ContactState,
  formData: FormData,
): Promise<ContactState> {
  const name = text(formData, 'name')
  const email = text(formData, 'email').toLowerCase()
  const subject = text(formData, 'subject')
  const message = text(formData, 'message')

  if (
    name.length < 2 ||
    name.length > 120 ||
    !email.includes('@') ||
    email.length > 180 ||
    subject.length < 3 ||
    subject.length > 180 ||
    message.length < 10 ||
    message.length > 5000
  ) {
    return { error: 'Please complete every field with valid information.' }
  }

  try {
    const payload = await getPayloadClient()
    const submission = await payload.create({
      collection: 'contact-messages',
      overrideAccess: false,
      data: { name, email, subject, message },
    })
    return { success: true, reference: submission.reference ?? undefined }
  } catch {
    return {
      error: 'Your message could not be sent. Please try again or call the school office.',
    }
  }
}
