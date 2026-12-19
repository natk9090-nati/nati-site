import type { Brand, ColorRef } from '../types'
import { isHex, resolveColor } from '../colors'

const ROLES: { ref: ColorRef; label: string }[] = [
  { ref: 'primary', label: 'ראשי' },
  { ref: 'dark', label: 'כהה' },
  { ref: 'accent', label: 'הדגשה' },
  { ref: 'soft', label: 'רך' },
  { ref: 'bg', label: 'רקע' },
  { ref: 'white', label: 'לבן' },
  { ref: 'black', label: 'שחור' },
]

export default function Swatches({ brand, value, onChange }: { brand: Brand; value: ColorRef; onChange: (c: ColorRef) => void }) {
  const current = resolveColor(value, brand)
  return (
    <div className="flex items-center gap-1">
      {ROLES.map((r) => {
        const hex = resolveColor(r.ref, brand)
        const on = value === r.ref || (!isHex(value) ? false : value.toUpperCase() === hex.toUpperCase())
        return (
          <button key={r.ref} title={r.label} onClick={() => onChange(r.ref)}
            className={`w-6 h-6 rounded-full border border-black/15 sel-ring ${on ? 'on' : ''}`}
            style={{ background: hex, outlineOffset: 2 }} />
        )
      })}
      <label title="צבע אחר" className="w-6 h-6 rounded-full border border-black/15 overflow-hidden relative cursor-pointer"
        style={{ background: 'conic-gradient(red, yellow, lime, cyan, blue, magenta, red)' }}>
        <input type="color" value={current} onChange={(e) => onChange(e.target.value.toUpperCase())} className="absolute inset-0 opacity-0 cursor-pointer" />
      </label>
    </div>
  )
}
