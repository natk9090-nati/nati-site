import { useState } from 'react'
import { ChevronDown, Download, Layers, Loader2, Plus, Redo2, Smartphone, Undo2 } from 'lucide-react'
import { useStore } from '../store'
import { LogoMark } from './DesignView'
import { makeBlankBrand } from '../defaults'
import { downloadUrl, fileName, renderPng } from '../exporter'

function StudioLogo() {
  return (
    <span className="flex items-center gap-2 font-semibold text-[17px]">
      <span className="w-8 h-8 rounded-[10px] grad grid place-items-center shadow-sm">
        <span className="w-3.5 h-3.5 rounded-full bg-white" />
      </span>
      <span className="hidden sm:inline">סטודיו</span>
    </span>
  )
}

export default function TopBar() {
  const s = useStore()
  const brand = s.brand()
  const design = s.current()
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)

  const download = async () => {
    if (!design) return
    setBusy(true)
    try {
      const url = await renderPng(design, brand)
      downloadUrl(url, fileName(design, brand))
      s.showToast('הקובץ ירד למחשב')
    } catch (e) {
      console.error(e)
      s.showToast('ההורדה לא הצליחה, נסו שוב')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="px-2 sm:px-4 pt-3 z-40 relative">
      <div className="glass h-14 px-2 sm:px-3 flex items-center gap-1 sm:gap-2">
        <button onClick={s.goHome} title="למסך הפתיחה" className="px-1">
          <StudioLogo />
        </button>
        <div className="w-px h-7 bg-black/10 mx-1" />
        <div className="relative">
          <button className="btn !py-1.5" onClick={() => setOpen(!open)}>
            <LogoMark brand={brand} size={24} />
            <span className="max-w-[140px] truncate hidden sm:inline">{brand.name}</span>
            <ChevronDown size={16} />
          </button>
          {open && (
            <div className="absolute top-12 right-0 glass p-2 w-64 pop" onMouseLeave={() => setOpen(false)}>
              <div className="text-xs text-mute px-2 py-1">המותגים שלי</div>
              {s.brands.map((b) => (
                <button key={b.id} onClick={() => { s.setBrand(b.id); setOpen(false) }}
                  className={`w-full flex items-center gap-2 px-2 py-2 rounded-xl hover:bg-black/5 ${b.id === brand.id ? 'bg-black/5 font-semibold' : ''}`}>
                  <LogoMark brand={b} size={26} />
                  <span className="truncate">{b.name}</span>
                </button>
              ))}
              <button onClick={() => {
                const nb = makeBlankBrand()
                s.addBrand(nb)
                s.set({ wizard: { brandId: nb.id, isNew: true }, view: 'home', currentId: null })
                setOpen(false)
              }} className="w-full flex items-center gap-2 px-2 py-2 rounded-xl hover:bg-black/5 text-[#7a3fd0] font-medium">
                <Plus size={18} /> מותג חדש
              </button>
            </div>
          )}
        </div>
        <div className="flex-1" />
        {s.view === 'editor' && design && (
          <>
            <button className="icon-btn" title="ביטול (Ctrl+Z)" disabled={!s.past.length} onClick={s.undo}><Undo2 size={19} /></button>
            <button className="icon-btn" title="חזרה (Ctrl+Shift+Z)" disabled={!s.future.length} onClick={s.redo}><Redo2 size={19} /></button>
            <div className="w-px h-7 bg-black/10 mx-1" />
            <button className="btn" onClick={() => s.set({ modal: 'phone', editingId: null })}><Smartphone size={17} /> <span className="hidden md:inline">בטלפון</span></button>
            <button className="btn" onClick={() => s.set({ modal: 'sizes', editingId: null })}><Layers size={17} /> <span className="hidden md:inline">כל הגדלים</span></button>
            <button className="btn-grad" onClick={download} disabled={busy}>
              {busy ? <Loader2 size={17} className="animate-spin" /> : <Download size={17} />} <span className="hidden sm:inline">הורדה</span>
            </button>
          </>
        )}
      </div>
    </div>
  )
}
