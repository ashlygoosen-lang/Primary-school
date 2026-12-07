import { notFound, redirect } from 'next/navigation'
import { getPortal, navByRole } from '@/lib/portal'
import { NotBuilt } from '../_ui'
import { Assignments } from '../_sections/Assignments'
import { Attendance } from '../_sections/Attendance'
import { Classes, Learners, MyClasses, Schools } from '../_sections/Directory'
import { Audit, Notifications } from '../_sections/System'
import { Parents, Teachers } from '../_sections/Admin'

export const dynamic = 'force-dynamic'

export default async function PortalSectionPage({ params, searchParams }: { params: Promise<{ section: string }>; searchParams: Promise<Record<string, string | undefined>> }) {
  const { section } = await params
  const sp = await searchParams
  const ctx = await getPortal()
  if (ctx.pending) notFound()
  if ((ctx.profile as { mustChangePassword?: boolean }).mustChangePassword) redirect('/portal/account')
  const allowed = navByRole[ctx.role].some(([slug]) => slug === section)
  if (!allowed) notFound()
  const props = { ...ctx, sp }
  switch (section) {
    case 'learners': return <Learners {...props} />
    case 'grades-classes': return <Classes {...props} />
    case 'my-classes': return <MyClasses {...props} />
    case 'schools': return <Schools {...props} />
    case 'teachers': return <Teachers {...props} />
    case 'parents': return <Parents {...props} />
    case 'attendance': return <Attendance {...props} />
    case 'assignments': return <Assignments {...props} />
    case 'notifications': return <Notifications {...props} />
    case 'audit': return <Audit {...props} />
    case 'calendar': return <NotBuilt title="Calendar management" phase="Phase 11" items={['Create / edit / publish events in the portal (the public 2027 calendar already reads published events)', 'Term dates, public & school holidays, exams, parent meetings']} />
    default: notFound()
  }
}
