import type { CollectionBeforeChangeHook } from 'payload'

/** For public-facing creates (admissions, contact form): attach the default school. */
export const defaultSchoolOnCreate: CollectionBeforeChangeHook = async ({ data, req, operation }) => {
  if (operation === 'create' && data.school == null) {
    const res = await req.payload.find({ collection: 'schools', limit: 1, depth: 0, sort: 'createdAt', overrideAccess: true })
    if (res.docs[0]) data.school = res.docs[0].id
  }
  return data
}

export const schoolField = {
  name: 'school',
  type: 'relationship',
  relationTo: 'schools',
  index: true,
  admin: { position: 'sidebar' },
} as const
