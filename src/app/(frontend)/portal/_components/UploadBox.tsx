'use client'

import { useRef, useState } from 'react'
import { useRouter } from 'next/navigation'

/** Browser → storage direct upload with progress. The server only signs the request and verifies the result. */
export function UploadBox({ lessonId, kind, accept, label, note }: { lessonId: string; kind: 'video' | 'material' | 'thumbnail'; accept: string; label: string; note?: string }) {
  const router = useRouter(); const input = useRef<HTMLInputElement>(null)
  const [pct, setPct] = useState<number | null>(null); const [msg, setMsg] = useState<{ ok?: string; error?: string }>({}); const [title, setTitle] = useState('')
  async function go() {
    const file = input.current?.files?.[0]; if (!file) return setMsg({ error: 'Choose a file first.' })
    setMsg({}); setPct(0)
    try {
      const sign = await fetch(`/api/lessons/${lessonId}/upload-url`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kind, filename: file.name, contentType: file.type, size: file.size }) })
      const s = await sign.json(); if (!sign.ok) throw new Error(s.error ?? 'Upload refused.')
      await new Promise<void>((resolve, reject) => {
        const x = new XMLHttpRequest(); x.open('PUT', s.url); x.setRequestHeader('Content-Type', file.type)
        x.upload.onprogress = (e) => e.lengthComputable && setPct(Math.round((e.loaded / e.total) * 100))
        x.onload = () => (x.status >= 200 && x.status < 300 ? resolve() : reject(new Error(`Storage rejected the upload (${x.status}).`))); x.onerror = () => reject(new Error('Network error during upload.')); x.send(file)
      })
      const done = await fetch(`/api/lessons/${lessonId}/complete`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kind, key: s.key, filename: file.name, size: file.size, title }) })
      const d = await done.json(); if (!done.ok) throw new Error(d.error ?? 'Could not finish the upload.')
      setMsg({ ok: kind === 'video' ? 'Uploaded. Processing has started – this page updates by itself.' : 'Uploaded.' }); if (input.current) input.current.value = ''; setTitle(''); router.refresh()
    } catch (e) { setMsg({ error: (e as Error).message }) } finally { setPct(null) }
  }
  return (
    <div className="space-y-2" data-testid={`upload-${kind}`}>
      <label className="block text-sm font-bold">{label}<input accept={accept} className="mt-1 block w-full text-sm" name={`file-${kind}`} ref={input} type="file" /></label>
      {kind === 'material' && <input aria-label="Document title" className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" onChange={(e) => setTitle(e.target.value)} placeholder="Document title (optional)" value={title} />}
      {note && <p className="text-xs text-[#637789]">{note}</p>}
      <button className="rounded-full bg-[#082f55] px-5 py-2.5 text-sm font-extrabold text-white disabled:opacity-60" disabled={pct !== null} onClick={go} type="button">{pct !== null ? `Uploading… ${pct}%` : 'Upload'}</button>
      {pct !== null && <div aria-label="Upload progress" aria-valuenow={pct} className="h-2 overflow-hidden rounded-full bg-slate-100" role="progressbar"><div className="h-full bg-[#0080aa]" style={{ width: `${pct}%` }} /></div>}
      {msg.error && <p className="rounded-xl bg-red-50 p-3 text-sm font-bold text-red-700" role="alert">{msg.error}</p>}
      {msg.ok && <p className="rounded-xl bg-emerald-50 p-3 text-sm font-bold text-emerald-700" role="status">{msg.ok}</p>}
    </div>
  )
}
