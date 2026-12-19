import { useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, Sparkles, Upload } from 'lucide-react'
import { useStore } from '../store'
import { buildTemplate } from '../templates'
import DesignView, { LogoMark } from './DesignView'
import { ColorsEditor, FontPairs, handleLogoUpload } from './BrandPanel'
import type { Brand } from '../types'

const STEPS = ['שם וסלוגן', 'לוגו', 'צבעים ופונטים']

export default function Wizard() {
  const s = useStore()
  const w = s.wizard!
  const brand = s.brands.find((b) => b.id === w.brandId) ?? s.brand()
  const [step, setStep] = useState(0)
  const up = (p: Partial<Brand>) => s.updateBrand(brand.id, p)
  const fileRef = useRef<HTMLInputElement>(null)
  const preview = useMemo(() => buildTemplate('product', 'post', brand), [brand])

  const finish = () => {
    s.set({ wizard: null, activeBrandId: brand.id, view: 'board', currentId: null, panel: null })
  }
  const skip = () => {
    s.set({ wizard: null, activeBrandId: brand.id })
  }

  return (
    <div className="fixed inset-0 z-[60] bg-[#1f2330]/25 backdrop-blur-[3px] flex items-center justify-center p-3 sm:p-4" style={{ paddingBottom: 'max(12px, env(safe-area-inset-bottom))' }}>
      <div className="flex gap-6 items-center h-full max-h-full min-h-0">
        <div className="glass !bg-white/95 w-[520px] max-w-[calc(100vw-24px)] max-h-full flex flex-col pop min-h-0">
          <div className="px-5 sm:px-6 pt-5 sm:pt-6 flex-none">
            <div className="text-sm text-mute mb-1">{w.isNew ? 'מותג חדש' : 'הקמת המותג'} · צעד {step + 1} מתוך 3</div>
            <h2 className="text-2xl font-bold mb-4">{STEPS[step]}</h2>
            <div className="flex gap-1.5 mb-5">
              {STEPS.map((_, i) => <div key={i} className={`h-1.5 flex-1 rounded-full ${i <= step ? 'grad' : 'bg-black/10'}`} />)}
            </div>
          </div>
          <div className="px-5 sm:px-6 overflow-y-auto scroll-thin flex-1 min-h-0 pb-2">
            {step === 0 && (
              <div>
                <label className="label">שם העסק</label>
                <input className="field mb-4 !text-lg" value={brand.name} autoFocus onChange={(e) => up({ name: e.target.value })} />
                <label className="label">משפט אחד על מה שהעסק עושה (סלוגן)</label>
                <input className="field" value={brand.tagline} onChange={(e) => up({ tagline: e.target.value })} />
              </div>
            )}
            {step === 1 && (
              <div>
                <div className="flex items-center gap-4 mb-5">
                  <div className="w-24 h-24 rounded-3xl bg-white border border-line grid place-items-center"><LogoMark brand={brand} size={72} /></div>
                  <div className="text-sm text-mute leading-relaxed">העלו קובץ לוגו, והסטודיו ישלוף ממנו את הצבעים הבולטים ויציע אותם כפלטה ראשונה. אין לוגו? משאירים את הלוגו המצויר.</div>
                </div>
                <div className="flex gap-2">
                  <button className="btn-grad" onClick={() => fileRef.current?.click()}><Upload size={17} /> העלאת לוגו</button>
                  {brand.logo && <button className="btn" onClick={() => up({ logo: null })}><Sparkles size={16} /> לוגו מצויר</button>}
                </div>
                <input ref={fileRef} type="file" accept="image/*" hidden onChange={async (e) => {
                  const f = e.target.files?.[0]
                  if (f) await handleLogoUpload(f, brand, up, s.showToast)
                  e.target.value = ''
                }} />
              </div>
            )}
            {step === 2 && (
              <div>
                <div className="label">צבעי המותג</div>
                <div className="mb-5"><ColorsEditor brand={brand} onChange={(colors) => up({ colors })} /></div>
                <div className="label">זוג פונטים</div>
                <FontPairs brand={brand} onPick={(fontPairId) => up({ fontPairId })} />
              </div>
            )}
          </div>
          <div className="px-5 sm:px-6 py-3 sm:py-4 flex items-center gap-2 border-t border-black/5 flex-none bg-white/80 rounded-b-[20px]">
            <button className="text-mute text-sm hover:text-ink px-2" onClick={skip}>דילוג</button>
            <div className="flex-1" />
            {step > 0 && <button className="btn" onClick={() => setStep(step - 1)}><ArrowRight size={16} /> הקודם</button>}
            {step < 2
              ? <button className="btn-grad" onClick={() => setStep(step + 1)}>הבא <ArrowLeft size={16} /></button>
              : <button className="btn-grad" onClick={finish}><Check size={16} /> סיום ולוח המותג</button>}
          </div>
        </div>
        <div className="hidden lg:block pop">
          <div className="text-sm text-mute mb-2 text-center">תצוגה חיה</div>
          <div className="rounded-xl overflow-hidden shadow-[0_20px_60px_rgba(20,25,45,0.25)]">
            <DesignView design={preview} brand={brand} scale={380 / 1080} />
          </div>
        </div>
      </div>
    </div>
  )
}
