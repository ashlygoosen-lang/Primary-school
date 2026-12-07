import Link from 'next/link'
import { Icon } from '@/components/site/Icon'
import { PageHero } from '@/components/site/PageHero'
import { PublicShell } from '@/components/site/PublicShell'
import { getPublicNews } from '@/lib/school-content'

export default async function NewsPage() {
  const stories = await getPublicNews()
  return <PublicShell><main><PageHero eyebrow="News & announcements" title="Stories from our school." description="Achievements, updates, important notices and the everyday moments that bring our community together." />
    <section className="bg-[#f5f4ed] py-20"><div className="mx-auto grid max-w-[1260px] gap-6 px-5 md:grid-cols-2 lg:grid-cols-3 lg:px-10">{stories.length ? stories.map((story, index) => <article className="overflow-hidden rounded-[2rem] bg-white shadow-[0_14px_40px_rgba(8,47,85,.06)]" key={story.id}><div className={`grid aspect-[1.8] place-items-center ${index % 3 === 0 ? 'bg-[#dceef5]' : index % 3 === 1 ? 'bg-[#f5c400]' : 'bg-[#dce9d5]'}`}><span className="font-display text-4xl capitalize">{story.category.split('-')[0]}</span></div><div className="p-7"><div className="flex gap-3 text-[10px] font-extrabold uppercase tracking-[.14em]"><span className="text-[#0080aa]">{story.category.replaceAll('-', ' ')}</span><span>{new Date(story.publishedAt).toLocaleDateString('en-ZA', { day: 'numeric', month: 'long', year: 'numeric' })}</span></div><h2 className="mt-4 text-xl font-extrabold leading-7">{story.title}</h2><p className="mt-3 text-sm leading-6 text-[#637789]">{story.excerpt}</p><Link className="mt-6 inline-flex" href="/news"><Icon name="arrow" /></Link></div></article>) : <p className="rounded-2xl bg-white p-8">No published stories yet.</p>}</div></section>
  </main></PublicShell>
}
