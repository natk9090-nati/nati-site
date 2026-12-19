import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import type { Brand, CreditEl, Design, El, ImageEl, LogoEl, ShapeEl, TextEl } from '../types'
import { formatById } from '../formats'
import { familyCss, pairById } from '../fonts'
import { brandPalette, resolveColor } from '../colors'
import { logoSrc, photoFor } from '../art'

/** re-measure texts once web fonts finish loading */
let fontsVersion = 0
const fontListeners = new Set<() => void>()
if (typeof document !== 'undefined') {
  document.fonts.addEventListener('loadingdone', () => {
    fontsVersion++
    fontListeners.forEach((l) => l())
  })
}
function useFontsVersion() {
  const [v, setV] = useState(fontsVersion)
  useEffect(() => {
    const l = () => setV(fontsVersion)
    fontListeners.add(l)
    return () => { fontListeners.delete(l) }
  }, [])
  return v
}

export function effectStyle(el: TextEl, color: string, brand: Brand): CSSProperties {
  const p = brandPalette(brand)
  switch (el.effect) {
    case 'shadow':
      return { color, textShadow: '0 0.05em 0.14em rgba(0,0,0,0.38)' }
    case 'outline': {
      const stroke = color === p.dark || color === '#111111' ? p.soft : p.dark
      return { color, WebkitTextStroke: `0.045em ${stroke}`, paintOrder: 'stroke fill' }
    }
    case 'neon':
      return {
        color: '#FFFFFF',
        textShadow: `0 0 0.04em #fff, 0 0 0.12em ${color}, 0 0 0.3em ${color}, 0 0 0.6em ${color}, 0 0 1em ${color}`,
      }
    case 'gradient':
      return {
        color: 'transparent',
        backgroundImage: `linear-gradient(90deg, ${p.accent}, ${p.primary})`,
        WebkitBackgroundClip: 'text',
        backgroundClip: 'text',
        WebkitBoxDecorationBreak: 'clone',
      }
    default:
      return { color }
  }
}

function TextNode({ el, brand, editing, onCommit }: { el: TextEl; brand: Brand; editing: boolean; onCommit?: (t: string) => void }) {
  const pair = pairById(brand.fontPairId)
  const isHead = el.font === 'heading'
  const family = isHead ? pair.heading : pair.body
  const base = el.size * (isHead ? pair.headingScale : pair.bodyScale)
  const weight = isHead ? pair.headingWeight : el.bold ? 700 : 400
  const lh = el.lineHeight ?? (isHead ? pair.headingLine : 1.35)
  const color = resolveColor(el.color, brand)
  const ref = useRef<HTMLDivElement>(null)
  const fv = useFontsVersion()

  // never cut text: shrink until it fits the box
  useLayoutEffect(() => {
    const node = ref.current
    if (!node) return
    let size = base
    node.style.fontSize = size + 'px'
    let guard = 0
    while ((node.scrollHeight > el.h + 1 || node.scrollWidth > el.w + 1) && size > 6 && guard < 60) {
      size *= 0.95
      node.style.fontSize = size + 'px'
      guard++
    }
  }, [base, el.text, el.w, el.h, family, weight, lh, el.effect, fv, editing])

  useEffect(() => {
    if (editing && ref.current) {
      const n = ref.current
      n.focus()
      const range = document.createRange()
      range.selectNodeContents(n)
      const sel = window.getSelection()
      sel?.removeAllRanges()
      sel?.addRange(range)
    }
  }, [editing])

  const justify = el.valign === 'middle' ? 'center' : el.valign === 'bottom' ? 'flex-end' : 'flex-start'
  return (
    <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: justify }}>
      <div
        ref={ref}
        dir="rtl"
        contentEditable={editing ? 'plaintext-only' : false}
        suppressContentEditableWarning
        onBlur={(e) => editing && onCommit?.(e.currentTarget.innerText.replace(/\n$/, ''))}
        onKeyDown={(e) => {
          if (e.key === 'Escape') (e.currentTarget as HTMLDivElement).blur()
          e.stopPropagation()
        }}
        style={{
          fontFamily: familyCss(family),
          fontWeight: weight,
          lineHeight: lh,
          textAlign: el.align,
          whiteSpace: 'pre-wrap',
          overflowWrap: 'normal',
          wordBreak: 'keep-all',
          outline: 'none',
          cursor: editing ? 'text' : 'inherit',
          maxHeight: editing ? undefined : el.h,
          ...effectStyle(el, color, brand),
        }}
      >
        {el.text}
      </div>
    </div>
  )
}

function ImageNode({ el, brand }: { el: ImageEl; brand: Brand }) {
  const src = el.src || photoFor(brand, el.photoIndex ?? 0)
  const radius = el.shape === 'circle' ? '50%' : el.shape === 'arch' ? `${el.w / 2}px ${el.w / 2}px 0 0` : (el.radius ?? 0)
  return <img src={src} alt="" draggable={false} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: radius, display: 'block' }} />
}

function ShapeNode({ el, brand }: { el: ShapeEl; brand: Brand }) {
  const radius = el.shape === 'circle' ? '50%' : el.shape === 'arch' ? `${el.w / 2}px ${el.w / 2}px 0 0` : (el.radius ?? 0)
  return <div style={{ width: '100%', height: '100%', background: resolveColor(el.fill, brand), borderRadius: radius }} />
}

export function LogoMark({ brand, size }: { brand: Brand; size: number }) {
  const src = logoSrc(brand)
  const p = brandPalette(brand)
  if (src) return <img src={src} alt="" draggable={false} style={{ width: size, height: size, objectFit: 'contain', display: 'block' }} />
  const pair = pairById(brand.fontPairId)
  return (
    <div style={{ width: size, height: size, borderRadius: '50%', background: p.primary, color: resolveColor('on-primary', brand), display: 'grid', placeItems: 'center', fontFamily: familyCss(pair.heading), fontWeight: pair.headingWeight, fontSize: size * 0.56 * pair.headingScale, lineHeight: 1 }}>
      {brand.name.trim().charAt(0) || '★'}
    </div>
  )
}

function LogoNode({ el, brand }: { el: LogoEl; brand: Brand }) {
  const side = Math.min(el.w, el.h)
  if (!el.tag) return <div style={{ width: '100%', height: '100%', display: 'grid', placeItems: 'center' }}><LogoMark brand={brand} size={side} /></div>
  const p = brandPalette(brand)
  return (
    <div style={{ width: '100%', height: '100%', display: 'grid', placeItems: 'center', background: p.bg, borderRadius: side * 0.24, boxShadow: '0 4px 18px rgba(0,0,0,0.12)' }}>
      <LogoMark brand={brand} size={side * 0.72} />
    </div>
  )
}

function CreditNode({ el, brand }: { el: CreditEl; brand: Brand }) {
  const ref = useRef<HTMLDivElement>(null)
  const fv = useFontsVersion()
  const pair = pairById(brand.fontPairId)
  const color = resolveColor(el.color, brand)
  useLayoutEffect(() => {
    const n = ref.current
    if (!n) return
    let size = el.size
    n.style.fontSize = size + 'px'
    let g = 0
    while ((n.scrollHeight > el.h + 1 || n.scrollWidth > el.w + 1) && size > 5 && g < 50) {
      size *= 0.94
      n.style.fontSize = size + 'px'
      g++
    }
  }, [el.size, el.w, el.h, brand.credit.text, fv, el.vertical])
  const light = color.toUpperCase() === '#FFFFFF'
  return (
    <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div
        ref={ref}
        dir="rtl"
        style={{
          writingMode: el.vertical ? 'vertical-rl' : undefined,
          transform: el.vertical ? 'rotate(180deg)' : undefined,
          fontFamily: familyCss(pair.body),
          fontWeight: 500,
          letterSpacing: '0.06em',
          whiteSpace: 'nowrap',
          color,
          textShadow: light ? '0 1px 6px rgba(0,0,0,0.45)' : undefined,
          lineHeight: 1.2,
        }}
      >
        {brand.credit.text}
      </div>
    </div>
  )
}

export function ElementNode({ el, brand, editing, onCommit }: { el: El; brand: Brand; editing?: boolean; onCommit?: (t: string) => void }) {
  switch (el.type) {
    case 'text': return <TextNode el={el} brand={brand} editing={!!editing} onCommit={onCommit} />
    case 'image': return <ImageNode el={el} brand={brand} />
    case 'shape': return <ShapeNode el={el} brand={brand} />
    case 'logo': return <LogoNode el={el} brand={brand} />
    case 'credit': return <CreditNode el={el} brand={brand} />
  }
}

interface Props {
  design: Design
  brand: Brand
  scale?: number
  editingId?: string | null
  onTextCommit?: (id: string, text: string) => void
  pageRef?: React.Ref<HTMLDivElement>
  children?: React.ReactNode
}

/** draws a design at its real pixel size, scaled down for the screen */
export default function DesignView({ design, brand, scale = 1, editingId, onTextCommit, pageRef, children }: Props) {
  const f = formatById(design.formatId)
  return (
    <div style={{ width: f.w * scale, height: f.h * scale, position: 'relative', flex: 'none' }}>
      <div style={{ width: f.w, height: f.h, transform: `scale(${scale})`, transformOrigin: '0 0', position: 'absolute', top: 0, left: 0 }}>
        <div
          ref={pageRef}
          dir="rtl"
          style={{ width: f.w, height: f.h, position: 'relative', overflow: 'hidden', background: resolveColor(design.bg, brand) }}
        >
          {design.elements.map((el) => {
            if (el.type === 'credit' && (design.creditHidden || !brand.credit.text.trim())) return null
            return (
              <div
                key={el.id}
                data-id={el.id}
                style={{ position: 'absolute', left: el.x, top: el.y, width: el.w, height: el.h, opacity: el.opacity ?? 1 }}
              >
                <ElementNode el={el} brand={brand} editing={editingId === el.id} onCommit={(t) => onTextCommit?.(el.id, t)} />
              </div>
            )
          })}
        </div>
        {children}
      </div>
    </div>
  )
}

/** fits a design preview into a box of the given width */
export function Thumb({ design, brand, width, height }: { design: Design; brand: Brand; width: number; height?: number }) {
  const f = formatById(design.formatId)
  const s = height ? Math.min(width / f.w, height / f.h) : width / f.w
  return <DesignView design={design} brand={brand} scale={s} />
}
