import type { Where } from 'payload'

export const VIDEO_MIME = ['video/mp4', 'video/quicktime', 'video/webm', 'video/x-matroska', 'video/x-m4v']
export const MATERIAL_MIME: Record<string, string[]> = {
  'application/pdf': ['pdf'],
  'application/vnd.ms-powerpoint': ['ppt'],
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': ['pptx'],
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['docx'],
}
export const THUMB_MIME: Record<string, string[]> = { 'image/jpeg': ['jpg', 'jpeg'], 'image/png': ['png'], 'image/webp': ['webp'] }
export const VIDEO_EXT = ['mp4', 'm4v', 'mov', 'webm', 'mkv']
export const MAX_VIDEO_BYTES = Number(process.env.MAX_VIDEO_MB ?? 2048) * 1024 * 1024
export const MAX_MATERIAL_BYTES = 100 * 1024 * 1024
export const MAX_THUMB_BYTES = 5 * 1024 * 1024

/** What learners (and parents' progress view) may see: processed, approved, published and not scheduled for later. */
export const visibleWhere = (): Where => ({
  and: [
    { status: { equals: 'ready' } },
    { approvalStatus: { equals: 'approved' } },
    { publishStatus: { equals: 'published' } },
    { or: [{ publishAt: { exists: false } }, { publishAt: { less_than_equal: new Date().toISOString() } }] },
  ],
})
export const isVisible = (l: { status?: string | null; approvalStatus?: string | null; publishStatus?: string | null; publishAt?: string | null }) =>
  l.status === 'ready' && l.approvalStatus === 'approved' && l.publishStatus === 'published' && (!l.publishAt || new Date(l.publishAt).getTime() <= Date.now())

export const extOf = (name: string) => (name.split('.').pop() ?? '').toLowerCase()
export const safeName = (name: string) => name.replace(/[^\w.\- ]+/g, '_').slice(0, 120)
export const fmtDuration = (s?: number | null) => (s ? `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}` : '—')

/** Magic-byte check so a renamed file cannot masquerade as a PDF / image / Office document. */
export function sniffOk(mime: string, b: Uint8Array): boolean {
  const hex = Array.from(b.slice(0, 12)).map((x) => x.toString(16).padStart(2, '0')).join('')
  const ascii = String.fromCharCode(...b.slice(0, 12))
  if (mime === 'application/pdf') return ascii.startsWith('%PDF')
  if (mime === 'image/jpeg') return hex.startsWith('ffd8ff')
  if (mime === 'image/png') return hex.startsWith('89504e47')
  if (mime === 'image/webp') return ascii.startsWith('RIFF') && ascii.slice(8, 12) === 'WEBP'
  if (mime.includes('openxmlformats')) return hex.startsWith('504b0304')
  if (mime === 'application/vnd.ms-powerpoint') return hex.startsWith('d0cf11e0')
  return true // videos are validated by ffprobe in the worker
}
