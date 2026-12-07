/**
 * Video processing worker.  Run as its own process next to the web app:
 *   pnpm worker            # keeps polling
 *   pnpm worker -- --once  # process everything queued, then exit (tests / cron)
 * Needs: DATABASE_URL|SQLITE_PATH, PAYLOAD_SECRET, S3_*, and ffmpeg + ffprobe on PATH (or FFMPEG_PATH / FFPROBE_PATH).
 * Assumes ONE worker instance (it claims jobs with a status flip, not a distributed lock).
 */
import { spawn } from 'node:child_process'
import { createReadStream } from 'node:fs'
import { mkdir, mkdtemp, readdir, rm, stat, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pipeline } from 'node:stream/promises'
import { createWriteStream } from 'node:fs'
import type { Readable } from 'node:stream'
import { getPayload } from 'payload'
import config from '@payload-config'
import { getObject, putObject, storageConfig } from '../src/lib/storage'
import { notify } from '../src/lib/notify'

const FFMPEG = process.env.FFMPEG_PATH || 'ffmpeg', FFPROBE = process.env.FFPROBE_PATH || 'ffprobe'
const MAX_MINUTES = Number(process.env.MAX_LESSON_MINUTES ?? 240)
const ALLOWED_FORMATS = ['mov,mp4,m4a,3gp,3g2,mj2', 'matroska,webm', 'avi'] // anything else (hls, concat, image2…) is rejected
const LADDER = [{ name: '360p', h: 360, vb: 800, ab: 96 }, { name: '720p', h: 720, vb: 2500, ab: 128 }]
const once = process.argv.includes('--once')

const run = (cmd: string, args: string[], timeoutMs = 2 * 3600_000) => new Promise<string>((resolve, reject) => {
  const p = spawn(cmd, args, { stdio: ['ignore', 'pipe', 'pipe'] }); let out = '', err = ''
  const t = setTimeout(() => { p.kill('SIGKILL'); reject(new Error('Processing timed out.')) }, timeoutMs)
  p.stdout.on('data', (d) => (out += d)); p.stderr.on('data', (d) => (err = (err + d).slice(-4000)))
  p.on('error', (e) => { clearTimeout(t); reject(e) })
  p.on('close', (c) => { clearTimeout(t); c === 0 ? resolve(out) : reject(new Error(`${cmd} exited ${c}: ${err.split('\n').slice(-4).join(' ')}`)) })
})

type Probe = { format: { format_name: string; duration?: string }; streams: { codec_type: string; width?: number; height?: number }[] }
async function probe(file: string): Promise<Probe> { return JSON.parse(await run(FFPROBE, ['-v', 'error', '-protocol_whitelist', 'file', '-print_format', 'json', '-show_format', '-show_streams', file], 120_000)) }

async function processLesson(payload: Awaited<ReturnType<typeof getPayload>>, lesson: { id: string | number; videoKey?: string | null; school?: unknown; title: string; teacher?: unknown }) {
  const dir = await mkdtemp(join(tmpdir(), 'lesson-')); const src = join(dir, 'source')
  const school = (typeof lesson.school === 'object' ? (lesson.school as { id: number }).id : lesson.school) as string | number
  try {
    const obj = await getObject(lesson.videoKey!); await pipeline(obj.Body as Readable, createWriteStream(src))
    const pr = await probe(src)
    if (!ALLOWED_FORMATS.includes(pr.format.format_name)) throw new Error('This file is not a supported video container.')
    const v = pr.streams.find((s) => s.codec_type === 'video'); if (!v?.width || !v.height) throw new Error('No video track was found in this file.')
    const duration = Number(pr.format.duration); if (!duration || duration < 1) throw new Error('The video has no readable duration.')
    if (duration > MAX_MINUTES * 60) throw new Error(`The video is longer than ${MAX_MINUTES} minutes.`)
    const hasAudio = pr.streams.some((s) => s.codec_type === 'audio')

    const out = join(dir, 'hls'); await mkdir(out)
    // never upscale; always keep at least the lowest rung
    const rungs = LADDER.filter((r, i) => i === 0 || r.h <= v.height!)
    const master = ['#EXTM3U', '#EXT-X-VERSION:3']
    for (const r of rungs) {
      const h = Math.min(r.h, v.height!) , w = Math.round((v.width! * h) / v.height! / 2) * 2, d = join(out, r.name); await mkdir(d)
      await run(FFMPEG, ['-y', '-v', 'error', '-protocol_whitelist', 'file', '-i', src, '-map', '0:v:0', ...(hasAudio ? ['-map', '0:a:0'] : []), '-vf', `scale=${w}:${h % 2 ? h + 1 : h}`,
        '-c:v', 'libx264', '-preset', 'veryfast', '-profile:v', 'main', '-pix_fmt', 'yuv420p', '-b:v', `${r.vb}k`, '-maxrate', `${Math.round(r.vb * 1.2)}k`, '-bufsize', `${r.vb * 2}k`, '-g', '48', '-keyint_min', '48', '-sc_threshold', '0',
        ...(hasAudio ? ['-c:a', 'aac', '-b:a', `${r.ab}k`, '-ac', '2'] : ['-an']),
        '-f', 'hls', '-hls_time', '6', '-hls_playlist_type', 'vod', '-hls_flags', 'independent_segments', '-hls_segment_filename', join(d, 'seg%03d.ts'), join(d, 'index.m3u8')])
      master.push(`#EXT-X-STREAM-INF:BANDWIDTH=${(r.vb + r.ab) * 1000},RESOLUTION=${w}x${h},NAME="${r.name}"`, `${r.name}/index.m3u8`)
    }
    await writeFile(join(out, 'master.m3u8'), master.join('\n') + '\n')
    const thumb = join(dir, 'thumb.jpg'); await run(FFMPEG, ['-y', '-v', 'error', '-protocol_whitelist', 'file', '-ss', String(Math.min(5, duration * 0.1)), '-i', src, '-frames:v', '1', '-vf', 'scale=640:-2', thumb])

    const prefix = `schools/${school}/lessons/${lesson.id}/hls/${Date.now()}`
    const upload = async (file: string, key: string, type: string) => putObject(key, createReadStream(file) as never, type)
    for (const r of rungs) for (const f of await readdir(join(out, r.name))) await upload(join(out, r.name, f), `${prefix}/${r.name}/${f}`, f.endsWith('.m3u8') ? 'application/vnd.apple.mpegurl' : 'video/mp2t')
    await upload(join(out, 'master.m3u8'), `${prefix}/master.m3u8`, 'application/vnd.apple.mpegurl')
    const current = await payload.findByID({ collection: 'lessons', id: lesson.id, overrideAccess: true, depth: 0 })
    const thumbKey = current.hasThumbnail ? undefined : `schools/${school}/lessons/${lesson.id}/thumbnail/auto-${Date.now()}.jpg` // a teacher-supplied thumbnail wins
    if (thumbKey) await upload(thumb, thumbKey, 'image/jpeg')
    await payload.update({ collection: 'lessons', id: lesson.id, overrideAccess: true, context: { skipLessonNotify: true, skipAudit: true },
      data: { status: 'ready', hlsPrefix: prefix, durationSeconds: Math.round(duration), renditions: rungs.map((r) => r.name).join(','), processingError: null, ...(thumbKey ? { thumbnailKey: thumbKey, hasThumbnail: true } : {}) } as never })
    // management must approve before it can be published
    const reviewers = await payload.find({ collection: 'users', overrideAccess: true, depth: 0, limit: 50, pagination: false, where: { and: [{ school: { equals: school } }, { roles: { in: ['principal', 'deputy-principal', 'administrator', 'hod'] } }] } })
    if (reviewers.docs.length) await notify(payload, { school, recipients: reviewers.docs.map((u) => u.id), type: 'lesson', title: `Recorded lesson awaiting approval: ${lesson.title}`, link: `/portal/lessons/${lesson.id}` })
    await notify(payload, { school, recipients: [typeof lesson.teacher === 'object' ? (lesson.teacher as { id: number }).id : (lesson.teacher as number)], type: 'lesson', title: `Video processed: ${lesson.title}`, body: 'Waiting for management approval.', link: `/portal/lessons/${lesson.id}` })
    console.log(`[worker] lesson ${lesson.id} ready (${rungs.map((r) => r.name).join(', ')}, ${Math.round(duration)}s)`)
  } catch (e) {
    const message = (e instanceof Error ? e.message : String(e)).slice(0, 300)
    console.error(`[worker] lesson ${lesson.id} FAILED: ${message}`)
    await payload.update({ collection: 'lessons', id: lesson.id, overrideAccess: true, context: { skipLessonNotify: true, skipAudit: true }, data: { status: 'failed', processingError: message } as never })
    await notify(payload, { school, recipients: [typeof lesson.teacher === 'object' ? (lesson.teacher as { id: number }).id : (lesson.teacher as number)], type: 'lesson', title: `Video could not be processed: ${lesson.title}`, body: message, link: `/portal/lessons/${lesson.id}` })
  } finally { await rm(dir, { recursive: true, force: true }) }
}

async function main() {
  if (!storageConfig()) throw new Error('Set S3_BUCKET, S3_ACCESS_KEY and S3_SECRET_KEY.')
  const payload = await getPayload({ config: await config })
  console.log(`[worker] started (${once ? 'once' : 'polling'})`)
  for (;;) {
    // recover jobs a crashed worker left behind
    const stale = await payload.find({ collection: 'lessons', overrideAccess: true, depth: 0, limit: 20, where: { and: [{ status: { equals: 'processing' } }, { updatedAt: { less_than: new Date(Date.now() - 60 * 60_000).toISOString() } }] } })
    for (const s of stale.docs) await payload.update({ collection: 'lessons', id: s.id, overrideAccess: true, data: { status: 'uploaded' } as never, context: { skipLessonNotify: true, skipAudit: true } })
    const next = (await payload.find({ collection: 'lessons', overrideAccess: true, depth: 0, limit: 1, sort: 'updatedAt', where: { status: { equals: 'uploaded' } } })).docs[0]
    if (next) { await payload.update({ collection: 'lessons', id: next.id, overrideAccess: true, data: { status: 'processing' } as never, context: { skipLessonNotify: true, skipAudit: true } }); await processLesson(payload, next as never); continue }
    if (once) break
    await new Promise((r) => setTimeout(r, 5000))
  }
  process.exit(0)
}
try { await main() } catch (e) { console.error(e); process.exit(1) }
void stat
