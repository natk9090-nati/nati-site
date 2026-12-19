import { Pencil } from 'lucide-react'
import { useStore } from '../store'
import { brandPalette, resolveColor, ROLE_LABELS } from '../colors'
import { familyCss, pairById } from '../fonts'
import { LogoMark } from './DesignView'
import { logoSrc } from '../art'

export default function BrandBoard() {
  const s = useStore()
  const brand = s.brand()
  const p = brandPalette(brand)
  const pair = pairById(brand.fontPairId)
  const list = brand.colors.map((hex, i) => ({ hex, role: ROLE_LABELS[['primary', 'dark', 'accent', 'soft', 'bg'][i]] }))
  const ink = p.dark
  const head = { fontFamily: familyCss(pair.heading), fontWeight: pair.headingWeight }
  const body = { fontFamily: familyCss(pair.body) }

  return (
    <div className="h-full overflow-y-auto scroll-thin pb-52 sm:pb-32">
      <div className="max-w-5xl mx-auto px-6 pt-8">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold">לוח המותג</h1>
          <button className="btn" onClick={() => s.set({ panel: 'brand' })}><Pencil size={16} /> עריכת המותג</button>
        </div>
        <div className="rounded-[28px] overflow-hidden shadow-[0_20px_60px_rgba(20,25,45,0.14)]" style={{ background: p.bg, color: ink, ...body }}>
          <div className="grid md:grid-cols-[1.2fr_1fr]">
            <div className="p-10 flex flex-col justify-between min-h-[320px]" style={{ background: p.primary, color: resolveColor('on-primary', brand) }}>
              <div className="text-sm opacity-80 tracking-wide">זהות</div>
              <div>
                <div className="mb-5"><LogoMark brand={brand} size={96} /></div>
                <div style={{ ...head, fontSize: 72 * pair.headingScale, lineHeight: 1 }}>{brand.name}</div>
                <div className="text-xl mt-2 opacity-90">{brand.tagline}</div>
              </div>
            </div>
            <div className="p-10 flex flex-col gap-6" style={{ background: p.soft }}>
              <div className="text-sm opacity-70 tracking-wide">טיפוגרפיה</div>
              <div>
                <div style={{ ...head, fontSize: 56 * pair.headingScale, lineHeight: 1.05 }}>אבגד הוזח</div>
                <div className="text-sm opacity-70 mt-1">כותרות · {pair.heading}</div>
              </div>
              <div>
                <div className="text-lg leading-relaxed">{brand.samples.body}</div>
                <div className="text-sm opacity-70 mt-1">טקסט · {pair.body}</div>
              </div>
              {logoSrc(brand) && brand.logo && <div className="text-xs opacity-60">לוגו שהועלה</div>}
            </div>
          </div>
          <div className="p-8">
            <div className="text-sm opacity-70 tracking-wide mb-4">צבעים</div>
            <div className="grid gap-3" style={{ gridTemplateColumns: `repeat(${list.length}, minmax(0, 1fr))` }}>
              {list.map((c) => (
                <div key={c.hex + c.role} className="min-w-0">
                  <div className="h-44 rounded-2xl border border-black/10" style={{ background: c.hex }} />
                  <div className="mt-2 font-semibold text-[15px]">{c.role}</div>
                  <div className="text-sm opacity-75 tabular-nums" dir="ltr" style={{ textAlign: 'right', wordBreak: 'break-all' }}>{c.hex}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
