/**
 * Local-storage saved places helper for Phase 1 discovery.
 * Clearly scoped to the current browser until a persistent backend
 * `saved_items` collection is added.
 */
import { useState } from 'react'

const KEY = 'hangovaa.saved'

function readAll() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]')
  } catch {
    return []
  }
}

export function useSavedItems() {
  const [items, setItems] = useState(() => readAll())

  function isSaved(id) {
    return items.includes(id)
  }

  function toggleSaved(id) {
    setItems((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
      localStorage.setItem(KEY, JSON.stringify(next))
      return next
    })
  }

  return { items, isSaved, toggleSaved }
}
