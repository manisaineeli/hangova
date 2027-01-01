import { useEffect, useState } from 'react'
import { useAuth } from '../auth'
import PaletteSwitcher from '../components/PaletteSwitcher'
import {
  IconCheck,
  IconMapPin,
  IconRoute,
  IconShield,
  IconSparkles,
  IconTemple,
  IconUsers,
  IconWallet,
} from '../components/Icons'

const INTERESTS = [
  'Pilgrimage',
  'Heritage',
  'Beaches',
  'Mountains',
  'Food',
  'Wildlife',
  'Adventure',
  'Culture',
  'Shopping',
  'Relaxation',
]

const SCENES = [
  { id: 'munnar', short: 'Munnar', label: 'Munnar Tea Hills', region: 'Kerala', tag: 'Nature', src: '/images/munnar.jpg' },
  { id: 'varanasi', short: 'Varanasi', label: 'Varanasi Ghats', region: 'Uttar Pradesh', tag: 'Sacred', src: '/images/varanasi.jpg' },
  { id: 'hampi', short: 'Hampi', label: 'Virupaksha Temple', region: 'Hampi, Karnataka', tag: 'Heritage', src: '/images/hampi.jpg' },
  { id: 'spiti', short: 'Spiti', label: 'Key Monastery', region: 'Spiti Valley', tag: 'Unseen', src: '/images/spiti.jpg' },
  { id: 'kedarnath', short: 'Kedarnath', label: 'Kedarnath Temple', region: 'Uttarakhand', tag: 'Pilgrimage', src: '/images/kedarnath.jpg' },
  { id: 'jaipur', short: 'Jaipur', label: 'Hawa Mahal', region: 'Jaipur, Rajasthan', tag: 'Royal', src: '/images/jaipur.jpg' },
]

export default function Login() {
  const { login, register } = useAuth()
  const [mode, setMode] = useState('signin')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [sceneIdx, setSceneIdx] = useState(0)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [homeCity, setHomeCity] = useState('')
  const [days, setDays] = useState(4)
  const [budget, setBudget] = useState(60000)
  const [travellers, setTravellers] = useState(2)
  const [interests, setInterests] = useState(['Pilgrimage', 'Heritage'])

  useEffect(() => {
    const id = setInterval(() => {
      setSceneIdx((i) => (i + 1) % SCENES.length)
    }, 6500)
    return () => clearInterval(id)
  }, [])

  const scene = SCENES[sceneIdx]

  const toggleInterest = (i) =>
    setInterests((prev) => (prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i]))

  async function submit(e) {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      if (mode === 'signin') {
        await login(email.trim(), password)
      } else {
        await register({
          fullName: fullName.trim(),
          email: email.trim(),
          password,
          phone: phone.trim() || null,
          homeCity: homeCity.trim() || null,
          interests,
          defaultDays: days,
          defaultBudget: budget,
          defaultTravellers: travellers,
        })
      }
    } catch (err) {
      setError(err.message || 'Something went wrong')
    } finally {
      setBusy(false)
    }
  }

  function fillQuick(which) {
    setMode('signin')
    setError('')
    if (which === 'admin') {
      setEmail('admin@hangova.ai')
      setPassword('admin123')
    } else {
      setEmail('demo@hangova.ai')
      setPassword('demo123')
    }
  }

  return (
    <div className="real-auth-page">
      {/* Full-bleed crisp 2560px real photography background */}
      <div className="real-auth-bg" aria-hidden="true">
        {SCENES.map((s, i) => (
          <img
            key={s.id}
            src={s.src}
            alt=""
            className="real-auth-bg-img"
            style={{
              opacity: i === sceneIdx ? 1 : 0,
              transform: i === sceneIdx ? 'scale(1.03)' : 'scale(1.08)',
            }}
          />
        ))}
        <div className="real-auth-scrim" />
      </div>

      {/* Top minimal bar with brand + live Theme switcher */}
      <div className="real-auth-topbar">
        <div className="row" style={{ gap: 11 }}>
          <span className="brand-mark" style={{ width: 38, height: 38, fontSize: 18, fontFamily: 'var(--sans)', fontWeight: 800 }}>
            H
          </span>
          <div>
            <div style={{ fontFamily: 'var(--sans)', fontWeight: 800, letterSpacing: '1.3px', fontSize: 19, lineHeight: 1, color: '#FFFFFF' }}>
              HAN<span style={{ color: '#5EEAD4' }}>GO</span>VA
            </div>
            <div style={{ fontSize: 9.5, letterSpacing: 1.1, textTransform: 'uppercase', color: 'rgba(255,255,255,0.78)', fontWeight: 700, marginTop: 2 }}>
              Belong Somewhere
            </div>
          </div>
        </div>
        <PaletteSwitcher />
      </div>

      {/* Centered editorial grid */}
      <div className="real-auth-grid">
        {/* Left — Real destination story overlay */}
        <div className="real-auth-story">
          <div className="real-auth-loc">
            <IconMapPin size={14} style={{ color: '#5EEAD4' }} />
            <span>{scene.label} · {scene.region}</span>
            <span className="real-auth-tag">{scene.tag}</span>
          </div>

          <h1>
            Discover unseen places.
            <br />
            Explore them together.
          </h1>
          <p className="real-auth-lead">
            Create travel communities, research unfamiliar towns with live local data, plan
            realistic AI itineraries, split group expenses and track travel finance — in one calm workspace.
          </p>

          <div className="real-auth-features">
            <div className="real-auth-feat">
              <IconUsers size={16} />
              <div><b>Communities</b><span>Join &amp; vote on trips</span></div>
            </div>
            <div className="real-auth-feat">
              <IconSparkles size={16} />
              <div><b>AI Trip Studio</b><span>Live weather &amp; budgets</span></div>
            </div>
            <div className="real-auth-feat">
              <IconTemple size={16} />
              <div><b>Sacred Portals</b><span>Verified official links</span></div>
            </div>
            <div className="real-auth-feat">
              <IconWallet size={16} />
              <div><b>Travel Finance</b><span>Savings &amp; loan directory</span></div>
            </div>
          </div>

          {/* Clickable real destination scene switcher */}
          <div className="real-auth-scenes" role="tablist" aria-label="Featured travel photography">
            {SCENES.map((s, i) => (
              <button
                type="button"
                role="tab"
                aria-selected={i === sceneIdx}
                key={s.id}
                className={`real-auth-scene-pill ${i === sceneIdx ? 'on' : ''}`}
                onClick={() => setSceneIdx(i)}
              >
                <img src={s.src} alt="" />
                <span>{s.short}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Right — Crisp calm soft-pearl / adaptive-theme Sign-In card */}
        <div className="real-auth-card">
          <div className="row between" style={{ marginBottom: 6 }}>
            <h2 style={{ fontSize: 27, margin: 0, color: 'var(--text)' }}>
              {mode === 'signin' ? 'Welcome back' : 'Create your account'}
            </h2>
            <IconRoute size={20} style={{ color: 'var(--gold-dark)' }} />
          </div>
          <p style={{ fontSize: 13.5, color: 'var(--muted)', margin: '0 0 18px' }}>
            {mode === 'signin'
              ? 'Sign in to access your communities, itineraries, bookings and travel finance.'
              : 'Personalise your travel defaults for calmer, smarter group planning.'}
          </p>

          <div className="auth-tabs">
            <button
              type="button"
              className={mode === 'signin' ? 'on' : ''}
              onClick={() => {
                setMode('signin')
                setError('')
              }}
            >
              Sign in
            </button>
            <button
              type="button"
              className={mode === 'signup' ? 'on' : ''}
              onClick={() => {
                setMode('signup')
                setError('')
              }}
            >
              Create account
            </button>
          </div>

          {error && <div className="alert error">{error}</div>}

          <form onSubmit={submit}>
            {mode === 'signup' && (
              <label className="field">
                <span>Full name</span>
                <input
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Aarav Sharma"
                  required
                />
              </label>
            )}

            <label className="field">
              <span>Email address</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                autoComplete="email"
              />
            </label>

            <label className="field">
              <span>Password</span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === 'signup' ? 'At least 6 characters' : 'Enter your password'}
                required
                minLength={mode === 'signup' ? 6 : undefined}
                autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
              />
            </label>

            {mode === 'signup' && (
              <>
                <div className="grid c2" style={{ gap: 10 }}>
                  <label className="field">
                    <span>Phone</span>
                    <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Optional" />
                  </label>
                  <label className="field">
                    <span>Home city</span>
                    <input value={homeCity} onChange={(e) => setHomeCity(e.target.value)} placeholder="e.g. Hyderabad" />
                  </label>
                </div>

                <label className="field">
                  <span>Travel interests</span>
                  <div className="chips">
                    {INTERESTS.map((i) => (
                      <button
                        type="button"
                        key={i}
                        className={`chip ${interests.includes(i) ? 'on' : ''}`}
                        onClick={() => toggleInterest(i)}
                      >
                        {i}
                      </button>
                    ))}
                  </div>
                </label>

                <div className="grid c3" style={{ gap: 10 }}>
                  <label className="field">
                    <span>Days</span>
                    <input type="number" min="1" max="30" value={days} onChange={(e) => setDays(Number(e.target.value))} />
                  </label>
                  <label className="field">
                    <span>Travellers</span>
                    <input type="number" min="1" max="20" value={travellers} onChange={(e) => setTravellers(Number(e.target.value))} />
                  </label>
                  <label className="field">
                    <span>Budget (₹)</span>
                    <input type="number" min="0" step="1000" value={budget} onChange={(e) => setBudget(Number(e.target.value))} />
                  </label>
                </div>
              </>
            )}

            <button className="primary block" disabled={busy} style={{ padding: '12px 18px', fontSize: 14, marginTop: 4 }}>
              {busy ? (
                <>
                  <span className="spin" style={{ borderTopColor: '#5EEAD4', borderColor: 'rgba(244,248,247,0.3)' }} /> Signing in…
                </>
              ) : mode === 'signin' ? (
                'Sign in to HANGOVA'
              ) : (
                'Create Account'
              )}
            </button>
          </form>

          <div style={{ marginTop: 18, paddingTop: 14, borderTop: '1px solid var(--line)' }}>
            <div className="row between" style={{ marginBottom: 6 }}>
              <span style={{ fontSize: 10.5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.7, color: 'var(--muted)' }}>
                Quick Test Access (Local Only)
              </span>
              <span className="badge teal"><IconShield size={10} /> Private</span>
            </div>
            <div className="demo-grid">
              <button type="button" className="demo-card" onClick={() => fillQuick('traveller')}>
                <b>Traveller</b>
                <span>demo@hangova.ai</span>
              </button>
              <button type="button" className="demo-card" onClick={() => fillQuick('admin')}>
                <b>Admin / Nominee</b>
                <span>admin@hangova.ai</span>
              </button>
            </div>
            <div className="hint" style={{ marginTop: 8 }}>
              <IconCheck size={12} style={{ verticalAlign: -2 }} /> Remove seeded accounts before any public deployment.
            </div>
          </div>
        </div>
      </div>

      <div className="real-auth-foot">
        HANGOVA · Don&apos;t just travel. Belong somewhere.
      </div>
    </div>
  )
}
