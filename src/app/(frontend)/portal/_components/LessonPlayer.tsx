'use client'

import Hls from 'hls.js'
import { useCallback, useEffect, useRef, useState } from 'react'

type Chapter = { atSeconds: number; title: string }
const SPEEDS = [0.75, 1, 1.25, 1.5, 2]
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

export function LessonPlayer({ lessonId, startAt, trimStart, trimEnd, chapters, track }: { lessonId: string; startAt: number; trimStart?: number | null; trimEnd?: number | null; chapters: Chapter[]; track: boolean }) {
  const v = useRef<HTMLVideoElement>(null); const hls = useRef<Hls | null>(null); const last = useRef(0)
  const [speed, setSpeed] = useState(1); const [saver, setSaver] = useState(false); const [quality, setQuality] = useState(''); const [err, setErr] = useState(''); const [pos, setPos] = useState(0)
  const begin = Math.max(trimStart ?? 0, startAt && (!trimEnd || startAt < trimEnd - 3) ? startAt : 0)

  const save = useCallback((beacon = false) => {
    const el = v.current; if (!track || !el || !el.duration) return
    const body = JSON.stringify({ lessonId, position: el.currentTime, duration: el.duration })
    if (beacon && navigator.sendBeacon) navigator.sendBeacon('/api/lessons/progress', new Blob([body], { type: 'application/json' }))
    else fetch('/api/lessons/progress', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, keepalive: true }).catch(() => null)
  }, [lessonId, track])

  useEffect(() => {
    const el = v.current!; const src = `/api/lessons/${lessonId}/stream/master.m3u8`
    const resume = () => { if (begin > 0) el.currentTime = begin }
    if (Hls.isSupported()) {
      const h = new Hls({ startLevel: -1, startPosition: begin > 0 ? begin : -1 }); hls.current = h; h.loadSource(src); h.attachMedia(el)
      // belt and braces: if the player did not start at the saved position, move there once the first fragment is buffered
      let resumed = begin <= 0
      h.on(Hls.Events.FRAG_BUFFERED, () => { if (!resumed) { resumed = true; if (Math.abs(el.currentTime - begin) > 1) el.currentTime = begin } })
      h.on(Hls.Events.LEVEL_SWITCHED, (_e, d) => setQuality(`${h.levels[d.level]?.height ?? ''}p`))
      h.on(Hls.Events.ERROR, (_e, d) => { if (d.fatal) setErr('The video could not be loaded. Check your connection and refresh.') })
    } else if (el.canPlayType('application/vnd.apple.mpegurl')) { el.src = src; el.addEventListener('loadedmetadata', resume, { once: true }) } else setErr('This browser cannot play the video.')
    const hide = () => save(true); window.addEventListener('pagehide', hide)
    return () => { window.removeEventListener('pagehide', hide); save(true); hls.current?.destroy() }
  }, [lessonId, begin, save])

  useEffect(() => { const t = setInterval(() => { const el = v.current; if (el && !el.paused) save() }, 10000); return () => clearInterval(t) }, [save])
  useEffect(() => { if (v.current) v.current.playbackRate = speed }, [speed])
  useEffect(() => { if (hls.current) hls.current.currentLevel = saver ? 0 : -1 }, [saver])

  return (
    <div>
      <video aria-label="Lesson video" className="aspect-video w-full rounded-2xl bg-black" controls data-position={Math.floor(pos)} data-testid="player" onEnded={() => save()} onPause={() => save()} playsInline preload="metadata" ref={v}
        onTimeUpdate={(e) => { const el = e.currentTarget; setPos(el.currentTime); last.current = el.currentTime; if (trimEnd && el.currentTime >= trimEnd) { el.pause(); el.currentTime = trimEnd } if (trimStart && el.currentTime < trimStart - 0.5) el.currentTime = trimStart }} />
      {err && <p className="mt-3 rounded-xl bg-red-50 p-3 text-sm font-bold text-red-700" role="alert">{err}</p>}
      <div className="mt-3 flex flex-wrap items-center gap-4 text-sm">
        <label className="font-bold">Speed <select className="ml-1 rounded-lg border border-slate-200 px-2 py-1" data-testid="speed" onChange={(e) => setSpeed(Number(e.target.value))} value={speed}>{SPEEDS.map((s) => <option key={s} value={s}>{s}×</option>)}</select></label>
        <label className="flex items-center gap-2 font-bold"><input checked={saver} data-testid="saver" onChange={(e) => setSaver(e.target.checked)} type="checkbox" /> Data saver (lowest quality)</label>
        <span className="text-xs text-[#637789]" data-testid="quality">{quality && `Playing ${quality}`}</span>
      </div>
      {chapters.length > 0 && <ol className="mt-4 divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white text-sm" data-testid="chapters">{chapters.map((c) => <li key={c.atSeconds}><button className="flex w-full justify-between px-4 py-2.5 text-left hover:bg-slate-50" onClick={() => { if (v.current) { v.current.currentTime = Math.max(c.atSeconds, trimStart ?? 0); v.current.play().catch(() => null) } }} type="button"><span className="font-bold">{c.title}</span><span className="text-[#637789]">{mmss(c.atSeconds)}</span></button></li>)}</ol>}
    </div>
  )
}
