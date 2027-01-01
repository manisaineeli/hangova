import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { api } from '../api'
import { useAuth } from '../auth'
import { calibrateBudget } from '../budget'
import ByokPanel from '../components/ByokPanel'
import DestinationPhoto from '../components/DestinationPhoto'
import {
  Bar,
  ErrorBox,
  prettyDate,
  rupees,
  todayIso,
} from '../components/ui'
import {
  IconCalendar,
  IconCheck,
  IconCompass,
  IconMapPin,
  IconSparkles,
  IconSun,
  IconUsers,
} from '../components/Icons'

const INTERESTS = [
  'Heritage',
  'Beaches',
  'Mountains',
  'Food',
  'Wildlife',
  'Nightlife',
  'Adventure',
  'Culture',
  'Pilgrimage',
  'Shopping',
  'Relaxation',
]

const STYLES = [
  { v: 'BUDGET', l: 'Budget', s: 'Hostels & local bites' },
  { v: 'BALANCED', l: 'Balanced', s: 'Comfort & value' },
  { v: 'LUXURY', l: 'Luxury', s: '5-star & private' },
]

const QUICK_PICKS = ['Manali', 'Goa', 'Jaipur', 'Munnar', 'Rishikesh', 'Varanasi', 'Hampi', 'Coorg']

export default function Planner() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()

  const [dest, setDest] = useState(params.get('destination') || '')
  const [suggestions, setSuggestions] = useState([])
  const [days, setDays] = useState(Number(params.get('days')) || user?.defaultDays || 4)
  const [travellers, setTravellers] = useState(
    Number(params.get('travellers')) || user?.defaultTravellers || 2,
  )
  const [budget, setBudget] = useState(Number(params.get('budget')) || user?.defaultBudget || 60000)
  const [startDate, setStartDate] = useState(params.get('startDate') || todayIso(14))
  const [style, setStyle] = useState(params.get('style') || 'BALANCED')
  const [interests, setInterests] = useState(
    user?.interests?.length ? user.interests : ['Heritage', 'Food'],
  )
  const [save, setSave] = useState(true)

  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)
  const [status, setStatus] = useState(null)

  useEffect(() => {
    const q = dest.trim()
    if (q.length < 2) {
      setSuggestions([])
      return
    }
    let cancelled = false
    const t = setTimeout(async () => {
      try {
        const res = await api.searchPlaces(q)
        if (!cancelled) setSuggestions(res.results || [])
      } catch {
        if (!cancelled) setSuggestions([])
      }
    }, 240)
    return () => {
      cancelled = true
      clearTimeout(t)
    }
  }, [dest])

  useEffect(() => {
    api.providerStatus().then(setStatus).catch(() => setStatus(null))
  }, [])

  const toggle = (i) =>
    setInterests((p) => (p.includes(i) ? p.filter((x) => x !== i) : [...p, i]))

  const perDay = useMemo(
    () => Math.round((budget || 0) / Math.max(1, days) / Math.max(1, travellers)),
    [budget, days, travellers],
  )

  async function plan(e) {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      const trip = await api.planTrip({
        destination: dest.trim(),
        days: Number(days),
        travellers: Number(travellers),
        budget: Number(budget),
        interests,
        startDate,
        travelStyle: style,
        save,
      })
      setResult(trip)
      setSuggestions([])
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <div className="inner-hero">
        <div className="row between" style={{ position: 'relative', zIndex: 2 }}>
          <div>
            <span className="mmt-eyebrow" style={{ marginBottom: 8 }}>
              <IconSparkles size={12} /> HANGOVA Smart Trip Studio
            </span>
            <h1>AI Trip &amp; Packing Studio</h1>
            <p>
              Pick a destination, budget and travel style — get a structured day-by-day itinerary with
              live weather, attractions and budget assumptions.
            </p>
          </div>
          {status && (
            <span className="badge teal" style={{ flexShrink: 0 }}>
              {status.geminiConfigured ? 'AI Engine Ready' : 'Smart Planner Ready'} · Live Weather
            </span>
          )}
        </div>

        <div className="row" style={{ marginTop: 14, gap: 7, position: 'relative', zIndex: 2 }}>
          <span style={{ fontSize: 11.5, color: '#bae6fd', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5 }}>
            Popular:
          </span>
          {QUICK_PICKS.map((c) => (
            <button
              type="button"
              key={c}
              onClick={() => setDest(c)}
              style={{
                padding: '5px 12px',
                fontSize: 12,
                borderRadius: 999,
                background: dest === c ? '#D6B77A' : 'rgba(244,240,232,0.1)',
                color: dest === c ? '#101C27' : '#FAF8F3',
                border: '1px solid rgba(214,183,122,0.38)',
                boxShadow: 'none',
              }}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <ByokPanel compact destination={dest} />

      <div className="grid hero" style={{ alignItems: 'start' }}>
        {/* ---------------- input form ---------------- */}
        <form className="card overflow-visible" onSubmit={plan}>
          <h2 style={{ fontSize: 19, marginBottom: 4 }}>Build your trip</h2>
          <p style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 16 }}>
            Curated guides for 10 top Indian destinations + live geocoding worldwide.
          </p>

          <label className="field" style={{ position: 'relative' }}>
            <span>
              <IconMapPin size={11} style={{ verticalAlign: -2 }} /> Destination
            </span>
            <input
              value={dest}
              onChange={(e) => setDest(e.target.value)}
              placeholder="Try Manali, Goa, Kerala or any city"
              required
              autoComplete="off"
              style={{ fontWeight: 700, fontSize: 15.5 }}
            />
            {suggestions.length > 0 && (
              <div className="autocomplete-menu">
                {suggestions.map((s) => (
                  <button
                    type="button"
                    key={`${s.name}-${s.state}-${s.latitude}`}
                    className="autocomplete-item"
                    onClick={() => {
                      setDest(s.name)
                      setSuggestions([])
                    }}
                  >
                    <span>
                      {s.name}
                      {s.state ? <span className="muted">, {s.state}</span> : null}
                    </span>
                    <span className={`badge ${s.inCatalogue ? 'sky' : 'grey'}`}>
                      {s.inCatalogue ? 'Curated' : 'Live'}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </label>

          <div className="grid c3" style={{ gap: 10 }}>
            <label className="field">
              <span>Days</span>
              <input
                type="number"
                min="1"
                max="30"
                value={days}
                onChange={(e) => setDays(e.target.value)}
              />
            </label>
            <label className="field">
              <span>
                <IconUsers size={11} style={{ verticalAlign: -2 }} /> Travellers
              </span>
              <input
                type="number"
                min="1"
                max="20"
                value={travellers}
                onChange={(e) => setTravellers(e.target.value)}
              />
            </label>
            <label className="field">
              <span>Budget (₹)</span>
              <input
                type="number"
                min="0"
                step="1000"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
              />
            </label>
          </div>

          <div className="alert info" style={{ padding: '9px 12px', fontSize: 12.5, marginTop: -4 }}>
            Estimated pace: <b>{rupees(perDay)}</b> per person, per day
          </div>

          <label className="field">
            <span>
              <IconCalendar size={11} style={{ verticalAlign: -2 }} /> Start date
            </span>
            <input
              type="date"
              value={startDate}
              min={todayIso(0)}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </label>

          <div className="field">
            <span>Travel style</span>
            <div className="grid c3" style={{ gap: 8, marginTop: 4 }}>
              {STYLES.map((s) => (
                <button
                  type="button"
                  key={s.v}
                  onClick={() => setStyle(s.v)}
                  style={{
                    flexDirection: 'column',
                    padding: '10px 8px',
                    borderRadius: 11,
                    border: style === s.v ? '2px solid var(--gold-dark)' : '1.5px solid var(--line)',
                    background: style === s.v ? 'var(--gold-soft)' : '#ffffff',
                    color: style === s.v ? 'var(--navy)' : 'var(--text)',
                    boxShadow: 'none',
                  }}
                >
                  <b style={{ fontSize: 13 }}>{s.l}</b>
                  <span style={{ fontSize: 10.5, fontWeight: 500, color: 'var(--muted)' }}>{s.s}</span>
                </button>
              ))}
            </div>
          </div>

          <label className="field">
            <span>Interests</span>
            <div className="chips">
              {INTERESTS.map((i) => (
                <button
                  type="button"
                  key={i}
                  className={`chip ${interests.includes(i) ? 'on' : ''}`}
                  onClick={() => toggle(i)}
                >
                  {i}
                </button>
              ))}
            </div>
          </label>

          <label className="filter-check" style={{ marginBottom: 14 }}>
            <input
              type="checkbox"
              checked={save}
              onChange={(e) => setSave(e.target.checked)}
            />
            Save this itinerary to my account
          </label>

          <ErrorBox error={error} onClose={() => setError('')} />

          <div className="alert info" style={{ marginTop: 12, marginBottom: 14, fontSize: 12.5 }}>
            <b>AI guardrail:</b> Output is a planning recommendation, not a booking confirmation or
            official temple instruction. Verify timings, darshan slots and ticket fees independently.
          </div>

          <button className="primary block" disabled={busy || !dest.trim()} style={{ padding: '13px 18px', fontSize: 14.5 }}>
            {busy ? (
              <>
                <span className="spin" style={{ borderTopColor: '#fff', borderColor: 'rgba(255,255,255,0.35)' }} /> Building your itinerary
              </>
            ) : (
              <>
                <IconSparkles size={16} /> GENERATE ITINERARY
              </>
            )}
          </button>
        </form>

        {/* ---------------- result ---------------- */}
        <div className="stack">
          {!result && (
            <div className="card">
              <EmptyPreview />
            </div>
          )}

          {result && (
            <>
              <div className="card flush">
                <div style={{ position: 'relative', height: 185 }}>
                  <DestinationPhoto
                    name={result.destination}
                    state={result.destinationState}
                    tags={result.interests}
                  />
                  <div className="dest-tile-scrim" />
                  <div style={{ position: 'absolute', inset: 16, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                    <div className="row" style={{ gap: 6 }}>
                      <span className={`badge ${result.generatedBy === 'gemini' ? 'violet' : 'sky'}`}>
                        {result.generatedBy === 'gemini' ? 'Gemini AI' : 'Curated Engine'}
                      </span>
                      <span className={`badge ${result.liveWeather ? 'teal' : 'grey'}`}>
                        {result.liveWeather ? 'Live Weather' : 'Seasonal Estimate'}
                      </span>
                    </div>
                    <div style={{ color: '#fff' }}>
                      <h2 style={{ color: '#fff', fontSize: 24, margin: 0 }}>{result.title}</h2>
                      <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.88)', marginTop: 3 }}>
                        {result.destination}
                        {result.destinationState ? `, ${result.destinationState}` : ''} ·{' '}
                        {prettyDate(result.startDate)} · {result.days} days · {result.travellers}{' '}
                        traveller{result.travellers > 1 ? 's' : ''}
                      </div>
                    </div>
                  </div>
                </div>

                <div style={{ padding: 20 }}>
                  {result.weatherSummary && (
                    <div className="alert info row" style={{ gap: 9 }}>
                      <IconSun size={18} style={{ color: '#d97706', flexShrink: 0 }} />
                      <span>{result.weatherSummary}</span>
                    </div>
                  )}

                  {result.aiNote && (
                    <div className="faint" style={{ fontSize: 12, marginBottom: 12 }}>
                      {result.aiNote}
                    </div>
                  )}

                  {(() => {
                    const cal = calibrateBudget({
                      destination: result.destination,
                      days: result.days,
                      travellers: result.travellers,
                      travelStyle: result.travelStyle || style,
                      activities: result.budgetBreakdown.activities,
                      budgetGiven: result.budgetBreakdown.budgetGiven,
                    })
                    return (
                      <>
                        <div className="row between" style={{ marginBottom: 6 }}>
                          <h3 style={{ margin: 0 }}>Realistic Budget Estimate</h3>
                          <span className="badge teal">{cal.tierLabel}</span>
                        </div>
                        <div className="grid c3" style={{ gap: 10, marginBottom: 14 }}>
                          <div className="stat" style={{ padding: '12px 14px' }}>
                            <div className="l">Budget Given</div>
                            <div className="v" style={{ fontSize: 19 }}>{rupees(cal.budgetGiven)}</div>
                          </div>
                          <div className="stat" style={{ padding: '12px 14px' }}>
                            <div className="l">Estimated Total</div>
                            <div
                              className="v"
                              style={{
                                fontSize: 19,
                                color: cal.withinBudget ? 'var(--green)' : 'var(--rose)',
                              }}
                            >
                              {rupees(cal.total)}
                            </div>
                          </div>
                          <div className="stat" style={{ padding: '12px 14px' }}>
                            <div className="l">Per Person</div>
                            <div className="v" style={{ fontSize: 19, color: 'var(--mmt-blue-dark)' }}>
                              {rupees(cal.perPerson)}
                            </div>
                          </div>
                        </div>

                        <div className="kv"><span>Stay ({cal.rooms} room{cal.rooms > 1 ? 's' : ''} × {cal.nights} night{cal.nights > 1 ? 's' : ''})</span><b>{rupees(cal.stay)}</b></div>
                        <div className="kv"><span>Transport (round-trip est.)</span><b>{rupees(cal.transport)}</b></div>
                        <div className="kv"><span>Food ({result.travellers} pax × {result.days} days)</span><b>{rupees(cal.food)}</b></div>
                        <div className="kv"><span>Activities &amp; entry</span><b>{rupees(cal.activities)}</b></div>
                        <div className="kv"><span>Buffer &amp; local commute (8%)</span><b>{rupees(cal.miscellaneous)}</b></div>

                        <Bar value={cal.total} max={cal.budgetGiven} />
                        <div className="muted" style={{ fontSize: 12.5 }}>
                          {cal.withinBudget
                            ? `Fits within your budget with ${rupees(cal.variance)} headroom (${cal.style.toLowerCase()} comfort tier).`
                            : `Estimated ${rupees(Math.abs(cal.variance))} above budget for ${cal.rooms} room(s) and ${cal.style.toLowerCase()} tier. Try Budget style or adjust days/group size.`}
                        </div>
                      </>
                    )
                  })()}

                  {result.status === 'SAVED' && (
                    <div className="row" style={{ marginTop: 16 }}>
                      <button
                        className="primary"
                        style={{ flex: 1 }}
                        onClick={() => navigate(`/plan/${result.id}`)}
                      >
                        Open Full Trip →
                      </button>
                      <button
                        className="btn"
                        style={{ flex: 1 }}
                        onClick={() =>
                          navigate(
                            `/book?destination=${encodeURIComponent(result.destination)}&tripId=${result.id}`,
                          )
                        }
                      >
                        Book Hotels &amp; Travel
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <h3>Day-by-Day Itinerary</h3>
              {result.itinerary.map((d) => (
                <div className="day" key={d.day}>
                  <div className="day-head">
                    <div className="day-num">{d.day}</div>
                    <div className="day-title">
                      <b>{d.theme}</b>
                      <span>
                        {prettyDate(d.date)}
                        {d.tempMax != null && ` · ${Math.round(d.tempMin)}–${Math.round(d.tempMax)}°C`}
                        {d.weather ? ` · ${d.weather}` : ''}
                      </span>
                    </div>
                    <div className="right">
                      <div className="faint" style={{ fontSize: 10.5, fontWeight: 700 }}>
                        DAY COST
                      </div>
                      <b className="mono" style={{ color: 'var(--green)', fontSize: 15 }}>
                        {rupees(d.dayCost)}
                      </b>
                    </div>
                  </div>
                  <div className="day-body">
                    {d.summary && <p style={{ fontSize: 13 }}>{d.summary}</p>}
                    {d.activities.map((a, i) => (
                      <div className="act" key={`${d.day}-${i}`}>
                        <div className="act-time">{a.time}</div>
                        <div className="act-main">
                          <b>{a.title}</b>
                          <p>{a.description}</p>
                          <div className="act-meta">
                            {a.category && <span className="badge grey">{a.category}</span>}
                            {a.place && <span className="badge sky">{a.place}</span>}
                            {a.durationMinutes >= 60 && (
                              <span className="badge grey">
                                {Math.round((a.durationMinutes / 60) * 10) / 10} h
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="act-cost">{a.cost ? rupees(a.cost) : 'Free'}</div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}

              <div className="grid c2">
                <div className="card">
                  <h3>Budget-Based Tips</h3>
                  <ul className="tips">
                    {result.budgetTips.map((t, i) => (
                      <li key={i}>{t}</li>
                    ))}
                  </ul>
                </div>

                {result.recommendations.length > 0 && (
                  <div className="card">
                    <h3>Good to Know</h3>
                    <ul className="tips">
                      {result.recommendations.map((r, i) => (
                        <li key={i}>{r}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <SmartPackingAssistant
                destination={result.destination}
                days={result.days}
                interests={interests}
                weatherSummary={result.weatherSummary}
              />

              {result.places.length > 0 && (
                <div className="card">
                  <h3>Recommended Places</h3>
                  <div className="table-wrap">
                    <table>
                      <thead>
                        <tr>
                          <th>Place</th>
                          <th>Area</th>
                          <th>Best Time</th>
                          <th className="right">Entry</th>
                        </tr>
                      </thead>
                      <tbody>
                        {result.places.map((p, i) => (
                          <tr key={i}>
                            <td>
                              <b style={{ color: 'var(--text)' }}>{p.name}</b>
                              {p.interest && (
                                <div style={{ marginTop: 3 }}>
                                  <span className="badge green">matches {p.interest}</span>
                                </div>
                              )}
                              <div className="muted" style={{ fontSize: 12, marginTop: 3 }}>
                                {p.whyRecommended}
                              </div>
                            </td>
                            <td className="nowrap">{p.area}</td>
                            <td className="nowrap">{p.bestTime}</td>
                            <td className="right mono nowrap">
                              {p.approxCost ? rupees(p.approxCost) : 'Free'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {result.activities.length > 0 && (
                <div className="card">
                  <h3>Top Experiences &amp; Activities</h3>
                  <div className="grid c2" style={{ gap: 10 }}>
                    {result.activities.map((a, i) => (
                      <div
                        key={i}
                        style={{
                          border: '1px solid var(--line)',
                          borderRadius: 12,
                          padding: 13,
                          background: '#f8fafc',
                        }}
                      >
                        <div className="row between" style={{ marginBottom: 4 }}>
                          <b style={{ fontSize: 13.5 }}>{a.name}</b>
                          <span className="mono" style={{ fontSize: 13, fontWeight: 700, color: 'var(--green)' }}>
                            {rupees(a.approxCost)}
                          </span>
                        </div>
                        <div className="muted" style={{ fontSize: 12.5, lineHeight: 1.45 }}>
                          {a.description}
                        </div>
                        <div className="act-meta">
                          <span className="badge grey">{a.category}</span>
                          {a.duration && <span className="badge grey">{a.duration}</span>}
                          {a.interest && <span className="badge green">{a.interest}</span>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </>
  )
}

function SmartPackingAssistant({ destination, days, interests = [], weatherSummary = '' }) {
  const [checked, setChecked] = useState({})
  const ws = String(weatherSummary || '').toLowerCase()
  const lowerInterests = interests.map((x) => x.toLowerCase())

  const items = useMemo(() => {
    const list = [
      'Government photo ID & booking references',
      `${Math.max(2, Math.min(Number(days) || 3, 7))} days of breathable clothing`,
      'Reusable water bottle & compact daypack',
      'Phone charger, power bank & universal adapter',
      'Personal medication & basic first-aid kit',
    ]
    if (ws.includes('rain') || ws.includes('shower') || ws.includes('monsoon')) {
      list.push('Compact umbrella / lightweight rain jacket', 'Quick-dry footwear')
    }
    if (ws.includes('cold') || ws.includes('cool') || lowerInterests.includes('mountains')) {
      list.push('Layered thermal / fleece jacket', 'Warm socks & lip balm')
    }
    if (lowerInterests.includes('pilgrimage') || destination.toLowerCase().includes('varanasi')) {
      list.push('Modest temple-appropriate attire (verify shrine rules)', 'Small pouch for footwear deposit')
    }
    if (lowerInterests.includes('beaches') || destination.toLowerCase().includes('goa')) {
      list.push('Sunscreen (SPF 50+), sunglasses & hat', 'Sandals & swimwear')
    }
    if (lowerInterests.includes('adventure') || lowerInterests.includes('wildlife')) {
      list.push('Sturdy walking shoes with grip', 'Insect repellent & headlamp/torch')
    }
    return list
  }, [destination, days, interests, weatherSummary, ws, lowerInterests])

  const doneCount = items.filter((item) => checked[item]).length

  return (
    <div className="card">
      <div className="row between" style={{ marginBottom: 8 }}>
        <div>
          <h3 style={{ margin: 0 }}>Smart Packing Assistant</h3>
          <p style={{ margin: '3px 0 0', fontSize: 12.5, color: 'var(--muted)' }}>
            Tailored for {destination} ({days} days){weatherSummary ? ' · weather-aware' : ''}.
          </p>
        </div>
        <span className="badge teal">
          {doneCount}/{items.length} packed
        </span>
      </div>
      <div className="grid c2" style={{ gap: '0 20px' }}>
        {items.map((item) => (
          <div key={item} className={`checklist-row ${checked[item] ? 'done' : ''}`}>
            <input
              type="checkbox"
              checked={Boolean(checked[item])}
              onChange={() => setChecked((p) => ({ ...p, [item]: !p[item] }))}
              aria-label={item}
            />
            <span>{item}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function EmptyPreview() {
  const rows = [
    ['Day 1', 'Arrival, check-in & sunset landmark walk', 'Included'],
    ['Day 2', 'Iconic sights timed to weather & crowd peaks', 'Included'],
    ['Day 3', 'Hidden gems, food trail & local shopping', 'Included'],
  ]
  return (
    <div>
      <div className="row" style={{ gap: 10, marginBottom: 12 }}>
        <div className="trust-ic">
          <IconCompass size={22} />
        </div>
        <div>
          <h2 style={{ fontSize: 18, margin: 0 }}>What your itinerary includes</h2>
          <p style={{ margin: 0, fontSize: 12.5, color: 'var(--muted)' }}>
            Smart scheduling built around your interests and budget
          </p>
        </div>
      </div>

      {rows.map(([d, t, badge]) => (
        <div className="act" key={d}>
          <div className="act-time">{d}</div>
          <div className="act-main">
            <b>{t}</b>
            <p>Realistic timings, travel tips, entry fees &amp; live forecasts.</p>
          </div>
          <span className="badge green" style={{ alignSelf: 'center' }}>
            <IconCheck size={11} /> {badge}
          </span>
        </div>
      ))}

      <div className="alert info" style={{ marginTop: 14, marginBottom: 0 }}>
        Pick any popular city pill at the top or type your own destination to generate your plan.
      </div>
    </div>
  )
}
