import type { Payload } from 'payload'

type NotifyInput = {
  school: string | number
  recipients: (string | number)[]
  type: string
  title: string
  body?: string
  link?: string
}

/** Creates in-app notifications. Email / SMS / push fan-out plugs in here (see docs). */
export async function notify(payload: Payload, input: NotifyInput) {
  // de-duplicate but keep the original id type (numeric ids must stay numbers)
  const unique = [...new Map(input.recipients.map((r) => [String(r), r])).values()]
  await Promise.all(
    unique.map((recipient) =>
      payload.create({
        collection: 'notifications',
        overrideAccess: true,
        data: { school: input.school as never, recipient: recipient as never, type: input.type as never, title: input.title, body: input.body, link: input.link },
        req: { context: { skipAudit: true } } as never,
      }),
    ),
  )
}

/** Notify every active learner (and their guardians) of a class. */
export async function notifyClass(payload: Payload, classId: string | number, school: string | number, n: Omit<NotifyInput, 'school' | 'recipients'>) {
  const learners = await payload.find({ collection: 'learners', where: { class: { equals: classId }, status: { equals: 'active' } }, depth: 0, limit: 500, pagination: false, overrideAccess: true })
  const recipients: (string | number)[] = []
  for (const l of learners.docs) {
    if (l.user) recipients.push(typeof l.user === 'object' ? (l.user as { id: string | number }).id : l.user)
    for (const g of (l.guardians ?? []) as unknown[]) recipients.push(typeof g === 'object' ? (g as { id: string | number }).id : (g as string | number))
  }
  await notify(payload, { ...n, school, recipients })
}
