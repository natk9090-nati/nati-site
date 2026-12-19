import { useMemo } from 'react'
import { Trash2 } from 'lucide-react'
import { useStore } from '../store'
import { FORMATS } from '../formats'
import { buildTemplate } from '../templates'
import { Thumb } from './DesignView'
import InstallButton from './InstallButton'

const FORMAT_STYLE: Record<string, string> = { post: 'product', story: 'headline', whatsapp: 'sale', a4: 'headline', a3: 'sale', banner: 'product' }

export default function Home() {
  const s = useStore()
  const brand = s.brand()
  const previews = useMemo(() => FORMATS.map((f) => ({ f, d: buildTemplate(FORMAT_STYLE[f.id], f.id, brand) })), [brand])
  const recommended = useMemo(() => ['product', 'headline', 'sale'].map((st) => buildTemplate(st, 'post', brand)), [brand])
  const recent = s.designs.filter((d) => d.brandId === brand.id).sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 8)

  return (
    <div className="h-full overflow-y-auto scroll-thin pb-52 sm:pb-32">
      <div className="max-w-6xl mx-auto px-6 pt-10">
        <div className="flex items-center gap-3 mb-1">
          <div className="text-mute text-[15px] flex-1">שלום, {brand.name}</div>
          <InstallButton />
        </div>
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-8">
          מה <span className="grad-text">מעצבים</span> היום?
        </h1>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 pb-4">
          {previews.map(({ f, d }) => (
            <button key={f.id} onClick={() => s.set({ panel: 'templates', templateFilter: f.id })}
              className="glass !rounded-2xl p-3 text-right card-hover min-w-0">
              <div className="h-[150px] grid place-items-center rounded-xl bg-black/[0.03] overflow-hidden">
                <div className="rounded-md overflow-hidden shadow-md">
                  <Thumb design={d} brand={brand} width={140} height={130} />
                </div>
              </div>
              <div className="mt-2.5 font-semibold text-[15px]">{f.name}</div>
              <div className="text-xs text-mute">{f.note}</div>
            </button>
          ))}
        </div>

        <h2 className="text-xl font-semibold mt-8 mb-4">{recent.length ? 'העיצובים האחרונים' : 'מומלצים להתחלה'}</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
          {recent.length
            ? recent.map((d) => (
                <div key={d.id} className="glass !rounded-2xl p-3 card-hover relative group">
                  <button className="w-full text-right" onClick={() => s.openDesign(d)}>
                    <div className="h-[200px] grid place-items-center rounded-xl bg-black/[0.03] overflow-hidden">
                      <div className="rounded-md overflow-hidden shadow-md"><Thumb design={d} brand={brand} width={180} height={180} /></div>
                    </div>
                    <div className="mt-2.5 font-medium text-[14px] truncate">{d.name}</div>
                    <div className="text-xs text-mute">{new Date(d.updatedAt).toLocaleDateString('he-IL')}</div>
                  </button>
                  <button title="מחיקה" onClick={() => confirm('למחוק את העיצוב?') && s.deleteDesign(d.id)}
                    className="absolute top-5 left-5 icon-btn bg-white/90 opacity-0 group-hover:opacity-100 shadow"><Trash2 size={16} /></button>
                </div>
              ))
            : recommended.map((d) => (
                <button key={d.id} onClick={() => s.openDesign(buildTemplate(d.styleId, d.formatId, brand), true)}
                  className="glass !rounded-2xl p-3 card-hover text-right">
                  <div className="h-[200px] grid place-items-center rounded-xl bg-black/[0.03] overflow-hidden">
                    <div className="rounded-md overflow-hidden shadow-md"><Thumb design={d} brand={brand} width={180} height={180} /></div>
                  </div>
                  <div className="mt-2.5 font-medium text-[14px]">{d.name}</div>
                </button>
              ))}
        </div>
      </div>
    </div>
  )
}
