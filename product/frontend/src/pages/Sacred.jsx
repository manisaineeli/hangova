import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import DestinationPhoto from '../components/DestinationPhoto'
import { useSavedItems } from '../saved'
import {
  IconAccessibility,
  IconExternalLink,
  IconHeart,
  IconHeartFill,
  IconInfo,
  IconMapPin,
  IconSearch,
  IconSparkles,
  IconTemple,
  IconX,
} from '../components/Icons'

/**
 * Curated Phase 1 seed directory for HanGOvaa Sacred.
 * STRICT RULE (Blueprint Section 5.3): No invented opening hours, darshan slots,
 * ticket prices or festival dates. Official links and source verification dates
 * are explicitly flagged for re-verification before publication.
 */
const TEMPLES = [
  {
    id: 'kashi-vishwanath',
    name: 'Kashi Vishwanath Temple',
    city: 'Varanasi',
    state: 'Uttar Pradesh',
    tradition: 'Shaiva',
    circuit: 'Jyotirlinga',
    accessible: true,
    tags: ['Pilgrimage', 'Heritage'],
    summary: 'One of the twelve revered Jyotirlingas on the western bank of the Ganga in historic Varanasi.',
    officialUrl: 'https://shrikashivishwanath.org',
    facilities: 'Cloakroom, corridor access, wheelchairs reported via official portal',
    notes: 'Verify darshan/aarti booking windows, dress guidelines and ID requirements on the official portal.',
  },
  {
    id: 'tirumala-tirupati',
    name: 'Sri Venkateswara Swamy Temple',
    city: 'Tirupati',
    state: 'Andhra Pradesh',
    tradition: 'Vaishnava',
    circuit: 'Major Peetham',
    accessible: true,
    tags: ['Pilgrimage', 'Culture'],
    summary: 'Hilltop temple complex in the Seshachalam range attracting pilgrims from across India and abroad.',
    officialUrl: 'https://ttdevasthanams.ap.gov.in',
    facilities: 'Pilgrim complexes, special assistance lanes (verify rules directly)',
    notes: 'Seva & darshan slots are managed solely through the official TTD portal. Do not trust third-party slot claims.',
  },
  {
    id: 'kedarnath',
    name: 'Kedarnath Temple',
    city: 'Rudraprayag',
    state: 'Uttarakhand',
    tradition: 'Shaiva',
    circuit: 'Char Dham',
    accessible: false,
    tags: ['Mountains', 'Pilgrimage'],
    summary: 'High-altitude Himalayan Jyotirlinga temple reachable via trek or authorized regional services during open season.',
    officialUrl: 'https://badrinath-kedarnath.gov.in',
    facilities: 'Seasonal opening; weather-dependent trail & registration requirements',
    notes: 'Always verify official opening/closing dates, registration portals and road/weather advisories for the current year.',
  },
  {
    id: 'meenakshi-amman',
    name: 'Meenakshi Amman Temple',
    city: 'Madurai',
    state: 'Tamil Nadu',
    tradition: 'Shakta & Shaiva',
    circuit: 'Dravidian Heritage',
    accessible: true,
    tags: ['Heritage', 'Culture'],
    summary: 'Iconic Dravidian architectural landmark known for its towering sculpted gopurams and sacred tank.',
    officialUrl: 'https://maduraimeenakshi.hrce.tn.gov.in',
    facilities: 'Footwear deposit, guided heritage context, wheelchair pathways vary by gate',
    notes: 'Check HR&CE Tamil Nadu official portal for current entry hours, photography policies and festival schedules.',
  },
  {
    id: 'jagannath-puri',
    name: 'Shree Jagannath Temple',
    city: 'Puri',
    state: 'Odisha',
    tradition: 'Vaishnava',
    circuit: 'Char Dham',
    accessible: true,
    tags: ['Beaches', 'Pilgrimage'],
    summary: 'Coastal temple of the four cardinal Char Dham shrines, renowned for its living cultural traditions.',
    officialUrl: 'https://shreejagannatha.in',
    facilities: 'Information centres and regulated entry corridors around the complex',
    notes: 'Entry norms, mobile/electronics restrictions and Rath Yatra dates change annually — verify officially.',
  },
  {
    id: 'virupaksha-hampi',
    name: 'Virupaksha Temple',
    city: 'Hampi',
    state: 'Karnataka',
    tradition: 'Shaiva',
    circuit: 'Heritage Sacred',
    accessible: true,
    tags: ['Heritage', 'Pilgrimage'],
    summary: 'Historic active temple anchoring the UNESCO World Heritage ruins of the Vijayanagara Empire.',
    officialUrl: 'https://karnatakatourism.org',
    facilities: 'Courtyard level access, nearby museum and curated heritage trail',
    notes: 'Confirm seasonal heat advisories, festival dates and ASI monument regulations before travelling.',
  },
  {
    id: 'somnath',
    name: 'Somnath Jyotirlinga Temple',
    city: 'Veraval',
    state: 'Gujarat',
    tradition: 'Shaiva',
    circuit: 'Jyotirlinga',
    accessible: true,
    tags: ['Beaches', 'Heritage'],
    summary: 'Revered Arabian Sea shoreline temple considered the first among the twelve Jyotirlingas.',
    officialUrl: 'https://somnath.org',
    facilities: 'Battery carts/accessibility support and coastal promenade reported by trust',
    notes: 'Verify aarti timings, light-show schedule and guest house rules directly with the trust website.',
  },
  {
    id: 'rishikesh-ganga',
    name: 'Triveni Ghat & Nilkanth Circuit',
    city: 'Rishikesh',
    state: 'Uttarakhand',
    tradition: 'Sacred River & Shaiva',
    circuit: 'Himalayan Gateway',
    accessible: true,
    tags: ['Mountains', 'Pilgrimage'],
    summary: 'Spiritual riverfront gateway linking Ganga ghats, suspension bridges, ashrams and forest hill shrines.',
    officialUrl: 'https://uttarakhandtourism.gov.in',
    facilities: 'Mixed terrain — riverfront ghats mostly paved; hilltop shrines require mountain travel',
    notes: 'Verify monsoon river advisories, evening aarti timings and local transport conditions before planning.',
  },
]

const TRADITIONS = ['All', 'Shaiva', 'Vaishnava', 'Shakta & Shaiva', 'Sacred River & Shaiva']
const CIRCUITS = ['All', 'Jyotirlinga', 'Char Dham', 'Dravidian Heritage', 'Heritage Sacred', 'Major Peetham', 'Himalayan Gateway']

export default function Sacred() {
  const { isSaved, toggleSaved } = useSavedItems()
  const [query, setQuery] = useState('')
  const [tradition, setTradition] = useState('All')
  const [circuit, setCircuit] = useState('All')
  const [accessibleOnly, setAccessibleOnly] = useState(false)
  const [selected, setSelected] = useState(null)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return TEMPLES.filter((t) => {
      if (tradition !== 'All' && t.tradition !== tradition) return false
      if (circuit !== 'All' && t.circuit !== circuit) return false
      if (accessibleOnly && !t.accessible) return false
      if (q) {
        return `${t.name} ${t.city} ${t.state} ${t.circuit} ${t.summary}`.toLowerCase().includes(q)
      }
      return true
    })
  }, [query, tradition, circuit, accessibleOnly])

  return (
    <>
      <div className="inner-hero">
        <div className="row between" style={{ position: 'relative', zIndex: 2, alignItems: 'flex-end' }}>
          <div>
            <h1>Sacred India &amp; Pilgrimage</h1>
            <p>
              Discover revered temples and heritage circuits with calm planning tools and direct
              links to official temple portals.
            </p>
          </div>
          <Link to="/plan?destination=Varanasi" className="btn gold">
            <IconSparkles size={15} /> Plan a Pilgrimage
          </Link>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="grid c3" style={{ gap: 14, alignItems: 'end' }}>
          <label className="field" style={{ margin: 0 }}>
            <span>
              <IconSearch size={11} style={{ verticalAlign: -2 }} /> Search temple, city or state
            </span>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. Varanasi, Jyotirlinga, Tamil Nadu…"
            />
          </label>
          <label className="field" style={{ margin: 0 }}>
            <span>Circuit</span>
            <select value={circuit} onChange={(e) => setCircuit(e.target.value)}>
              {CIRCUITS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <label className="filter-check" style={{ paddingBottom: 10 }}>
            <input
              type="checkbox"
              checked={accessibleOnly}
              onChange={(e) => setAccessibleOnly(e.target.checked)}
            />
            <IconAccessibility size={15} /> Highlight accessible-reported shrines
          </label>
        </div>

        <div className="chips" style={{ marginTop: 14 }}>
          {TRADITIONS.map((tr) => (
            <button
              type="button"
              key={tr}
              className={`chip ${tradition === tr ? 'on' : ''}`}
              onClick={() => setTradition(tr)}
            >
              {tr}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      <div className="row between" style={{ marginBottom: 14 }}>
        <h2 style={{ fontSize: 22 }}>
          {filtered.length} Sacred Destination{filtered.length === 1 ? '' : 's'}
        </h2>
        <span className="muted" style={{ fontSize: 12.5 }}>
          Saved locally in browser until CMS database sync (Phase 1 milestone)
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className="card">
          <div className="empty">
            <div className="em">
              <IconTemple size={26} />
            </div>
            <h2>No shrines match those filters</h2>
            <p>Try resetting your search or selecting another pilgrimage circuit.</p>
            <button
              className="btn"
              onClick={() => {
                setQuery('')
                setTradition('All')
                setCircuit('All')
                setAccessibleOnly(false)
              }}
            >
              Reset filters
            </button>
          </div>
        </div>
      ) : (
        <div className="grid c3">
          {filtered.map((t) => {
            const saved = isSaved(`temple:${t.id}`)
            return (
              <article className="dest-tile" key={t.id}>
                <div className="dest-tile-art">
                  <DestinationPhoto id={t.id} name={t.city} state={t.state} tags={t.tags} alt={t.name} />
                  <div className="dest-tile-scrim" />
                  <button
                    type="button"
                    className={`dest-tile-save ${saved ? 'saved' : ''}`}
                    onClick={() => toggleSaved(`temple:${t.id}`)}
                    aria-label={saved ? `Remove ${t.name} from saved` : `Save ${t.name}`}
                    title={saved ? 'Saved locally' : 'Save place'}
                  >
                    {saved ? <IconHeartFill size={14} /> : <IconHeart size={14} />}
                  </button>
                  <div className="dest-tile-price-pill">{t.circuit}</div>
                  <div className="dest-tile-title">
                    <b>{t.name}</b>
                    <span>
                      <IconMapPin size={11} style={{ verticalAlign: -1 }} /> {t.city}, {t.state}
                    </span>
                  </div>
                </div>

                <div className="dest-tile-body">
                  <div className="row" style={{ gap: 6, marginBottom: 8 }}>
                    <span className="badge gold">Official Link</span>
                    <span className="badge grey">{t.tradition}</span>
                    {t.accessible && <span className="badge teal">Accessibility Noted</span>}
                  </div>
                  <p style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 14, flex: 1 }}>
                    {t.summary}
                  </p>
                  <div className="row" style={{ gap: 8 }}>
                    <button
                      type="button"
                      className="primary sm"
                      style={{ flex: 1 }}
                      onClick={() => setSelected(t)}
                    >
                      View Details
                    </button>
                    <Link
                      className="btn sm"
                      style={{ flex: 1 }}
                      to={`/plan?destination=${encodeURIComponent(t.city)}&days=3`}
                    >
                      Plan Visit
                    </Link>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}

      {/* Detail Modal */}
      {selected && (
        <div className="modal-backdrop" onClick={() => setSelected(null)} role="dialog" aria-modal="true" aria-label={selected.name}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ position: 'relative', height: 210 }}>
              <DestinationPhoto id={selected.id} name={selected.city} state={selected.state} tags={selected.tags} alt={selected.name} />
              <div className="dest-tile-scrim" />
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close details"
                style={{
                  position: 'absolute',
                  top: 14,
                  right: 14,
                  width: 34,
                  height: 34,
                  padding: 0,
                  borderRadius: '50%',
                  background: 'rgba(16,28,39,0.78)',
                  color: '#FAF8F3',
                  border: '1px solid rgba(255,255,255,0.28)',
                  boxShadow: 'none',
                }}
              >
                <IconX size={16} />
              </button>
              <div style={{ position: 'absolute', left: 22, right: 22, bottom: 16, color: '#FAF8F3' }}>
                <div className="row" style={{ gap: 6, marginBottom: 6 }}>
                  <span className="badge gold">{selected.circuit}</span>
                  <span className="badge teal">Curated Seed Record</span>
                </div>
                <h2 style={{ color: '#FAF8F3', fontSize: 28, margin: 0 }}>{selected.name}</h2>
                <div style={{ fontSize: 13, color: 'rgba(244,240,232,0.88)', marginTop: 2 }}>
                  {selected.city}, {selected.state} · {selected.tradition}
                </div>
              </div>
            </div>

            <div style={{ padding: 24 }}>
              <p style={{ fontSize: 14.5 }}>{selected.summary}</p>

              <div className="kv">
                <span>Reported facilities</span>
                <b style={{ fontFamily: 'var(--sans)', fontWeight: 600, textAlign: 'right', maxWidth: '58%' }}>
                  {selected.facilities}
                </b>
              </div>
              <div className="kv">
                <span>Darshan &amp; timings</span>
                <b style={{ fontFamily: 'var(--sans)', fontWeight: 600, color: 'var(--amber)' }}>
                  Verify on official portal
                </b>
              </div>
              <div className="kv">
                <span>Verification status</span>
                <span className="badge gold">Pending Admin CMS Review</span>
              </div>

              <div className="truth-banner" style={{ marginTop: 16 }}>
                <IconInfo size={16} style={{ flexShrink: 0 }} />
                <span>{selected.notes}</span>
              </div>

              <div className="row" style={{ marginTop: 16 }}>
                <a
                  href={selected.officialUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn primary"
                >
                  Official Portal <IconExternalLink size={14} />
                </a>
                <Link
                  to={`/plan?destination=${encodeURIComponent(selected.city)}&days=3`}
                  className="btn"
                >
                  <IconSparkles size={14} /> Plan with AI
                </Link>
                <Link
                  to={`/book?destination=${encodeURIComponent(selected.city)}`}
                  className="btn ghost"
                >
                  Browse Stays
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
