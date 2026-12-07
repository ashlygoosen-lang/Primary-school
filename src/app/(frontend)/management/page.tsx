import Link from 'next/link'
import { PageHero } from '@/components/site/PageHero'
import { PublicShell } from '@/components/site/PublicShell'
import { getPublicStaff } from '@/lib/school-content'

export default async function ManagementPage() {
  const staff = (await getPublicStaff()).filter((member) => member.position !== 'teacher')
  return <PublicShell><main><PageHero eyebrow="School management" title="Leadership with purpose." description="Meet the team responsible for educational excellence, sound governance and a safe, thriving school community." />
    <section className="bg-[#f5f4ed] py-20"><div className="mx-auto max-w-[1260px] px-5 lg:px-10"><div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{staff.map((member) => <article className="rounded-[2rem] bg-white p-7 shadow-[0_14px_40px_rgba(8,47,85,.06)]" key={member.id}><div className="grid size-20 place-items-center rounded-3xl bg-[#dceef5] font-display text-2xl text-[#007da7]">{member.fullName.split(' ').map((part) => part[0]).slice(-2).join('')}</div><p className="mt-6 text-xs font-extrabold uppercase tracking-[.14em] text-[#0080aa]">{member.position.replaceAll('-', ' ')}</p><h2 className="mt-2 text-xl font-extrabold">{member.fullName}</h2><p className="mt-4 text-sm leading-6 text-[#637789]">{member.biography}</p><Link className="mt-6 inline-flex border-b-2 border-[#f5c400] pb-1 text-sm font-extrabold" href="/management/principal-message">View profile</Link></article>)}</div></div></section>
  </main></PublicShell>
}
