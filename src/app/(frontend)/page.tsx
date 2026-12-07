import Image from 'next/image'
import Link from 'next/link'
import { PublicShell } from '@/components/site/PublicShell'
import { Icon, type IconName } from '@/components/site/Icon'
import { gradeData, terms2027 } from '@/lib/school-data'

const values = [
  ['heart', 'Care', 'Every learner is known, supported and valued.'],
  ['spark', 'Curiosity', 'We ask bold questions and love discovering answers.'],
  ['shield', 'Integrity', 'We act with honesty, respect and responsibility.'],
  ['users', 'Belonging', 'Our diversity makes our school community stronger.'],
]

export default function HomePage() {
  return (
    <PublicShell>
      <main>
        <section className="relative isolate min-h-[680px] overflow-hidden" data-motion-hero>
          <Image alt="Primary school learners collaborating in a modern classroom" className="motion-hero-image object-cover object-[64%_center]" fill loading="eager" sizes="100vw" src="/school-hero.png" unoptimized />
          <div className="motion-hero-overlay absolute inset-0 bg-[linear-gradient(90deg,rgba(4,30,56,.96)_0%,rgba(4,35,64,.82)_38%,rgba(4,34,61,.16)_72%)]" />
          <div className="motion-hero-orb motion-parallax-orb absolute -left-20 bottom-[-145px] size-[330px] rounded-full border-[70px] border-[#f5c400]/90" />
          <div className="relative mx-auto flex min-h-[680px] max-w-[1440px] items-center px-5 py-20 lg:px-10">
            <div className="max-w-[760px] text-white">
              <p className="motion-hero-kicker mb-7 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-[.18em] backdrop-blur"><span className="size-2 rounded-full bg-[#f5c400]" /> Grade R to Grade 7</p>
              <h1 className="motion-hero-title font-display text-[clamp(3.5rem,7vw,6.8rem)] leading-[.88] tracking-[-.055em]">Building a Foundation for a <span className="text-[#f5c400]">Brighter Future.</span></h1>
              <p className="motion-hero-copy mt-7 max-w-[660px] text-lg leading-8 text-white/78">Providing quality education, nurturing young minds and developing tomorrow&apos;s leaders from Grade R to Grade 7.</p>
              <div className="motion-hero-actions mt-9 flex flex-col gap-4 sm:flex-row">
                <Link className="group flex items-center justify-center gap-3 rounded-full bg-[#f5c400] px-7 py-4 font-extrabold text-[#092f55]" href="/admissions">Apply for admission <Icon name="arrow" /></Link>
                <Link className="flex items-center justify-center gap-3 rounded-full border border-white/40 bg-white/5 px-7 py-4 font-bold backdrop-blur" href="/about">Explore our school <Icon name="arrow" /></Link>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-white py-24">
          <div className="mx-auto grid max-w-[1260px] items-center gap-16 px-5 md:grid-cols-2 lg:px-10">
            <div className="motion-media relative aspect-[4/3] overflow-hidden rounded-[2.5rem_2.5rem_8rem_2.5rem]">
              <Image alt="Learners exploring a classroom project" className="scale-125 object-cover object-[68%_center]" fill sizes="(max-width: 768px) 100vw, 50vw" src="/school-hero.png" unoptimized />
              <div className="absolute bottom-6 left-6 rounded-2xl bg-[#f5c400] p-5 shadow-xl"><strong className="font-display text-4xl">24</strong><span className="ml-2 text-sm font-extrabold">vibrant classes</span></div>
            </div>
            <div>
              <p className="section-kicker">Welcome to our school</p>
              <h2 className="mt-4 font-display text-[clamp(2.8rem,5vw,5rem)] leading-[.98] tracking-[-.04em]">A place to learn, grow and <span className="text-[#0080aa]">belong.</span></h2>
              <p className="mt-7 text-lg leading-8 text-[#52697f]">Prestwich Street Primary is a caring South African school where academic ambition meets whole-child development. Our CAPS-aligned programme builds strong foundations while sport, culture and leadership help every learner shine.</p>
              <div className="mt-8 flex flex-wrap gap-3">{['CAPS-aligned', 'Inclusive learning', 'Safe campus', 'Future focused'].map((item) => <span className="rounded-full bg-[#eef5f8] px-4 py-2 text-xs font-extrabold" key={item}>{item}</span>)}</div>
            </div>
          </div>
        </section>

        <section className="bg-[#082f55] py-24 text-white">
          <div className="mx-auto max-w-[1260px] px-5 lg:px-10">
            <div className="max-w-2xl"><p className="section-kicker text-[#f5c400]">What guides us</p><h2 className="mt-4 font-display text-5xl tracking-[-.04em] sm:text-6xl">Values lived every day.</h2></div>
            <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{values.map(([icon, title, text], index) => <article className="rounded-3xl border border-white/10 bg-white/[.055] p-7" key={title}><span className={`grid size-12 place-items-center rounded-2xl ${index === 0 ? 'bg-[#f5c400] text-[#082f55]' : 'bg-white/10 text-[#f5c400]'}`}><Icon name={icon as IconName} /></span><h3 className="mt-8 text-xl font-extrabold">{title}</h3><p className="mt-3 text-sm leading-6 text-white/60">{text}</p></article>)}</div>
          </div>
        </section>

        <section className="bg-[#f5f4ed] py-24">
          <div className="mx-auto max-w-[1260px] px-5 lg:px-10">
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end"><div><p className="section-kicker">Learning journey</p><h2 className="mt-3 font-display text-5xl tracking-[-.04em] sm:text-6xl">Grades R–7</h2></div><Link className="flex items-center gap-3 font-extrabold" href="/grades">Explore all grades <Icon name="arrow" /></Link></div>
            <div className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-4">{gradeData.map((grade, index) => <Link className={`group rounded-3xl p-6 transition hover:-translate-y-1 ${index === 0 ? 'bg-[#f5c400]' : 'bg-white shadow-[0_12px_35px_rgba(8,47,85,.06)]'}`} href={`/grades/${grade.slug}/a`} key={grade.slug}><p className="text-xs font-extrabold uppercase tracking-[.12em] text-[#0080aa]">{grade.phase}</p><h3 className="mt-6 font-display text-3xl">{grade.name}</h3><p className="mt-2 text-sm text-[#637789]">{grade.ages}</p><span className="mt-6 inline-flex transition group-hover:translate-x-2"><Icon name="arrow" /></span></Link>)}</div>
          </div>
        </section>

        <section className="bg-white py-24">
          <div className="mx-auto grid max-w-[1260px] gap-14 px-5 lg:grid-cols-[.75fr_1.25fr] lg:px-10">
            <div><p className="section-kicker">2027 school year</p><h2 className="mt-3 font-display text-5xl leading-none tracking-[-.04em]">Plan the year with confidence.</h2><p className="mt-6 leading-7 text-[#637789]">Four focused terms, meaningful milestones and a full programme of academic, sporting and cultural opportunities.</p><Link className="mt-8 inline-flex items-center gap-3 rounded-full bg-[#082f55] px-6 py-3 font-extrabold text-white" href="/calendar">Open calendar <Icon name="arrow" /></Link></div>
            <div className="grid gap-4 sm:grid-cols-2">{terms2027.map((term) => <article className="rounded-3xl border border-[#0b355d]/10 p-6" key={term.term}><span className={`rounded-full px-3 py-1 text-xs font-extrabold ${term.color}`}>{term.weeks} weeks</span><h3 className="mt-5 text-xl font-extrabold">{term.term}</h3><p className="mt-2 text-sm text-[#637789]">{term.dates}</p></article>)}</div>
          </div>
        </section>

        <section className="relative overflow-hidden bg-[#f5c400] py-20">
          <div className="absolute -left-20 -top-20 size-72 rounded-full border-[58px] border-white/30" />
          <div className="relative mx-auto flex max-w-[1100px] flex-col items-center justify-between gap-8 px-5 text-center md:flex-row md:text-left lg:px-10"><div><p className="text-xs font-extrabold uppercase tracking-[.18em]">Admissions now open</p><h2 className="mt-3 max-w-2xl font-display text-5xl leading-none tracking-[-.04em]">Your child&apos;s next chapter starts here.</h2></div><Link className="flex shrink-0 items-center gap-3 rounded-full bg-[#082f55] px-8 py-4 font-extrabold text-white" href="/admissions">Start an application <Icon name="arrow" /></Link></div>
        </section>
      </main>
    </PublicShell>
  )
}
