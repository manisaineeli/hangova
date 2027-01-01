import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api'
import { useI18n } from '../i18n'
import { useSavedItems } from '../saved'
import { COMPARISON_ROWS } from '../subscriptions'
import DestinationPhoto from '../components/DestinationPhoto'
import { rupees } from '../components/ui'
import {
  IconArrowRight,
  IconBookOpen,
  IconChart,
  IconCheck,
  IconCompass,
  IconCube,
  IconGlobe,
  IconHeart,
  IconHeartFill,
  IconHotel,
  IconMapPin,
  IconMountain,
  IconSearch,
  IconShield,
  IconSparkles,
  IconSun,
  IconTemple,
  IconUsers,
  IconWallet,
} from '../components/Icons'

const HERO_SLIDES = [
  { src: '/images/varanasi.jpg', label: 'Varanasi Ghats · Uttar Pradesh', tag: 'Sacred India' },
  { src: '/images/spiti.jpg', label: 'Kee Monastery · Spiti Valley', tag: 'Unseen Place' },
  { src: '/images/munnar.jpg', label: 'Munnar Tea Hills · Kerala', tag: 'Nature' },
  { src: '/images/jaipur.jpg', label: 'Hawa Mahal · Jaipur, Rajasthan', tag: 'Heritage' },
  { src: '/images/meghalaya.jpg', label: 'Living Root Bridge · Meghalaya', tag: 'Hidden Gem' },
]

const CATEGORIES = [
  { label: 'Temples & Sacred', to: '/sacred', Icon: IconTemple },
  { label: 'Travel Finance', to: '/loans', Icon: IconWallet },
  { label: 'Beaches', to: '/explore?category=Beaches', Icon: IconSun },
  { label: 'Mountains', to: '/explore?category=Mountains', Icon: IconMountain },
  { label: 'Heritage', to: '/explore?category=Heritage', Icon: IconGlobe },
  { label: 'Stays & Routes', to: '/book', Icon: IconHotel },
  { label: 'Communities', to: '/circles', Icon: IconUsers },
  { label: '3D Themes', to: '/themes', Icon: IconCube },
]

const WHATS_NEW_TABS = [
  {
    id: 'finance',
    badge: 'NEW',
    label: 'Travel Finance & Loans',
    Icon: IconWallet,
    eyebrow: 'Non-Lender Finance Hub',
    title: 'Plan debt-free or track travel loan options in one place.',
    desc: 'Use the 0% Savings-First Calculator, submit individual travel loan readiness requests, and keep financing completely separate from group expense splitting.',
    bullets: [
      'Live monthly savings calculator (₹5,000 – ₹3,00,000)',
      'Dedicated Travel Loan Request & tracking workspace',
      'Clear non-lender compliance — zero invented APRs',
    ],
    ctaLabel: 'Open Travel Finance',
    ctaTo: '/loans',
    metricA: '0%',
    metricALabel: 'Savings-First Interest',
    metricB: '3–36m',
    metricBLabel: 'Flexible Tenures',
  },
  {
    id: 'saas',
    badge: 'NEW',
    label: 'SaaS Plans & Membership',
    Icon: IconSparkles,
    eyebrow: 'Free · Plus · Family · Host Pro',
    title: 'One transparent membership that replaces five travel apps.',
    desc: 'Start free forever, or unlock unlimited AI itineraries, PDF/Markdown exports, family profiles, accessibility filters, and Host Pro organizer tools with annual savings up to 33%.',
    bullets: [
      'Single-active-plan billing & downloadable receipts',
      'Monthly & yearly cycles with instant savings math',
      'Admin approval & governance console for workspaces',
    ],
    ctaLabel: 'Compare Plans',
    ctaTo: '/pricing',
    metricA: '₹0',
    metricALabel: 'Free Tier Forever',
    metricB: '33%',
    metricBLabel: 'Max Annual Savings',
  },
  {
    id: 'studio',
    badge: 'UPGRADED',
    label: 'AI Trip Studio & Packing',
    Icon: IconCompass,
    eyebrow: 'Smart Itinerary Engine',
    title: 'Day-by-day plans synced with live weather & realistic budgets.',
    desc: 'Enter your starting budget, days, and travel style to get an optimized itinerary, live Open-Meteo forecasts, route insights, and a weather-aware packing checklist.',
    bullets: [
      'Live Open-Meteo temperature & rain forecasts',
      'Smart packing lists tailored to weather & activities',
      'One-click Markdown & print-ready PDF exports',
    ],
    ctaLabel: 'Launch Trip Studio',
    ctaTo: '/plan',
    metricA: 'Live',
    metricALabel: 'Open-Meteo Weather',
    metricB: 'EN/TE/HI',
    metricBLabel: '3 UI Languages',
  },
  {
    id: 'sacred',
    badge: 'NEW',
    label: 'Sacred Circuits & Hidden Gems',
    Icon: IconTemple,
    eyebrow: 'Pilgrimage + Unseen India',
    title: 'Verified official temple portals beside India’s quietest valleys.',
    desc: 'Discover major sacred shrines with direct links to official temple portals alongside offbeat gems like Spiti Valley, Nongriat Root Bridges, and Dzukou Valley.',
    bullets: [
      'Direct official links — no invented temple timings',
      'Dedicated sacred circuits & visitor guidelines',
      'Distinct real photography across every destination',
    ],
    ctaLabel: 'Explore Sacred Journeys',
    ctaTo: '/sacred',
    metricA: '10+',
    metricALabel: 'Curated Destinations',
    metricB: '19',
    metricBLabel: 'Real Travel Photos',
  },
  {
    id: 'community',
    badge: 'NEW',
    label: 'Communities & Expense Split',
    Icon: IconUsers,
    eyebrow: 'Social + Group Math',
    title: 'Find your kind of travellers and settle every rupee fairly.',
    desc: 'Join 9 curated community circles (Backpackers, Temple Travellers, Family Circle & more) and let our automatic settlement calculator minimize group transfer math.',
    bullets: [
      'Equal or custom expense splitting with CSV export',
      'Automatic simplest settlement transactions',
      'Private Journey Journal & optional travel quests',
    ],
    ctaLabel: 'Split Group Expenses',
    ctaTo: '/expenses',
    metricA: '9',
    metricALabel: 'Community Categories',
    metricB: 'Auto',
    metricBLabel: 'Settlement Math',
  },
  {
    id: 'themes',
    badge: '3D',
    label: '3D Experience Studio',
    Icon: IconCube,
    eyebrow: 'Interactive WebGL Scenes',
    title: 'Switch across 8 procedural 3D ambient travel worlds.',
    desc: 'Customize your workspace atmosphere with Temple Sanctuary, Aurora Peaks, Royal Horizon, and five additional interactive Three.js environments.',
    bullets: [
      'Real-time WebGL scenes built with Three.js',
      'Zero external video lag or heavy downloads',
      'Instant switching saved to your profile',
    ],
    ctaLabel: 'Open 3D Studio',
    ctaTo: '/themes',
    metricA: '8',
    metricALabel: 'Interactive 3D Themes',
    metricB: 'WebGL',
    metricBLabel: 'Live Rendering',
  },
]

const HIDDEN_GEMS = [
  {
    id: 'spiti',
    name: 'Spiti Valley',
    state: 'Himachal Pradesh',
    tag: 'Unseen Himalaya',
    summary: 'High-altitude desert mountains, ancient monasteries and crystal night skies.',
    src: '/images/spiti.jpg',
    to: '/plan?destination=Spiti+Valley&days=6',
  },
  {
    id: 'meghalaya',
    name: 'Nongriat Root Bridges',
    state: 'Meghalaya',
    tag: 'Hidden Wonder',
    summary: 'Living bridges woven over emerald rivers deep inside misty forest valleys.',
    src: '/images/meghalaya.jpg',
    to: '/plan?destination=Cherrapunji&days=4',
  },
  {
    id: 'dzukou',
    name: 'Dzukou Valley',
    state: 'Nagaland',
    tag: 'Offbeat Trail',
    summary: 'Rolling bamboo meadows and seasonal valley blooms untouched by crowds.',
    src: '/images/dzukou.jpg',
    to: '/plan?destination=Kohima&days=4',
  },
]

const SACRED_SPOTS = [
  { id: 'kashi-vishwanath', name: 'Kashi Vishwanath', city: 'Varanasi', src: '/images/kashi-vishwanath.jpg' },
  { id: 'tirumala-tirupati', name: 'Sri Venkateswara', city: 'Tirupati', src: '/images/tirupati.jpg' },
  { id: 'kedarnath', name: 'Kedarnath Temple', city: 'Uttarakhand', src: '/images/kedarnath.jpg' },
  { id: 'meenakshi-amman', name: 'Meenakshi Amman', city: 'Madurai', src: '/images/meenakshi.jpg' },
]

export default function Dashboard() {
  const { t } = useI18n()
  const navigate = useNavigate()
  const { isSaved, toggleSaved } = useSavedItems()

  const [slide, setSlide] = useState(0)
  const [destinations, setDestinations] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [startDate, setStartDate] = useState('')
  const [travellers, setTravellers] = useState(2)
  const [suggestions, setSuggestions] = useState([])
  const [showSug, setShowSug] = useState(false)

  // Interactive What's New & Quick Finance Calculator state
  const [activeTab, setActiveTab] = useState('finance')
  const [quickBudget, setQuickBudget] = useState(48000)
  const [quickMonths, setQuickMonths] = useState(6)

  useEffect(() => {
    const timer = setInterval(() => {
      setSlide((s) => (s + 1) % HERO_SLIDES.length)
    }, 7000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    api
      .destinations('')
      .then((res) => setDestinations(Array.isArray(res) ? res : res?.destinations || []))
      .catch(() => setDestinations([]))
  }, [])

  useEffect(() => {
    const q = searchQuery.trim()
    if (!showSug || q.length < 2) {
      setSuggestions([])
      return
    }
    let cancelled = false
    const timer = setTimeout(async () => {
      try {
        const res = await api.searchPlaces(q)
        if (!cancelled) setSuggestions(res.results || [])
      } catch {
        if (!cancelled) setSuggestions([])
      }
    }, 220)
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [searchQuery, showSug])

  function submitSearch(e) {
    e.preventDefault()
    const dest = searchQuery.trim()
    const params = new URLSearchParams()
    if (dest) params.set('destination', dest)
    if (startDate) params.set('startDate', startDate)
    if (travellers) params.set('travellers', String(travellers))
    navigate(`/plan?${params.toString()}`)
  }

  const currentHero = HERO_SLIDES[slide]
  const currentFeature = WHATS_NEW_TABS.find((x) => x.id === activeTab) || WHATS_NEW_TABS[0]
  const quickMonthly = Math.ceil(quickBudget / Math.max(1, quickMonths))
  const FeatureIcon = currentFeature.Icon

  return (
    <>
      {/* ---- 1. Cinematic Full-Bleed Hero ---- */}
      <section className="cine-hero" aria-label="Discover India with HANGOVA">
        {HERO_SLIDES.map((s, i) => (
          <img
            key={s.src}
            src={s.src}
            alt={s.label}
            className="cine-hero-img"
            style={{ opacity: i === slide ? 1 : 0, transform: i === slide ? 'scale(1.02)' : 'scale(1.06)', transition: 'opacity 1s ease, transform 7s ease' }}
          />
        ))}
        <div className="cine-hero-scrim" />

        <div className="cine-hero-inner">
          <h1>{t.heroTitle}</h1>
          <p className="lead">{t.heroSub}</p>

          <form className="cine-search" onSubmit={submitSearch} autoComplete="off">
            <div className="cine-search-field">
              <label htmlFor="home-dest">Where to?</label>
              <input
                id="home-dest"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value)
                  setShowSug(true)
                }}
                onFocus={() => setShowSug(true)}
                onBlur={() => setTimeout(() => setShowSug(false), 180)}
                placeholder="Goa, Varanasi, Spiti Valley, Tirupati…"
              />
            </div>

            <div className="cine-search-field">
              <label htmlFor="home-date">When</label>
              <input
                id="home-date"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>

            <div className="cine-search-field" style={{ minWidth: 110 }}>
              <label htmlFor="home-pax">Travellers</label>
              <select
                id="home-pax"
                value={travellers}
                onChange={(e) => setTravellers(Number(e.target.value))}
              >
                {[1, 2, 3, 4, 5, 6, 8, 10].map((n) => (
                  <option key={n} value={n}>
                    {n} {n === 1 ? 'person' : 'people'}
                  </option>
                ))}
              </select>
            </div>

            <button type="submit" className="cine-search-btn">
              <IconSearch size={16} /> Plan Trip
            </button>

            {showSug && suggestions.length > 0 && (
              <div className="autocomplete-list" style={{ top: 'calc(100% + 10px)', left: 12, right: 'auto', minWidth: 300 }}>
                {suggestions.map((s) => (
                  <button
                    type="button"
                    key={`${s.name}-${s.state}-${s.latitude}`}
                    className="autocomplete-item"
                    onMouseDown={(e) => {
                      e.preventDefault()
                      setSearchQuery(s.name)
                      setShowSug(false)
                      navigate(`/plan?destination=${encodeURIComponent(s.name)}`)
                    }}
                  >
                    <span>
                      {s.name}
                      {s.state ? <span className="muted">, {s.state}</span> : null}
                    </span>
                    <span className="badge teal">{s.inCatalogue ? 'Popular' : 'Place'}</span>
                  </button>
                ))}
              </div>
            )}
          </form>

          <div className="cine-hero-caption">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontSize: 12.5, color: 'rgba(255,255,255,0.9)', fontWeight: 600 }}>
              <IconMapPin size={14} style={{ color: '#5EEAD4' }} />
              {currentHero.label} · <span style={{ color: '#99F6E4' }}>{currentHero.tag}</span>
            </span>

            <div className="cine-dots" role="tablist" aria-label="Featured scenes">
              {HERO_SLIDES.map((s, i) => (
                <button
                  key={s.src}
                  type="button"
                  className={i === slide ? 'on' : ''}
                  onClick={() => setSlide(i)}
                  aria-label={`View ${s.label}`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="container" style={{ paddingTop: 26, paddingBottom: 50 }}>
        <div className="stack" style={{ gap: 44 }}>
          {/* ---- 2. Category Pill Strip ---- */}
          <div className="cat-strip" aria-label="Explore categories">
            {CATEGORIES.map(({ label, to, Icon }) => (
              <Link key={label} to={to} className="cat-pill">
                <Icon size={16} style={{ color: 'var(--gold-dark)' }} />
                {label}
              </Link>
            ))}
          </div>

          {/* ---- 3. Flagship Interactive "What's New in HANGOVA" Showcase ---- */}
          <section>
            <div className="section-head">
              <div>
                <span className="badge teal" style={{ marginBottom: 6 }}>What&apos;s New · Complete Ecosystem</span>
                <h2>Everything newly launched in HANGOVA</h2>
                <p>Explore every capability built into one cohesive SaaS travel platform.</p>
              </div>
              <Link to="/pricing" className="btn primary sm">
                View All Plans <IconArrowRight size={14} />
              </Link>
            </div>

            <div className="whats-new-shell">
              <div className="whats-new-tabs" role="tablist" aria-label="HANGOVA features">
                {WHATS_NEW_TABS.map((item) => {
                  const TabIcon = item.Icon
                  const isOn = item.id === activeTab
                  return (
                    <button
                      type="button"
                      role="tab"
                      aria-selected={isOn}
                      key={item.id}
                      className={`whats-new-tab ${isOn ? 'on' : ''}`}
                      onClick={() => setActiveTab(item.id)}
                    >
                      <TabIcon size={16} />
                      <span>{item.label}</span>
                      <span className={`wn-badge ${item.badge === 'NEW' ? 'new' : ''}`}>{item.badge}</span>
                    </button>
                  )
                })}
              </div>

              <div className="whats-new-panel">
                <div style={{ flex: 1, minWidth: 280 }}>
                  <div className="wn-eyebrow">
                    <FeatureIcon size={13} /> {currentFeature.eyebrow}
                  </div>
                  <h3>{currentFeature.title}</h3>
                  <p>{currentFeature.desc}</p>
                  <ul className="wn-list">
                    {currentFeature.bullets.map((b) => (
                      <li key={b}>
                        <IconCheck size={14} style={{ color: 'var(--gold)', flexShrink: 0, marginTop: 2 }} />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="row" style={{ gap: 10, marginTop: 18 }}>
                    <Link to={currentFeature.ctaTo} className="btn primary">
                      {currentFeature.ctaLabel} <IconArrowRight size={15} />
                    </Link>
                    <Link to="/pricing" className="btn">
                      Compare Plans
                    </Link>
                  </div>
                </div>

                <div className="wn-metrics">
                  <div className="wn-metric-card dark">
                    <div className="wn-metric-v">{currentFeature.metricA}</div>
                    <div className="wn-metric-l">{currentFeature.metricALabel}</div>
                  </div>
                  <div className="wn-metric-card teal">
                    <div className="wn-metric-v">{currentFeature.metricB}</div>
                    <div className="wn-metric-l">{currentFeature.metricBLabel}</div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ---- 4. Interactive Travel Finance & Loan Options Band ---- */}
          <section className="finance-band" aria-label="Travel Finance and Loan Options">
            <div className="finance-band-left">
              <span className="mmt-eyebrow" style={{ marginBottom: 12 }}>
                <IconWallet size={12} /> Travel Finance &amp; Loan Options
              </span>
              <h2>Budget smarter with 0% savings plans or flexible travel loans.</h2>
              <p>
                Slide your estimated trip cost to preview a debt-free monthly target, or jump straight
                to <b>Finance</b> to view partner status and manage individual travel loan requests.
                Always kept separate from group expense splitting.
              </p>
              <div className="row" style={{ gap: 10, marginTop: 18, flexWrap: 'wrap' }}>
                <Link to="/loans" className="btn gold">
                  Explore Loan &amp; Finance Options <IconArrowRight size={15} />
                </Link>
                <Link
                  to="/expenses"
                  className="btn"
                  style={{ background: 'rgba(255,255,255,0.08)', color: '#FFFFFF', border: '1px solid rgba(255,255,255,0.22)', boxShadow: 'none' }}
                >
                  Group Expense Split
                </Link>
              </div>
            </div>

            <div className="finance-calc-card">
              <div className="row between" style={{ marginBottom: 8 }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: '#99F6E4', textTransform: 'uppercase', letterSpacing: 0.7 }}>
                  Quick Savings Preview
                </span>
                <span className="badge teal">0% Interest</span>
              </div>
              <div className="row between" style={{ alignItems: 'baseline', marginBottom: 8 }}>
                <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.75)' }}>Estimated trip budget</span>
                <b className="mono" style={{ fontSize: 22, color: '#FFFFFF' }}>{rupees(quickBudget)}</b>
              </div>
              <input
                type="range"
                min="10000"
                max="200000"
                step="2000"
                value={quickBudget}
                onChange={(e) => setQuickBudget(Number(e.target.value))}
                style={{ width: '100%', accentColor: '#14B8A6', marginBottom: 14, background: 'transparent', border: 'none', padding: 0 }}
              />
              <div className="row" style={{ gap: 6, marginBottom: 16, flexWrap: 'wrap' }}>
                {[3, 6, 9, 12].map((m) => (
                  <button
                    key={m}
                    type="button"
                    className="sm"
                    onClick={() => setQuickMonths(m)}
                    style={{
                      background: quickMonths === m ? '#14B8A6' : 'rgba(255,255,255,0.08)',
                      color: quickMonths === m ? '#0B1220' : '#FFFFFF',
                      border: '1px solid rgba(255,255,255,0.16)',
                      boxShadow: 'none',
                    }}
                  >
                    {m} mo
                  </button>
                ))}
              </div>
              <div style={{ padding: '14px 16px', borderRadius: 12, background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(94,234,212,0.28)' }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#5EEAD4', textTransform: 'uppercase', letterSpacing: 0.7 }}>
                  Monthly Self-Funded Goal
                </div>
                <div className="mono" style={{ fontSize: 30, fontWeight: 800, color: '#FFFFFF', marginTop: 2 }}>
                  {rupees(quickMonthly)}
                  <span style={{ fontSize: 13, fontWeight: 500, color: 'rgba(255,255,255,0.68)' }}> / month</span>
                </div>
              </div>
            </div>
          </section>

          {/* ---- 5. Popular Destinations (Real Photography Grid) ---- */}
          <section>
            <div className="section-head">
              <div>
                <h2>Popular across India</h2>
                <p>Handpicked places with live weather, routes and ready-to-edit day plans.</p>
              </div>
              <Link to="/explore" className="btn primary sm">
                Explore All <IconArrowRight size={14} />
              </Link>
            </div>

            <div className="grid c3" style={{ gap: 20 }}>
              {destinations.slice(0, 6).map((d) => {
                const saved = isSaved(`dest:${d.name}`)
                return (
                  <article className="photo-card" key={d.id || d.name}>
                    <div className="photo-card-media">
                      <DestinationPhoto id={d.id} name={d.name} state={d.state} tags={d.tags} alt={d.name} />
                      <button
                        type="button"
                        className={`dest-tile-save ${saved ? 'saved' : ''}`}
                        onClick={() => toggleSaved(`dest:${d.name}`)}
                        aria-label={saved ? `Unsave ${d.name}` : `Save ${d.name}`}
                      >
                        {saved ? <IconHeartFill size={14} /> : <IconHeart size={14} />}
                      </button>
                      <div className="dest-tile-price-pill">
                        From ₹{Math.round(d.avgDailyCostPerPerson || 0).toLocaleString('en-IN')}/day
                      </div>
                    </div>
                    <div className="photo-card-body">
                      <div className="row between" style={{ alignItems: 'baseline', marginBottom: 4 }}>
                        <h3>{d.name}</h3>
                        <span className="muted" style={{ fontSize: 12, fontWeight: 600 }}>
                          {d.idealDays} days
                        </span>
                      </div>
                      <div className="muted" style={{ fontSize: 12.5, marginBottom: 8, fontWeight: 600 }}>
                        {d.state || 'India'}
                      </div>
                      <p style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 14, flex: 1 }}>
                        {d.summary}
                      </p>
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
          </section>

          {/* ---- 6. Unseen India Magazine Spread ---- */}
          <section>
            <div className="section-head">
              <div>
                <h2>Unseen India &amp; Hidden Gems</h2>
                <p>Quiet valleys, living wonders and high-altitude monasteries beyond the crowds.</p>
              </div>
            </div>

            <div className="grid c3" style={{ gap: 20 }}>
              {HIDDEN_GEMS.map((g) => (
                <Link key={g.id} to={g.to} className="feature-story">
                  <img src={g.src} alt={g.name} loading="lazy" />
                  <div className="feature-story-content">
                    <span className="badge gold">{g.tag}</span>
                    <h3>{g.name}</h3>
                    <p>{g.state} · {g.summary}</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>

          {/* ---- 7. Sacred India Strip ---- */}
          <section>
            <div className="section-head">
              <div>
                <h2>Sacred Journeys &amp; Temples</h2>
                <p>Plan respectful pilgrimages with direct links to official temple portals.</p>
              </div>
              <Link to="/sacred" className="btn sm">
                View All Shrines
              </Link>
            </div>

            <div className="rail-grid">
              {SACRED_SPOTS.map((s) => (
                <Link key={s.id} to="/sacred" className="photo-card">
                  <div className="photo-card-media" style={{ aspectRatio: '4 / 3' }}>
                    <img
                      src={s.src}
                      alt={s.name}
                      loading="lazy"
                      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  </div>
                  <div className="photo-card-body" style={{ padding: '12px 14px' }}>
                    <h3 style={{ fontSize: 17 }}>{s.name}</h3>
                    <span className="muted" style={{ fontSize: 12.5 }}>{s.city}</span>
                  </div>
                </Link>
              ))}
            </div>
          </section>

          {/* ---- 8. Final High-Contrast SaaS CTA ---- */}
          <section className="saas-final-cta">
            <div>
              <h2>Ready to plan, finance and travel in one workspace?</h2>
              <p>Start free with AI Trip Studio and 0% savings plans — upgrade to Plus, Family or Host Pro anytime.</p>
            </div>
            <div className="row" style={{ gap: 10, flexWrap: 'wrap' }}>
              <Link to="/plan" className="btn gold">
                Start Planning Free <IconArrowRight size={15} />
              </Link>
              <Link
                to="/pricing"
                className="btn"
                style={{ background: 'rgba(255,255,255,0.1)', color: '#FFFFFF', border: '1px solid rgba(255,255,255,0.28)', boxShadow: 'none' }}
              >
                See Membership Plans
              </Link>
            </div>
          </section>
        </div>
      </div>
    </>
  )
}
