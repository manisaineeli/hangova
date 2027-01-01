/**
 * HANGOVA Adaptive UI Color Theme & Palette System.
 * Applies [data-palette="..."] on <html> so every surface, card, nav, hero,
 * accent, button, table, input, and badge adapts instantaneously.
 */
import { createContext, useContext, useEffect, useState } from 'react'

const KEY = 'hangova.palette'

export const PALETTES = [
  {
    id: 'oceanic',
    name: 'Oceanic Teal',
    desc: 'Crisp SaaS slate & electric teal',
    mode: 'light',
    swatches: ['#0B1220', '#0D9488', '#84CC16', '#F8FAFC'],
  },
  {
    id: 'saffron',
    name: 'Temple Saffron',
    desc: 'Warm sandstone, bronze & brass',
    mode: 'light',
    swatches: ['#1F1510', '#C2410C', '#D97706', '#FCF8F2'],
  },
  {
    id: 'alpine',
    name: 'Alpine Emerald',
    desc: 'Mist sage, deep pine & mint',
    mode: 'light',
    swatches: ['#0B1F1B', '#059669', '#10B981', '#F3F8F5'],
  },
  {
    id: 'midnight',
    name: 'Midnight Slate',
    desc: 'Sleek dark mode & electric teal',
    mode: 'dark',
    swatches: ['#090F1D', '#2DD4BF', '#38BDF8', '#151E31'],
  },
]

const PaletteContext = createContext(null)

export function PaletteProvider({ children }) {
  const [paletteId, setPaletteId] = useState(() => {
    try {
      const saved = localStorage.getItem(KEY)
      return PALETTES.some((p) => p.id === saved) ? saved : 'oceanic'
    } catch {
      return 'oceanic'
    }
  })

  useEffect(() => {
    document.documentElement.setAttribute('data-palette', paletteId)
    try {
      localStorage.setItem(KEY, paletteId)
    } catch {}
  }, [paletteId])

  const current = PALETTES.find((p) => p.id === paletteId) || PALETTES[0]

  return (
    <PaletteContext.Provider value={{ paletteId, setPaletteId, current, palettes: PALETTES }}>
      {children}
    </PaletteContext.Provider>
  )
}

export function usePalette() {
  return useContext(PaletteContext)
}
