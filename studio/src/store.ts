import { create } from 'zustand'
import { get as idbGet, set as idbSet } from 'idb-keyval'
import type { Brand, Design, El } from './types'
import { makeExampleBrand, makeNatiBrand, uid } from './defaults'

export type Panel = null | 'templates' | 'text' | 'images' | 'brand' | 'credit'
export type View = 'home' | 'editor' | 'board'
type Snap = { elements: El[]; bg: string; creditHidden?: boolean }

interface State {
  loaded: boolean
  brands: Brand[]
  activeBrandId: string
  designs: Design[]
  view: View
  currentId: string | null
  selectedId: string | null
  editingId: string | null
  panel: Panel
  templateFilter: string
  wizard: null | { brandId: string; isNew: boolean }
  modal: null | 'sizes' | 'phone'
  past: Snap[]
  future: Snap[]
  toast: string | null

  init: () => Promise<void>
  brand: () => Brand
  current: () => Design | null
  setBrand: (id: string) => void
  updateBrand: (id: string, patch: Partial<Brand>) => void
  addBrand: (b: Brand) => void
  removeBrand: (id: string) => void
  openDesign: (d: Design, isNew?: boolean) => void
  deleteDesign: (id: string) => void
  goHome: () => void
  setPanel: (p: Panel) => void
  set: (patch: Partial<State>) => void
  /** change the open design. commit=true makes it an undo step */
  edit: (fn: (d: Design) => Design, commit?: boolean) => void
  checkpoint: () => void
  undo: () => void
  redo: () => void
  showToast: (t: string) => void
}

const snap = (d: Design): Snap => ({ elements: d.elements, bg: d.bg, creditHidden: d.creditHidden })

export const useStore = create<State>((set, get) => ({
  loaded: false,
  brands: [],
  activeBrandId: 'nati',
  designs: [],
  view: 'home',
  currentId: null,
  selectedId: null,
  editingId: null,
  panel: null,
  templateFilter: 'all',
  wizard: null,
  modal: null,
  past: [],
  future: [],
  toast: null,

  init: async () => {
    const saved = (await idbGet('studio-v1').catch(() => null)) as
      | { brands: Brand[]; activeBrandId: string; designs: Design[] }
      | null
    if (saved && saved.brands?.length) {
      set({ ...saved, loaded: true })
    } else {
      const nati = makeNatiBrand()
      set({ brands: [nati, makeExampleBrand()], activeBrandId: nati.id, designs: [], loaded: true, wizard: { brandId: nati.id, isNew: false } })
    }
  },
  brand: () => {
    const s = get()
    return s.brands.find((b) => b.id === s.activeBrandId) ?? s.brands[0]
  },
  current: () => {
    const s = get()
    return s.designs.find((d) => d.id === s.currentId) ?? null
  },
  setBrand: (id) => set({ activeBrandId: id, view: 'home', currentId: null, selectedId: null, panel: null, past: [], future: [] }),
  updateBrand: (id, patch) => set((s) => ({ brands: s.brands.map((b) => (b.id === id ? { ...b, ...patch } : b)) })),
  addBrand: (b) => set((s) => ({ brands: [...s.brands, b], activeBrandId: b.id })),
  removeBrand: (id) =>
    set((s) => {
      if (s.brands.length <= 1) return {}
      const brands = s.brands.filter((b) => b.id !== id)
      return {
        brands,
        designs: s.designs.filter((d) => d.brandId !== id),
        activeBrandId: s.activeBrandId === id ? brands[0].id : s.activeBrandId,
        view: 'home', currentId: null,
      }
    }),
  openDesign: (d, isNew = false) =>
    set((s) => ({
      designs: isNew ? [{ ...d, updatedAt: Date.now() }, ...s.designs] : s.designs,
      currentId: d.id, view: 'editor', selectedId: null, editingId: null, panel: null, past: [], future: [], modal: null,
    })),
  deleteDesign: (id) => set((s) => ({ designs: s.designs.filter((d) => d.id !== id) })),
  goHome: () => set({ view: 'home', currentId: null, selectedId: null, editingId: null, panel: null, modal: null }),
  setPanel: (p) => set((s) => ({ panel: s.panel === p ? null : p })),
  set: (patch) => set(patch),
  edit: (fn, commit = true) =>
    set((s) => {
      const d = s.designs.find((x) => x.id === s.currentId)
      if (!d) return {}
      const next = { ...fn(d), updatedAt: Date.now() }
      return {
        designs: s.designs.map((x) => (x.id === d.id ? next : x)),
        past: commit ? [...s.past.slice(-80), snap(d)] : s.past,
        future: commit ? [] : s.future,
      }
    }),
  checkpoint: () =>
    set((s) => {
      const d = s.designs.find((x) => x.id === s.currentId)
      return d ? { past: [...s.past.slice(-80), snap(d)], future: [] } : {}
    }),
  undo: () =>
    set((s) => {
      const d = s.designs.find((x) => x.id === s.currentId)
      const prev = s.past[s.past.length - 1]
      if (!d || !prev) return {}
      return {
        designs: s.designs.map((x) => (x.id === d.id ? { ...x, ...prev } : x)),
        past: s.past.slice(0, -1),
        future: [snap(d), ...s.future],
        editingId: null,
      }
    }),
  redo: () =>
    set((s) => {
      const d = s.designs.find((x) => x.id === s.currentId)
      const next = s.future[0]
      if (!d || !next) return {}
      return {
        designs: s.designs.map((x) => (x.id === d.id ? { ...x, ...next } : x)),
        past: [...s.past, snap(d)],
        future: s.future.slice(1),
        editingId: null,
      }
    }),
  showToast: (t) => {
    set({ toast: t })
    setTimeout(() => get().toast === t && set({ toast: null }), 3200)
  },
}))

// work is saved on its own, a moment after every change
let timer: ReturnType<typeof setTimeout> | null = null
useStore.subscribe((s, prev) => {
  if (!s.loaded) return
  if (s.brands === prev.brands && s.designs === prev.designs && s.activeBrandId === prev.activeBrandId) return
  if (timer) clearTimeout(timer)
  timer = setTimeout(() => {
    const { brands, designs, activeBrandId } = useStore.getState()
    idbSet('studio-v1', { brands, designs, activeBrandId }).catch(() => null)
  }, 400)
})

export const newId = uid
