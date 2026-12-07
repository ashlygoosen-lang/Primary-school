'use client'

import '@livekit/components-styles'
import { useCallback, useEffect, useRef, useState } from 'react'
import { LiveKitRoom, VideoConference, useLocalParticipant, useParticipants, useRoomContext } from '@livekit/components-react'
import { DisconnectReason, RoomEvent } from 'livekit-client'
import { useRouter } from 'next/navigation'
import { endSession, moderate } from '../live-actions'

type Conn = { token: string; url: string; mode: 'host' | 'observer' | 'learner'; hostIdentity: string }
type Seg = { x0: number; y0: number; x1: number; y1: number; c: string }

export function LiveRoom({ sessionId, title }: { sessionId: string; title: string }) {
  const [conn, setConn] = useState<Conn | null>(null)
  const [err, setErr] = useState('')
  const [gone, setGone] = useState('')
  const router = useRouter()
  useEffect(() => {
    fetch('/api/live/token', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sessionId }) })
      .then(async (r) => { const j = await r.json(); if (!r.ok) throw new Error(j.error ?? 'Could not join'); setConn(j) })
      .catch((e) => setErr(e.message))
  }, [sessionId])
  const leave = useCallback(() => { navigator.sendBeacon?.('/api/live/leave', new Blob([JSON.stringify({ sessionId })], { type: 'application/json' })) }, [sessionId])
  useEffect(() => { window.addEventListener('pagehide', leave); return () => window.removeEventListener('pagehide', leave) }, [leave])

  const onDisconnected = (reason?: DisconnectReason) => {
    leave()
    if (reason === DisconnectReason.PARTICIPANT_REMOVED) { setGone('Your teacher removed you from the lesson.'); return }
    // Lesson ended (room deleted) or a network drop: re-render from the server. If the lesson is over the page shows that;
    // if it is still live the room re-mounts with a fresh token (automatic rejoin).
    if (reason === DisconnectReason.ROOM_DELETED) setGone('The lesson has ended.')
    setTimeout(() => router.refresh(), 800)
  }
  if (gone) return <p className="rounded-xl bg-slate-100 p-4 text-sm font-bold" data-testid="gone" role="status">{gone}</p>
  if (err) return <p className="rounded-xl bg-red-50 p-4 text-sm font-bold text-red-700" role="alert">{err}</p>
  if (!conn) return <p className="p-4 text-sm text-[#637789]">Connecting to the classroom…</p>
  return (
    <LiveKitRoom audio={conn.mode === 'host'} connect data-lk-theme="default" onDisconnected={onDisconnected} serverUrl={conn.url} token={conn.token} video={conn.mode === 'host'}>
      <div className="grid gap-4 lg:grid-cols-[1fr_340px]" data-testid="live-room" data-mode={conn.mode}>
        <div className="h-[72vh] min-h-[420px] overflow-hidden rounded-2xl"><VideoConference /></div>
        <Tools hostIdentity={conn.hostIdentity} mode={conn.mode} sessionId={sessionId} title={title} />
      </div>
    </LiveKitRoom>
  )
}

function useRerender() {
  const room = useRoomContext(); const [, set] = useState(0)
  useEffect(() => {
    const f = () => set((n) => n + 1)
    const evs = [RoomEvent.ParticipantAttributesChanged, RoomEvent.ParticipantPermissionsChanged, RoomEvent.ParticipantConnected, RoomEvent.ParticipantDisconnected]
    evs.forEach((e) => room.on(e, f)); return () => { evs.forEach((e) => room.off(e, f)) }
  }, [room])
}

function Tools({ mode, sessionId, hostIdentity, title }: { mode: Conn['mode']; sessionId: string; hostIdentity: string; title: string }) {
  useRerender()
  const { localParticipant } = useLocalParticipant()
  const people = useParticipants()
  const [busy, setBusy] = useState('')
  const [msg, setMsg] = useState('')
  const hand = localParticipant.attributes?.hand === '1'
  const canSpeak = localParticipant.permissions?.canPublish
  const learners = people.filter((p) => !p.isLocal && p.identity !== hostIdentity)
  const act = async (identity: string, a: 'allow' | 'revoke' | 'remove') => {
    setBusy(identity + a); const r = await moderate(sessionId, identity, a); setBusy(''); setMsg(r.ok ? '' : r.error ?? 'Failed')
  }
  return (
    <aside aria-label="Classroom tools" className="space-y-4">
      <section className="rounded-2xl border border-slate-200 bg-white p-4">
        <h2 className="text-sm font-extrabold">{title}</h2>
        <p className="mt-1 text-xs text-[#637789]" data-testid="participant-count">{people.length} in the room</p>
        {mode === 'learner' && <div className="mt-3 space-y-2">
          <button aria-pressed={hand} className="w-full rounded-full border border-slate-300 px-4 py-2 text-sm font-extrabold" onClick={() => localParticipant.setAttributes({ hand: hand ? '' : '1' })} type="button">{hand ? '✋ Lower hand' : '✋ Raise hand'}</button>
          <p className="text-xs text-[#637789]" data-testid="speak-state">{canSpeak ? 'Your teacher has given you the microphone.' : 'Your microphone is controlled by your teacher.'}</p>
        </div>}
        {mode === 'observer' && <p className="mt-3 text-xs text-[#637789]">You are supervising this lesson (view only).</p>}
        {mode === 'host' && <form action={endSession} className="mt-3"><input name="id" type="hidden" value={sessionId} /><button className="w-full rounded-full bg-red-600 px-4 py-2 text-sm font-extrabold text-white" onClick={(e) => { if (!confirm('End the lesson for everyone?')) e.preventDefault() }} type="submit">End lesson for everyone</button></form>}
      </section>
      {mode === 'host' && <section className="rounded-2xl border border-slate-200 bg-white p-4" data-testid="roster">
        <h2 className="text-sm font-extrabold">Learners ({learners.length})</h2>
        {msg && <p className="mt-2 text-xs font-bold text-red-700" role="alert">{msg}</p>}
        <ul className="mt-2 divide-y divide-slate-100">
          {learners.map((p) => <li className="py-2 text-sm" data-identity={p.identity} key={p.identity}>
            <div className="flex items-center justify-between"><strong>{p.name || p.identity}</strong>{p.attributes?.hand === '1' && <span aria-label="hand raised" className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-800">✋ hand</span>}</div>
            <div className="mt-1 flex gap-2 text-xs font-extrabold">
              {p.permissions?.canPublish ? <button disabled={busy !== ''} onClick={() => act(p.identity, 'revoke')} type="button">Take microphone</button> : <button disabled={busy !== ''} onClick={() => act(p.identity, 'allow')} type="button">Allow to speak</button>}
              <button disabled={busy !== ''} onClick={() => confirm(`Remove ${p.name}?`) && act(p.identity, 'remove')} type="button">Remove</button>
            </div>
          </li>)}
          {!learners.length && <li className="py-2 text-xs text-[#637789]">Waiting for learners to join…</li>}
        </ul>
      </section>}
      <Whiteboard host={mode === 'host'} hostIdentity={hostIdentity} />
    </aside>
  )
}

const W = 640, H = 360
function Whiteboard({ host, hostIdentity }: { host: boolean; hostIdentity: string }) {
  const room = useRoomContext()
  const cv = useRef<HTMLCanvasElement>(null)
  const history = useRef<Seg[]>([]); const pending = useRef<Seg[]>([]); const last = useRef<{ x: number; y: number } | null>(null)
  const [colour, setColour] = useState('#082f55')
  const draw = useCallback((s: Seg) => { const g = cv.current?.getContext('2d'); if (!g) return; g.strokeStyle = s.c; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(s.x0 * W, s.y0 * H); g.lineTo(s.x1 * W, s.y1 * H); g.stroke() }, [])
  const wipe = useCallback(() => { const g = cv.current?.getContext('2d'); g?.clearRect(0, 0, W, H) }, [])
  const send = useCallback((m: object, to?: string[]) => room.localParticipant.publishData(new TextEncoder().encode(JSON.stringify(m)), { reliable: true, topic: 'wb', destinationIdentities: to }), [room])

  useEffect(() => {
    const onData = (payload: Uint8Array, p?: { identity: string }, _k?: unknown, topic?: string) => {
      if (topic !== 'wb' || p?.identity !== hostIdentity) return // only the host's identity (server-assigned) may draw
      try { const m = JSON.parse(new TextDecoder().decode(payload)); if (m.t === 'clear') { history.current = []; wipe() } else if (m.t === 'segs') for (const s of m.s as Seg[]) { history.current.push(s); draw(s) } } catch {}
    }
    room.on(RoomEvent.DataReceived, onData); return () => { room.off(RoomEvent.DataReceived, onData) }
  }, [room, hostIdentity, draw, wipe])
  // late joiners get the board so far
  useEffect(() => {
    if (!host) return
    const onJoin = (p: { identity: string }) => { for (let i = 0; i < history.current.length; i += 150) send({ t: 'segs', s: history.current.slice(i, i + 150) }, [p.identity]) }
    room.on(RoomEvent.ParticipantConnected, onJoin); return () => { room.off(RoomEvent.ParticipantConnected, onJoin) }
  }, [room, host, send])
  useEffect(() => { if (!host) return; const t = setInterval(() => { if (pending.current.length) { send({ t: 'segs', s: pending.current }); pending.current = [] } }, 60); return () => clearInterval(t) }, [host, send])

  const pt = (e: React.PointerEvent) => { const r = cv.current!.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height } }
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4">
      <div className="mb-2 flex items-center justify-between"><h2 className="text-sm font-extrabold">Whiteboard</h2>
        {host && <div className="flex items-center gap-2"><input aria-label="Pen colour" onChange={(e) => setColour(e.target.value)} type="color" value={colour} /><button className="text-xs font-extrabold" onClick={() => { history.current = []; wipe(); send({ t: 'clear' }) }} type="button">Clear</button></div>}</div>
      <canvas aria-label={host ? 'Whiteboard (draw here)' : 'Whiteboard (view only)'} className={`w-full touch-none rounded-lg border border-slate-200 bg-white ${host ? 'cursor-crosshair' : ''}`} data-testid="whiteboard" height={H} ref={cv} width={W}
        onPointerDown={(e) => { if (!host) return; (e.target as HTMLElement).setPointerCapture(e.pointerId); last.current = pt(e) }}
        onPointerMove={(e) => { if (!host || !last.current) return; const n = pt(e); const s = { x0: last.current.x, y0: last.current.y, x1: n.x, y1: n.y, c: colour }; draw(s); history.current.push(s); pending.current.push(s); last.current = n }}
        onPointerUp={() => { last.current = null }} />
    </section>
  )
}
