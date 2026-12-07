'use server'

import { getPayloadClient } from '@/lib/payload'

export type AdmissionState = { success?: boolean; reference?: string; error?: string }

const value = (formData: FormData, key: string) => {
  const entry = formData.get(key)
  return typeof entry === 'string' ? entry.trim() : ''
}

export async function submitAdmission(_state: AdmissionState, formData: FormData): Promise<AdmissionState> {
  const learnerFullName = value(formData, 'learnerFullName')
  const learnerDateOfBirth = value(formData, 'learnerDateOfBirth')
  const gradeSlug = value(formData, 'grade')
  const parentFullName = value(formData, 'parentFullName')
  const parentEmail = value(formData, 'parentEmail').toLowerCase()
  const parentPhone = value(formData, 'parentPhone')
  const homeAddress = value(formData, 'homeAddress')

  if (!learnerFullName || !learnerDateOfBirth || !gradeSlug || !parentFullName || !parentEmail.includes('@') || !parentPhone || !homeAddress) {
    return { error: 'Please complete every required field with valid information.' }
  }

  try {
    const payload = await getPayloadClient()
    const gradeResult = await payload.find({
      collection: 'grades',
      overrideAccess: false,
      limit: 1,
      where: { slug: { equals: gradeSlug } },
    })
    const grade = gradeResult.docs[0]
    if (!grade) return { error: 'Select a valid grade.' }
    const application = await payload.create({
      collection: 'admissions',
      overrideAccess: false,
      draft: false,
      data: {
        learnerFullName,
        learnerDateOfBirth,
        gradeApplyingFor: grade.id,
        parentFullName,
        parentEmail,
        parentPhone,
        homeAddress,
      },
    })
    return { success: true, reference: application.reference ?? undefined }
  } catch {
    return { error: 'Your application could not be submitted. Please try again or contact the school office.' }
  }
}
