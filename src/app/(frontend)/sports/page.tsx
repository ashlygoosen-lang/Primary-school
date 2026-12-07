import Link from 'next/link'
import { Icon } from '@/components/site/Icon'
import { PageHero } from '@/components/site/PageHero'
import { PublicShell } from '@/components/site/PublicShell'

const sportGroups = [
  {
    title: 'Team sports',
    description: 'Age-appropriate team programmes build communication, discipline and the confidence to contribute.',
    items: ['Soccer', 'Netball', 'Cricket and mini-cricket', 'Rugby and hockey opportunities'],
    icon: 'users' as const,
  },
  {
    title: 'Athletics & endurance',
    description: 'Running, jumping and throwing activities help learners develop healthy movement habits and personal goals.',
    items: ['Track and field', 'Cross-country', 'Fitness and conditioning', 'Inter-school opportunities'],
    icon: 'chart' as const,
  },
  {
    title: 'Foundation Phase movement',
    description: 'Younger learners grow their coordination, balance and enjoyment of active play through structured movement.',
    items: ['Fundamental movement skills', 'Mini-games', 'Cooperative play', 'Sportsmanship'],
    icon: 'heart' as const,
  },
]

export default function SportsPage() {
  return (
    <PublicShell>
      <main>
        <PageHero
          eyebrow="Sport at Prestwich Street"
          title="Move with purpose. Play with pride."
          description="Our sports programme gives learners opportunities to be active, develop skills and experience the teamwork, resilience and joy that come from participating together."
        />
        <section className="bg-[#f5f4ed] py-20">
          <div className="mx-auto max-w-[1260px] px-5 lg:px-10">
            <div className="grid gap-6 lg:grid-cols-3">
              {sportGroups.map((group, index) => (
                <article className={`rounded-[2rem] p-8 ${index === 0 ? 'bg-[#f5c400]' : 'bg-white shadow-[0_16px_45px_rgba(8,47,85,.06)]'}`} key={group.title}>
                  <span className={`grid size-12 place-items-center rounded-2xl ${index === 0 ? 'bg-[#082f55] text-white' : 'bg-[#e9f4f8] text-[#007da7]'}`}><Icon name={group.icon} /></span>
                  <h2 className="mt-8 font-display text-3xl tracking-[-.03em]">{group.title}</h2>
                  <p className="mt-4 leading-7 text-[#52697f]">{group.description}</p>
                  <ul className="mt-6 grid gap-3">
                    {group.items.map((item) => <li className="flex items-start gap-3 text-sm font-semibold" key={item}><span className="mt-1 text-[#0080aa]"><Icon name="check" size={16} /></span>{item}</li>)}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </section>
        <section className="bg-white py-20">
          <div className="mx-auto grid max-w-[1100px] items-center gap-10 px-5 md:grid-cols-[1.2fr_.8fr] lg:px-10">
            <div>
              <p className="section-kicker">Participation first</p>
              <h2 className="mt-4 font-display text-5xl leading-none tracking-[-.04em]">Every learner can find a way to take part.</h2>
              <p className="mt-6 max-w-2xl leading-7 text-[#52697f]">Offerings may vary by season, age group, coaching availability and competition calendar. Families receive current practice and fixture details through school communication channels.</p>
            </div>
            <div className="rounded-[2rem] bg-[#082f55] p-8 text-white">
              <p className="text-xs font-extrabold uppercase tracking-[.16em] text-[#f5c400]">Need current details?</p>
              <h3 className="mt-4 font-display text-3xl">Ask about the sports timetable.</h3>
              <Link className="mt-7 inline-flex items-center gap-3 rounded-full bg-[#f5c400] px-6 py-3 font-extrabold text-[#082f55]" href="/contact">Contact the school <Icon name="arrow" size={18} /></Link>
            </div>
          </div>
        </section>
      </main>
    </PublicShell>
  )
}
