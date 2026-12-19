import '@fontsource/amatic-sc/400.css'
import '@fontsource/amatic-sc/700.css'
import '@fontsource/varela-round/400.css'
import '@fontsource/frank-ruhl-libre/400.css'
import '@fontsource/frank-ruhl-libre/700.css'
import '@fontsource/heebo/400.css'
import '@fontsource/heebo/700.css'
import '@fontsource/bellefair/400.css'
import '@fontsource/assistant/400.css'
import '@fontsource/assistant/700.css'
import '@fontsource/karantina/400.css'
import '@fontsource/karantina/700.css'
import '@fontsource/suez-one/400.css'
import '@fontsource/rubik/400.css'
import '@fontsource/rubik/700.css'
import '@fontsource/secular-one/400.css'
import '@fontsource/ibm-plex-sans-hebrew/400.css'
import '@fontsource/ibm-plex-sans-hebrew/500.css'
import '@fontsource/ibm-plex-sans-hebrew/600.css'
import '@fontsource/ibm-plex-sans-hebrew/700.css'

export interface FontPair {
  id: string
  name: string
  heading: string
  body: string
  headingWeight: number
  /** size correction so every Hebrew font looks the same size */
  headingScale: number
  bodyScale: number
  headingLine: number
}

export const FONT_PAIRS: FontPair[] = [
  { id: 'hand', name: 'ידני', heading: 'Amatic SC', body: 'Varela Round', headingWeight: 700, headingScale: 1.32, bodyScale: 0.95, headingLine: 1.0 },
  { id: 'craft', name: 'מלאכת יד', heading: 'Frank Ruhl Libre', body: 'Heebo', headingWeight: 700, headingScale: 0.98, bodyScale: 1, headingLine: 1.1 },
  { id: 'boutique', name: 'בוטיק', heading: 'Bellefair', body: 'Assistant', headingWeight: 400, headingScale: 1.05, bodyScale: 1.05, headingLine: 1.1 },
  { id: 'poster', name: 'פוסטר', heading: 'Karantina', body: 'Heebo', headingWeight: 700, headingScale: 1.28, bodyScale: 1, headingLine: 0.95 },
  { id: 'tradition', name: 'מסורת', heading: 'Suez One', body: 'Rubik', headingWeight: 400, headingScale: 0.9, bodyScale: 0.97, headingLine: 1.12 },
  { id: 'hood', name: 'שכונתי', heading: 'Secular One', body: 'Assistant', headingWeight: 400, headingScale: 0.92, bodyScale: 1.05, headingLine: 1.12 },
  { id: 'nati', name: 'במה', heading: 'Karantina', body: 'IBM Plex Sans Hebrew', headingWeight: 700, headingScale: 1.28, bodyScale: 0.97, headingLine: 0.95 },
]

export const pairById = (id: string) => FONT_PAIRS.find((p) => p.id === id) ?? FONT_PAIRS[0]

const quote = (f: string) => `"${f}"`
export const familyCss = (f: string) => `${quote(f)}, "IBM Plex Sans Hebrew", sans-serif`

/** make sure the brand fonts are really loaded before measuring / exporting */
export async function loadPairFonts(p: FontPair) {
  const sample = 'אבג abc'
  await Promise.all([
    document.fonts.load(`${p.headingWeight} 40px ${quote(p.heading)}`, sample),
    document.fonts.load(`400 40px ${quote(p.body)}`, sample),
    document.fonts.load(`700 40px ${quote(p.body)}`, sample).catch(() => null),
  ]).catch(() => null)
  await document.fonts.ready
}
