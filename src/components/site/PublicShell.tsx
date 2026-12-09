import Image from 'next/image'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { Icon } from './Icon'

const aboutNav = [
  ['Our School', '/about'],
  ['Management', '/management'],
  ['Teachers', '/teachers'],
  ['Gallery', '/gallery'],
  ['Contact', '/contact'],
]

const topNav = [
  ['Academics', '/academics'],
  ['Grades & Classes', '/grades'],
  ['Sports', '/sports'],
  ['2027 Calendar', '/calendar'],
  ['Admissions', '/admissions'],
  ['News', '/news'],
]

export function PublicShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-[#f8f8f4] text-[#0b355d]">
      <header className="relative z-40 bg-white">
        <div className="bg-[#082f55] text-white">
          <div className="mx-auto flex max-w-[1440px] items-center justify-between px-5 py-2 text-xs font-semibold lg:px-10">
            <p className="hidden sm:block">Educate · Inspire · Transform</p>
            <div className="ml-auto flex gap-5">
              <a className="flex items-center gap-2 text-white/80 hover:text-white" href="tel:+27214191647"><Icon name="phone" size={14} /> 021 419 1647</a>
              <Link className="hidden text-white/80 hover:text-white sm:block" href="/login">Portal login</Link>
            </div>
          </div>
        </div>
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-5 px-5 py-3 lg:px-10">
          <Link href="/" aria-label="Prestwich Street Primary School home">
            <Image alt="Prestwich Street Primary School" className="h-auto w-[240px] object-contain sm:w-[330px]" height={180} loading="eager" src="/prestwich-school-brand.png" unoptimized width={681} />
          </Link>
          <nav aria-label="Main navigation" className="site-nav hidden items-center gap-6 xl:flex">
            <div className="nav-dropdown relative">
              <Link className="nav-primary-link flex items-center gap-2 text-[13px] font-extrabold text-[#183a5b] hover:text-[#007da7]" href="/about">
                About Us
                <span aria-hidden="true" className="nav-chevron" />
              </Link>
              <div className="nav-dropdown-panel">
                <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-[0_20px_55px_rgba(8,47,85,.16)]">
                  {aboutNav.map(([label, href]) => (
                    <Link className="block rounded-xl px-4 py-3 text-sm font-bold text-[#183a5b] hover:bg-[#eef5f8] hover:text-[#007da7]" href={href} key={href}>{label}</Link>
                  ))}
                </div>
              </div>
            </div>
            {topNav.map(([label, href]) => <Link className="nav-primary-link text-[13px] font-extrabold text-[#183a5b] hover:text-[#007da7]" href={href} key={href}>{label}</Link>)}
          </nav>
          <div className="hidden items-center gap-3 md:flex">
            <Link className="rounded-full bg-[#f5c400] px-5 py-3 text-sm font-extrabold shadow-[0_4px_0_#d4a900]" href="/admissions">Apply now</Link>
            <Link className="rounded-full border border-[#0b355d]/15 px-5 py-3 text-sm font-extrabold" href="/login">Portals</Link>
          </div>
          <details className="mobile-nav relative xl:hidden">
            <summary aria-label="Open main navigation" className="grid size-11 list-none place-items-center rounded-full bg-[#eef5f8]"><Icon name="menu" /></summary>
            <div className="mobile-nav-panel absolute right-0 top-14 w-[min(88vw,360px)] rounded-2xl border border-slate-200 bg-white p-3 shadow-2xl">
              <details className="mobile-about-nav">
                <summary className="flex list-none items-center justify-between rounded-xl px-4 py-3 text-sm font-extrabold hover:bg-[#eef5f8]">
                  About Us
                  <span aria-hidden="true" className="nav-chevron" />
                </summary>
                <div className="mb-2 ml-3 border-l-2 border-[#f5c400] pl-2">
                  {aboutNav.map(([label, href]) => <Link className="block rounded-xl px-4 py-2.5 text-sm font-semibold text-[#52697f] hover:bg-[#eef5f8]" href={href} key={href}>{label}</Link>)}
                </div>
              </details>
              {topNav.map(([label, href]) => <Link className="block rounded-xl px-4 py-3 text-sm font-bold hover:bg-[#eef5f8]" href={href} key={href}>{label}</Link>)}
              <Link className="mt-2 block rounded-xl bg-[#f5c400] px-4 py-3 text-center font-extrabold" href="/login">Portal login</Link>
            </div>
          </details>
        </div>
      </header>
      {children}
      <footer className="bg-[#dceef5] text-[#082f55]">
        <div className="mx-auto grid max-w-[1260px] gap-12 px-5 py-16 sm:grid-cols-2 lg:grid-cols-[1.4fr_.8fr_.8fr_1fr] lg:px-10">
          <div>
            <Image alt="Prestwich Street Primary School" className="h-auto w-[260px]" height={180} src="/prestwich-school-brand.png" unoptimized width={681} />
            <p className="mt-6 max-w-sm text-sm leading-6 text-[#52697f]">Building a foundation for a brighter future through quality South African primary education.</p>
          </div>
          <FooterLinks title="Explore" links={[['About us', '/about'], ['Academics', '/academics'], ['Sports', '/sports'], ['News', '/news'], ['Admissions', '/admissions']]} />
          <FooterLinks title="Families" links={[['2027 calendar', '/calendar'], ['Grades', '/grades'], ['Teachers', '/teachers'], ['Parent portal', '/portal/parent']]} />
          <div>
            <h3 className="font-extrabold">Contact</h3>
            <div className="mt-5 grid gap-4 text-sm text-[#52697f]">
              <p className="flex gap-3"><Icon name="map" size={18} /> Prestwich Street, 8001 Cape Town, Western Cape</p>
              <a className="flex gap-3" href="tel:+27214191647"><Icon name="phone" size={18} /> 021 419 1647</a>
              <a className="flex gap-3" href="mailto:office@prestwichstreet.co.za"><Icon name="mail" size={18} /> office@prestwichstreet.co.za</a>
            </div>
          </div>
        </div>
        <div className="border-t border-[#0b355d]/10 px-5 py-6 text-center text-xs text-[#52697f]">© 2027 Prestwich Street Primary School · POPIA · Accessibility · Safeguarding</div>
      </footer>
    </div>
  )
}

function FooterLinks({ title, links }: { title: string; links: string[][] }) {
  return <div><h3 className="font-extrabold">{title}</h3><div className="mt-5 grid gap-3 text-sm text-[#52697f]">{links.map(([label, href]) => <Link href={href} key={href}>{label}</Link>)}</div></div>
}
