import { Icon } from '@/components/site/Icon'
import { PageHero } from '@/components/site/PageHero'
import { PublicShell } from '@/components/site/PublicShell'
import { ContactForm } from './ContactForm'

export default function ContactPage() {
  return <PublicShell><main><PageHero eyebrow="Contact us" title="We’d love to hear from you." description="Speak to our school office, arrange a visit or send us a message." />
    <section className="bg-[#f5f4ed] py-20"><div className="mx-auto grid max-w-[1100px] gap-8 px-5 lg:grid-cols-[.8fr_1.2fr] lg:px-10"><div className="rounded-[2rem] bg-[#082f55] p-8 text-white"><h2 className="font-display text-3xl">School office</h2><div className="mt-8 space-y-6 text-sm text-white/70"><p className="flex gap-3"><Icon name="map" /> Prestwich Street, 8001 Cape Town, Western Cape, South Africa</p><a className="flex gap-3" href="tel:+27214191647"><Icon name="phone" /> 021 419 1647</a><a className="flex gap-3" href="mailto:office@prestwichstreet.co.za"><Icon name="mail" /> office@prestwichstreet.co.za</a><p className="flex gap-3"><Icon name="clock" /> Monday–Friday, 07:15–15:30</p></div><div className="mt-10 rounded-2xl bg-white/8 p-5"><p className="text-xs font-extrabold uppercase tracking-[.14em] text-[#f5c400]">Principal&apos;s office</p><p className="mt-3 font-bold">Appointments via the school office</p></div></div><ContactForm /></div></section>
  </main></PublicShell>
}
