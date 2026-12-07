import Link from 'next/link'
import { Icon } from '@/components/site/Icon'
import { PageHero } from '@/components/site/PageHero'
import { PublicShell } from '@/components/site/PublicShell'
import { gradeData } from '@/lib/school-data'
import { getPublicGrades } from '@/lib/school-content'

export default async function GradesPage() {
  const grades = await getPublicGrades()
  return <PublicShell><main><PageHero eyebrow="Grades and classes" title="Eight grades. Sixteen class communities." description="Each grade, from Grade R to Grade 7, has a Class A and a Class B, keeping learning communities personal, connected and well supported." />
    <section className="bg-[#f5f4ed] py-20"><div className="mx-auto grid max-w-[1260px] gap-5 px-5 md:grid-cols-2 lg:px-10">{grades.length ? grades.map((grade, index) => { const local = gradeData.find((item) => item.slug === grade.slug); return <article className="rounded-[2rem] bg-white p-7 shadow-[0_12px_35px_rgba(8,47,85,.05)]" key={grade.id}><div className="flex items-start justify-between"><div><p className="text-xs font-extrabold uppercase tracking-[.14em] text-[#0080aa]">{String(grade.phase).replaceAll('-', ' ')}</p><h2 className="mt-2 font-display text-4xl">{grade.name}</h2><p className="mt-2 text-sm text-[#637789]">{local?.ages ?? 'Primary school'}</p></div><span className={`grid size-14 place-items-center rounded-2xl font-display text-xl ${index % 2 ? 'bg-[#dceef5]' : 'bg-[#f5c400]'}`}>{index + 1}</span></div><div className="mt-7 grid gap-3 sm:grid-cols-2"><Link className="flex items-center justify-between rounded-xl bg-[#eef5f8] px-4 py-3 font-extrabold" href={`/grades/${grade.slug}/a`}>Class A <Icon name="arrow" size={17} /></Link><Link className="flex items-center justify-between rounded-xl bg-[#eef5f8] px-4 py-3 font-extrabold" href={`/grades/${grade.slug}/b`}>Class B <Icon name="arrow" size={17} /></Link></div></article> }) : <p className="rounded-2xl bg-white p-8">Grade information is being prepared.</p>}</div></section>
  </main></PublicShell>
}
