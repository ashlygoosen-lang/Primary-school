import Link from 'next/link'
import { logoutAction } from '@/app/(frontend)/login/actions'
import { getPortal, navByRole } from '@/lib/portal'

const roleLabel = { 'super-admin': 'Super Admin', leadership: 'School Management', hod: 'Head of Department', teacher: 'Teacher', parent: 'Parent / Guardian', learner: 'Learner' } as const

export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  const { payload, user, profile, role, pending } = await getPortal()
  let unread = 0
  if (!pending) unread = (await payload.count({ collection: 'notifications', user, overrideAccess: false, where: { readAt: { exists: false } } })).totalDocs
  const nav = pending ? [] : navByRole[role]
  return <div className="min-h-screen bg-[#f4f6f8] text-[#123b61] lg:grid lg:grid-cols-[270px_1fr]">
    <aside className="bg-[#071f38] p-5 text-white lg:min-h-screen">
      <Link className="flex items-center gap-3 border-b border-white/10 pb-5" href="/portal"><span className="grid size-11 place-items-center rounded-xl bg-[#f5c400] font-display text-xl text-[#082f55]">PS</span><span><strong className="block">Prestwich Street</strong><small className="text-white/50">{roleLabel[role]}</small></span></Link>
      <nav aria-label="Portal" className="mt-6 flex gap-1 overflow-x-auto lg:grid">
        {nav.map(([slug, label]) => <Link className="whitespace-nowrap rounded-xl px-4 py-2.5 text-sm font-semibold text-white/70 hover:bg-white/10 hover:text-white" href={slug === 'dashboard' ? '/portal' : `/portal/${slug}`} key={slug}>{label}{slug === 'notifications' && unread > 0 ? <span className="ml-2 rounded-full bg-[#f5c400] px-2 py-0.5 text-xs font-extrabold text-[#082f55]">{unread}</span> : null}</Link>)}
      </nav>
    </aside>
    <main className="min-w-0">
      <header className="flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4 sm:px-8">
        <div><p className="text-xs font-bold text-[#637789]">2027 Academic Year</p><p className="font-extrabold">{roleLabel[role]}</p></div>
        <div className="flex items-center gap-4"><div className="hidden text-right sm:block"><strong className="block text-sm">{profile.fullName}</strong><small className="text-[#637789]">{profile.email}</small></div><Link className="text-xs font-extrabold text-[#0080aa]" href="/portal/account">Account</Link><form action={logoutAction}><button className="text-xs font-extrabold text-[#637789]" type="submit">Log out</button></form></div>
      </header>
      {pending ? <div className="p-8"><div className="max-w-xl rounded-2xl border border-amber-200 bg-amber-50 p-6"><h1 className="font-display text-3xl">Awaiting verification</h1><p className="mt-3 text-sm leading-6">Your parent account has been created. The school office must verify your identity and link your children before any learner information becomes available. You will be notified once this is done.</p></div></div> : children}
    </main>
  </div>
}
