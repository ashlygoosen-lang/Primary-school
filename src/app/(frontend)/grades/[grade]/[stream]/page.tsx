import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Icon } from '@/components/site/Icon'
import { PublicShell } from '@/components/site/PublicShell'
import { classParams, gradeData } from '@/lib/school-data'
import { getPublicClass } from '@/lib/school-content'

export function generateStaticParams() {
  return classParams
}

export default async function ClassPage({ params }: { params: Promise<{ grade: string; stream: string }> }) {
  const { grade: gradeSlug, stream } = await params
  const grade = gradeData.find((item) => item.slug === gradeSlug)
  if (!grade || !['a', 'b'].includes(stream)) notFound()
  const classRecord = await getPublicClass(`${gradeSlug}-${stream}`)
  if (!classRecord) notFound()
  const className = classRecord.name
  const teacher = typeof classRecord.classTeacher === 'object' && classRecord.classTeacher ? classRecord.classTeacher.fullName : 'Class teacher'
  return <PublicShell><main>
    <section className="grid bg-[#082f55] text-white lg:grid-cols-2"><div className="flex items-center px-5 py-20 lg:px-[max(2.5rem,calc((100vw-1260px)/2))]"><div><Link className="text-sm font-bold text-[#f5c400]" href="/grades">Grades & Classes /</Link><p className="mt-8 section-kicker text-[#f5c400]">{grade.phase}</p><h1 className="mt-4 font-display text-6xl leading-none">{className}</h1><p className="mt-6 text-lg text-white/70">A curious, caring community of 30 learners guided by {teacher}.</p></div></div><div className="relative min-h-[430px]"><Image alt={`${className} learners collaborating`} className="object-cover" fill sizes="(max-width: 1024px) 100vw, 50vw" src="/school-hero.png" unoptimized /></div></section>
    <section className="bg-[#f5f4ed] py-20"><div className="mx-auto grid max-w-[1260px] gap-8 px-5 lg:grid-cols-[1.2fr_.8fr] lg:px-10"><div className="space-y-6"><Panel title="This week in class" icon="spark"><p>{classRecord.announcements?.[0]?.message ?? 'Class announcements will appear here.'}</p></Panel><Panel title="Homework & assignments" icon="document"><div className="divide-y divide-slate-200">{(classRecord.homework ?? []).map((item) => <div className="grid gap-2 py-4 sm:grid-cols-[120px_1fr_auto]" key={item.id}><strong className="text-[#0080aa]">{item.subject}</strong><span>{item.title}</span><small className="font-bold text-[#637789]">{new Date(item.dueDate).toLocaleDateString('en-ZA')}</small></div>)}</div></Panel><Panel title="Subjects" icon="book"><div className="flex flex-wrap gap-2">{(classRecord.subjects ?? []).map((subject) => <span className="rounded-full bg-[#eef5f8] px-4 py-2 text-sm font-bold" key={subject.id}>{subject.name}</span>)}</div></Panel></div><aside className="space-y-6"><div className="rounded-[2rem] bg-[#f5c400] p-8"><p className="text-xs font-extrabold uppercase tracking-[.14em]">Class teacher</p><div className="mt-6 grid size-20 place-items-center rounded-3xl bg-white/60 font-display text-3xl">{teacher.split(' ').slice(-1)[0][0]}</div><h2 className="mt-5 text-xl font-extrabold">{teacher}</h2><p className="mt-2 text-sm">Bachelor of Education · CAPS trained</p></div><div className="rounded-[2rem] bg-white p-7"><h2 className="font-extrabold">Class snapshot</h2><dl className="mt-5 space-y-4 text-sm"><div className="flex justify-between"><dt>Learners</dt><dd className="font-extrabold">{classRecord.learnerCount}</dd></div><div className="flex justify-between"><dt>Stream</dt><dd className="font-extrabold">Class {classRecord.stream}</dd></div><div className="flex justify-between"><dt>School year</dt><dd className="font-extrabold">2027</dd></div></dl></div></aside></div></section>
  </main></PublicShell>
}

function Panel({ title, icon, children }: { title: string; icon: 'spark' | 'document' | 'book'; children: React.ReactNode }) {
  return <section className="rounded-[2rem] bg-white p-7 sm:p-8"><div className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-[#dceef5] text-[#007da7]"><Icon name={icon} /></span><h2 className="text-xl font-extrabold">{title}</h2></div><div className="mt-6 leading-7 text-[#52697f]">{children}</div></section>
}
