import type { Brand } from './types'
import { brandPalette, mix } from './colors'

const svgUrl = (svg: string) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)

/** simple logos drawn as shapes, so they look the same in exported images */
export function drawnLogoSvg(brand: Brand): string | null {
  const p = brandPalette(brand)
  if (brand.drawnLogo === 'spotlight') {
    return svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
      <circle cx="100" cy="100" r="96" fill="${p.primary}"/>
      <path d="M70 52 L130 52 L156 150 Q100 170 44 150 Z" fill="${p.accent}" opacity="0.92"/>
      <rect x="62" y="34" width="76" height="26" rx="8" fill="${p.soft}"/>
      <ellipse cx="100" cy="150" rx="56" ry="12" fill="${mix(p.accent, '#FFFFFF', 0.45)}"/>
    </svg>`)
  }
  if (brand.drawnLogo === 'vase') {
    return svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
      <circle cx="100" cy="100" r="96" fill="${p.primary}"/>
      <path d="M80 44 h40 v10 q-6 4 -6 14 q32 18 32 54 q0 34 -46 38 q-46 -4 -46 -38 q0 -36 32 -54 q0 -10 -6 -14 z" fill="${p.bg}"/>
      <path d="M64 116 q36 14 72 0" stroke="${p.primary}" stroke-width="6" fill="none" stroke-linecap="round"/>
    </svg>`)
  }
  return null
}

export function logoSrc(brand: Brand): string | null {
  return brand.logo ?? drawnLogoSvg(brand)
}

const cache = new Map<string, string>()

/** stand-in photos in the brand colors, used until real photos are added */
export function placeholderPhoto(brand: Brand, index: number): string {
  const p = brandPalette(brand)
  const key = `${p.primary}${p.accent}${p.soft}${p.dark}${index % 4}`
  const hit = cache.get(key)
  if (hit) return hit
  const v = index % 4
  const bgA = [p.soft, mix(p.accent, '#FFFFFF', 0.55), mix(p.primary, '#FFFFFF', 0.55), mix(p.soft, p.accent, 0.3)][v]
  const bgB = [mix(p.soft, p.primary, 0.35), mix(p.accent, p.dark, 0.25), mix(p.primary, p.dark, 0.3), mix(p.soft, p.primary, 0.2)][v]
  const objA = [p.primary, p.dark, p.bg, p.primary][v]
  const objB = [p.accent, p.primary, p.accent, p.dark][v]
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stop-color="${bgA}"/><stop offset="1" stop-color="${bgB}"/></linearGradient>
      <radialGradient id="l" cx="0.3" cy="0.2" r="0.8"><stop offset="0" stop-color="#FFFFFF" stop-opacity="0.55"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></radialGradient>
    </defs>
    <rect width="800" height="800" fill="url(#g)"/>
    <rect y="560" width="800" height="240" fill="${mix(bgB, '#000000', 0.12)}"/>
    ${v === 0 ? `<path d="M300 300 h120 v30 q60 40 60 140 q0 100 -120 100 q-120 0 -120 -100 q0 -100 60 -140z" fill="${objA}"/>
      <ellipse cx="560" cy="520" rx="110" ry="60" fill="${objB}"/><rect x="450" y="460" width="220" height="60" fill="${objB}"/><ellipse cx="560" cy="460" rx="110" ry="40" fill="${mix(objB, '#FFFFFF', 0.25)}"/>` : ''}
    ${v === 1 ? `<circle cx="400" cy="380" r="190" fill="${objA}"/><circle cx="400" cy="380" r="120" fill="${objB}"/><rect x="250" y="560" width="300" height="24" rx="12" fill="${mix(objA, '#000', 0.3)}" opacity="0.4"/>` : ''}
    ${v === 2 ? `<rect x="190" y="230" width="190" height="340" rx="20" fill="${objA}"/><rect x="420" y="320" width="190" height="250" rx="95" fill="${objB}"/>` : ''}
    ${v === 3 ? `<path d="M240 580 q0 -320 160 -320 q160 0 160 320 z" fill="${objA}"/><circle cx="400" cy="360" r="70" fill="${objB}"/>` : ''}
    <rect width="800" height="800" fill="url(#l)"/>
  </svg>`
  const url = svgUrl(svg)
  cache.set(key, url)
  return url
}

export function photoFor(brand: Brand, index = 0): string {
  if (brand.photos.length > 0) return brand.photos[index % brand.photos.length]
  return placeholderPhoto(brand, index)
}

/** shrink an uploaded image so storage stays light */
export async function fileToDataUrl(file: File, maxSide = 1800): Promise<string> {
  const raw = await new Promise<string>((res, rej) => {
    const r = new FileReader()
    r.onload = () => res(r.result as string)
    r.onerror = rej
    r.readAsDataURL(file)
  })
  if (file.type === 'image/svg+xml') return raw
  const img = await new Promise<HTMLImageElement>((res, rej) => {
    const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = raw
  })
  const s = Math.min(1, maxSide / Math.max(img.width, img.height))
  if (s === 1 && file.size < 1.5e6) return raw
  const c = document.createElement('canvas')
  c.width = Math.round(img.width * s)
  c.height = Math.round(img.height * s)
  c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
  return file.type === 'image/png' ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', 0.9)
}
