import { PageHero } from '@/components/site/PageHero'
import { PublicShell } from '@/components/site/PublicShell'
import { terms2027 } from '@/lib/school-data'
import { getPublicEvents } from '@/lib/school-content'

export default async function CalendarPage() {
  const events = await getPublicEvents()
  return <PublicShell><main><PageHero eyebrow="School calendar 2027" title="A year of learning and celebration." description="Explore term dates, assessments, parent meetings, sport, cultural activities and important school milestones." />
    <section className="bg-[#f5f4ed] py-20"><div className="mx-auto max-w-[1260px] px-5 lg:px-10"><div className="grid gap-4 md:grid-cols-4">{terms2027.map((term) => <article className="rounded-3xl bg-white p-6" key={term.term}><span className={`rounded-full px-3 py-1 text-xs font-extrabold ${term.color}`}>{term.weeks} weeks</span><h2 className="mt-5 text-xl font-extrabold">{term.term}</h2><p className="mt-2 text-sm leading-6 text-[#637789]">{term.dates}</p></article>)}</div><div className="mt-10 overflow-hidden rounded-[2rem] bg-white"><div className="grid bg-[#082f55] px-6 py-4 font-extrabold text-white sm:grid-cols-[110px_1fr_120px]"><span>Date</span><span>Event</span><span className="hidden sm:block">Category</span></div>{events.length ? events.map((event) => <div className="grid gap-2 border-b border-slate-100 px-6 py-5 sm:grid-cols-[110px_1fr_120px]" key={event.id}><strong>{new Date(event.startDate).toLocaleDateString('en-ZA', { day: 'numeric', month: 'short' })}</strong><span>{event.title}</span><span className="text-sm font-bold capitalize text-[#0080aa]">{event.category.replaceAll('-', ' ')}</span></div>) : <p className="p-8 text-[#637789]">No published events yet.</p>}</div></div></section>
  </main></PublicShell>
}
