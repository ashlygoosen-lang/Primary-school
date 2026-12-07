import { Icon } from '@/components/site/Icon'
import { PageHero } from '@/components/site/PageHero'
import { PublicShell } from '@/components/site/PublicShell'
import { AdmissionForm } from './AdmissionForm'

export default function AdmissionsPage() {
  return <PublicShell><main><PageHero eyebrow="Admissions" title="Start your child’s journey." description="Applications are welcomed for Grade R to Grade 7, subject to age requirements, documentation and available places." />
    <section className="bg-[#f5f4ed] py-20"><div className="mx-auto grid max-w-[1180px] gap-10 px-5 lg:grid-cols-[.75fr_1.25fr] lg:px-10"><div><h2 className="font-display text-4xl">What you&apos;ll need</h2><div className="mt-7 space-y-4">{['Learner birth certificate', 'Parent or guardian identity document', 'Latest school report, where applicable', 'Proof of residential address', 'Transfer card for current learners'].map((item) => <p className="flex items-start gap-3 rounded-xl bg-white p-4 text-sm font-semibold" key={item}><span className="text-[#0080aa]"><Icon name="check" size={18} /></span>{item}</p>)}</div><div className="mt-8 rounded-[2rem] bg-[#082f55] p-7 text-white"><h3 className="font-extrabold">Application process</h3><ol className="mt-5 space-y-4 text-sm text-white/70"><li><strong className="text-[#f5c400]">01</strong> Submit the online form</li><li><strong className="text-[#f5c400]">02</strong> Provide supporting documents</li><li><strong className="text-[#f5c400]">03</strong> School review and feedback</li><li><strong className="text-[#f5c400]">04</strong> Placement and confirmation</li></ol></div></div><AdmissionForm /></div></section>
  </main></PublicShell>
}
