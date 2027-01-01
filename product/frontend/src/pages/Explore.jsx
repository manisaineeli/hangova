import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { api } from '../api'
import DestinationPhoto from '../components/DestinationPhoto'
import LivePlaceIntel from '../components/LivePlaceIntel'
import { useSavedItems } from '../saved'
import { Empty, ErrorBox, Loading, rupeesShort } from '../components/ui'
import {
  IconGlobe,
  IconHeart,
  IconHeartFill,
  IconSearch,
  IconSparkles,
} from '../components/Icons'

const CATEGORIES = ['All', 'Heritage', 'Beaches', 'Mountains', 'Wildlife', 'Food', 'Pilgrimage', 'Adventure']

export default function Explore() {
  const [params] = useSearchParams()
  const { isSaved, toggleSaved } = useSavedItems()
  const [items, setItems] = useState(null)
  const [category, setCategory] = useState(params.get('category') || 'All')
  const [query, setQuery] = useState('')
  const [savedOnly, setSavedOnly] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    setError('')
    api
      .destinations(category === 'All' ? '' : category)
      .then((res) => {
        if (!cancelled) {
          setItems(Array.isArray(res) ? res : res?.destinations || [])
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message)
          setItems([])
        }
      })
    return () => {
      cancelled = true
    }
  }, [category])

  const filtered = useMemo(() => {
    if (!items) return []
    const q = query.trim().toLowerCase()
    return items.filter((d) => {
      if (savedOnly && !isSaved(`dest:${d.name}`)) return false
      if (!q) return true
      return `${d.name} ${d.state || ''} ${d.summary || ''} ${(d.tags || []).join(' ')}`
        .toLowerCase()
        .includes(q)
    })
  }, [items, query, savedOnly, isSaved])

  return (
    <>
      <div className="inner-hero">
        <div className="row between" style={{ position: 'relative', zIndex: 2, alignItems: 'flex-end' }}>
          <div>
            <h1>Explore Destinations</h1>
            <p>
              From coastal escapes and misty hill stations to heritage cities and timeless spiritual
              retreats across India.
            </p>
          </div>
          <Link to="/plan" className="btn gold">
            <IconSparkles size={15} /> Plan Any City
          </Link>
        </div>
      </div>

      <ErrorBox error={error} onClose={() => setError('')} />

      <div className="card" style={{ marginBottom: 20 }}>
        <div className="row between" style={{ gap: 14 }}>
          <label className="field" style={{ flex: 1, minWidth: 220, margin: 0 }}>
            <span>
              <IconSearch size={11} style={{ verticalAlign: -2 }} /> Search destinations
            </span>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="City, state or experience…"
            />
          </label>
          <label className="filter-check" style={{ marginTop: 18 }}>
            <input
              type="checkbox"
              checked={savedOnly}
              onChange={(e) => setSavedOnly(e.target.checked)}
            />
            Saved only
          </label>
        </div>

        <div className="chips" style={{ marginTop: 14 }}>
          {CATEGORIES.map((c) => (
            <button
              type="button"
              key={c}
              className={`chip ${category === c ? 'on' : ''}`}
              onClick={() => setCategory(c)}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {!items ? (
        <Loading label="Loading destinations from catalogue" />
      ) : filtered.length === 0 ? (
        <div className="card">
          <Empty
            icon={<IconGlobe size={26} />}
            title="No destinations found"
            action={
              <button
                className="btn"
                onClick={() => {
                  setCategory('All')
                  setQuery('')
                  setSavedOnly(false)
                }}
              >
                Show all destinations
              </button>
            }
          >
            Try another category or type any city directly into the AI Planner.
          </Empty>
        </div>
      ) : (
        <div className="grid c3">
          {filtered.map((d) => {
            const saved = isSaved(`dest:${d.name}`)
            return (
              <article className="dest-tile" key={d.id || d.name}>
                <div className="dest-tile-art">
                  <DestinationPhoto name={d.name} state={d.state} tags={d.tags} />
                  <div className="dest-tile-scrim" />
                  <button
                    type="button"
                    className={`dest-tile-save ${saved ? 'saved' : ''}`}
                    onClick={() => toggleSaved(`dest:${d.name}`)}
                    aria-label={saved ? `Remove ${d.name} from saved` : `Save ${d.name}`}
                  >
                    {saved ? <IconHeartFill size={14} /> : <IconHeart size={14} />}
                  </button>
                  <div className="dest-tile-price-pill">
                    Est. {rupeesShort(d.avgDailyCostPerPerson)}/day
                  </div>
                  <div className="dest-tile-title">
                    <b>{d.name}</b>
                    <span>
                      {d.state ? `${d.state} · ` : ''}
                      {d.idealDays} ideal days
                    </span>
                  </div>
                </div>
                <div className="dest-tile-body">
                  <p style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 10, flex: 1 }}>
                    {d.summary}
                  </p>
                  <div className="chips" style={{ marginBottom: 12 }}>
                    {(d.tags || []).slice(0, 3).map((t) => (
                      <span key={t} className="badge grey">
                        {t}
                      </span>
                    ))}
                  </div>
                  <div className="row" style={{ gap: 8 }}>
                    <Link
                      className="btn primary sm"
                      style={{ flex: 1 }}
                      to={`/plan?destination=${encodeURIComponent(d.name)}&days=${d.idealDays || 4}`}
                    >
                      Plan Trip
                    </Link>
                    <Link
                      className="btn sm"
                      style={{ flex: 1 }}
                      to={`/book?destination=${encodeURIComponent(d.name)}`}
                    >
                      See Stays
                    </Link>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}

      <div style={{ marginTop: 26 }}>
        <LivePlaceIntel initialPlace="Tiruttani" />
      </div>
    </>
  )
}
