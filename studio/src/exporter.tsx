import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import { toPng } from 'html-to-image'
import JSZip from 'jszip'
import type { Brand, Design } from './types'
import { formatById } from './formats'
import { loadPairFonts, pairById } from './fonts'
import DesignView from './components/DesignView'

const fontCache = new Map<string, string>()

async function toDataUrl(url: string) {
  const res = await fetch(url)
  const blob = await res.blob()
  return await new Promise<string>((ok) => {
    const r = new FileReader()
    r.onload = () => ok(r.result as string)
    r.readAsDataURL(blob)
  })
}

/** only the brand's own fonts are packed into the image, so export stays quick */
async function fontEmbedCss(families: string[]) {
  const key = families.join('|')
  const hit = fontCache.get(key)
  if (hit) return hit
  const parts: string[] = []
  for (const sheet of Array.from(document.styleSheets)) {
    let rules: CSSRuleList
    try { rules = sheet.cssRules } catch { continue }
    for (const rule of Array.from(rules)) {
      if (!(rule instanceof CSSFontFaceRule)) continue
      const fam = rule.style.getPropertyValue('font-family').replace(/["']/g, '').trim()
      if (!families.includes(fam)) continue
      const range = rule.style.getPropertyValue('unicode-range')
      if (range && !/U\+0?590|U\+0000-00FF|U\+0-FF/i.test(range)) continue
      let css = rule.cssText
      const urls = [...css.matchAll(/url\(["']?([^"')]+)["']?\)/g)].map((m) => m[1])
      for (const u of urls) {
        if (u.startsWith('data:')) continue
        const abs = new URL(u, sheet.href ?? location.href).href
        try {
          const data = await toDataUrl(abs)
          css = css.split(u).join(data)
        } catch { /* keep url */ }
      }
      parts.push(css)
    }
  }
  const out = parts.join('\n')
  fontCache.set(key, out)
  return out
}

const nextFrame = () => new Promise((r) => requestAnimationFrame(() => r(null)))

export async function renderPng(design: Design, brand: Brand, pixelRatio?: number): Promise<string> {
  const f = formatById(design.formatId)
  const pair = pairById(brand.fontPairId)
  await loadPairFonts(pair)
  const host = document.createElement('div')
  host.style.cssText = 'position:fixed;left:-30000px;top:0;pointer-events:none;'
  document.body.appendChild(host)
  const root = createRoot(host)
  let page: HTMLDivElement | null = null
  flushSync(() => {
    root.render(<DesignView design={design} brand={brand} scale={1} pageRef={(n) => { page = n }} />)
  })
  try {
    await nextFrame()
    await nextFrame()
    const imgs = Array.from(host.querySelectorAll('img'))
    await Promise.all(imgs.map((i) => (i.complete ? null : new Promise((r) => { i.onload = r; i.onerror = r }))))
    const fontCss = await fontEmbedCss([pair.heading, pair.body, 'IBM Plex Sans Hebrew'])
    const node = page as unknown as HTMLDivElement
    return await toPng(node, {
      width: f.w,
      height: f.h,
      pixelRatio: pixelRatio ?? f.exportScale,
      fontEmbedCSS: fontCss,
      cacheBust: false,
      skipAutoScale: true,
    })
  } finally {
    root.unmount()
    host.remove()
  }
}

const safe = (s: string) => s.replace(/[\\/:*?"<>|]+/g, '').replace(/\s+/g, '-').slice(0, 60)

export function fileName(design: Design, brand: Brand) {
  const f = formatById(design.formatId)
  return `${safe(brand.name)}_${safe(design.name.split('·').pop()?.trim() || 'עיצוב')}_${f.w * f.exportScale}x${f.h * f.exportScale}.png`
}

export function downloadUrl(url: string, name: string) {
  if (url.startsWith('data:')) {
    const [head, b64] = url.split(',')
    const mime = head.match(/data:([^;]+)/)?.[1] ?? 'image/png'
    const bin = atob(b64)
    const bytes = new Uint8Array(bin.length)
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
    const obj = URL.createObjectURL(new Blob([bytes], { type: mime }))
    downloadUrl(obj, name)
    setTimeout(() => URL.revokeObjectURL(obj), 5000)
    return
  }
  const a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.appendChild(a)
  a.click()
  setTimeout(() => a.remove(), 100)
}

export async function downloadZip(items: { design: Design; name?: string }[], brand: Brand, zipName: string, onProgress?: (n: number) => void) {
  const zip = new JSZip()
  let i = 0
  for (const it of items) {
    const png = await renderPng(it.design, brand)
    zip.file(it.name ?? fileName(it.design, brand), png.split(',')[1], { base64: true })
    onProgress?.(++i)
  }
  const blob = await zip.generateAsync({ type: 'blob' })
  const url = URL.createObjectURL(blob)
  downloadUrl(url, zipName)
  setTimeout(() => URL.revokeObjectURL(url), 5000)
}
