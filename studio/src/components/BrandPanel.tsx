import { useRef } from 'react'
import { LayoutGrid, Plus, Sparkles, Trash2, Upload, X } from 'lucide-react'
import { useStore } from '../store'
import { FONT_PAIRS, familyCss } from '../fonts'
import { PRESET_PALETTES, ROLE_LABELS, PALETTE_ROLES, extractColors, isHex } from '../colors'
import { fileToDataUrl } from '../art'
import { LogoMark } from './DesignView'
import type { Brand } from '../types'

export function ColorsEditor({ brand, onChange }: { brand: Brand; onChange: (colors: string[]) => void }) {
  const c = brand.colors
  return (
    <div>
      <div className="flex gap-2 flex-wrap">
        {c.map((hex, i) => (
          <div key={i} className="flex flex-col items-center gap-1 w-[58px]">
            <label className="w-12 h-12 rounded-2xl border border-black/10 relative cursor-pointer shadow-sm" style={{ background: hex }}>
              <input type="color" value={hex} className="absolute inset-0 opacity-0 cursor-pointer"
                onChange={(e) => onChange(c.map((x, j) => (j === i ? e.target.value.toUpperCase() : x)))} />
              {c.length > 3 && (
                <button className="absolute -top-1.5 -left-1.5 w-5 h-5 rounded-full bg-white shadow grid place-items-center"
                  onClick={(e) => { e.preventDefault(); onChange(c.filter((_, j) => j !== i)) }}><X size={12} /></button>
              )}
            </label>
            <input className="w-[64px] text-[10px] text-center bg-transparent outline-none tracking-tight" dir="ltr" value={hex}
              onChange={(e) => { const v = e.target.value.trim(); if (isHex(v)) onChange(c.map((x, j) => (j === i ? v.toUpperCase() : x))) }} />
            <span className="text-[11px] text-mute">{ROLE_LABELS[PALETTE_ROLES[i]]}</span>
          </div>
        ))}
        {c.length < 5 && (
          <button className="w-12 h-12 rounded-2xl border-2 border-dashed border-black/15 grid place-items-center text-mute"
            onClick={() => onChange([...c, '#CCCCCC'])}><Plus size={18} /></button>
        )}
      </div>
      <div className="text-xs text-mute mt-3 mb-1.5">פלטות להשראה</div>
      <div className="grid grid-cols-3 gap-2">
        {PRESET_PALETTES.map((p) => (
          <button key={p.name} onClick={() => onChange(p.colors)} className="rounded-xl overflow-hidden border border-black/10 card-hover bg-white">
            <div className="flex h-7">{p.colors.map((x) => <span key={x} className="flex-1" style={{ background: x }} />)}</div>
            <div className="text-[12px] py-1">{p.name}</div>
          </button>
        ))}
      </div>
    </div>
  )
}

export function FontPairs({ brand, onPick }: { brand: Brand; onPick: (id: string) => void }) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {FONT_PAIRS.map((p) => (
        <button key={p.id} onClick={() => onPick(p.id)}
          className={`rounded-2xl border bg-white px-3 py-2.5 text-right card-hover sel-ring ${brand.fontPairId === p.id ? 'on border-transparent' : 'border-line'}`}>
          <div className="truncate" style={{ fontFamily: familyCss(p.heading), fontWeight: p.headingWeight, fontSize: 24 * p.headingScale, lineHeight: 1.15 }}>{brand.name}</div>
          <div className="truncate text-[13px] text-mute" style={{ fontFamily: familyCss(p.body) }}>{brand.tagline}</div>
          <div className="text-[11px] text-mute mt-1">{p.name} · {p.heading} + {p.body}</div>
        </button>
      ))}
    </div>
  )
}

export async function handleLogoUpload(file: File, brand: Brand, update: (p: Partial<Brand>) => void, toast: (t: string) => void) {
  const url = await fileToDataUrl(file, 800)
  update({ logo: url })
  try {
    const cols = await extractColors(url)
    if (cols.length) { update({ logo: url, colors: cols }); toast('הצבעים נלקחו מהלוגו. אפשר לשנות אותם') }
  } catch { /* keep colors */ }
  void brand
}

export default function BrandPanel({ Shell }: { Shell: (p: { title: string; children: React.ReactNode }) => React.ReactElement }) {
  const s = useStore()
  const brand = s.brand()
  const up = (p: Partial<Brand>) => s.updateBrand(brand.id, p)
  const logoRef = useRef<HTMLInputElement>(null)
  const photoRef = useRef<HTMLInputElement>(null)

  return (
    <Shell title="מותג">
      <button className="btn w-full justify-center mb-4" onClick={() => s.set({ view: 'board', panel: null, currentId: null, selectedId: null })}>
        <LayoutGrid size={17} /> לוח המותג
      </button>

      <label className="label">שם העסק</label>
      <input className="field mb-3" value={brand.name} onChange={(e) => up({ name: e.target.value })} />
      <label className="label">סלוגן</label>
      <input className="field mb-5" value={brand.tagline} onChange={(e) => up({ tagline: e.target.value })} />

      <div className="label">לוגו</div>
      <div className="flex items-center gap-3 mb-5">
        <div className="w-16 h-16 rounded-2xl bg-white border border-line grid place-items-center"><LogoMark brand={brand} size={48} /></div>
        <div className="flex flex-col gap-1.5">
          <button className="btn !py-1.5 !text-sm" onClick={() => logoRef.current?.click()}><Upload size={15} /> העלאת לוגו</button>
          {brand.logo && <button className="btn !py-1.5 !text-sm" onClick={() => up({ logo: null })}><Sparkles size={15} /> לוגו מצויר</button>}
        </div>
        <input ref={logoRef} type="file" accept="image/*" hidden onChange={async (e) => {
          const f = e.target.files?.[0]
          if (f) await handleLogoUpload(f, brand, up, s.showToast)
          e.target.value = ''
        }} />
      </div>

      <div className="label">צבעי המותג (3 עד 5)</div>
      <div className="mb-5"><ColorsEditor brand={brand} onChange={(colors) => up({ colors })} /></div>

      <div className="label">פונטים</div>
      <div className="mb-5"><FontPairs brand={brand} onPick={(fontPairId) => up({ fontPairId })} /></div>

      <div className="label">תמונות המותג ({brand.photos.length}/8)</div>
      <div className="grid grid-cols-4 gap-2 mb-2">
        {brand.photos.map((p, i) => (
          <div key={i} className="relative aspect-square rounded-xl overflow-hidden group">
            <img src={p} alt="" className="w-full h-full object-cover" />
            <button className="absolute top-1 left-1 w-6 h-6 rounded-full bg-white/90 grid place-items-center opacity-0 group-hover:opacity-100"
              onClick={() => up({ photos: brand.photos.filter((_, j) => j !== i) })}><X size={13} /></button>
          </div>
        ))}
        {brand.photos.length < 8 && (
          <button className="aspect-square rounded-xl border-2 border-dashed border-black/15 grid place-items-center text-mute" onClick={() => photoRef.current?.click()}>
            <Plus size={20} />
          </button>
        )}
      </div>
      <input ref={photoRef} type="file" accept="image/*" multiple hidden onChange={async (e) => {
        const files = Array.from(e.target.files ?? []).slice(0, 8 - brand.photos.length)
        const urls = await Promise.all(files.map((f) => fileToDataUrl(f, 1600)))
        up({ photos: [...useStore.getState().brand().photos, ...urls].slice(0, 8) })
        e.target.value = ''
      }} />
      <p className="text-xs text-mute mb-6">התמונות נכנסות לבד לתבניות של המותג.</p>

      <button className="btn w-full justify-center" onClick={() => s.set({ wizard: { brandId: brand.id, isNew: false }, panel: null })}>
        <Sparkles size={16} /> הקמת המותג מחדש בשלושה צעדים
      </button>
      {s.brands.length > 1 && (
        <button className="btn w-full justify-center mt-2 !text-red-600" onClick={() => confirm(`למחוק את המותג "${brand.name}" וכל העיצובים שלו?`) && s.removeBrand(brand.id)}>
          <Trash2 size={16} /> מחיקת המותג
        </button>
      )}
    </Shell>
  )
}
