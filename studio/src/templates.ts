import type { Brand, CreditEl, Design, El, Format, ImageEl, LogoEl, ShapeEl, TextEl } from './types'
import { FORMATS, formatById } from './formats'
import { uid } from './defaults'

export const STYLES = [
  { id: 'product', name: 'תמונת מוצר עם פס כיתוב' },
  { id: 'headline', name: 'כותרת גדולה עם קשת' },
  { id: 'sale', name: 'מבצע עם מספר ענק' },
] as const
export type StyleId = (typeof STYLES)[number]['id']

type Geo = { x: number; y: number; w: number; h: number }
const r = Math.round

function text(role: string, t: string, g: Geo, o: Partial<TextEl> = {}): TextEl {
  return {
    id: uid(), type: 'text', role, text: t, x: r(g.x), y: r(g.y), w: r(g.w), h: r(g.h),
    font: 'body', size: 40, align: 'right', valign: 'top', color: 'dark', effect: 'none', ...o,
  }
}
const image = (role: string, g: Geo, o: Partial<ImageEl> = {}): ImageEl => ({
  id: uid(), type: 'image', role, x: r(g.x), y: r(g.y), w: r(g.w), h: r(g.h), shape: 'rect', photoIndex: 0, ...o,
})
const shape = (role: string, g: Geo, o: Partial<ShapeEl> = {}): ShapeEl => ({
  id: uid(), type: 'shape', role, x: r(g.x), y: r(g.y), w: r(g.w), h: r(g.h), shape: 'rect', fill: 'primary', ...o,
})
const logo = (g: Geo, tag = true): LogoEl => ({
  id: uid(), type: 'logo', role: 'logo', x: r(g.x), y: r(g.y), w: r(g.w), h: r(g.h), tag,
})

/** credit runs vertically along the left edge, at the middle of the height */
export function creditEl(f: Format, color: string): CreditEl {
  const k = Math.min(f.w, f.h) / 1080
  const len = Math.min(f.h * 0.5, 560 * k)
  const thick = 46 * k
  return {
    id: uid(), type: 'credit', role: 'credit', vertical: true, size: 24 * k, color,
    x: r(14 * k), y: r(f.h / 2 - len / 2), w: r(thick), h: r(len), opacity: 0.85,
  }
}

function frame(f: Format) {
  const W = f.w, H = f.h
  const ratio = H / W
  const kind: 'land' | 'tall' | 'mid' = ratio < 0.8 ? 'land' : ratio > 1.6 ? 'tall' : 'mid'
  const k = Math.min(W, H) / 1080
  const m = (kind === 'land' ? 64 : 88) * k
  // the story keeps its text between y=250 and y=1580
  const top = kind === 'tall' ? (250 / 1920) * H : m
  const bottom = kind === 'tall' ? (1580 / 1920) * H : H - m
  return { W, H, k, m, kind, top, bottom }
}

function productStyle(f: Format, b: Brand): { bg: string; els: El[]; creditColor: string } {
  const { W, H, k, m, kind, top, bottom } = frame(f)
  const s = b.samples
  const els: El[] = []
  if (kind === 'land') {
    const split = W * 0.52
    els.push(image('photo', { x: 0, y: 0, w: split, h: H }))
    els.push(shape('band', { x: split, y: 0, w: W - split, h: H }, { fill: 'primary' }))
    const cx = split + m, cw = W - split - 2 * m
    els.push(logo({ x: W - m - 120 * k, y: m, w: 120 * k, h: 120 * k }))
    els.push(text('title', s.product, { x: cx, y: H * 0.3, w: cw, h: 260 * k }, { font: 'heading', size: 150 * k, color: 'on-primary', valign: 'bottom' }))
    els.push(text('subtitle', s.productSub, { x: cx, y: H * 0.3 + 280 * k, w: cw, h: 110 * k }, { size: 44 * k, color: 'on-primary' }))
    els.push(shape('pricebg', { x: split - 130 * k, y: H - m - 260 * k, w: 260 * k, h: 260 * k }, { shape: 'circle', fill: 'accent' }))
    els.push(text('price', s.price, { x: split - 115 * k, y: H - m - 245 * k, w: 230 * k, h: 230 * k }, { font: 'heading', size: 96 * k, align: 'center', valign: 'middle', color: 'on-accent' }))
    els.push(text('brandname', b.name, { x: cx, y: H - m - 44 * k, w: cw, h: 44 * k }, { size: 30 * k, color: 'on-primary', bold: true }))
    return { bg: 'bg', els, creditColor: 'on-bg' }
  }
  if (kind === 'tall') {
    els.push(image('photo', { x: 0, y: 0, w: W, h: H }))
    const cardH = 520 * k
    const cy = bottom - cardH
    els.push(shape('band', { x: m, y: cy, w: W - 2 * m, h: cardH }, { fill: 'primary', radius: 36 * k }))
    const pad = 56 * k
    els.push(text('title', s.product, { x: m + pad, y: cy + pad, w: W - 2 * m - 2 * pad, h: 230 * k }, { font: 'heading', size: 130 * k, color: 'on-primary', valign: 'bottom' }))
    els.push(text('subtitle', s.productSub, { x: m + pad, y: cy + pad + 245 * k, w: W - 2 * m - 2 * pad - 230 * k, h: 120 * k }, { size: 40 * k, color: 'on-primary' }))
    els.push(text('brandname', b.name, { x: m + pad, y: cy + cardH - pad - 40 * k, w: W - 2 * m - 2 * pad - 230 * k, h: 40 * k }, { size: 28 * k, color: 'on-primary', bold: true }))
    els.push(shape('pricebg', { x: m + pad, y: cy + cardH - pad - 200 * k, w: 200 * k, h: 200 * k }, { shape: 'circle', fill: 'accent' }))
    els.push(text('price', s.price, { x: m + pad + 12 * k, y: cy + cardH - pad - 188 * k, w: 176 * k, h: 176 * k }, { font: 'heading', size: 80 * k, align: 'center', valign: 'middle', color: 'on-accent' }))
    els.push(logo({ x: W - m - 120 * k, y: top, w: 120 * k, h: 120 * k }))
    return { bg: 'bg', els, creditColor: 'white' }
  }
  // square / portrait / print
  const bandH = Math.max(H * 0.3, 330 * k)
  const by = H - bandH
  els.push(image('photo', { x: 0, y: 0, w: W, h: by }))
  els.push(shape('band', { x: 0, y: by, w: W, h: bandH }, { fill: 'primary' }))
  const pad = bandH * 0.15
  const textW = W - 2 * m - 250 * k
  els.push(text('title', s.product, { x: W - m - textW, y: by + pad, w: textW, h: bandH * 0.4 }, { font: 'heading', size: 120 * k, color: 'on-primary', valign: 'bottom' }))
  els.push(text('subtitle', s.productSub, { x: W - m - textW, y: by + pad + bandH * 0.42, w: textW, h: bandH * 0.2 }, { size: 38 * k, color: 'on-primary' }))
  els.push(text('brandname', b.name, { x: m, y: H - m * 0.5 - 36 * k, w: 240 * k, h: 36 * k }, { size: 26 * k, color: 'on-primary', bold: true, align: 'left' }))
  els.push(shape('pricebg', { x: m, y: by - 110 * k, w: 220 * k, h: 220 * k }, { shape: 'circle', fill: 'accent' }))
  els.push(text('price', s.price, { x: m + 14 * k, y: by - 96 * k, w: 192 * k, h: 192 * k }, { font: 'heading', size: 84 * k, align: 'center', valign: 'middle', color: 'on-accent' }))
  els.push(logo({ x: W - m - 120 * k, y: top, w: 120 * k, h: 120 * k }))
  return { bg: 'bg', els, creditColor: 'white' }
}

function headlineStyle(f: Format, b: Brand): { bg: string; els: El[]; creditColor: string } {
  const { W, H, k, m, kind, top, bottom } = frame(f)
  const s = b.samples
  const els: El[] = []
  if (kind === 'land') {
    const archW = W * 0.3
    els.push(image('photo', { x: m + 40 * k, y: m, w: archW, h: H - m }, { shape: 'arch', photoIndex: 1 }))
    const cx = m + archW + 120 * k, cw = W - cx - m
    els.push(text('kicker', s.kicker, { x: cx, y: m, w: cw, h: 50 * k }, { size: 34 * k, color: 'primary', bold: true }))
    els.push(text('title', s.headline, { x: cx, y: m + 80 * k, w: cw, h: 400 * k }, { font: 'heading', size: 190 * k, color: 'dark' }))
    els.push(text('body', s.body, { x: cx, y: m + 510 * k, w: cw * 0.8, h: 170 * k }, { size: 40 * k, color: 'dark', lineHeight: 1.45 }))
    els.push(logo({ x: cx, y: H - m - 100 * k, w: 100 * k, h: 100 * k }, false))
    els.push(text('brandname', b.name, { x: cx + 120 * k, y: H - m - 70 * k, w: cw - 120 * k, h: 44 * k }, { size: 30 * k, color: 'dark', bold: true }))
    return { bg: 'soft', els, creditColor: 'on-soft' }
  }
  const tall = kind === 'tall'
  const yTop = top
  els.push(text('kicker', s.kicker, { x: m + 140 * k, y: yTop + 30 * k, w: W - 2 * m - 140 * k, h: 50 * k }, { size: 34 * k, color: 'primary', bold: true }))
  els.push(logo({ x: m, y: yTop, w: 110 * k, h: 110 * k }, false))
  const titleH = tall ? 430 * k : H * 0.25
  els.push(text('title', s.headline, { x: m, y: yTop + 130 * k, w: W - 2 * m, h: titleH }, { font: 'heading', size: (tall ? 180 : 160) * k, color: 'dark' }))
  const restTop = yTop + 150 * k + titleH
  const restBottom = tall ? bottom : H
  if (tall) {
    els.push(text('body', s.body, { x: m, y: restTop, w: W - 2 * m, h: 150 * k }, { size: 40 * k, color: 'dark', lineHeight: 1.45 }))
    const archTop = restTop + 190 * k
    els.push(image('photo', { x: W * 0.17, y: archTop, w: W * 0.66, h: H - archTop }, { shape: 'arch', photoIndex: 1 }))
    els.push(text('brandname', b.name, { x: m, y: restBottom - 44 * k, w: W * 0.17 - m, h: 44 * k }, { size: 28 * k, color: 'dark', bold: true }))
    return { bg: 'soft', els, creditColor: 'on-soft' }
  }
  const archW = W * 0.44
  els.push(image('photo', { x: m, y: restTop, w: archW, h: restBottom - restTop }, { shape: 'arch', photoIndex: 1 }))
  const bx = m + archW + 56 * k, bw = W - m - bx
  els.push(shape('line', { x: bx, y: restTop + 24 * k, w: 90 * k, h: 8 * k }, { fill: 'accent', radius: 4 * k }))
  els.push(text('body', s.body, { x: bx, y: restTop + 70 * k, w: bw, h: (H - m - 60 * k) - (restTop + 70 * k) }, { size: 40 * k, color: 'dark', lineHeight: 1.45 }))
  els.push(text('brandname', b.name, { x: bx, y: H - m - 40 * k, w: bw, h: 40 * k }, { size: 28 * k, color: 'dark', bold: true }))
  return { bg: 'soft', els, creditColor: 'on-soft' }
}

function saleStyle(f: Format, b: Brand): { bg: string; els: El[]; creditColor: string } {
  const { W, H, k, m, kind, top, bottom } = frame(f)
  const s = b.samples
  const els: El[] = []
  if (kind === 'land') {
    els.push(shape('deco', { x: -H * 0.25, y: -H * 0.2, w: H * 1.1, h: H * 1.1 }, { shape: 'circle', fill: 'accent', opacity: 0.35 }))
    els.push(text('number', s.saleNumber, { x: m, y: m, w: W * 0.45, h: H - 2 * m }, { font: 'heading', size: 560 * k, color: 'soft', align: 'center', valign: 'middle', effect: 'shadow' }))
    const cx = W * 0.5, cw = W - cx - m
    els.push(text('kicker', s.saleKicker, { x: cx, y: m + 60 * k, w: cw, h: 60 * k }, { size: 42 * k, color: 'on-primary', bold: true }))
    els.push(text('subtitle', s.saleSub, { x: cx, y: m + 150 * k, w: cw, h: 300 * k }, { font: 'heading', size: 150 * k, color: 'on-primary' }))
    els.push(shape('pill', { x: cx, y: m + 500 * k, w: cw, h: 100 * k }, { fill: 'dark', radius: 50 * k }))
    els.push(text('hours', s.hours, { x: cx + 40 * k, y: m + 500 * k, w: cw - 80 * k, h: 100 * k }, { size: 32 * k, color: 'on-dark', valign: 'middle', align: 'center' }))
    els.push(text('address', s.address, { x: cx, y: H - m - 50 * k, w: cw - 140 * k, h: 50 * k }, { size: 30 * k, color: 'on-primary' }))
    els.push(logo({ x: W - m - 110 * k, y: H - m - 110 * k, w: 110 * k, h: 110 * k }))
    return { bg: 'primary', els, creditColor: 'on-primary' }
  }
  const tall = kind === 'tall'
  els.push(shape('deco', { x: -W * 0.3, y: -W * 0.3, w: W * 0.85, h: W * 0.85 }, { shape: 'circle', fill: 'accent', opacity: 0.35 }))
  els.push(text('kicker', s.saleKicker, { x: m, y: top + 20 * k, w: W - 2 * m - 140 * k, h: 60 * k }, { size: 42 * k, color: 'on-primary', bold: true }))
  els.push(logo({ x: W - m - 110 * k, y: top, w: 110 * k, h: 110 * k }))
  const numTop = top + 130 * k
  const numH = tall ? 600 * k : H * 0.33
  els.push(text('number', s.saleNumber, { x: m, y: numTop, w: W - 2 * m, h: numH }, { font: 'heading', size: (tall ? 520 : 470) * k, color: 'soft', align: 'center', valign: 'middle', effect: 'shadow' }))
  const subTop = numTop + numH + 20 * k
  els.push(text('subtitle', s.saleSub, { x: m, y: subTop, w: W - 2 * m, h: 150 * k }, { font: 'heading', size: 110 * k, color: 'on-primary', align: 'center', valign: 'middle' }))
  const pillY = subTop + 165 * k
  els.push(shape('pill', { x: m + 40 * k, y: pillY, w: W - 2 * m - 80 * k, h: 96 * k }, { fill: 'dark', radius: 48 * k }))
  els.push(text('hours', s.hours, { x: m + 80 * k, y: pillY, w: W - 2 * m - 160 * k, h: 96 * k }, { size: 32 * k, color: 'on-dark', valign: 'middle', align: 'center' }))
  const endY = tall ? bottom : H - m
  els.push(text('address', s.address, { x: m, y: endY - 46 * k, w: W - 2 * m, h: 46 * k }, { size: 30 * k, color: 'on-primary', align: 'center' }))
  els.push(text('brandname', b.name, { x: m, y: endY - 100 * k, w: W - 2 * m, h: 44 * k }, { size: 30 * k, color: 'on-primary', align: 'center', bold: true }))
  return { bg: 'primary', els, creditColor: 'on-primary' }
}

export function buildTemplate(styleId: string, formatId: string, brand: Brand): Design {
  const f = formatById(formatId)
  const res = styleId === 'headline' ? headlineStyle(f, brand) : styleId === 'sale' ? saleStyle(f, brand) : productStyle(f, brand)
  const els = res.els.map((e) => (e.type === 'text' && e.font === 'heading' ? { ...e, lineHeight: e.lineHeight } : e))
  els.push(creditEl(f, res.creditColor))
  const styleName = STYLES.find((s) => s.id === styleId)?.name ?? ''
  return {
    id: uid(), brandId: brand.id, formatId: f.id, styleId, name: `${f.short} · ${styleName}`,
    bg: res.bg, elements: els, creditHidden: !brand.credit.enabled, updatedAt: Date.now(),
  }
}

/** the same design in another format: same style, same texts, images and colors */
export function adaptDesign(src: Design, formatId: string, brand: Brand): Design {
  const fresh = buildTemplate(src.styleId, formatId, brand)
  const from = formatById(src.formatId), to = formatById(formatId)
  const used = new Set<string>()
  const out: El[] = fresh.elements.map((el) => {
    const match = src.elements.find((s) => s.role && s.role === el.role && s.type === el.type && !used.has(s.id))
    if (!match) return el
    used.add(match.id)
    if (el.type === 'text' && match.type === 'text') return { ...el, text: match.text, effect: match.effect, color: match.color, bold: match.bold }
    if (el.type === 'image' && match.type === 'image') return { ...el, src: match.src, photoIndex: match.photoIndex, shape: match.shape }
    if (el.type === 'shape' && match.type === 'shape') return { ...el, fill: match.fill, opacity: match.opacity }
    if (el.type === 'credit' && match.type === 'credit') return { ...el, color: match.color }
    return el
  })
  // elements the user added themselves are carried over, scaled to the new page
  const sx = to.w / from.w, sy = to.h / from.h, sc = Math.min(sx, sy)
  for (const s of src.elements) {
    if (s.role && fresh.elements.some((e) => e.role === s.role)) continue
    const cx = (s.x + s.w / 2) * sx, cy = (s.y + s.h / 2) * sy
    const w = s.w * sc, h = s.h * sc
    const copy = { ...s, id: uid(), x: r(cx - w / 2), y: r(cy - h / 2), w: r(w), h: r(h) } as El
    if (copy.type === 'text' || copy.type === 'credit') copy.size = copy.size * sc
    out.push(copy)
  }
  return { ...fresh, id: uid(), bg: src.bg, elements: out, creditHidden: src.creditHidden, name: src.name.replace(/^[^·]+·/, `${to.short} ·`) }
}

export const ALL_FORMAT_IDS = FORMATS.map((f) => f.id)
