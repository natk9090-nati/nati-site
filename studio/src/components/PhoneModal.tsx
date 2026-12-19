import { useMemo, useState } from 'react'
import { Bookmark, Heart, MessageCircle, Send, X } from 'lucide-react'
import { useStore } from '../store'
import { formatById } from '../formats'
import { adaptDesign } from '../templates'
import { Thumb, LogoMark } from './DesignView'
import type { Design } from '../types'

const TABS = [
  { id: 'feed', label: 'פיד אינסטגרם', format: 'post' },
  { id: 'story', label: 'סטורי', format: 'story' },
  { id: 'status', label: 'סטטוס וואטסאפ', format: 'story' },
  { id: 'chat', label: 'צ׳אט וואטסאפ', format: 'whatsapp' },
] as const

export default function PhoneModal() {
  const s = useStore()
  const brand = s.brand()
  const design = s.current()!
  const [tab, setTab] = useState<(typeof TABS)[number]['id']>(() => (design.formatId === 'story' ? 'story' : design.formatId === 'whatsapp' ? 'chat' : 'feed'))
  const t = TABS.find((x) => x.id === tab)!
  const shown: Design = useMemo(() => (design.formatId === t.format ? design : adaptDesign(design, t.format, brand)), [design, t.format, brand])
  const W = 300 // inner phone width
  const f = formatById(shown.formatId)

  let screen: React.ReactNode
  if (tab === 'feed') {
    screen = (
      <div className="bg-white h-full text-[13px] text-black">
        <div className="h-11 flex items-center px-3 font-semibold border-b border-black/5">Instagram</div>
        <div className="flex items-center gap-2 px-3 py-2">
          <div className="rounded-full p-[2px] grad"><div className="bg-white rounded-full p-[2px]"><LogoMark brand={brand} size={28} /></div></div>
          <span className="font-semibold">{brand.name}</span>
        </div>
        <Thumb design={shown} brand={brand} width={W} />
        <div className="flex items-center gap-3 px-3 py-2"><Heart size={22} /><MessageCircle size={22} /><Send size={22} /><div className="flex-1" /><Bookmark size={22} /></div>
        <div className="px-3"><b>{brand.name}</b> {brand.tagline}</div>
      </div>
    )
  } else if (tab === 'story' || tab === 'status') {
    const sc = W / f.w
    screen = (
      <div className="h-full bg-black relative">
        <div className="absolute inset-0 flex items-center justify-center overflow-hidden"><Thumb design={shown} brand={brand} width={W} /></div>
        <div className="absolute top-2 inset-x-2 h-[3px] rounded bg-white/40"><div className="h-full w-1/2 bg-white rounded" /></div>
        <div className="absolute top-4 right-3 flex items-center gap-2 text-white text-[13px] font-semibold drop-shadow">
          <LogoMark brand={brand} size={26} /> {tab === 'status' ? brand.name : brand.name} <span className="opacity-70 font-normal">· עכשיו</span>
        </div>
        {tab === 'status' && <div className="absolute bottom-3 inset-x-3 rounded-full bg-white/15 text-white/80 text-[12px] px-3 py-2">השב...</div>}
        <span hidden>{sc}</span>
      </div>
    )
  } else {
    screen = (
      <div className="h-full flex flex-col" style={{ background: '#ECE5DD' }}>
        <div className="h-12 flex items-center gap-2 px-3 text-white" style={{ background: '#075E54' }}>
          <LogoMark brand={brand} size={28} /> <span className="font-semibold text-[14px]">{brand.name}</span>
        </div>
        <div className="flex-1 p-3 flex flex-col justify-end gap-2">
          <div className="self-end bg-white rounded-xl rounded-tr-none px-3 py-2 text-[13px] text-black max-w-[80%] shadow-sm">היי, יש משהו חדש?</div>
          <div className="self-start rounded-xl rounded-tl-none p-1 shadow-sm" style={{ background: '#DCF8C6' }}>
            <div className="rounded-lg overflow-hidden"><Thumb design={shown} brand={brand} width={210} /></div>
            <div className="text-[12px] text-black px-1.5 py-1">{brand.tagline}</div>
          </div>
        </div>
        <div className="h-12 bg-[#F0F0F0] flex items-center px-3"><div className="flex-1 h-8 rounded-full bg-white" /></div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 z-[60] bg-[#1f2330]/40 backdrop-blur-[3px] grid place-items-center p-4" onPointerDown={() => s.set({ modal: null })}>
      <div className="flex flex-col items-center gap-4 pop" onPointerDown={(e) => e.stopPropagation()}>
        <div className="glass !rounded-2xl p-1.5 flex gap-1 flex-wrap justify-center">
          {TABS.map((x) => <button key={x.id} className={`chip !border-0 ${tab === x.id ? 'on' : '!bg-transparent'}`} onClick={() => setTab(x.id)}>{x.label}</button>)}
          <button className="icon-btn" onClick={() => s.set({ modal: null })}><X size={18} /></button>
        </div>
        <div className="rounded-[46px] bg-[#111] p-3 shadow-[0_30px_80px_rgba(0,0,0,0.45)]">
          <div className="rounded-[36px] overflow-hidden relative" style={{ width: W, height: W * (19.5 / 9) }} dir="rtl">
            {screen}
            <div className="absolute top-2 left-1/2 -translate-x-1/2 w-24 h-6 rounded-full bg-black" />
          </div>
        </div>
        {design.formatId !== t.format && <div className="text-white/90 text-sm">מוצג בגודל המתאים ל{t.label}</div>}
      </div>
    </div>
  )
}
