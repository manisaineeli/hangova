import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { api } from '../api'
import DestinationPhoto from '../components/DestinationPhoto'
import {
  Empty,
  ErrorBox,
  Loading,
  addDaysIso,
  prettyDate,
  rupees,
  todayIso,
} from '../components/ui'
import {
  IconBus,
  IconCalendar,
  IconCheck,
  IconHotel,
  IconInfo,
  IconMapPin,
  IconPlane,
  IconSearch,
  IconShield,
  IconSliders,
  IconStar,
  IconSun,
  IconTrain,
  IconUsers,
} from '../components/Icons'

const MODES = [
  { v: '', l: 'All Modes', Icon: IconSearch },
  { v: 'FLIGHT', l: 'Flights', Icon: IconPlane },
  { v: 'TRAIN', l: 'Trains', Icon: IconTrain },
  { v: 'BUS', l: 'Buses', Icon: IconBus },
]

function ratingLabel(r) {
  if (r >= 4.5) return 'Excellent'
  if (r >= 4.1) return 'Very Good'
  if (r >= 3.6) return 'Good'
  return 'Pleasant'
}

export default function Book() {
  const [params] = useSearchParams()

  const [destination, setDestination] = useState(params.get('destination') || 'Goa')
  const [checkIn, setCheckIn] = useState(params.get('checkIn') || todayIso(21))
  const [checkOut, setCheckOut] = useState(
    params.get('checkOut') || addDaysIso(params.get('checkIn') || todayIso(21), 3),
  )
  const [date, setDate] = useState(params.get('date') || params.get('checkIn') || todayIso(21))
  const [travellers, setTravellers] = useState(Number(params.get('travellers')) || 2)
  const [rooms, setRooms] = useState(Number(params.get('rooms')) || 1)
  const [tab, setTab] = useState(params.get('tab') === 'transport' ? 'transport' : 'hotels')
  const [mode, setMode] = useState(params.get('mode') || '')
  const [tripId, setTripId] = useState(params.get('tripId') || '')
  const [loanId, setLoanId] = useState('')

  // Client-side filter & sort state (MMT-style sidebar)
  const [sortBy, setSortBy] = useState('recommended')
  const [onlyRefundable, setOnlyRefundable] = useState(false)
  const [tierFilter, setTierFilter] = useState('')
  const [minRating, setMinRating] = useState(0)

  const [hotels, setHotels] = useState(null)
  const [transport, setTransport] = useState(null)
  const [weather, setWeather] = useState(null)
  const [loans, setLoans] = useState([])
  const [trips, setTrips] = useState([])

  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    api.usableLoans().then(setLoans).catch(() => setLoans([]))
    api.myTrips().then(setTrips).catch(() => setTrips([]))
  }, [])

  async function search(e, overrideTab = tab, overrideMode = mode) {
    e?.preventDefault()
    if (!destination.trim()) return
    setError('')
    setMessage('')
    setBusy(true)
    try {
      const w = await api.weather(destination.trim(), 5).catch(() => null)
      setWeather(w)
      if (overrideTab === 'hotels') {
        setTransport(null)
        setHotels(await api.hotels(destination.trim(), checkIn, checkOut, travellers, rooms))
      } else {
        setHotels(null)
        setTransport(await api.transport(destination.trim(), date, travellers, overrideMode))
      }
    } catch (err) {
      setError(err.message)
      setHotels(null)
      setTransport(null)
    } finally {
      setBusy(false)
    }
  }

  // Search immediately when landing with a destination query param
  useEffect(() => {
    if (params.get('destination')) search(null, tab, mode)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function bookHotel(h) {
    setError('')
    setMessage('')
    try {
      const b = await api.createBooking({
        type: 'HOTEL',
        title: h.name,
        provider: h.name,
        subtitle: `${h.area} · ${h.tier} · ${h.rating}★`,
        destination: destination.trim(),
        checkIn: h.checkIn,
        checkOut: h.checkOut,
        travellers,
        rooms,
        amount: h.totalPrice,
        refundable: h.refundable,
        tripId: tripId || null,
        borrowRequestId: loanId || null,
      })
      setMessage(`Confirmed ${b.reference} — ${b.title}.`)
      setHotels(await api.hotels(destination.trim(), checkIn, checkOut, travellers, rooms))
    } catch (err) {
      setError(err.message)
    }
  }

  async function bookTransport(t) {
    setError('')
    setMessage('')
    try {
      const b = await api.createBooking({
        type: 'TRANSPORT',
        title: `${t.operator} ${t.from} → ${t.to}`,
        provider: t.operator,
        subtitle: `${t.mode} · ${t.travelClass}`,
        destination: destination.trim(),
        travellers,
        amount: t.totalPrice,
        transportMode: t.mode,
        departureTime: t.depart,
        arrivalTime: t.arrive,
        refundable: t.refundable,
        tripId: tripId || null,
        borrowRequestId: loanId || null,
      })
      setMessage(`Confirmed ${b.reference} — ${b.title}.`)
      setTransport(await api.transport(destination.trim(), date, travellers, mode))
    } catch (err) {
      setError(err.message)
    }
  }

  const destTags = destination.toLowerCase().includes('goa') ? ['Beaches'] : ['Mountains']

  const filteredHotels = useMemo(() => {
    if (!hotels) return null
    let list = [...hotels]
    if (onlyRefundable) list = list.filter((h) => h.refundable)
    if (tierFilter) list = list.filter((h) => (h.tier || '').toUpperCase() === tierFilter)
    if (minRating > 0) list = list.filter((h) => Number(h.rating) >= minRating)
    if (sortBy === 'price_asc') list.sort((a, b) => a.perNight - b.perNight)
    if (sortBy === 'price_desc') list.sort((a, b) => b.perNight - a.perNight)
    if (sortBy === 'rating') list.sort((a, b) => b.rating - a.rating)
    return list
  }, [hotels, onlyRefundable, tierFilter, minRating, sortBy])

  const filteredTransport = useMemo(() => {
    if (!transport) return null
    let list = [...transport]
    if (onlyRefundable) list = list.filter((t) => t.refundable)
    if (sortBy === 'price_asc') list.sort((a, b) => a.fare - b.fare)
    if (sortBy === 'price_desc') list.sort((a, b) => b.fare - a.fare)
    if (sortBy === 'duration') list.sort((a, b) => a.durationMinutes - b.durationMinutes)
    return list
  }, [transport, onlyRefundable, sortBy])

  const tiers = useMemo(() => {
    if (!hotels) return []
    return [...new Set(hotels.map((h) => (h.tier || '').toUpperCase()).filter(Boolean))]
  }, [hotels])

  return (
    <>
      {/* ---- MakeMyTrip Search Header Bar ---- */}
      <form className="inner-hero" onSubmit={search} style={{ overflow: 'visible' }}>
        <div className="row between" style={{ marginBottom: 14, position: 'relative', zIndex: 2 }}>
          <div>
            <span className="mmt-eyebrow" style={{ marginBottom: 8 }}>
              HANGOVA Book · Stays &amp; Transport
            </span>
            <h1 style={{ fontSize: 28 }}>Stays, Flights, Trains &amp; Buses</h1>
            <p>Curated preview listings with weather-aware dates and transparent refund policies.</p>
          </div>
          <div className="row" style={{ gap: 6 }}>
            <button
              type="button"
              onClick={() => {
                setTab('hotels')
                if (destination.trim()) search(null, 'hotels', mode)
              }}
              style={{
                borderRadius: 999,
                padding: '8px 16px',
                fontSize: 13,
                background: tab === 'hotels' ? '#D6B77A' : 'rgba(244,240,232,0.1)',
                color: tab === 'hotels' ? '#101C27' : '#FAF8F3',
                border: '1px solid rgba(214,183,122,0.4)',
                boxShadow: 'none',
              }}
            >
              <IconHotel size={15} /> Hotels
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('transport')
                if (destination.trim()) search(null, 'transport', mode)
              }}
              style={{
                borderRadius: 999,
                padding: '8px 16px',
                fontSize: 13,
                background: tab === 'transport' ? '#D6B77A' : 'rgba(244,240,232,0.1)',
                color: tab === 'transport' ? '#101C27' : '#FAF8F3',
                border: '1px solid rgba(214,183,122,0.4)',
                boxShadow: 'none',
              }}
            >
              <IconPlane size={15} /> Flights, Trains &amp; Buses
            </button>
          </div>
        </div>

        <div className="mmt-box-grid" style={{ position: 'relative', zIndex: 2 }}>
          <div className="mmt-box">
            <div className="mmt-box-label">
              <IconMapPin size={12} /> Destination
            </div>
            <input
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              placeholder="City (Goa, Manali, Jaipur…)"
              required
              style={{ fontSize: 17 }}
            />
          </div>

          {tab === 'hotels' ? (
            <>
              <div className="mmt-box">
                <div className="mmt-box-label">
                  <IconCalendar size={12} /> Check-In
                </div>
                <input
                  type="date"
                  value={checkIn}
                  onChange={(e) => setCheckIn(e.target.value)}
                  style={{ fontSize: 14.5 }}
                />
              </div>
              <div className="mmt-box">
                <div className="mmt-box-label">
                  <IconCalendar size={12} /> Check-Out
                </div>
                <input
                  type="date"
                  value={checkOut}
                  onChange={(e) => setCheckOut(e.target.value)}
                  style={{ fontSize: 14.5 }}
                />
              </div>
            </>
          ) : (
            <>
              <div className="mmt-box">
                <div className="mmt-box-label">
                  <IconCalendar size={12} /> Travel Date
                </div>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  style={{ fontSize: 14.5 }}
                />
              </div>
              <div className="mmt-box">
                <div className="mmt-box-label">Travel Mode</div>
                <select
                  value={mode}
                  onChange={(e) => setMode(e.target.value)}
                  style={{ fontSize: 15, fontWeight: 700, marginTop: 2 }}
                >
                  {MODES.map((m) => (
                    <option key={m.v} value={m.v}>
                      {m.l}
                    </option>
                  ))}
                </select>
              </div>
            </>
          )}

          <div className="mmt-box">
            <div className="mmt-box-label">
              <IconUsers size={12} /> {tab === 'hotels' ? 'Guests & Rooms' : 'Travellers'}
            </div>
            <div className="row" style={{ gap: 8, flexWrap: 'nowrap' }}>
              <input
                type="number"
                min="1"
                max="20"
                value={travellers}
                onChange={(e) => setTravellers(Number(e.target.value) || 1)}
                style={{ width: 52, fontSize: 17 }}
              />
              {tab === 'hotels' && (
                <>
                  <span className="faint">/</span>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={rooms}
                    onChange={(e) => setRooms(Number(e.target.value) || 1)}
                    style={{ width: 46, fontSize: 17 }}
                  />
                </>
              )}
              <button
                className="primary sm push"
                disabled={busy || !destination.trim()}
                style={{ padding: '10px 18px', fontSize: 13 }}
              >
                {busy ? <span className="spin" style={{ borderTopColor: '#fff' }} /> : 'SEARCH'}
              </button>
            </div>
          </div>
        </div>

        {/* Optional trip attach & loan payment bar */}
        <div className="row" style={{ marginTop: 12, gap: 14, position: 'relative', zIndex: 2 }}>
          <div className="row" style={{ gap: 7, fontSize: 12.5, color: 'rgba(255,255,255,0.85)' }}>
            <span>Link to trip:</span>
            <select
              value={tripId}
              onChange={(e) => setTripId(e.target.value)}
              style={{
                width: 'auto',
                minWidth: 160,
                padding: '6px 10px',
                fontSize: 12.5,
                background: 'rgba(255,255,255,0.12)',
                color: '#fff',
                border: '1px solid rgba(255,255,255,0.22)',
              }}
            >
              <option value="">No linked trip</option>
              {trips.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title}
                </option>
              ))}
            </select>
          </div>

          <div className="row" style={{ gap: 7, fontSize: 12.5, color: 'rgba(255,255,255,0.85)' }}>
            <span>Payment source:</span>
            <select
              value={loanId}
              onChange={(e) => setLoanId(e.target.value)}
              style={{
                width: 'auto',
                minWidth: 180,
                padding: '6px 10px',
                fontSize: 12.5,
                background: 'rgba(255,255,255,0.12)',
                color: '#fff',
                border: '1px solid rgba(255,255,255,0.22)',
              }}
            >
              <option value="">Own money (UPI / Card)</option>
              {loans.map((l) => (
                <option key={l.id} value={l.id}>
                  Loan {l.reference} · {rupees(l.approvedAmount || l.amount)}
                </option>
              ))}
            </select>
          </div>
        </div>
      </form>

      <div className="truth-banner">
        <IconInfo size={18} style={{ flexShrink: 0 }} />
        <div>
          <b>Preview listings:</b> Hotel properties, room counts, transport schedules and
          prices below are curated preview listings — <b>no live payment card is charged</b>.
          Weather forecasts are live from Open-Meteo when marked &ldquo;Live Forecast&rdquo;.
        </div>
      </div>

      <ErrorBox error={error} onClose={() => setError('')} />

      {message && (
        <div className="alert ok row between">
          <div className="row" style={{ gap: 8 }}>
            <IconCheck size={16} />
            <b>{message}</b>
          </div>
          <Link to="/bookings" className="btn sm primary">
            View My Bookings →
          </Link>
        </div>
      )}

      {/* ---- Weather Strip ---- */}
      {weather && (
        <div
          className="card"
          style={{
            marginBottom: 18,
            padding: '13px 18px',
            background: 'linear-gradient(90deg, #eaf5ff 0%, #ffffff 100%)',
            borderColor: '#bae6fd',
          }}
        >
          <div className="row between" style={{ gap: 12 }}>
            <div className="row" style={{ gap: 10 }}>
              <IconSun size={20} style={{ color: '#d97706' }} />
              <div style={{ fontSize: 13.5 }}>
                <b>
                  {destination} Weather ({weather.live ? 'Live Forecast' : 'Seasonal Estimate'}):
                </b>{' '}
                <span className="muted">{weather.summary}</span>
              </div>
            </div>
            {weather.days?.length > 0 && (
              <div className="row" style={{ gap: 6 }}>
                {weather.days.map((d) => (
                  <span key={d.date} className="badge sky">
                    {d.date.slice(5)} · {Math.round(d.tempMin)}–{Math.round(d.tempMax)}°C
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {busy && <Loading label="Searching best fares and stays" />}

      {/* ---- Prompt state before first search ---- */}
      {!busy && !hotels && !transport && (
        <div className="card">
          <Empty
            icon={<IconSearch size={26} />}
            title="Search top-rated stays & travel"
            action={
              <div className="row" style={{ justifyContent: 'center' }}>
                {['Goa', 'Manali', 'Jaipur', 'Munnar', 'Rishikesh'].map((c) => (
                  <button
                    key={c}
                    className="chip"
                    onClick={() => {
                      setDestination(c)
                    }}
                  >
                    {c}
                  </button>
                ))}
              </div>
            }
          >
            Enter a destination above and hit <b>Search</b> to compare prices, ratings, amenities and
            live weather forecasts side by side.
          </Empty>
        </div>
      )}

      {/* ---- Results Layout with Filter Sidebar ---- */}
      {((tab === 'hotels' && filteredHotels) || (tab === 'transport' && filteredTransport)) && (
        <div className="grid book-layout">
          {/* Left Filter Sidebar */}
          <aside className="card filter-card">
            <div className="row between" style={{ marginBottom: 8 }}>
              <div className="row" style={{ gap: 7, fontWeight: 800, fontSize: 14 }}>
                <IconSliders size={15} style={{ color: 'var(--mmt-blue)' }} />
                Filters
              </div>
              <button
                type="button"
                className="ghost sm"
                onClick={() => {
                  setSortBy('recommended')
                  setOnlyRefundable(false)
                  setTierFilter('')
                  setMinRating(0)
                }}
              >
                Reset
              </button>
            </div>

            <div className="filter-group">
              <div style={{ fontSize: 11.5, fontWeight: 800, textTransform: 'uppercase', color: 'var(--muted)', marginBottom: 8 }}>
                Sort By
              </div>
              <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                <option value="recommended">Recommended</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                {tab === 'hotels' ? (
                  <option value="rating">Guest Rating: Highest</option>
                ) : (
                  <option value="duration">Fastest Duration</option>
                )}
              </select>
            </div>

            <div className="filter-group">
              <div style={{ fontSize: 11.5, fontWeight: 800, textTransform: 'uppercase', color: 'var(--muted)', marginBottom: 6 }}>
                Flexibility
              </div>
              <label className="filter-check">
                <input
                  type="checkbox"
                  checked={onlyRefundable}
                  onChange={(e) => setOnlyRefundable(e.target.checked)}
                />
                Free Cancellation / Refundable
              </label>
            </div>

            {tab === 'hotels' && (
              <>
                <div className="filter-group">
                  <div style={{ fontSize: 11.5, fontWeight: 800, textTransform: 'uppercase', color: 'var(--muted)', marginBottom: 6 }}>
                    Guest Rating
                  </div>
                  {[0, 3.5, 4.0, 4.4].map((r) => (
                    <label key={r} className="filter-check">
                      <input
                        type="radio"
                        name="rating"
                        checked={minRating === r}
                        onChange={() => setMinRating(r)}
                        style={{ width: 16, height: 16, accentColor: 'var(--mmt-blue)' }}
                      />
                      {r === 0 ? 'Any rating' : `${r}+ ★ & above`}
                    </label>
                  ))}
                </div>

                {tiers.length > 0 && (
                  <div className="filter-group">
                    <div style={{ fontSize: 11.5, fontWeight: 800, textTransform: 'uppercase', color: 'var(--muted)', marginBottom: 8 }}>
                      Property Tier
                    </div>
                    <div className="chips">
                      <button
                        type="button"
                        className={`chip ${tierFilter === '' ? 'on' : ''}`}
                        onClick={() => setTierFilter('')}
                      >
                        All
                      </button>
                      {tiers.map((t) => (
                        <button
                          type="button"
                          key={t}
                          className={`chip ${tierFilter === t ? 'on' : ''}`}
                          onClick={() => setTierFilter(t)}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}

            {tab === 'transport' && (
              <div className="filter-group">
                <div style={{ fontSize: 11.5, fontWeight: 800, textTransform: 'uppercase', color: 'var(--muted)', marginBottom: 8 }}>
                  Mode
                </div>
                <div className="chips">
                  {MODES.map(({ v, l }) => (
                    <button
                      type="button"
                      key={v}
                      className={`chip ${mode === v ? 'on' : ''}`}
                      onClick={() => {
                        setMode(v)
                        search(null, 'transport', v)
                      }}
                    >
                      {l}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </aside>

          {/* Right Results Column */}
          <div className="stack">
            {tab === 'hotels' && filteredHotels && (
              <>
                <div className="row between">
                  <h2 style={{ fontSize: 19 }}>
                    Showing {filteredHotels.length} Properties in {destination}
                  </h2>
                  <span className="muted" style={{ fontSize: 13 }}>
                    {prettyDate(checkIn)} – {prettyDate(checkOut)} · {rooms} room{rooms > 1 ? 's' : ''}
                  </span>
                </div>

                {filteredHotels.length === 0 ? (
                  <div className="card">
                    <Empty icon={<IconHotel size={26} />} title="No stays match your filters">
                      Try clearing your filters or picking different dates.
                    </Empty>
                  </div>
                ) : (
                  filteredHotels.map((h) => (
                    <article className="hotel-card" key={h.id}>
                      <div className="hotel-media">
                        <DestinationPhoto name={destination} tags={destTags} alt={h.name} />
                        <div className="dest-tile-scrim" />
                        <span
                          className="badge"
                          style={{
                            position: 'absolute',
                            top: 10,
                            left: 10,
                            background: 'rgba(5,22,41,0.8)',
                            color: '#fff',
                          }}
                        >
                          {h.tier}
                        </span>
                        {h.roomsAvailable <= 3 && (
                          <span
                            className="badge rose"
                            style={{ position: 'absolute', bottom: 10, left: 10 }}
                          >
                            Only {h.roomsAvailable} left
                          </span>
                        )}
                      </div>

                      <div className="hotel-info">
                        <div className="row" style={{ gap: 6, marginBottom: 4 }}>
                          <h2 style={{ fontSize: 18, margin: 0 }}>{h.name}</h2>
                          <span className="row" style={{ gap: 2, color: '#f59e0b' }}>
                            <IconStar size={14} />
                            <b style={{ fontSize: 13, color: '#b45309' }}>{h.rating}</b>
                          </span>
                        </div>
                        <div style={{ fontSize: 12.5, color: 'var(--mmt-blue-dark)', fontWeight: 600, marginBottom: 8 }}>
                          {h.area} · {destination}
                        </div>
                        <p style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 10 }}>
                          {h.note}
                        </p>
                        <div className="chips" style={{ marginBottom: 10 }}>
                          {h.amenities.split(',').slice(0, 5).map((a) => (
                            <span key={a} className="badge grey">
                              {a.trim()}
                            </span>
                          ))}
                        </div>
                        <div className="row" style={{ gap: 10, marginTop: 'auto', fontSize: 12 }}>
                          {h.refundable && (
                            <span className="row" style={{ gap: 4, color: 'var(--green)', fontWeight: 700 }}>
                              <IconShield size={14} /> Free Cancellation
                            </span>
                          )}
                          <span className="muted">{h.cancellationPolicy}</span>
                        </div>
                      </div>

                      <div className="hotel-price">
                        <div className="row" style={{ gap: 8, justifyContent: 'flex-end' }}>
                          <div>
                            <div style={{ fontSize: 12.5, fontWeight: 800, color: '#0b4f8c' }}>
                              {ratingLabel(h.rating)}
                            </div>
                            <div className="faint" style={{ fontSize: 11 }}>
                              {h.roomsAvailable} rooms open
                            </div>
                          </div>
                          <span className="rating-box">{h.rating}</span>
                        </div>

                        <div style={{ width: '100%', marginTop: 14 }}>
                          <div className="mono" style={{ fontSize: 23, fontWeight: 800, color: 'var(--text)' }}>
                            {rupees(h.perNight)}
                          </div>
                          <div className="faint" style={{ fontSize: 11.5, marginBottom: 10 }}>
                            per night · total {rupees(h.totalPrice)}{' '}
                            <span className="nowrap">({h.nights}N × {h.rooms || rooms}R)</span>
                          </div>
                          <button className="primary block sm" onClick={() => bookHotel(h)}>
                            BOOK NOW
                          </button>
                        </div>
                      </div>
                    </article>
                  ))
                )}
              </>
            )}

            {tab === 'transport' && filteredTransport && (
              <>
                <div className="row between">
                  <h2 style={{ fontSize: 19 }}>
                    Showing {filteredTransport.length} Route Options to {destination}
                  </h2>
                  <span className="muted" style={{ fontSize: 13 }}>
                    {prettyDate(date)} · {travellers} traveller{travellers > 1 ? 's' : ''}
                  </span>
                </div>

                {filteredTransport.length === 0 ? (
                  <div className="card">
                    <Empty icon={<IconPlane size={26} />} title="No routes found">
                      Try switching to All Modes or clearing filters.
                    </Empty>
                  </div>
                ) : (
                  filteredTransport.map((t) => {
                    const ModeIcon =
                      t.mode === 'FLIGHT' ? IconPlane : t.mode === 'TRAIN' ? IconTrain : IconBus
                    return (
                      <article className="transport-card" key={t.id}>
                        <div className="row" style={{ gap: 11, flexWrap: 'nowrap' }}>
                          <div
                            className="stat-icon"
                            style={{
                              background:
                                t.mode === 'FLIGHT' ? '#eaf5ff' : t.mode === 'TRAIN' ? '#f5f3ff' : '#fffbeb',
                              color:
                                t.mode === 'FLIGHT' ? '#008cff' : t.mode === 'TRAIN' ? '#6d28d9' : '#d97706',
                            }}
                          >
                            <ModeIcon size={20} />
                          </div>
                          <div style={{ minWidth: 0 }}>
                            <b style={{ fontSize: 15, display: 'block' }}>{t.operator}</b>
                            <span className="muted" style={{ fontSize: 12 }}>
                              {t.mode} · {t.travelClass}
                            </span>
                          </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr auto', gap: 16, alignItems: 'center' }}>
                          <div>
                            <div className="mono" style={{ fontSize: 21, fontWeight: 800 }}>
                              {t.depart}
                            </div>
                            <div className="muted" style={{ fontSize: 12, fontWeight: 600 }}>
                              {t.from}
                            </div>
                          </div>

                          <div style={{ textAlign: 'center', minWidth: 80 }}>
                            <div className="muted" style={{ fontSize: 11.5, fontWeight: 700 }}>
                              {t.durationMinutes >= 60
                                ? `${Math.floor(t.durationMinutes / 60)}h ${t.durationMinutes % 60}m`
                                : `${t.durationMinutes}m`}
                            </div>
                            <div className="route-line" />
                            <div className="faint" style={{ fontSize: 11 }}>
                              Direct ·{' '}
                              <span
                                style={{
                                  color: t.seatsLeft > 5 ? 'var(--green)' : t.seatsLeft > 0 ? 'var(--amber)' : 'var(--rose)',
                                  fontWeight: 700,
                                }}
                              >
                                {t.seatsLeft > 0 ? `${t.seatsLeft} seats left` : 'Sold out'}
                              </span>
                            </div>
                          </div>

                          <div className="right">
                            <div className="mono" style={{ fontSize: 21, fontWeight: 800 }}>
                              {t.arrive}
                            </div>
                            <div className="muted" style={{ fontSize: 12, fontWeight: 600 }}>
                              {t.to}
                            </div>
                          </div>
                        </div>

                        <div className="right">
                          <div className="mono" style={{ fontSize: 22, fontWeight: 800, color: 'var(--text)' }}>
                            {rupees(t.fare)}
                          </div>
                          <div className="faint" style={{ fontSize: 11.5, marginBottom: 8 }}>
                            per person · {rupees(t.totalPrice)} total
                          </div>
                          <button
                            className="primary block sm"
                            disabled={t.seatsLeft < travellers}
                            onClick={() => bookTransport(t)}
                          >
                            {t.seatsLeft < travellers ? 'SOLD OUT' : 'BOOK NOW'}
                          </button>
                        </div>
                      </article>
                    )
                  })
                )}
              </>
            )}
          </div>
        </div>
      )}
    </>
  )
}
