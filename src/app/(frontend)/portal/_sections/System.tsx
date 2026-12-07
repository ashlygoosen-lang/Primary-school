import { markAllRead } from '../actions'
import { btnCls, Card, Page, Pill, Table } from '../_ui'
import type { Ctx } from './types'

export async function Notifications({ payload, user }: Ctx) {
  const res = await payload.find({ collection: 'notifications', user, overrideAccess: false, depth: 0, limit: 100, sort: '-createdAt' })
  return <Page title="Notifications" subtitle="In-app notifications. Email, SMS and push delivery are not connected yet." action={<form action={markAllRead}><button className={btnCls} type="submit">Mark all as read</button></form>}>
    <Card><Table head={['When', 'Notification', '']} rows={res.docs.map((n) => [new Date(n.createdAt).toLocaleString('en-ZA'), <span key="t"><strong>{n.title}</strong>{n.body ? <small className="block text-[#637789]">{n.body}</small> : null}</span>, n.readAt ? <Pill key="r">Read</Pill> : <Pill key="u" tone="amber">New</Pill>])} empty="You have no notifications." /></Card>
  </Page>
}

export async function Audit({ payload, user }: Ctx) {
  const res = await payload.find({ collection: 'audit-logs', user, overrideAccess: false, depth: 1, limit: 100, sort: '-createdAt' })
  return <Page kicker="Security" title="Audit log" subtitle="Immutable record of who changed what. Entries cannot be edited or deleted.">
    <Card><Table head={['Time', 'Who', 'Action', 'Record']} rows={res.docs.map((l) => [new Date(l.createdAt).toLocaleString('en-ZA'), typeof l.actor === 'object' && l.actor ? (l.actor as { fullName?: string }).fullName : 'system', l.action, `${l.collectionSlug} #${l.documentId}`])} empty="No activity recorded yet." /></Card>
  </Page>
}
