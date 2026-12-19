export type Role =
  | 'primary' | 'dark' | 'accent' | 'soft' | 'bg'
  | 'on-primary' | 'on-dark' | 'on-accent' | 'on-soft' | 'on-bg'
  | 'white' | 'black'
/** A color is either a brand role or a fixed hex like "#ff0000" */
export type ColorRef = Role | string

export type TextEffect = 'none' | 'shadow' | 'outline' | 'neon' | 'gradient'
export type ImageShape = 'rect' | 'arch' | 'circle'

export interface ElBase {
  id: string
  x: number
  y: number
  w: number
  h: number
  /** semantic slot inside a template, used to carry content between formats */
  role?: string
  opacity?: number
}

export interface TextEl extends ElBase {
  type: 'text'
  text: string
  font: 'heading' | 'body'
  size: number
  bold?: boolean
  align: 'right' | 'center' | 'left'
  valign?: 'top' | 'middle' | 'bottom'
  color: ColorRef
  effect: TextEffect
  lineHeight?: number
}

export interface ImageEl extends ElBase {
  type: 'image'
  /** user supplied image (data url). When empty uses brand photo #photoIndex */
  src?: string | null
  photoIndex?: number
  shape: ImageShape
  radius?: number
}

export interface ShapeEl extends ElBase {
  type: 'shape'
  fill: ColorRef
  shape: 'rect' | 'circle' | 'arch'
  radius?: number
}

export interface LogoEl extends ElBase {
  type: 'logo'
  tag?: boolean
}

export interface CreditEl extends ElBase {
  type: 'credit'
  size: number
  color: ColorRef
  vertical: boolean
}

export type El = TextEl | ImageEl | ShapeEl | LogoEl | CreditEl

export interface Design {
  id: string
  brandId: string
  formatId: string
  styleId: string
  name: string
  bg: ColorRef
  elements: El[]
  creditHidden?: boolean
  updatedAt: number
}

export interface BrandSamples {
  product: string
  productSub: string
  price: string
  kicker: string
  headline: string
  body: string
  saleKicker: string
  saleNumber: string
  saleSub: string
  hours: string
  address: string
}

export interface Brand {
  id: string
  name: string
  tagline: string
  colors: string[]
  fontPairId: string
  /** uploaded logo (data url). null = drawn logo */
  logo: string | null
  drawnLogo: 'spotlight' | 'vase' | 'monogram'
  photos: string[]
  credit: { text: string; enabled: boolean }
  samples: BrandSamples
}

export interface Format {
  id: string
  name: string
  short: string
  w: number
  h: number
  /** multiplier used when exporting PNG */
  exportScale: number
  group: 'social' | 'print'
  note: string
}
