import { useRef, useState } from 'react'
import {
  AlignCenter, AlignLeft, AlignRight, ArrowDownToLine, ArrowUpToLine, Bold, Copy, EyeOff, ImageUp, Loader2, Minus, Plus,
  RotateCw, Shuffle, Trash2, Wand2,
} from 'lucide-react'
import type { Design, El, TextEffect, ImageShape } from '../types'
import { useStore } from '../store'
import { pairById } from '../fonts'
import { uid } from '../defaults'
import { fileToDataUrl, photoFor } from '../art'
import Swatches from './Swatches'

const EFFECTS: { id: TextEffect; label: string }[] = [
  { id: 'none', label: 'רגיל' },
  { id: 'shadow', label: 'צל' },
  { id: 'outline', label: 'מתאר' },
  { id: 'neon', label: 'ניאון' },
  { id: 'gradient', label: 'גרדיאנט' },
]
const SHAPES: { id: ImageShape; label: string }[] = [
  { id: 'rect', label: 'מלבן' },
  { id: 'arch', label: 'קשת' },
  { id: 'circle', label: 'עיגול' },
]

const Sep = () => <div className="w-px h-7 bg-black/10 mx-1" />

export default function Toolbar({ design, selected }: { design: Design; selected: El | null }) {
  const s = useStore()
  const brand = s.brand()
  const pair = pairById(brand.fontPairId)
  const fileRef = useRef<HTMLInputElement>(null)
  const [bgPct, setBgPct] = useState<number | null>(null)

  const patch = (p: Partial<El>) => {
    if (!selected) return
    s.edit((d) => ({ ...d, elements: d.elements.map((e) => (e.id === selected.id ? ({ ...e, ...p } as El) : e)) }))
  }
  const layer = (dir: 1 | -1) => {
    if (!selected) return
    s.edit((d) => {
      const arr = [...d.elements]
      const i = arr.findIndex((e) => e.id === selected.id)
      const j = i + dir
      if (j < 0 || j >= arr.length) return d
      ;[arr[i], arr[j]] = [arr[j], arr[i]]
      return { ...d, elements: arr }
    })
  }
  const duplicate = () => {
    if (!selected) return
    const copy = { ...selected, id: uid(), role: undefined, x: selected.x + 30, y: selected.y + 30 } as El
    s.edit((d) => ({ ...d, elements: [...d.elements, copy] }))
    s.set({ selectedId: copy.id })
  }
  const remove = () => {
    if (!selected) return
    s.edit((d) => ({ ...d, elements: d.elements.filter((e) => e.id !== selected.id) }))
    s.set({ selectedId: null })
  }

  const removeBg = async () => {
    if (!selected || selected.type !== 'image') return
    const src = selected.src || photoFor(brand, selected.photoIndex ?? 0)
    if (src.startsWith('data:image/svg')) { s.showToast('הסרת רקע עובדת על תמונות אמיתיות. העלו תמונה ונסו שוב'); return }
    setBgPct(0)
    try {
      const { removeBackground } = await import('../bgremove')
      const out = await removeBackground(src, (p) => setBgPct(p))
      s.edit((d) => ({ ...d, elements: d.elements.map((e) => (e.id === selected.id ? { ...e, src: out } as El : e)) }))
      s.showToast('הרקע הוסר. אפשר לבטל עם Ctrl+Z')
    } catch (e) {
      console.error(e)
      s.showToast('הסרת הרקע לא הצליחה. בדקו את החיבור לאינטרנט ונסו שוב')
    } finally {
      setBgPct(null)
    }
  }

  const common = selected && (
    <>
      <Sep />
      <button className="icon-btn" title="שכבה קדימה" onClick={() => layer(1)}><ArrowUpToLine size={18} /></button>
      <button className="icon-btn" title="שכבה אחורה" onClick={() => layer(-1)}><ArrowDownToLine size={18} /></button>
      <button className="icon-btn" title="שכפול (Ctrl+D)" onClick={duplicate}><Copy size={18} /></button>
      <button className="icon-btn" title="מחיקה" onClick={remove}><Trash2 size={18} /></button>
    </>
  )

  let body: React.ReactNode
  if (!selected) {
    body = (
      <>
        <span className="text-sm text-mute ml-1">רקע העמוד</span>
        <Swatches brand={brand} value={design.bg} onChange={(c) => s.edit((d) => ({ ...d, bg: c }))} />
      </>
    )
  } else if (selected.type === 'text') {
    const el = selected
    const shown = Math.round(el.size)
    body = (
      <>
        <select className="field !w-auto !py-1.5 !rounded-[10px] text-sm" value={el.font}
          onChange={(e) => patch({ font: e.target.value as 'heading' | 'body' })}>
          <option value="heading">{pair.heading} · כותרת</option>
          <option value="body">{pair.body} · טקסט</option>
        </select>
        <div className="flex items-center">
          <button className="icon-btn !w-7" onClick={() => patch({ size: Math.max(6, el.size * 0.9) })}><Minus size={15} /></button>
          <span className="w-9 text-center text-sm tabular-nums">{shown}</span>
          <button className="icon-btn !w-7" onClick={() => patch({ size: el.size * 1.1 })}><Plus size={15} /></button>
        </div>
        <button className={`icon-btn ${el.bold ? 'on' : ''}`} title="מודגש" onClick={() => patch({ bold: !el.bold })} disabled={el.font === 'heading'}><Bold size={17} /></button>
        <button className={`icon-btn ${el.align === 'right' ? 'on' : ''}`} title="יישור לימין" onClick={() => patch({ align: 'right' })}><AlignRight size={17} /></button>
        <button className={`icon-btn ${el.align === 'center' ? 'on' : ''}`} title="מרכוז" onClick={() => patch({ align: 'center' })}><AlignCenter size={17} /></button>
        <button className={`icon-btn ${el.align === 'left' ? 'on' : ''}`} title="יישור לשמאל" onClick={() => patch({ align: 'left' })}><AlignLeft size={17} /></button>
        <Sep />
        <Swatches brand={brand} value={el.color} onChange={(c) => patch({ color: c })} />
        <Sep />
        <div className="flex items-center gap-1">
          {EFFECTS.map((fx) => (
            <button key={fx.id} className={`chip !py-1 !px-2.5 !text-[13px] ${el.effect === fx.id ? 'on' : ''}`} onClick={() => patch({ effect: fx.id })}>{fx.label}</button>
          ))}
        </div>
      </>
    )
  } else if (selected.type === 'shape') {
    const el = selected
    body = (
      <>
        <Swatches brand={brand} value={el.fill} onChange={(c) => patch({ fill: c })} />
        <Sep />
        {(['rect', 'circle', 'arch'] as const).map((sh) => (
          <button key={sh} className={`chip !py-1 !px-2.5 !text-[13px] ${el.shape === sh ? 'on' : ''}`} onClick={() => patch({ shape: sh })}>
            {sh === 'rect' ? 'מלבן' : sh === 'circle' ? 'עיגול' : 'קשת'}
          </button>
        ))}
        {el.shape === 'rect' && (
          <label className="flex items-center gap-2 text-sm text-mute mr-2">פינות
            <input type="range" min={0} max={Math.round(Math.min(el.w, el.h) / 2)} value={el.radius ?? 0}
              onPointerDown={() => s.checkpoint()}
              onChange={(e) => s.edit((d) => ({ ...d, elements: d.elements.map((x) => (x.id === el.id ? { ...x, radius: +e.target.value } as El : x)) }), false)} />
          </label>
        )}
        <label className="flex items-center gap-2 text-sm text-mute mr-2">שקיפות
          <input type="range" min={10} max={100} value={Math.round((el.opacity ?? 1) * 100)}
            onPointerDown={() => s.checkpoint()}
            onChange={(e) => s.edit((d) => ({ ...d, elements: d.elements.map((x) => (x.id === el.id ? { ...x, opacity: +e.target.value / 100 } as El : x)) }), false)} />
        </label>
      </>
    )
  } else if (selected.type === 'image') {
    const el = selected
    body = (
      <>
        <button className="btn !py-1.5 !text-sm" onClick={() => fileRef.current?.click()}><ImageUp size={16} /> החלפה</button>
        <button className="btn !py-1.5 !text-sm" title="תמונה אחרת מתמונות המותג" onClick={() => patch({ src: null, photoIndex: (el.photoIndex ?? 0) + 1 })}><Shuffle size={16} /> מהמותג</button>
        <input ref={fileRef} type="file" accept="image/*" hidden onChange={async (e) => {
          const file = e.target.files?.[0]
          if (file) patch({ src: await fileToDataUrl(file) })
          e.target.value = ''
        }} />
        <Sep />
        {SHAPES.map((sh) => (
          <button key={sh.id} className={`chip !py-1 !px-2.5 !text-[13px] ${el.shape === sh.id ? 'on' : ''}`} onClick={() => patch({ shape: sh.id })}>{sh.label}</button>
        ))}
        <Sep />
        <button className="btn-grad !py-1.5 !text-sm" onClick={removeBg} disabled={bgPct !== null}>
          {bgPct !== null ? <><Loader2 size={16} className="animate-spin" /> {bgPct < 100 ? `מוריד מודל ${bgPct}%` : 'מסיר רקע...'}</> : <><Wand2 size={16} /> הסרת רקע</>}
        </button>
      </>
    )
  } else if (selected.type === 'logo') {
    const el = selected
    body = (
      <>
        <button className={`chip !py-1 !text-[13px] ${el.tag ? 'on' : ''}`} onClick={() => patch({ tag: true })}>לוגו בתג</button>
        <button className={`chip !py-1 !text-[13px] ${!el.tag ? 'on' : ''}`} onClick={() => patch({ tag: false })}>לוגו חופשי</button>
      </>
    )
  } else if (selected.type === 'credit') {
    const el = selected
    body = (
      <>
        <span className="text-sm font-medium ml-1">קרדיט</span>
        <Swatches brand={brand} value={el.color} onChange={(c) => patch({ color: c })} />
        <Sep />
        <button className="btn !py-1.5 !text-sm" onClick={() => patch({ vertical: !el.vertical, w: el.h, h: el.w, x: el.x, y: el.y })}>
          <RotateCw size={16} /> {el.vertical ? 'לרוחב' : 'לאורך'}
        </button>
        <button className="btn !py-1.5 !text-sm" onClick={() => { s.edit((d) => ({ ...d, creditHidden: true })); s.set({ selectedId: null }) }}>
          <EyeOff size={16} /> הסתרה בעיצוב הזה
        </button>
      </>
    )
  }

  return (
    <div className="sticky top-3 z-30 flex justify-center items-start pointer-events-none h-0">
      <div className="glass !rounded-2xl px-2.5 py-1.5 flex items-center gap-1 pointer-events-auto max-w-[calc(100vw-32px)] overflow-x-auto scroll-thin pop"
        onPointerDown={(e) => e.stopPropagation()}>
        {body}
        {common}
      </div>
    </div>
  )
}
