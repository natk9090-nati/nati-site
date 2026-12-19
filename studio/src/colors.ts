import type { Brand, ColorRef, Role } from './types'

export function hexToRgb(hex: string): [number, number, number] {
  let h = hex.replace('#', '').trim()
  if (h.length === 3) h = h.split('').map((c) => c + c).join('')
  const n = parseInt(h.slice(0, 6), 16)
  if (Number.isNaN(n)) return [0, 0, 0]
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}
export const rgbToHex = (r: number, g: number, b: number) =>
  '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('').toUpperCase()

export function mix(a: string, b: string, t: number) {
  const A = hexToRgb(a), B = hexToRgb(b)
  return rgbToHex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t)
}
export function luminance(hex: string) {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const c = v / 255
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
export function contrast(a: string, b: string) {
  const la = luminance(a), lb = luminance(b)
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)
}
export const isHex = (s: string) => /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(s)

export const ROLE_LABELS: Record<string, string> = {
  primary: 'ראשי', dark: 'כהה', accent: 'הדגשה', soft: 'רך', bg: 'רקע',
}
export const PALETTE_ROLES: Role[] = ['primary', 'dark', 'accent', 'soft', 'bg']

/** The five working colors of a brand, filling gaps when the brand has only 3-4 colors */
export function brandPalette(brand: Brand) {
  const c = brand.colors
  const primary = c[0] ?? '#3C64F0'
  const dark = c[1] ?? mix(primary, '#000000', 0.7)
  const accent = c[2] ?? mix(primary, '#FFB020', 0.6)
  const soft = c[3] ?? mix(primary, '#FFFFFF', 0.78)
  const bg = c[4] ?? mix(soft, '#FFFFFF', 0.6)
  return { primary, dark, accent, soft, bg }
}

function onColor(base: string, p: ReturnType<typeof brandPalette>) {
  const candidates = [p.bg, '#FFFFFF', p.soft, p.dark, '#111111']
  let best = candidates[0], bestC = 0
  for (const cnd of candidates) {
    const cc = contrast(base, cnd)
    // prefer brand colors when they are readable enough
    const score = cc >= 4.5 ? 100 - candidates.indexOf(cnd) : cc
    if (score > bestC) { bestC = score; best = cnd }
  }
  return best
}

export function resolveColor(ref: ColorRef, brand: Brand): string {
  if (isHex(ref)) return ref
  const p = brandPalette(brand)
  switch (ref as Role) {
    case 'primary': return p.primary
    case 'dark': return p.dark
    case 'accent': return p.accent
    case 'soft': return p.soft
    case 'bg': return p.bg
    case 'white': return '#FFFFFF'
    case 'black': return '#111111'
    case 'on-primary': return onColor(p.primary, p)
    case 'on-dark': return onColor(p.dark, p)
    case 'on-accent': return onColor(p.accent, p)
    case 'on-soft': return onColor(p.soft, p)
    case 'on-bg': return onColor(p.bg, p)
  }
  return '#000000'
}

/** pull the dominant colors out of a logo image */
export async function extractColors(src: string, max = 5): Promise<string[]> {
  const img = await loadImage(src)
  const size = 80
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!
  ctx.drawImage(img, 0, 0, size, size)
  const data = ctx.getImageData(0, 0, size, size).data
  const buckets = new Map<string, { n: number; r: number; g: number; b: number }>()
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 140) continue
    const r = data[i], g = data[i + 1], b = data[i + 2]
    const key = `${r >> 4}-${g >> 4}-${b >> 4}`
    const e = buckets.get(key) ?? { n: 0, r: 0, g: 0, b: 0 }
    e.n++; e.r += r; e.g += g; e.b += b
    buckets.set(key, e)
  }
  const list = [...buckets.values()]
    .map((e) => ({ n: e.n, hex: rgbToHex(e.r / e.n, e.g / e.n, e.b / e.n) }))
    .sort((a, b) => b.n - a.n)
  const picked: string[] = []
  const dist = (a: string, b: string) => {
    const A = hexToRgb(a), B = hexToRgb(b)
    return Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2])
  }
  for (const c of list) {
    const l = luminance(c.hex)
    if (l > 0.93) continue // skip white background of the logo
    if (picked.every((p) => dist(p, c.hex) > 70)) picked.push(c.hex)
    if (picked.length >= max) break
  }
  if (picked.length === 0) return []
  // order: most colorful first = primary, darkest = dark
  const sat = (h: string) => { const [r, g, b] = hexToRgb(h); return Math.max(r, g, b) - Math.min(r, g, b) }
  const primary = [...picked].sort((a, b) => sat(b) - sat(a))[0]
  const rest = picked.filter((p) => p !== primary)
  const dark = [...rest].sort((a, b) => luminance(a) - luminance(b))[0] ?? mix(primary, '#000000', 0.7)
  const others = rest.filter((p) => p !== dark)
  const accent = others[0] ?? mix(primary, '#FFB020', 0.5)
  const soft = mix(primary, '#FFFFFF', 0.78)
  const bg = mix(primary, '#FFFFFF', 0.93)
  return [primary, luminance(dark) < 0.12 ? dark : mix(dark, '#000000', 0.5), accent, soft, bg]
}

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((res, rej) => {
    const img = new Image()
    img.onload = () => res(img)
    img.onerror = rej
    img.src = src
  })
}

export const PRESET_PALETTES: { name: string; colors: string[] }[] = [
  { name: 'במה', colors: ['#1D2740', '#10162A', '#FFB020', '#FFE3A6', '#EEF1F4'] },
  { name: 'טרקוטה', colors: ['#B4532A', '#2E2622', '#6E7B4E', '#E8D5BC', '#F7EFE4'] },
  { name: 'ים', colors: ['#0E7C86', '#0B2E33', '#F2A541', '#CDEBEA', '#F3FAF9'] },
  { name: 'פרחוני', colors: ['#D9467A', '#3A1730', '#F4B942', '#F8D7E3', '#FFF5F8'] },
  { name: 'יער', colors: ['#2F6B3B', '#14261A', '#E07A3F', '#D5E6CF', '#F5F8F1'] },
  { name: 'לילה', colors: ['#5B3FD9', '#16123A', '#22D3EE', '#DCD5FF', '#F6F4FF'] },
]
