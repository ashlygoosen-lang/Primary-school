import 'server-only'
import { unstable_cache } from 'next/cache'
import { getPayloadClient } from '@/lib/payload'

export const getPublicGrades = unstable_cache(async () => {
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'grades',
    overrideAccess: false,
    limit: 20,
    sort: '_order',
  })
  return result.docs
}, ['public-grades'], { tags: ['school-grades'] })

export const getPublicStaff = unstable_cache(async () => {
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'staff',
    overrideAccess: false,
    limit: 100,
    sort: '_order',
  })
  return result.docs
}, ['public-staff'], { tags: ['school-staff'] })

export const getPublicEvents = unstable_cache(async () => {
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'events',
    overrideAccess: false,
    limit: 100,
    sort: 'startDate',
    where: { published: { equals: true } },
  })
  return result.docs
}, ['public-events'], { tags: ['school-events'] })

export const getPublicNews = unstable_cache(async () => {
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'news',
    overrideAccess: false,
    draft: false,
    limit: 30,
    sort: '-publishedAt',
    where: { _status: { equals: 'published' } },
  })
  return result.docs
}, ['public-news'], { tags: ['school-news'] })

export function getPublicClass(slug: string) {
  return unstable_cache(async () => {
    const payload = await getPayloadClient()
    const result = await payload.find({
      collection: 'classes',
      overrideAccess: false,
      depth: 1,
      limit: 1,
      where: { slug: { equals: slug } },
    })
    return result.docs[0] ?? null
  }, ['public-class', slug], { tags: ['school-classes', `school-class:${slug}`] })()
}
