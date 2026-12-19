import type { Brand, BrandSamples } from './types'

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4)

/** the credit text is set at build time so it is not stored in the public code */
export const DEFAULT_CREDIT: string = (import.meta.env.VITE_DEFAULT_CREDIT as string | undefined) || 'נתי'

export const GENERIC_SAMPLES: BrandSamples = {
  product: 'המוצר החדש שלנו',
  productSub: 'כתבו כאן משפט קצר על המוצר',
  price: '₪99',
  kicker: 'חדש אצלנו',
  headline: 'כותרת גדולה שמושכת את העין',
  body: 'כאן כותבים שתיים-שלוש שורות על מה שמציעים, למי זה מתאים ולמה כדאי לבוא.',
  saleKicker: 'מבצע סוף השבוע',
  saleNumber: '20%',
  saleSub: 'הנחה על כל החנות',
  hours: 'ראשון–חמישי 9:00–19:00 · שישי 9:00–13:00',
  address: 'כתובת העסק',
}

export function makeNatiBrand(): Brand {
  return {
    id: 'nati',
    name: 'נתי',
    tagline: 'תפעול, תאורה, הדרכה ועיצוב',
    colors: ['#1D2740', '#10162A', '#FFB020', '#FFE3A6', '#EEF1F4'],
    fontPairId: 'nati',
    logo: null,
    drawnLogo: 'spotlight',
    photos: [],
    credit: { text: DEFAULT_CREDIT, enabled: true },
    samples: {
      product: 'סרטון תדמית לעסק',
      productSub: 'צילום, תאורה ועריכה במקום אחד',
      price: 'חדש',
      kicker: 'תאורה · צילום · עיצוב',
      headline: 'העסק שלך עולה לבמה',
      body: 'סרטוני פרסום, פלאיירים ומיתוג לעסקים, מהרעיון ועד הקובץ המוכן לפרסום.',
      saleKicker: 'מבצע פתיחת שנה',
      saleNumber: '20%',
      saleSub: 'הנחה על סרטון ראשון לעסק',
      hours: 'ראשון–חמישי 9:00–18:00 · בתיאום מראש',
      address: 'תאורה · צילום · עיצוב',
    },
  }
}

export function makeExampleBrand(): Brand {
  return {
    id: 'noa',
    name: 'סטודיו נועה',
    tagline: 'קרמיקה בעבודת יד',
    colors: ['#B4532A', '#2E2622', '#6E7B4E', '#E8D5BC', '#F7EFE4'],
    fontPairId: 'hand',
    logo: null,
    drawnLogo: 'vase',
    photos: [],
    credit: { text: DEFAULT_CREDIT, enabled: true },
    samples: {
      product: 'ספל אבן חולי',
      productSub: 'עבודת יד · 350 מ״ל · מתאים למדיח',
      price: '₪89',
      kicker: 'קולקציית חורף',
      headline: 'כלים שנעים להחזיק ביד',
      body: 'כל כלי נזרק על האובניים ונצרב פעמיים בסטודיו שלנו. אין שני כלים זהים.',
      saleKicker: 'סוף עונה בסטודיו',
      saleNumber: '30%',
      saleSub: 'על כל קולקציית הקיץ',
      hours: 'ראשון–חמישי 10:00–19:00 · שישי 9:00–13:00',
      address: 'רחוב הנגרים 12, תל אביב',
    },
  }
}

export function makeBlankBrand(): Brand {
  return {
    id: uid(),
    name: 'המותג החדש',
    tagline: 'משפט אחד על מה שהעסק עושה',
    colors: ['#0E7C86', '#0B2E33', '#F2A541', '#CDEBEA', '#F3FAF9'],
    fontPairId: 'craft',
    logo: null,
    drawnLogo: 'monogram',
    photos: [],
    credit: { text: DEFAULT_CREDIT, enabled: true },
    samples: { ...GENERIC_SAMPLES },
  }
}
