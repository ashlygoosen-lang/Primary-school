import { Icon, type IconName } from './Icon'
import { PageHero } from './PageHero'

type Section = { title: string; text: string; icon?: IconName; list?: string[] }

export function InfoPage({ eyebrow, title, description, sections }: { eyebrow: string; title: string; description: string; sections: Section[] }) {
  return (
    <main>
      <PageHero eyebrow={eyebrow} title={title} description={description} />
      <section className="bg-[#f5f4ed] py-20">
        <div className="mx-auto grid max-w-[1260px] gap-6 px-5 md:grid-cols-2 lg:px-10">
          {sections.map((section, index) => (
            <article className={`rounded-[2rem] p-8 sm:p-10 ${index === 0 ? 'bg-[#f5c400]' : 'bg-white shadow-[0_16px_45px_rgba(8,47,85,.06)]'}`} key={section.title}>
              <span className={`grid size-12 place-items-center rounded-2xl ${index === 0 ? 'bg-[#082f55] text-white' : 'bg-[#e9f4f8] text-[#007da7]'}`}><Icon name={section.icon ?? 'spark'} /></span>
              <h2 className="mt-8 font-display text-3xl tracking-[-.03em]">{section.title}</h2>
              <p className="mt-4 leading-7 text-[#52697f]">{section.text}</p>
              {section.list && <ul className="mt-6 grid gap-3">{section.list.map((item) => <li className="flex items-start gap-3 text-sm font-semibold" key={item}><span className="mt-1 text-[#0080aa]"><Icon name="check" size={16} /></span>{item}</li>)}</ul>}
            </article>
          ))}
        </div>
      </section>
    </main>
  )
}
