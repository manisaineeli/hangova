/**
 * Maps every destination, sacred shrine and unseen place in HANGOVA to a real
 * verified photograph saved locally in `/images/` (sourced from Wikimedia Commons).
 *
 * Includes a graceful fallback to `BiomeArt` if a file is ever missing.
 */

const BY_KEY = {
  // Explore / main destinations
  goa: '/images/goa.jpg',
  manali: '/images/manali.jpg',
  munnar: '/images/munnar.jpg',
  jaipur: '/images/jaipur.jpg',
  coorg: '/images/coorg.jpg',
  kodagu: '/images/coorg.jpg',
  rishikesh: '/images/rishikesh.jpg',
  varanasi: '/images/varanasi.jpg',
  kashi: '/images/kashi-vishwanath.jpg',
  hampi: '/images/hampi.jpg',
  ranthambore: '/images/ranthambore.jpg',
  'port blair': '/images/port-blair.jpg',
  andaman: '/images/port-blair.jpg',
  havelock: '/images/port-blair.jpg',
  kerala: '/images/munnar.jpg',
  rajasthan: '/images/jaipur.jpg',
  himachal: '/images/manali.jpg',
  uttarakhand: '/images/rishikesh.jpg',

  // Sacred temples
  'kashi-vishwanath': '/images/kashi-vishwanath.jpg',
  'tirumala-tirupati': '/images/tirupati.jpg',
  tirupati: '/images/tirupati.jpg',
  tirumala: '/images/tirupati.jpg',
  kedarnath: '/images/kedarnath.jpg',
  'meenakshi-amman': '/images/meenakshi.jpg',
  madurai: '/images/meenakshi.jpg',
  'jagannath-puri': '/images/puri.jpg',
  puri: '/images/puri.jpg',
  'virupaksha-hampi': '/images/hampi.jpg',
  somnath: '/images/somnath.jpg',
  veraval: '/images/somnath.jpg',
  'rishikesh-ganga': '/images/rishikesh.jpg',

  // Unseen / hidden places
  spiti: '/images/spiti.jpg',
  'spiti valley': '/images/spiti.jpg',
  meghalaya: '/images/meghalaya.jpg',
  nongriat: '/images/meghalaya.jpg',
  dzukou: '/images/dzukou.jpg',
  'dzukou valley': '/images/dzukou.jpg',
}

export const BACKDROP_SLIDES = [
  { id: 'temples', category: 'Temples', label: 'Varanasi Ghats & Temples', src: '/images/varanasi.jpg' },
  { id: 'nature', category: 'Nature', label: 'Munnar Tea Hills, Kerala', src: '/images/munnar.jpg' },
  { id: 'tourist', category: 'Tourist', label: 'Hawa Mahal, Jaipur', src: '/images/jaipur.jpg' },
  { id: 'unseen', category: 'Unseen', label: 'Kee Monastery, Spiti Valley', src: '/images/spiti.jpg' },
  { id: 'unseen-bridge', category: 'Unseen', label: 'Living Root Bridge, Meghalaya', src: '/images/meghalaya.jpg' },
  { id: 'temple-south', category: 'Temples', label: 'Virupaksha Temple, Hampi', src: '/images/hampi.jpg' },
  { id: 'nature-valley', category: 'Unseen', label: 'Dzukou Valley, Nagaland', src: '/images/dzukou.jpg' },
  { id: 'temple-himalaya', category: 'Temples', label: 'Kedarnath Temple, Uttarakhand', src: '/images/kedarnath.jpg' },
]

export function photoFor(nameOrId = '', fallbackState = '') {
  const k = String(nameOrId || '').trim().toLowerCase()
  if (k) {
    if (BY_KEY[k]) return BY_KEY[k]
    for (const [key, path] of Object.entries(BY_KEY)) {
      if (k.includes(key) || (key.length > 4 && key.includes(k))) {
        return path
      }
    }
  }

  const s = String(fallbackState || '').trim().toLowerCase()
  if (s) {
    if (BY_KEY[s]) return BY_KEY[s]
    for (const [key, path] of Object.entries(BY_KEY)) {
      if (s.includes(key)) return path
    }
  }
  return null
}
