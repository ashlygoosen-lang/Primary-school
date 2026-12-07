import type { ReactNode } from 'react'

export function PageHero({ eyebrow, title, description, children }: { eyebrow: string; title: string; description: string; children?: ReactNode }) {
  return (
    <section className="relative isolate overflow-hidden bg-[#082f55] py-20 text-white sm:py-24" data-motion-hero>
      <div className="motion-hero-orb motion-parallax-orb absolute -right-20 -top-20 size-72 rounded-full border-[54px] border-white/5" />
      <div className="motion-hero-orb motion-parallax-orb absolute -bottom-32 left-[18%] size-64 rounded-full border-[48px] border-[#f5c400]/20" />
      <div className="relative mx-auto max-w-[1260px] px-5 lg:px-10">
        <p className="motion-hero-kicker section-kicker text-[#f5c400]">{eyebrow}</p>
        <h1 className="motion-hero-title mt-4 max-w-4xl font-display text-[clamp(3rem,7vw,6rem)] leading-[.95] tracking-[-.045em]">{title}</h1>
        <p className="motion-hero-copy mt-6 max-w-2xl text-lg leading-8 text-white/68">{description}</p>
        {children && <div className="motion-hero-actions">{children}</div>}
      </div>
    </section>
  )
}
