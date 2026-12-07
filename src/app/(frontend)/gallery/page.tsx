import Image from 'next/image'
import { PageHero } from '@/components/site/PageHero'
import { PublicShell } from '@/components/site/PublicShell'

const categories = ['School activities', 'Classrooms', 'Sports', 'Cultural events', 'Learner achievements', 'Celebrations']

export default function GalleryPage() {
  return <PublicShell><main><PageHero eyebrow="School gallery" title="Moments that make us proud." description="A glimpse into the learning, friendship, creativity and celebration that fill our school year." />
    <section className="bg-white py-20"><div className="mx-auto max-w-[1260px] px-5 lg:px-10"><div className="flex flex-wrap gap-2">{categories.map((item) => <span className="rounded-full bg-[#eef5f8] px-4 py-2 text-sm font-bold" key={item}>{item}</span>)}</div><div className="mt-10 grid auto-rows-[220px] gap-4 sm:grid-cols-2 lg:grid-cols-3">{categories.map((item, index) => <figure className={`motion-media group relative overflow-hidden rounded-3xl ${index === 0 || index === 5 ? 'sm:row-span-2' : ''}`} key={item}><Image alt={`${item} at Prestwich Street Primary`} className={`object-cover transition duration-500 group-hover:scale-105 ${index % 2 ? 'object-[55%_center]' : 'object-[70%_center]'}`} fill sizes="(max-width: 768px) 100vw, 33vw" src="/school-hero.png" unoptimized /><figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#082f55] to-transparent p-6 pt-16 font-extrabold text-white">{item}</figcaption></figure>)}</div></div></section>
  </main></PublicShell>
}
