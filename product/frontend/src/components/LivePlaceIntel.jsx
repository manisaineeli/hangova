import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  fetchFxRates,
  fetchNearbyEssentials,
  fetchPlaceSummary,
  fetchSunriseSunset,
  geocodePlace,
} from '../publicApis'
import { IconExternalLink, IconMapPin, IconSearch, IconSparkles, IconSun } from './Icons'

const UNSEEN_QUICK_PICKS = ['Tiruttani', 'Araku Valley', 'Gokarna', 'Spiti', 'Dzukou Valley', 'Hampi']

export default function LivePlaceIntel({ initialPlace = 'Tiruttani', compact = false }) {
  const [query, setQuery] = useState(initialPlace)
  const [busy, setBusy] = useState(false)
  const [data, setData] = useState(null)
  const [fx, setFx] = useState(null)
  const [error, setError] = useState('')

  async function lookup(targetName) {
    const name = String(targetName ?? query).trim()
    if (!name) return
    setQuery(name)
    setBusy(true)
    setError('')
    try {
      const wiki = await fetchPlaceSummary(name).catch(() => null)
      const geo = wiki?.coordinates
        ? {
            name: wiki.title || name,
            admin1: wiki.description || '',
            country: 'Verified via Wikipedia',
            latitude: wiki.coordinates.lat,
            longitude: wiki.coordinates.lon,
          }
        : await geocodePlace(name)
      const [sun, osm, fxRes] = await Promise.all([
        geo ? fetchSunriseSunset(geo.latitude, geo.longitude).catch(() => null) : Promise.resolve(null),
        geo ? fetchNearbyEssentials(geo.latitude, geo.longitude, 4000).catch(() => null) : Promise.resolve(null),
        fx ? Promise.resolve(fx) : fetchFxRates().catch(() => null),
      ])
      if (fxRes) setFx(fxRes)
      setData({ name, geo, wiki, sun, osm })
    } catch (e) {
      setError(e.message || 'Could not reach live public APIs.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="card" style={{ marginBottom: compact ? 0 : 22 }}>
      <div className="row between" style={{ gap: 12, marginBottom: 10, flexWrap: 'wrap' }}>
        <div>
          <div className="row" style={{ gap: 8, marginBottom: 3 }}>
            <IconMapPin size={16} style={{ color: 'var(--gold-dark)' }} />
            <h3 style={{ margin: 0, textTransform: 'none', letterSpacing: 0, fontSize: compact ? 16 : 19 }}>
              Live Unseen-Place Guide (Free Public APIs)
            </h3>
            <span className="badge teal">Wikipedia · OSM · Sunrise · FX</span>
          </div>
          <p style={{ margin: 0, fontSize: 12.5, color: 'var(--muted)' }}>
            Research unfamiliar towns like <b>Tiruttani</b> live — real nearby hospitals, ATMs, fuel, temples &amp; daylight timings.
          </p>
        </div>

        <form
          className="row"
          style={{ gap: 6 }}
          onSubmit={(e) => {
            e.preventDefault()
            lookup()
          }}
        >
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Any town or unseen place…"
            style={{ width: 200 }}
          />
          <button type="submit" className="primary sm" disabled={busy}>
            <IconSearch size={13} /> {busy ? 'Loading…' : 'Explore Live'}
          </button>
        </form>
      </div>

      <div className="chips" style={{ marginBottom: data || error ? 14 : 0 }}>
        {UNSEEN_QUICK_PICKS.map((p) => (
          <button
            type="button"
            key={p}
            className={`chip ${query === p && data ? 'on' : ''}`}
            onClick={() => lookup(p)}
          >
            {p}
          </button>
        ))}
      </div>

      {error && <div className="alert error" style={{ marginBottom: 0 }}>{error}</div>}

      {data && (
        <div className="stack" style={{ gap: 12 }}>
          <div className="grid c2" style={{ gap: 12 }}>
            <div style={{ padding: 14, borderRadius: 12, background: 'var(--bg-soft)', border: '1px solid var(--line)' }}>
              <div className="row between" style={{ marginBottom: 6 }}>
                <b style={{ fontSize: 14, color: 'var(--text)' }}>
                  {data.wiki?.title || data.geo?.name || data.name}
                </b>
                {data.wiki?.pageUrl && (
                  <a href={data.wiki.pageUrl} target="_blank" rel="noreferrer" className="badge teal" style={{ textDecoration: 'none' }}>
                    Wikipedia <IconExternalLink size={10} />
                  </a>
                )}
              </div>
              <p style={{ margin: 0, fontSize: 12.5, color: 'var(--muted)', lineHeight: 1.55 }}>
                {data.wiki?.extract || 'Verified Wikipedia overview unavailable for this exact spelling — try the district or town name.'}
              </p>
              {data.geo && (
                <div className="faint mono" style={{ fontSize: 11, marginTop: 8 }}>
                  {data.geo.admin1 ? `${data.geo.admin1}, ` : ''}{data.geo.country} · {data.geo.latitude.toFixed(4)}, {data.geo.longitude.toFixed(4)}
                </div>
              )}
            </div>

            <div className="stack" style={{ gap: 10 }}>
              {data.sun && (
                <div style={{ padding: 12, borderRadius: 12, background: 'var(--gold-soft)', border: '1px solid var(--line)' }}>
                  <div className="row" style={{ gap: 6, fontSize: 11.5, fontWeight: 800, color: 'var(--gold-dark)', marginBottom: 6 }}>
                    <IconSun size={14} /> Daylight &amp; Golden Hour (IST)
                  </div>
                  <div className="grid c3" style={{ gap: 8, textAlign: 'center' }}>
                    <div><div className="faint" style={{ fontSize: 10.5 }}>Sunrise</div><b className="mono">{data.sun.sunrise}</b></div>
                    <div><div className="faint" style={{ fontSize: 10.5 }}>Solar Noon</div><b className="mono">{data.sun.solarNoon}</b></div>
                    <div><div className="faint" style={{ fontSize: 10.5 }}>Sunset</div><b className="mono">{data.sun.sunset}</b></div>
                  </div>
                </div>
              )}

              {data.osm ? (
                <div style={{ padding: 12, borderRadius: 12, background: 'var(--bg-soft)', border: '1px solid var(--line)' }}>
                  <div style={{ fontSize: 11.5, fontWeight: 800, color: 'var(--text)', marginBottom: 6 }}>
                    Nearby Essentials (OpenStreetMap · 4 km radius)
                  </div>
                  <div className="chips">
                    <span className="badge green">Hospitals: {data.osm.counts.hospital}</span>
                    <span className="badge sky">ATMs: {data.osm.counts.atm}</span>
                    <span className="badge amber">Fuel: {data.osm.counts.fuel}</span>
                    <span className="badge teal">Food: {data.osm.counts.restaurant}</span>
                    <span className="badge grey">Shrines: {data.osm.counts.place_of_worship}</span>
                    <span className="badge grey">Pharmacy: {data.osm.counts.pharmacy}</span>
                  </div>
                  {data.osm.named.length > 0 && (
                    <div className="faint" style={{ fontSize: 11.5, marginTop: 8 }}>
                      Samples: {data.osm.named.slice(0, 4).map((x) => x.name).join(' · ')}
                    </div>
                  )}
                </div>
              ) : (
                <div className="alert info" style={{ margin: 0, fontSize: 12 }}>
                  OpenStreetMap Overpass was busy — retry in a moment for live nearby counts.
                </div>
              )}
            </div>
          </div>

          <div className="row between" style={{ flexWrap: 'wrap', gap: 10 }}>
            {fx?.rates && (
              <div className="faint mono" style={{ fontSize: 11.5 }}>
                Live FX (ExchangeRate-API): ₹1,000 ≈ ${(fx.rates.USD * 1000).toFixed(2)} USD · €{(fx.rates.EUR * 1000).toFixed(2)} EUR · ฿{(fx.rates.THB * 1000).toFixed(0)} THB
              </div>
            )}
            <Link to={`/plan?destination=${encodeURIComponent(data.geo?.name || data.name)}`} className="btn primary sm">
              <IconSparkles size={13} /> Plan Group Trip Here
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
