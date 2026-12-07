import type { ReactNode } from 'react'

export const Page = ({ title, kicker, subtitle, children, action }: { title: string; kicker?: string; subtitle?: string; children: ReactNode; action?: ReactNode }) => (
  <div className="p-5 sm:p-8">
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        {kicker && <p className="text-xs font-extrabold uppercase tracking-[.14em] text-[#0080aa]">{kicker}</p>}
        <h1 className="mt-2 font-display text-4xl">{title}</h1>
        {subtitle && <p className="mt-2 max-w-2xl text-sm text-[#637789]">{subtitle}</p>}
      </div>
      {action}
    </div>
    <div className="mt-8">{children}</div>
  </div>
)

export const Card = ({ title, children, className = '' }: { title?: string; children: ReactNode; className?: string }) => (
  <section className={`rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 ${className}`}>
    {title && <h2 className="mb-4 text-lg font-extrabold">{title}</h2>}
    {children}
  </section>
)

export const Kpi = ({ value, label, note }: { value: string | number; label: string; note?: string }) => (
  <article className="rounded-2xl border border-slate-200 bg-white p-5">
    <strong className="block font-display text-4xl">{value}</strong>
    <p className="mt-1 text-sm font-bold text-[#637789]">{label}</p>
    {note && <small className="mt-2 block text-xs text-[#637789]">{note}</small>}
  </article>
)

const tones: Record<string, string> = {
  green: 'bg-emerald-50 text-emerald-700', amber: 'bg-amber-50 text-amber-700', red: 'bg-red-50 text-red-700', blue: 'bg-sky-50 text-sky-700', grey: 'bg-slate-100 text-slate-600',
}
export const Pill = ({ children, tone = 'grey' }: { children: ReactNode; tone?: keyof typeof tones }) => (
  <span className={`inline-block rounded-full px-2.5 py-1 text-xs font-bold ${tones[tone]}`}>{children}</span>
)

export const Table = ({ head, rows, empty = 'Nothing to show yet.' }: { head: string[]; rows: ReactNode[][]; empty?: string }) => (
  <div className="overflow-x-auto">
    <table className="w-full min-w-[560px] text-left text-sm">
      <thead><tr className="border-b border-slate-200 text-xs font-extrabold uppercase tracking-[.08em] text-[#637789]">{head.map((h) => <th className="py-3 pr-4" key={h}>{h}</th>)}</tr></thead>
      <tbody>
        {rows.length ? rows.map((r, i) => <tr className="border-b border-slate-100" key={i}>{r.map((c, j) => <td className="py-3 pr-4 align-top" key={j}>{c}</td>)}</tr>) : <tr><td className="py-8 text-[#637789]" colSpan={head.length}>{empty}</td></tr>}
      </tbody>
    </table>
  </div>
)

export const Notice = ({ ok, error }: { ok?: string; error?: string }) =>
  error ? <p className="mb-5 rounded-xl bg-red-50 p-3 text-sm font-bold text-red-700" role="alert">{error}</p> : ok ? <p className="mb-5 rounded-xl bg-emerald-50 p-3 text-sm font-bold text-emerald-700" role="status">{ok}</p> : null

export const inputCls = 'mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm'
export const btnCls = 'rounded-full bg-[#082f55] px-5 py-2.5 text-sm font-extrabold text-white disabled:opacity-60'
export const NotBuilt = ({ title, phase, items }: { title: string; phase: string; items: string[] }) => (
  <Page title={title} kicker={`Planned – ${phase}`} subtitle="This module has not been built yet. It is listed here so nothing is mistaken for working functionality.">
    <Card title="Scope still to build"><ul className="list-disc space-y-1 pl-5 text-sm text-[#637789]">{items.map((i) => <li key={i}>{i}</li>)}</ul></Card>
  </Page>
)
