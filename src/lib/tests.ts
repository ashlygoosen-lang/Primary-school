/** Shared (client + server) assessment helpers. No secrets here. */
export type QType = 'mcq' | 'truefalse' | 'short' | 'long'
export type Question = { type: QType; prompt: string; marks: number; options?: { text: string }[]; correctIndex?: number | null; correctBool?: 'true' | 'false' | null; acceptedAnswers?: string | null; modelAnswer?: string | null }
export type Answers = Record<string, { choice?: number; bool?: 'true' | 'false'; text?: string }>
export type MarkRow = { awarded: number | null; auto: boolean; comment?: string }
export type Marks = Record<string, MarkRow>

export const norm = (s: string) => s.normalize('NFKC').trim().toLowerCase().replace(/\s+/g, ' ')
export const acceptedList = (q: Question) => (q.acceptedAnswers ?? '').split('\n').map(norm).filter(Boolean)
export const totalAvailable = (qs: Question[]) => qs.reduce((n, q) => n + Number(q.marks || 0), 0)

/** Marks everything that can be marked automatically; the rest stays `awarded: null` for the teacher. */
export function autoMark(qs: Question[], answers: Answers): { marks: Marks; pendingManual: number; total: number } {
  const marks: Marks = {}; let pending = 0, total = 0
  qs.forEach((q, i) => {
    const a = answers[String(i)]; const m = Number(q.marks || 0)
    let awarded: number | null = null
    if (q.type === 'mcq') awarded = a?.choice !== undefined && a.choice === q.correctIndex ? m : 0
    else if (q.type === 'truefalse') awarded = a?.bool !== undefined && a.bool === q.correctBool ? m : 0
    else if (q.type === 'short' && acceptedList(q).length) awarded = a?.text && acceptedList(q).includes(norm(a.text)) ? m : 0
    // an unanswered manual question needs no teacher time
    if (awarded === null && !(a?.text ?? '').trim()) awarded = 0
    marks[String(i)] = { awarded, auto: awarded !== null && (q.type !== 'long' && !(q.type === 'short' && !acceptedList(q).length)) }
    if (awarded === null) pending++; else total += awarded
  })
  return { marks, pendingManual: pending, total }
}
export const recompute = (qs: Question[], marks: Marks) => {
  let total = 0, pending = 0
  qs.forEach((_q, i) => { const a = marks[String(i)]?.awarded; if (a == null) pending++; else total += a })
  return { total, pending }
}
export const pct = (score: number, avail: number) => (avail > 0 ? Math.round((score / avail) * 1000) / 10 : 0)

/** South African CAPS achievement scale (Grades 1–7). */
export const LEVELS: { min: number; level: number; label: string }[] = [
  { min: 80, level: 7, label: 'Outstanding achievement' }, { min: 70, level: 6, label: 'Meritorious achievement' }, { min: 60, level: 5, label: 'Substantial achievement' },
  { min: 50, level: 4, label: 'Adequate achievement' }, { min: 40, level: 3, label: 'Moderate achievement' }, { min: 30, level: 2, label: 'Elementary achievement' }, { min: 0, level: 1, label: 'Not achieved' },
]
export const levelFor = (p: number) => LEVELS.find((l) => p >= l.min)!
/** 2027 learner terms (from the school calendar). */
export const TERMS_2027: Record<string, [string, string]> = { '1': ['2027-01-13', '2027-03-19'], '2': ['2027-04-06', '2027-06-25'], '3': ['2027-07-20', '2027-09-22'], '4': ['2027-10-05', '2027-12-08'] }
