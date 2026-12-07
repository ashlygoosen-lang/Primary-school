import { NextResponse } from 'next/server'
import { PDFDocument, StandardFonts, rgb, type PDFFont } from 'pdf-lib'
import { appAuth } from '@/lib/app-auth'
import { getPayloadClient } from '@/lib/payload'

export const dynamic = 'force-dynamic'
const latin = (s: unknown) => String(s ?? '').replace(/[^\x20-\x7E\u00A0-\u00FF]/g, '?') // standard PDF fonts are Latin-1 only
const wrap = (t: string, f: PDFFont, size: number, w: number) => { const out: string[] = []; let line = ''; for (const word of latin(t).split(/\s+/)) { const next = line ? `${line} ${word}` : word; if (f.widthOfTextAtSize(next, size) > w && line) { out.push(line); line = word } else line = next } if (line) out.push(line); return out }

/** Term report as a PDF. Access is decided by the same rules as the portal: staff of the class/school, or the learner/parent once published. */
export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const user = await appAuth.currentUser() as { id: string | number; status?: string } | null
  if (!user || user.status !== 'active') return NextResponse.json({ error: 'Please sign in.' }, { status: 401 })
  const id = (await ctx.params).id; const payload = await getPayloadClient()
  const r = await payload.findByID({ collection: 'term-reports', id: /^\d+$/.test(id) ? Number(id) : id, user: user as never, overrideAccess: false, depth: 2 }).catch(() => null)
  if (!r) return NextResponse.json({ error: 'Report not found.' }, { status: 404 })
  const learner = r.learner as { fullName?: string; admissionNumber?: string; class?: { name?: string }; grade?: { name?: string } }
  const school = (await payload.findByID({ collection: 'schools', id: typeof r.school === 'object' ? (r.school as { id: number }).id : (r.school as number), depth: 0, overrideAccess: true }).catch(() => null))?.name ?? 'School'
  const pdf = await PDFDocument.create(); const page = pdf.addPage([595, 842]); const font = await pdf.embedFont(StandardFonts.Helvetica), bold = await pdf.embedFont(StandardFonts.HelveticaBold)
  const navy = rgb(0.03, 0.18, 0.33); let y = 800
  const text = (t: string, x: number, size = 10, f = font, c = rgb(0.1, 0.1, 0.1)) => page.drawText(latin(t), { x, y, size, font: f, color: c })
  page.drawRectangle({ x: 0, y: 790, width: 595, height: 52, color: navy }); y = 810; text(school, 40, 18, bold, rgb(1, 1, 1)); y = 796; text(`Term ${r.term} Report - ${r.year}`, 40, 10, font, rgb(0.96, 0.77, 0))
  y = 765; text(learner.fullName ?? '', 40, 14, bold); y -= 16; text(`Admission no: ${learner.admissionNumber ?? ''}    Grade: ${typeof learner.grade === 'object' ? learner.grade?.name ?? '' : ''}    Class: ${typeof learner.class === 'object' ? learner.class?.name ?? '' : ''}`, 40, 10)
  y -= 14; text(r.status === 'published' ? 'Official - published by school management' : 'DRAFT - not yet published', 40, 9, bold, r.status === 'published' ? rgb(0.05, 0.5, 0.25) : rgb(0.8, 0.2, 0.2))
  y -= 28; for (const [h, x] of [['Subject', 40], ['%', 190], ['Level', 235], ['Achievement', 285], ['Comment', 400]] as [string, number][]) text(h, x, 9, bold, navy); y -= 4; page.drawLine({ start: { x: 40, y }, end: { x: 555, y }, thickness: 1, color: navy })
  for (const s of r.subjects ?? []) {
    y -= 16; text(s.subject, 40, 10); text(`${s.percentage ?? ''}`, 190); text(`${s.level ?? ''}`, 240); text((s.descriptor ?? '').replace(' achievement', ''), 285, 9)
    const lines = wrap(s.comment ?? '', font, 8, 155); lines.slice(0, 3).forEach((l, i) => { if (i) y -= 10; text(l, 400, 8) })
  }
  y -= 22; text(`Overall average: ${r.overallPercentage ?? 0}%`, 40, 12, bold)
  y -= 22; text('Attendance', 40, 11, bold, navy); y -= 15; text(`Present: ${r.attendance?.present ?? 0}    Absent: ${r.attendance?.absent ?? 0}    Late: ${r.attendance?.late ?? 0}    Excused: ${r.attendance?.excused ?? 0}`, 40)
  if (r.overallComment) { y -= 24; text("Teacher's comment", 40, 11, bold, navy); for (const l of wrap(r.overallComment, font, 10, 510).slice(0, 8)) { y -= 14; text(l, 40) } }
  y = 70; page.drawLine({ start: { x: 40, y: y + 14 }, end: { x: 555, y: y + 14 }, thickness: 0.5, color: rgb(0.7, 0.7, 0.7) }); text('Achievement levels: 7 = 80-100% Outstanding | 6 = 70-79% Meritorious | 5 = 60-69% Substantial | 4 = 50-59% Adequate | 3 = 40-49% Moderate | 2 = 30-39% Elementary | 1 = 0-29% Not achieved', 40, 6.5, font, rgb(0.4, 0.4, 0.4))
  const bytes = await pdf.save()
  return new NextResponse(Buffer.from(bytes), { headers: { 'Content-Type': 'application/pdf', 'Content-Disposition': `attachment; filename="term-${r.term}-report.pdf"`, 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' } })
}
