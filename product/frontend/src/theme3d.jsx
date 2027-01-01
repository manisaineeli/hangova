import { createContext, useContext, useMemo, useState } from 'react'
import { BIOMES, BIOME_ORDER, biomeForDestination, biomeForInterests, DEFAULT_BIOME } from './three/biomes'

/**
 * Global 3D Theme Studio Context.
 * Lets users switch HanGOvaa's live WebGL 3D scene theme between Auto
 * (matched to the destination/interests) or any of the 8 curated 3D templates.
 */

const Theme3DContext = createContext(null)
const KEY = 'hangovaa.theme3d'
const PREFS_KEY = 'hangovaa.theme3d.prefs'

const DEFAULT_PREFS = {
  intensity: 0.56,
  interactive: true,
}

export function Theme3DProvider({ children }) {
  const [selectedId, setSelectedId] = useState(() => {
    try {
      const saved = localStorage.getItem(KEY)
      return saved && (saved === 'auto' || BIOMES[saved]) ? saved : 'auto'
    } catch {
      return 'auto'
    }
  })

  const [prefs, setPrefs] = useState(() => {
    try {
      return { ...DEFAULT_PREFS, ...JSON.parse(localStorage.getItem(PREFS_KEY) || '{}') }
    } catch {
      return DEFAULT_PREFS
    }
  })

  function selectTheme(id) {
    const next = id === 'auto' || BIOMES[id] ? id : 'auto'
    setSelectedId(next)
    try {
      localStorage.setItem(KEY, next)
    } catch {}
  }

  function updatePrefs(patch) {
    setPrefs((prev) => {
      const next = { ...prev, ...patch }
      try {
        localStorage.setItem(PREFS_KEY, JSON.stringify(next))
      } catch {}
      return next
    })
  }

  function resolveBiome(destination = {}, interests = []) {
    if (selectedId !== 'auto' && BIOMES[selectedId]) {
      return BIOMES[selectedId]
    }
    if (destination && (destination.state || destination.tags?.length)) {
      return biomeForDestination(destination, interests)
    }
    if (interests?.length) {
      return biomeForInterests(interests)
    }
    return DEFAULT_BIOME
  }

  const value = useMemo(
    () => ({
      selectedId,
      selectTheme,
      prefs,
      updatePrefs,
      resolveBiome,
      themes: BIOME_ORDER.map((id) => BIOMES[id]),
      isAuto: selectedId === 'auto',
      activeLockedBiome: selectedId !== 'auto' ? BIOMES[selectedId] : null,
    }),
    [selectedId, prefs],
  )

  return <Theme3DContext.Provider value={value}>{children}</Theme3DContext.Provider>
}

export function useTheme3D() {
  const ctx = useContext(Theme3DContext)
  if (!ctx) {
    throw new Error('useTheme3D must be used inside Theme3DProvider')
  }
  return ctx
}
