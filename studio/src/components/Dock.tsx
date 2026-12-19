import { BadgeCheck, Image, LayoutTemplate, Palette, Type } from 'lucide-react'
import { useStore, type Panel } from '../store'

const ITEMS: { id: Panel; label: string; icon: typeof Type }[] = [
  { id: 'templates', label: 'תבניות', icon: LayoutTemplate },
  { id: 'text', label: 'טקסט', icon: Type },
  { id: 'images', label: 'תמונות', icon: Image },
  { id: 'brand', label: 'מותג', icon: Palette },
  { id: 'credit', label: 'קרדיט', icon: BadgeCheck },
]

export default function Dock() {
  const s = useStore()
  return (
    <div className="fixed left-1/2 -translate-x-1/2 z-40 bottom-[calc(72px+env(safe-area-inset-bottom))] sm:bottom-[calc(16px+env(safe-area-inset-bottom))]">
      <div className="glass px-2 py-1.5 flex items-center gap-1">
        {ITEMS.map((it) => {
          const Icon = it.icon
          const on = s.panel === it.id
          return (
            <button key={it.id} onClick={() => s.setPanel(it.id)}
              className={`flex flex-col items-center gap-0.5 px-2.5 sm:px-3.5 py-1.5 rounded-2xl transition-colors ${on ? 'bg-[#a35cf2]/12 text-[#7a3fd0]' : 'hover:bg-black/5'}`}>
              <Icon size={21} strokeWidth={1.8} />
              <span className="text-[12px] font-medium">{it.label}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
