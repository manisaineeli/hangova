import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import DestinationPhoto from '../components/DestinationPhoto'
import { Empty, ErrorBox, Loading, StatusBadge, prettyDate, rupees } from '../components/ui'
import { IconSearch, IconSparkles, IconUsers } from '../components/Icons'

export default function Trips() {
  const [trips, setTrips] = useState(null)
  const [query, setQuery] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    api
      .myTrips()
      .then((res) => setTrips(Array.isArray(res) ? res : []))
      .catch((err) => {
        setError(err.message)
        setTrips([])
      })
  }, [])

  const shown = useMemo(() => {
    if (!trips) return []
    const q = query.trim().toLowerCase()
    if (!q) return trips
    return trips.filter((t) => `${t.title} ${t.destination} ${t.destinationState || ''}`.toLowerCase().includes(q))
  }, [trips, query])

  return (
    <>
      <div className="inner-hero">
        <div className="row between" style={{ position: 'relative', zIndex: 2, alignItems: 'flex-end', flexWrap: 'wrap', gap: 14 }}>
          <div>
            <h1>Your Saved Trips</h1>
            <p>Reopen your itineraries, track budgets and jump straight into stays or group planning.</p>
          </div>
          <div className="row" style={{ gap: 10 }}>
            <Link to="/circles" className="btn sm" style={{ background: 'rgba(255,255,255,0.12)', color: '#FFFFFF', border: '1px solid rgba(255,255,255,0.28)', boxShadow: 'none' }}>
              <IconUsers size={14} /> Group Clubs
            </Link>
            <Link to="/plan" className="btn gold">
              <IconSparkles size={15} /> Plan a New Trip
            </Link>
          </div>
        </div>
      </div>

      <ErrorBox error={error} onClose={() => setError('')} />

      <div className="row between" style={{ marginBottom: 16, gap: 12, flexWrap: 'wrap' }}>
        <div className="section-head" style={{ margin: 0 }}>
          <div>
            <h2>Saved Itineraries{trips ? ` (${shown.length})` : ''}</h2>
          </div>
        </div>
        {trips && trips.length > 0 && (
          <div className="row" style={{ gap: 6 }}>
            <IconSearch size={14} style={{ color: 'var(--muted)' }} />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter saved trips…"
              style={{ width: 220 }}
            />
          </div>
        )}
      </div>

      {!trips ? (
        <Loading label="Loading your saved trips" />
      ) : shown.length === 0 ? (
        <div className="card">
          <Empty
            icon={<IconSparkles size={26} />}
            title={trips.length === 0 ? 'No saved trips yet' : 'No matching trips'}
            action={
              <Link className="btn primary" to="/plan">
                Plan Your First Trip
              </Link>
            }
          >
            Generate a personalized itinerary with live weather and budget estimates to save it here.
          </Empty>
        </div>
      ) : (
        <div className="grid c3" style={{ gap: 20 }}>
          {shown.map((t) => (
            <article className="dest-tile" key={t.id}>
              <div className="dest-tile-art">
                <DestinationPhoto name={t.destination} state={t.destinationState} tags={t.interests} />
                <div className="dest-tile-scrim" />
                <div className="dest-tile-price-pill">{rupees(t.budget)}</div>
                <div className="dest-tile-title">
                  <b>{t.destination}</b>
                  <span>
                    {prettyDate(t.startDate)} · {t.days} days
                  </span>
                </div>
              </div>
              <div className="dest-tile-body">
                <div className="row" style={{ gap: 6, marginBottom: 8 }}>
                  <StatusBadge status={t.status} />
                  <span className="badge grey">{t.travellers} traveller{t.travellers > 1 ? 's' : ''}</span>
                </div>
                <b style={{ fontSize: 15, color: 'var(--text)', marginBottom: 10 }}>{t.title}</b>
                <div className="row" style={{ marginTop: 'auto', gap: 8 }}>
                  <Link className="btn primary sm" style={{ flex: 1 }} to={`/plan/${t.id}`}>
                    Open Itinerary
                  </Link>
                  <Link
                    className="btn sm"
                    style={{ flex: 1 }}
                    to={`/book?destination=${encodeURIComponent(t.destination)}&tripId=${t.id}`}
                  >
                    See Stays
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  )
}
