import type { Format } from './types'

export const FORMATS: Format[] = [
  { id: 'post', name: 'פוסט לאינסטגרם', short: 'פוסט', w: 1080, h: 1080, exportScale: 1, group: 'social', note: '1080×1080' },
  { id: 'story', name: 'סטורי / סטטוס', short: 'סטורי', w: 1080, h: 1920, exportScale: 1, group: 'social', note: '1080×1920' },
  { id: 'whatsapp', name: 'תמונה לוואטסאפ', short: 'וואטסאפ', w: 1080, h: 1350, exportScale: 1, group: 'social', note: '1080×1350' },
  { id: 'a4', name: 'פלאייר A4', short: 'A4', w: 1240, h: 1754, exportScale: 2, group: 'print', note: '21×29.7 ס״מ · 300dpi' },
  { id: 'a3', name: 'פוסטר A3', short: 'A3', w: 1754, h: 2480, exportScale: 2, group: 'print', note: '29.7×42 ס״מ · 300dpi' },
  { id: 'banner', name: 'שלט / רולאפ רחב', short: 'שלט', w: 2000, h: 1000, exportScale: 3, group: 'print', note: '200×100 ס״מ' },
]

export const formatById = (id: string) => FORMATS.find((f) => f.id === id) ?? FORMATS[0]

export const exportSize = (f: Format) => `${f.w * f.exportScale}×${f.h * f.exportScale}`
