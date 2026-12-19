import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Maximize, Minus, Plus } from 'lucide-react'
import { useStore } from '../store'
import { formatById } from '../formats'
import type { Design, El } from '../types'
import DesignView from './DesignView'
import Toolbar from './Toolbar'
import { uid } from '../defaults'

type Guide = { axis: 'x' | 'y'; pos: number }
type Handle = 'nw' | 'ne' | 'sw' | 'se' | 'e' | 'w'

export default function Editor() {
  const s = useStore()
  const design = s.current()
  const brand = s.brand()
  const wrapRef = useRef<HTMLDivElement>(null)
  const [box, setBox] = useState({ w: 800, h: 600 })
  const [zoom, setZoom] = useState(1)
  const [guides, setGuides] = useState<Guide[]>([])

  useLayoutEffect(() => {
    const n = wrapRef.current
    if (!n) return
    const ro = new ResizeObserver(() => setBox({ w: n.clientWidth, h: n.clientHeight }))
    ro.observe(n)
    setBox({ w: n.clientWidth, h: n.clientHeight })
    return () => ro.disconnect()
  }, [])

  const f = formatById(design?.formatId ?? 'post')
  const fit = Math.max(0.05, Math.min((box.w - 80) / f.w, (box.h - 190) / f.h))
  const scale = fit * zoom

  const selected = design?.elements.find((e) => e.id === s.selectedId) ?? null

  const patchEl = useCallback((id: string, patch: Partial<El>, commit = true) => {
    s.edit((d) => ({ ...d, elements: d.elements.map((e) => (e.id === id ? ({ ...e, ...patch } as El) : e)) }), commit)
  }, [s])

  // keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const st = useStore.getState()
      if (st.editingId || st.modal || st.wizard) return
      const t = e.target as HTMLElement
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return
      const mod = e.ctrlKey || e.metaKey
      if (mod && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? st.redo() : st.undo(); return }
      if (mod && e.key.toLowerCase() === 'y') { e.preventDefault(); st.redo(); return }
      const d = st.current()
      const sel = d?.elements.find((x) => x.id === st.selectedId)
      if (!d || !sel) return
      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault()
        st.edit((dd) => ({ ...dd, elements: dd.elements.filter((x) => x.id !== sel.id) }))
        st.set({ selectedId: null })
      } else if (mod && e.key.toLowerCase() === 'd') {
        e.preventDefault()
        const copy = { ...sel, id: uid(), role: undefined, x: sel.x + 30, y: sel.y + 30 } as El
        st.edit((dd) => ({ ...dd, elements: [...dd.elements, copy] }))
        st.set({ selectedId: copy.id })
      } else if (e.key.startsWith('Arrow')) {
        e.preventDefault()
        const step = e.shiftKey ? 10 : 1
        const dx = e.key === 'ArrowLeft' ? -step : e.key === 'ArrowRight' ? step : 0
        const dy = e.key === 'ArrowUp' ? -step : e.key === 'ArrowDown' ? step : 0
        st.edit((dd) => ({ ...dd, elements: dd.elements.map((x) => (x.id === sel.id ? { ...x, x: x.x + dx, y: x.y + dy } : x)) }))
      } else if (e.key === 'Escape') {
        st.set({ selectedId: null })
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  if (!design) return null

  const snapLines = (d: Design, id: string) => {
    const xs = [0, f.w / 2, f.w], ys = [0, f.h / 2, f.h]
    for (const e of d.elements) {
      if (e.id === id) continue
      xs.push(e.x, e.x + e.w / 2, e.x + e.w)
      ys.push(e.y, e.y + e.h / 2, e.y + e.h)
    }
    return { xs, ys }
  }

  const startDrag = (ev: React.PointerEvent, el: El) => {
    const sx = ev.clientX, sy = ev.clientY
    const ox = el.x, oy = el.y
    const lines = snapLines(design, el.id)
    const thr = 7 / scale
    let moved = false
    const move = (e: PointerEvent) => {
      const dx = (e.clientX - sx) / scale, dy = (e.clientY - sy) / scale
      if (!moved && Math.hypot(dx, dy) * scale < 3) return
      if (!moved) { moved = true; useStore.getState().checkpoint() }
      let nx = ox + dx, ny = oy + dy
      const g: Guide[] = []
      let best = thr, adj = 0, line = NaN
      for (const cand of [0, el.w / 2, el.w]) for (const L of lines.xs) {
        const diff = L - (nx + cand)
        if (Math.abs(diff) < best) { best = Math.abs(diff); adj = diff; line = L }
      }
      if (!Number.isNaN(line)) { nx += adj; g.push({ axis: 'x', pos: line }) }
      best = thr; adj = 0; line = NaN
      for (const cand of [0, el.h / 2, el.h]) for (const L of lines.ys) {
        const diff = L - (ny + cand)
        if (Math.abs(diff) < best) { best = Math.abs(diff); adj = diff; line = L }
      }
      if (!Number.isNaN(line)) { ny += adj; g.push({ axis: 'y', pos: line }) }
      setGuides(g)
      patchEl(el.id, { x: Math.round(nx), y: Math.round(ny) }, false)
    }
    const up = () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      setGuides([])
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
  }

  const startResize = (ev: React.PointerEvent, el: El, h: Handle) => {
    ev.stopPropagation()
    ev.preventDefault()
    useStore.getState().checkpoint()
    const sx = ev.clientX
    const sy = ev.clientY
    const o = { ...el }
    const move = (e: PointerEvent) => {
      const dx = (e.clientX - sx) / scale
      const dy = (e.clientY - sy) / scale
      if (h === 'e' || h === 'w') {
        const w = Math.max(20, h === 'e' ? o.w + dx : o.w - dx)
        patchEl(el.id, { w: Math.round(w), x: Math.round(h === 'w' ? o.x + (o.w - w) : o.x) }, false)
        return
      }
      const sgnX = h === 'ne' || h === 'se' ? 1 : -1
      const sgnY = h === 'sw' || h === 'se' ? 1 : -1
      const fx = (o.w + sgnX * dx) / o.w
      const fy = (o.h + sgnY * dy) / o.h
      const k = Math.max(0.05, Math.abs(fx - 1) > Math.abs(fy - 1) ? fx : fy)
      const w = o.w * k, hh = o.h * k
      const x = sgnX === 1 ? o.x : o.x + o.w - w
      const y = sgnY === 1 ? o.y : o.y + o.h - hh
      const patch: Partial<El> = { x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(hh) }
      if (o.type === 'text' || o.type === 'credit') (patch as { size: number }).size = o.size * k
      patchEl(el.id, patch, false)
    }
    const up = () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
  }

  const onPagePointerDown = (ev: React.PointerEvent) => {
    if (ev.button !== 0) return
    const target = (ev.target as HTMLElement).closest('[data-id]') as HTMLElement | null
    const st = useStore.getState()
    if (!target) { st.set({ selectedId: null, editingId: null }); return }
    const id = target.dataset.id!
    if (st.editingId === id) return
    const el = design.elements.find((e) => e.id === id)
    if (!el) return
    if (st.editingId) st.set({ editingId: null })
    st.set({ selectedId: id })
    startDrag(ev, el)
  }

  const onDoubleClick = (ev: React.MouseEvent) => {
    const target = (ev.target as HTMLElement).closest('[data-id]') as HTMLElement | null
    const el = design.elements.find((e) => e.id === target?.dataset.id)
    if (el?.type === 'text') s.set({ editingId: el.id, selectedId: el.id })
    if (el?.type === 'credit') s.set({ panel: 'credit' })
  }

  const hs = 12 / scale
  const handles: Handle[] = selected?.type === 'text' ? ['nw', 'ne', 'sw', 'se', 'e', 'w'] : ['nw', 'ne', 'sw', 'se']
  const handlePos = (h: Handle, el: El) => {
    const x = h === 'nw' || h === 'sw' || h === 'w' ? el.x : el.x + el.w
    const y = h === 'nw' || h === 'ne' ? el.y : h === 'e' || h === 'w' ? el.y + el.h / 2 : el.y + el.h
    return { left: x - hs / 2, top: y - hs / 2 }
  }
  const cursor: Record<Handle, string> = { nw: 'nwse-resize', se: 'nwse-resize', ne: 'nesw-resize', sw: 'nesw-resize', e: 'ew-resize', w: 'ew-resize' }

  return (
    <div ref={wrapRef} className="absolute inset-0 overflow-auto scroll-thin"
      onPointerDown={(e) => { if (e.target === e.currentTarget) s.set({ selectedId: null, editingId: null }) }}>
      <Toolbar design={design} selected={selected} />
      <div className="min-h-full min-w-full grid place-items-center" style={{ padding: '96px 40px 110px' }}
        onPointerDown={(e) => { if (e.target === e.currentTarget) s.set({ selectedId: null, editingId: null }) }}>
        <div className="shadow-[0_20px_60px_rgba(20,25,45,0.18)] rounded-[3px]" onPointerDown={onPagePointerDown} onDoubleClick={onDoubleClick}
          style={{ cursor: 'default', touchAction: 'none' }}>
          <DesignView design={design} brand={brand} scale={scale} editingId={s.editingId}
            onTextCommit={(id, text) => { patchEl(id, { text } as Partial<El>); s.set({ editingId: null }) }}>
            {/* selection + guides layer, drawn in page coordinates */}
            <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
              {guides.map((g, i) => (
                <div key={i} style={g.axis === 'x'
                  ? { position: 'absolute', left: g.pos - 1 / scale, top: 0, width: 2 / scale, height: f.h, background: '#ff3d9a' }
                  : { position: 'absolute', top: g.pos - 1 / scale, left: 0, height: 2 / scale, width: f.w, background: '#ff3d9a' }} />
              ))}
              {selected && (
                <>
                  <div style={{ position: 'absolute', left: selected.x, top: selected.y, width: selected.w, height: selected.h, outline: `${2 / scale}px solid #a35cf2`, outlineOffset: 0 }} />
                  {s.editingId !== selected.id && handles.map((h) => (
                    <div key={h} onPointerDown={(e) => startResize(e, selected, h)}
                      style={{ position: 'absolute', ...handlePos(h, selected), width: h === 'e' || h === 'w' ? hs * 0.7 : hs, height: h === 'e' || h === 'w' ? hs * 1.8 : hs,
                        marginTop: h === 'e' || h === 'w' ? -hs * 0.4 : 0, marginLeft: h === 'e' || h === 'w' ? hs * 0.15 : 0,
                        background: 'white', border: `${2 / scale}px solid #a35cf2`, borderRadius: 4 / scale, pointerEvents: 'auto', cursor: cursor[h] }} />
                  ))}
                </>
              )}
            </div>
          </DesignView>
        </div>
      </div>
      <div className="fixed bottom-6 left-6 z-30 glass !rounded-2xl px-1.5 py-1 hidden md:flex items-center gap-0.5">
        <button className="icon-btn" title="הקטנה" onClick={() => setZoom((z) => Math.max(0.2, z / 1.2))}><Minus size={17} /></button>
        <span className="text-sm w-12 text-center tabular-nums" dir="ltr">{Math.round(scale * 100)}%</span>
        <button className="icon-btn" title="הגדלה" onClick={() => setZoom((z) => Math.min(6, z * 1.2))}><Plus size={17} /></button>
        <button className="icon-btn" title="התאמה למסך" onClick={() => setZoom(1)}><Maximize size={16} /></button>
      </div>
    </div>
  )
}
