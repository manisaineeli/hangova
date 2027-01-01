/**
 * HanGOvaa 3D Theme & Biome Definitions.
 *
 * Includes 3 new luxury cinematic templates inspired by modern travel WebGL
 * showcases (Temple Sanctuary, Himalayan Aurora, HanGOvaa Imperial) alongside
 * the 5 classic nature biomes (Coast, Forest, Waterfall, Peaks, Dunes).
 */

export const BIOMES = {
  imperial: {
    id: 'imperial',
    label: 'Horizon',
    title: 'HANGOVA Horizon',
    category: 'Signature',
    signature: 'Astrolabe',
    description: 'Signature Midnight Navy, Electric Teal & Lime orbital compass floating above a calm reflective horizon.',
    interests: ['Culture', 'Luxury', 'Heritage'],
    states: [],
    sky: ['#070d18', '#0b1220', '#132a36'],
    fog: '#0f1f2e',
    ground: '#0a121d',
    accent: '#14b8a6',
    accent2: '#84cc16',
    deep: '#09111b',
    sun: '#99f6e4',
    sunIntensity: 2.3,
    ambient: '#5c7c88',
    ambientIntensity: 0.95,
    camY: 2.2,
    camZ: 11.5,
  },

  sanctuary: {
    id: 'sanctuary',
    label: 'Sanctuary',
    title: 'Temple Sanctuary',
    category: 'Sacred',
    signature: 'Shikhara',
    description: 'Golden-hour temple silhouettes, volumetric god rays, rising diya lanterns and a still river ghat.',
    interests: ['Pilgrimage', 'Spiritual', 'Heritage'],
    states: ['Uttar Pradesh', 'Andhra Pradesh', 'Odisha', 'Tamil Nadu', 'Gujarat'],
    sky: ['#16101e', '#59302a', '#d9a46c'],
    fog: '#4a2924',
    ground: '#2d1c15',
    accent: '#e2b872',
    accent2: '#ffb85c',
    deep: '#1a202c',
    sun: '#ffe0a3',
    sunIntensity: 2.7,
    ambient: '#8d6448',
    ambientIntensity: 1.05,
    camY: 2.4,
    camZ: 12.2,
  },

  aurora: {
    id: 'aurora',
    label: 'Aurora',
    title: 'Himalayan Aurora',
    category: 'Cinematic',
    signature: 'Ribbons',
    description: 'Procedural GLSL aurora curtains drifting across a star-dusted midnight mountain skyline.',
    interests: ['Mountains', 'Relaxation', 'Adventure'],
    states: ['Ladakh', 'Sikkim'],
    sky: ['#050d16', '#0e2430', '#2b5954'],
    fog: '#10242c',
    ground: '#0c161e',
    accent: '#48b89b',
    accent2: '#d6b77a',
    sun: '#f4f0e8',
    sunIntensity: 1.6,
    ambient: '#3a6868',
    ambientIntensity: 0.9,
    camY: 2.5,
    camZ: 12.5,
  },

  beach: {
    id: 'beach',
    label: 'Coast',
    title: 'Azure Coast',
    category: 'Nature',
    signature: 'Ocean',
    description: 'Animated ocean swells, glowing horizon and coastal silhouettes for island & beach getaways.',
    interests: ['Beaches', 'Islands', 'Nightlife'],
    states: ['Goa', 'Andaman and Nicobar Islands'],
    sky: ['#0e3f6b', '#3f9fc4', '#bfe9f2'],
    fog: '#2a7fa0',
    ground: '#e8d4a8',
    accent: '#38d9c4',
    accent2: '#8fe3f5',
    deep: '#0a4a70',
    sun: '#ffe3b0',
    sunIntensity: 2.6,
    ambient: '#6fb6d8',
    ambientIntensity: 1.15,
    camY: 3.4,
    camZ: 13,
    waterLevel: -1.1,
  },

  forest: {
    id: 'forest',
    label: 'Forest',
    title: 'Emerald Canopy',
    category: 'Nature',
    signature: 'Canopy',
    description: 'Deep pine silhouettes, sunlit mist shafts and serene forest greens for hill-station retreats.',
    interests: ['Wildlife', 'Nature', 'Adventure'],
    states: ['Kerala', 'Karnataka'],
    sky: ['#08200f', '#134a2c', '#63a86a'],
    fog: '#1a5c3a',
    ground: '#1d3a26',
    accent: '#5ee08a',
    accent2: '#b6e36a',
    sun: '#e8ffb0',
    sunIntensity: 2.3,
    ambient: '#3d7a54',
    ambientIntensity: 1.05,
    camY: 2.6,
    camZ: 13,
  },

  waterfall: {
    id: 'waterfall',
    label: 'Waterfall',
    title: 'Sacred Falls',
    category: 'Nature',
    signature: 'Falls',
    description: 'Cascading river mist and cool slate valleys crafted for Himalayan riverfronts & foothills.',
    interests: ['Mountains', 'Adventure', 'Nature'],
    states: ['Himachal Pradesh', 'Uttarakhand'],
    sky: ['#0b2130', '#1f5c72', '#a8dbe6'],
    fog: '#2a6a7c',
    ground: '#2c4a4a',
    accent: '#7fe3f5',
    accent2: '#9df5e4',
    sun: '#e2f7ff',
    sunIntensity: 2.4,
    ambient: '#4e93a6',
    ambientIntensity: 1.15,
    camY: 3.0,
    camZ: 14,
  },

  mountains: {
    id: 'mountains',
    label: 'Peaks',
    title: 'Alpine Ridges',
    category: 'Classic',
    signature: 'Ridges',
    description: 'Layered snow-capped ridges with drifting clouds and soft twilight rim lighting.',
    interests: ['Heritage', 'Mountains'],
    states: ['Jammu and Kashmir'],
    sky: ['#101a38', '#3d5a86', '#c3d4ea'],
    fog: '#43598a',
    ground: '#243050',
    accent: '#c4b5fd',
    accent2: '#a5d8ff',
    sun: '#fff0d2',
    sunIntensity: 2.4,
    ambient: '#5f76a8',
    ambientIntensity: 1.1,
    camY: 3.4,
    camZ: 15,
  },

  desert: {
    id: 'desert',
    label: 'Dunes',
    title: 'Golden Dunes',
    category: 'Classic',
    signature: 'Dunes',
    description: 'Rolling amber sand ridges, low desert sun and drifting dust motes for royal heritage circuits.',
    interests: ['Heritage', 'Food', 'Culture'],
    states: ['Rajasthan'],
    sky: ['#2e1230', '#a04a4a', '#f2c089'],
    fog: '#8a4356',
    ground: '#5a3040',
    accent: '#ffab5e',
    accent2: '#ffd88a',
    sun: '#ffd9a0',
    sunIntensity: 2.6,
    ambient: '#8a5566',
    ambientIntensity: 1.0,
    camY: 2.8,
    camZ: 13,
  },
}

export const BIOME_ORDER = [
  'imperial',
  'sanctuary',
  'aurora',
  'beach',
  'forest',
  'waterfall',
  'mountains',
  'desert',
]

/** Deterministic hash so a destination always lands on the same biome. */
function hash(str = '') {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return Math.abs(h)
}

/** Picks the biome that best matches a set of interests. */
export function biomeForInterests(interests = []) {
  const list = (interests || []).map((i) => String(i).toLowerCase())
  let best = BIOMES.imperial
  let bestScore = -1

  for (const b of Object.values(BIOMES)) {
    let score = 0
    for (const i of list) {
      if (b.interests.some((t) => t.toLowerCase() === i)) score += 3
      else if (b.interests.some((t) => t.toLowerCase().includes(i) || i.includes(t.toLowerCase())))
        score += 1
    }
    if (score > bestScore) {
      bestScore = score
      best = b
    }
  }
  return bestScore > 0
    ? best
    : BIOMES[BIOME_ORDER[hash(String(list.join(','))) % BIOME_ORDER.length]] ?? BIOMES.imperial
}

/** Picks the biome for a destination by its state, then by interest tags. */
export function biomeForDestination(destination = {}, fallbackInterests = []) {
  const state = (destination.state || '').toLowerCase()
  for (const b of Object.values(BIOMES)) {
    if (b.states.some((s) => s.toLowerCase() === state)) return b
  }
  return biomeForInterests(destination.tags?.length ? destination.tags : fallbackInterests)
}

/** Default HanGOvaa signature theme. */
export const DEFAULT_BIOME = BIOMES.imperial
