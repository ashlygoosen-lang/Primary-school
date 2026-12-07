import { PageHero } from '@/components/site/PageHero'
import { PublicShell } from '@/components/site/PublicShell'
import { getPublicStaff } from '@/lib/school-content'

export default async function TeachersPage() {
  const teachers = (await getPublicStaff()).filter((member) => member.position === 'teacher')
  const groups = [
    ['Foundation Phase', teachers.filter((teacher) => teacher.phase === 'foundation')],
    ['Intermediate Phase', teachers.filter((teacher) => teacher.phase === 'intermediate')],
    ['Grade 7', teachers.filter((teacher) => teacher.phase === 'grade-7')],
  ] as const
  return <PublicShell><main><PageHero eyebrow="Our teachers" title="Expert educators. Caring mentors." description="Our teachers combine strong qualifications, deep curriculum knowledge and genuine care for every learner." />
    <section className="bg-white py-20"><div className="mx-auto max-w-[1260px] space-y-12 px-5 lg:px-10">{groups.map(([group, members]) => <div key={group}><h2 className="font-display text-4xl">{group}</h2><div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{members.length ? members.map((teacher, index) => <article className="rounded-3xl bg-[#f5f4ed] p-6" key={teacher.id}><div className={`grid aspect-square place-items-center rounded-[2rem] font-display text-5xl ${index % 2 ? 'bg-[#dceef5] text-[#007da7]' : 'bg-[#f5c400]'}`}>{teacher.fullName.split(' ').slice(-1)[0][0]}</div><h3 className="mt-5 font-extrabold">{teacher.fullName}</h3><p className="mt-1 text-sm capitalize text-[#637789]">{teacher.phase?.replaceAll('-', ' ')}</p><p className="mt-4 text-xs font-bold text-[#0080aa]">{teacher.qualifications?.[0]?.qualification ?? 'Qualified educator'} · CAPS trained</p></article>) : <p className="text-sm text-[#637789]">Profiles are being prepared.</p>}</div></div>)}</div></section>
  </main></PublicShell>
}
