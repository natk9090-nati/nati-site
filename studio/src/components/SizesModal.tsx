import { useMemo, useState } from 'react'
import { Download, Loader2, PenLine, X } from 'lucide-react'
import { useStore } from '../store'
import { FORMATS } from '../formats'
import { adaptDesign } from '../templates'
import { downloadZip } from '../exporter'
import { Thumb } from './DesignView'

export default function SizesModal() {
  const s = useStore()
  const brand = s.brand()
  const design = s.current()!
  const versions = useMemo(
    () => FORMATS.map((f) => ({ f, d: f.id === design.formatId ? design : adaptDesign(design, f.id, brand) })),
    [design, brand],
  )
  const [done, setDone] = useState<number | null>(null)

  const zip = async () => {
    setDone(0)
    try {
      await downloadZip(versions.map((v) => ({ design: v.d })), brand, `${brand.name}_כל-הגדלים.zip`, setDone)
      s.showToast('קובץ ה-ZIP ירד למחשב')
    } catch (e) {
      console.error(e)
      s.showToast('ההורדה לא הצליחה, נסו שוב')
    } finally {
      setDone(null)
    }
  }
  const openOne = (i: number) => {
    const v = versions[i]
    if (v.d.id === design.id) { s.set({ modal: null }); return }
    s.openDesign(v.d, true)
  }

  return (
    <div className="fixed inset-0 z-[60] bg-[#1f2330]/30 backdrop-blur-[3px] grid place-items-center p-4" onPointerDown={() => s.set({ modal: null })}>
      <div className="glass !bg-white/92 w-[1100px] max-w-full max-h-full flex flex-col pop" onPointerDown={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-3 px-6 pt-5 pb-3">
          <div>
            <h2 className="text-2xl font-bold">כל הגדלים</h2>
            <p className="text-sm text-mute">אותו עיצוב, אותם טקסטים ותמונות, בכל הפורמטים.</p>
          </div>
          <div className="flex-1" />
          <button className="btn-grad" onClick={zip} disabled={done !== null}>
            {done !== null ? <><Loader2 size={17} className="animate-spin" /> מכין {done}/{versions.length}</> : <><Download size={17} /> הורדת הכול כ-ZIP</>}
          </button>
          <button className="icon-btn" onClick={() => s.set({ modal: null })}><X size={19} /></button>
        </div>
        <div className="overflow-auto scroll-thin px-6 pb-6">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {versions.map((v, i) => (
              <div key={v.f.id} className="rounded-2xl bg-black/[0.035] p-3 flex flex-col">
                <div className="h-[230px] grid place-items-center">
                  <div className="rounded overflow-hidden shadow-md"><Thumb design={v.d} brand={brand} width={300} height={220} /></div>
                </div>
                <div className="flex items-center mt-2">
                  <div className="flex-1">
                    <div className="font-semibold text-[15px]">{v.f.name}</div>
                    <div className="text-xs text-mute">{v.f.note}</div>
                  </div>
                  <button className="btn !py-1.5 !text-sm" onClick={() => openOne(i)}><PenLine size={15} /> {v.d.id === design.id ? 'זה העיצוב הפתוח' : 'פתיחה בעורך'}</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
