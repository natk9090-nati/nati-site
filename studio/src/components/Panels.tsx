import { useMemo, useRef } from 'react'
import { BadgeCheck, ImagePlus, RotateCcw, Upload, X } from 'lucide-react'
import { pairById } from '../fonts'
import { useStore } from '../store'
import { FORMATS, formatById } from '../formats'
import { STYLES, buildTemplate, creditEl } from '../templates'
import { Thumb } from './DesignView'
import BrandPanel from './BrandPanel'
import type { Design, El, ImageEl, TextEl } from '../types'
import { uid } from '../defaults'
import { fileToDataUrl, photoFor } from '../art'

function PanelShell({ title, children }: { title: string; children: React.ReactNode }) {
  const s = useStore()
  return (
    <div className="absolute top-3 right-2 sm:right-4 bottom-40 sm:bottom-24 w-[380px] max-w-[calc(100vw-32px)] glass !bg-white/95 z-30 flex flex-col pop" onPointerDown={(e) => e.stopPropagation()}>
      <div className="flex items-center justify-between px-4 pt-3 pb-2">
        <h3 className="font-semibold text-[17px]">{title}</h3>
        <button className="icon-btn" onClick={() => s.set({ panel: null })}><X size={18} /></button>
      </div>
      <div className="flex-1 overflow-y-auto scroll-thin px-4 pb-4">{children}</div>
    </div>
  )
}

/** text and image buttons need an open design; start a blank post if there is none */
function useEnsureDesign() {
  const s = useStore()
  return (): Design => {
    const cur = s.current()
    if (cur && s.view === 'editor') return cur
    const brand = s.brand()
    const f = formatById('post')
    const d: Design = {
      id: uid(), brandId: brand.id, formatId: f.id, styleId: 'product', name: 'פוסט · עיצוב חופשי', bg: 'bg',
      elements: [creditEl(f, 'on-bg')], creditHidden: !brand.credit.enabled, updatedAt: Date.now(),
    }
    s.openDesign(d, true)
    return d
  }
}

function TemplatesPanel() {
  const s = useStore()
  const brand = s.brand()
  const all = useMemo(() => FORMATS.map((f) => ({ f, list: STYLES.map((st) => buildTemplate(st.id, f.id, brand)) })), [brand])
  const shown = s.templateFilter === 'all' ? all : all.filter((x) => x.f.id === s.templateFilter)
  return (
    <PanelShell title="תבניות">
      <div className="flex gap-1.5 flex-wrap mb-4">
        <button className={`chip ${s.templateFilter === 'all' ? 'on' : ''}`} onClick={() => s.set({ templateFilter: 'all' })}>הכול</button>
        {FORMATS.map((f) => (
          <button key={f.id} className={`chip ${s.templateFilter === f.id ? 'on' : ''}`} onClick={() => s.set({ templateFilter: f.id })}>{f.short}</button>
        ))}
      </div>
      {shown.map(({ f, list }) => (
        <div key={f.id} className="mb-5">
          <div className="flex items-baseline justify-between mb-2">
            <span className="font-medium text-[15px]">{f.name}</span>
            <span className="text-xs text-mute">{f.note}</span>
          </div>
          <div className="grid grid-cols-3 gap-2.5">
            {list.map((d) => (
              <button key={d.id} title={d.name}
                onClick={() => s.openDesign(buildTemplate(d.styleId, d.formatId, brand), true)}
                className="rounded-xl bg-black/[0.035] h-[124px] grid place-items-center card-hover overflow-hidden">
                <div className="rounded overflow-hidden shadow"><Thumb design={d} brand={brand} width={100} height={112} /></div>
              </button>
            ))}
          </div>
        </div>
      ))}
    </PanelShell>
  )
}

function TextPanel() {
  const s = useStore()
  const ensure = useEnsureDesign()
  const add = (kind: 'title' | 'sub' | 'body') => {
    const d = ensure()
    const f = formatById(d.formatId)
    const k = Math.min(f.w, f.h) / 1080
    const conf = {
      title: { text: 'כותרת חדשה', size: 130, font: 'heading' as const, h: 200 },
      sub: { text: 'כותרת משנה', size: 64, font: 'body' as const, h: 110, bold: true },
      body: { text: 'כאן כותבים פסקה קצרה. לחיצה כפולה כדי לערוך.', size: 40, font: 'body' as const, h: 160 },
    }[kind]
    const w = f.w * 0.7
    const el: TextEl = {
      id: uid(), type: 'text', text: conf.text, font: conf.font, size: conf.size * k, bold: 'bold' in conf ? conf.bold : false,
      x: Math.round((f.w - w) / 2), y: Math.round(f.h / 2 - (conf.h * k) / 2), w: Math.round(w), h: Math.round(conf.h * k),
      align: 'center', valign: 'middle', color: 'dark', effect: 'none',
    }
    useStore.getState().edit((dd) => ({ ...dd, elements: [...dd.elements, el] }))
    s.set({ selectedId: el.id })
  }
  const brand = s.brand()
  return (
    <PanelShell title="טקסט">
      <div className="space-y-2.5">
        <button onClick={() => add('title')} className="w-full text-right bg-white rounded-2xl border border-line px-4 py-3 card-hover">
          <span style={{ fontFamily: `"${pairFont(brand.fontPairId, 'h')}"`, fontSize: 34, fontWeight: 700 }}>הוספת כותרת</span>
        </button>
        <button onClick={() => add('sub')} className="w-full text-right bg-white rounded-2xl border border-line px-4 py-3 card-hover">
          <span className="text-xl font-semibold">הוספת כותרת משנה</span>
        </button>
        <button onClick={() => add('body')} className="w-full text-right bg-white rounded-2xl border border-line px-4 py-3 card-hover">
          <span className="text-[15px]">הוספת פסקה</span>
        </button>
        <p className="text-sm text-mute pt-2">טיפ: לחיצה כפולה על טקסט בעיצוב פותחת עריכה. בסרגל העליון יש פונט, גודל, צבעי מותג ואפקטים.</p>
      </div>
    </PanelShell>
  )
}
const pairFont = (id: string, which: 'h' | 'b') => (which === 'h' ? pairById(id).heading : pairById(id).body)

function ImagesPanel() {
  const s = useStore()
  const brand = s.brand()
  const ensure = useEnsureDesign()
  const fileRef = useRef<HTMLInputElement>(null)
  const addImage = (src: string | null, photoIndex = 0) => {
    const d = ensure()
    const f = formatById(d.formatId)
    const side = Math.min(f.w, f.h) * 0.5
    const el: ImageEl = {
      id: uid(), type: 'image', shape: 'rect', radius: 16, src, photoIndex,
      x: Math.round((f.w - side) / 2), y: Math.round((f.h - side) / 2), w: Math.round(side), h: Math.round(side),
    }
    useStore.getState().edit((dd) => ({ ...dd, elements: [...dd.elements, el] }))
    s.set({ selectedId: el.id })
  }
  const count = Math.max(brand.photos.length, 4)
  return (
    <PanelShell title="תמונות">
      <button className="btn w-full justify-center mb-4" onClick={() => fileRef.current?.click()}><Upload size={17} /> תמונה מהמחשב</button>
      <input ref={fileRef} type="file" accept="image/*" hidden onChange={async (e) => {
        const file = e.target.files?.[0]
        if (file) addImage(await fileToDataUrl(file))
        e.target.value = ''
      }} />
      <div className="text-sm font-medium mb-2">תמונות המותג</div>
      {!brand.photos.length && <p className="text-xs text-mute mb-2">עוד אין תמונות למותג, אז מוצגות תמונות זמניות בצבעי המותג. מוסיפים תמונות בפאנל ״מותג״.</p>}
      <div className="grid grid-cols-2 gap-2.5">
        {Array.from({ length: count }, (_, i) => (
          <button key={i} onClick={() => addImage(null, i)} className="rounded-xl overflow-hidden aspect-square card-hover bg-black/5">
            <img src={photoFor(brand, i)} alt="" className="w-full h-full object-cover" />
          </button>
        ))}
      </div>
      <button className="btn w-full justify-center mt-4" onClick={() => s.set({ panel: 'brand' })}><ImagePlus size={17} /> ניהול תמונות המותג</button>
    </PanelShell>
  )
}

function CreditPanel() {
  const s = useStore()
  const brand = s.brand()
  const design = s.view === 'editor' ? s.current() : null
  const hasCredit = design?.elements.some((e) => e.type === 'credit')
  const restore = () => {
    if (!design) return
    const f = formatById(design.formatId)
    s.edit((d) => {
      const others = d.elements.filter((e) => e.type !== 'credit')
      const old = d.elements.find((e) => e.type === 'credit')
      const fresh = creditEl(f, old && old.type === 'credit' ? old.color : 'on-bg')
      return { ...d, creditHidden: false, elements: [...others, fresh as El] }
    })
  }
  return (
    <PanelShell title="קרדיט קבוע">
      <div className="rounded-2xl p-4 mb-4 grad text-white">
        <div className="flex items-center gap-2 font-semibold mb-1"><BadgeCheck size={18} /> הקרדיט שלך בכל עיצוב</div>
        <p className="text-sm opacity-90">הקרדיט נכנס לבד לכל עיצוב חדש, לאורך הצד השמאלי ובאמצע הגובה. אפשר לגרור אותו, לסובב אותו או להסתיר אותו בעיצוב מסוים.</p>
      </div>
      <label className="label">הטקסט של הקרדיט</label>
      <input className="field mb-4" value={brand.credit.text} dir="rtl"
        onChange={(e) => s.updateBrand(brand.id, { credit: { ...brand.credit, text: e.target.value } })} />
      <label className="flex items-center justify-between bg-white rounded-xl border border-line px-3 py-2.5 mb-4 cursor-pointer">
        <span className="text-[15px]">להוסיף לכל עיצוב חדש של {brand.name}</span>
        <input type="checkbox" className="w-5 h-5 accent-[#a35cf2]" checked={brand.credit.enabled}
          onChange={(e) => s.updateBrand(brand.id, { credit: { ...brand.credit, enabled: e.target.checked } })} />
      </label>
      {design ? (
        <div className="space-y-2">
          <div className="text-sm font-medium">בעיצוב הפתוח</div>
          <label className="flex items-center justify-between bg-white rounded-xl border border-line px-3 py-2.5 cursor-pointer">
            <span className="text-[15px]">להציג את הקרדיט</span>
            <input type="checkbox" className="w-5 h-5 accent-[#a35cf2]" checked={!design.creditHidden && !!hasCredit}
              onChange={(e) => {
                if (e.target.checked && !hasCredit) restore()
                else s.edit((d) => ({ ...d, creditHidden: !e.target.checked }))
              }} />
          </label>
          <button className="btn w-full justify-center" onClick={restore}><RotateCcw size={16} /> החזרה למקום הקבוע</button>
          <button className="btn w-full justify-center" onClick={() => {
            const c = design.elements.find((e) => e.type === 'credit')
            if (c) s.set({ selectedId: c.id, panel: null })
          }} disabled={!hasCredit || design.creditHidden}>בחירת הקרדיט לעריכה בעיצוב</button>
        </div>
      ) : (
        <p className="text-sm text-mute">פתחו עיצוב כדי להזיז, לצבוע או להסתיר את הקרדיט בו.</p>
      )}
    </PanelShell>
  )
}

export default function Panels() {
  const s = useStore()
  switch (s.panel) {
    case 'templates': return <TemplatesPanel />
    case 'text': return <TextPanel />
    case 'images': return <ImagesPanel />
    case 'brand': return <BrandPanel Shell={PanelShell} />
    case 'credit': return <CreditPanel />
    default: return null
  }
}
