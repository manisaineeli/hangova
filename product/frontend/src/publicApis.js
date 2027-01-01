/**
 * Free, zero-auth, CORS-friendly public APIs sourced from https://github.com/public-apis/public-apis
 */

export async function geocodePlace(name) {
  const q = String(name || '').trim()
  if (!q) return null
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=5&language=en&format=json`
  const r = await fetch(url)
  if (!r.ok) throw new Error('Geocoding unavailable')
  const d = await r.json()
  const results = d?.results || []
  if (!results.length) return null
  const ql = q.toLowerCase()
  const exact =
    results.find((x) => x.name?.toLowerCase() === ql && x.country === 'India') ||
    results.find((x) => x.name?.toLowerCase() === ql) ||
    results.find((x) => x.country === 'India') ||
    results[0]
  return {
    name: exact.name,
    admin1: exact.admin1 || '',
    country: exact.country || '',
    latitude: exact.latitude,
    longitude: exact.longitude,
  }
}

export async function fetchPlaceSummary(name) {
  const q = String(name || '').trim()
  if (!q) return null
  const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(q)}`
  const r = await fetch(url)
  if (!r.ok) return null
  const d = await r.json()
  return {
    title: d.title,
    extract: d.extract || '',
    description: d.description || '',
    pageUrl: d.content_urls?.desktop?.page || '',
    coordinates: d.coordinates ? { lat: d.coordinates.lat, lon: d.coordinates.lon } : null,
  }
}

function utcIsoToIst(iso) {
  if (!iso) return '—'
  const dt = new Date(iso)
  if (Number.isNaN(dt.getTime())) return '—'
  return dt.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Kolkata',
  })
}

export async function fetchSunriseSunset(lat, lng) {
  const url = `https://api.sunrise-sunset.org/json?lat=${lat}&lng=${lng}&formatted=0`
  const r = await fetch(url)
  if (!r.ok) return null
  const d = await r.json()
  if (d?.status !== 'OK') return null
  return {
    sunrise: utcIsoToIst(d.results?.sunrise),
    sunset: utcIsoToIst(d.results?.sunset),
    solarNoon: utcIsoToIst(d.results?.solar_noon),
    dayLengthSec: Number(d.results?.day_length || 0),
  }
}

export async function fetchNearbyEssentials(lat, lng, radiusM = 4000) {
  const query = `[out:json][timeout:12];(node(around:${radiusM},${lat},${lng})["amenity"~"hospital|atm|fuel|restaurant|place_of_worship|pharmacy"];);out 60;`
  const url = `https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`
  const r = await fetch(url)
  if (!r.ok) return null
  const d = await r.json()
  const counts = { hospital: 0, atm: 0, fuel: 0, restaurant: 0, place_of_worship: 0, pharmacy: 0 }
  const named = []
  for (const el of d?.elements || []) {
    const a = el.tags?.amenity
    if (a && a in counts) counts[a] += 1
    if (el.tags?.name && named.length < 10) {
      named.push({ name: el.tags.name, type: a || 'place' })
    }
  }
  return { counts, named, total: (d?.elements || []).length }
}

export async function fetchFxRates() {
  const r = await fetch('https://open.er-api.com/v6/latest/INR')
  if (!r.ok) return null
  const d = await r.json()
  if (d?.result !== 'success') return null
  return {
    date: (d.time_last_update_utc || '').slice(0, 16),
    rates: d.rates || {},
  }
}
