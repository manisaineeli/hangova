import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import { useAuth } from '../auth'
import { useI18n } from '../i18n'
import { getPlan, useSubscriptions } from '../subscriptions'
import ByokPanel from '../components/ByokPanel'
import { ErrorBox, OkBox, StatusBadge, prettyDate, rupees } from '../components/ui'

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

export default function Profile() {
  const { user, refresh } = useAuth()
  const { lang, setLang, languages } = useI18n()
  const { rows: subRows, activeSubscriptionFor } = useSubscriptions()
  const activeSub = activeSubscriptionFor(user?.email)
  const currentPlan = getPlan(activeSub?.planId || 'free')
  const pendingSub = subRows.find(
    (r) => r.userEmail === user?.email && r.status === 'PENDING_APPROVAL',
  )

  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    homeCity: '',
    interests: [],
    defaultDays: 4,
    defaultTravellers: 2,
    defaultBudget: 60000,
  })
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' })
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (user) {
      setForm({
        fullName: user.fullName || '',
        phone: user.phone || '',
        homeCity: user.homeCity || '',
        interests: user.interests || [],
        defaultDays: user.defaultDays ?? 4,
        defaultTravellers: user.defaultTravellers ?? 2,
        defaultBudget: user.defaultBudget ?? 60000,
      })
    }
  }, [user])

  const toggle = (i) =>
    setForm((f) => ({
      ...f,
      interests: f.interests.includes(i) ? f.interests.filter((x) => x !== i) : [...f.interests, i],
    }))

  async function save(e) {
    e.preventDefault()
    setError('')
    setMessage('')
    setBusy(true)
    try {
      await api.updateMe({
        fullName: form.fullName.trim(),
        phone: form.phone.trim() || null,
        homeCity: form.homeCity.trim() || null,
        interests: form.interests,
        defaultDays: Number(form.defaultDays),
        defaultTravellers: Number(form.defaultTravellers),
        defaultBudget: Number(form.defaultBudget),
      })
      await refresh()
      setMessage('Profile saved. Your planner now uses these defaults.')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function changePassword(e) {
    e.preventDefault()
    setError('')
    setMessage('')
    try {
      await api.put('/users/me/password', passwords)
      setPasswords({ currentPassword: '', newPassword: '' })
      setMessage('Password updated.')
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <>
      <div className="inner-hero">
        <div className="row" style={{ gap: 14, position: 'relative', zIndex: 2 }}>
          <div
            className="avatar"
            style={{ width: 52, height: 52, fontSize: 19, border: '2px solid rgba(255,255,255,0.4)' }}
          >
            {(user?.fullName || 'H')
              .split(' ')
              .filter(Boolean)
              .slice(0, 2)
              .map((p) => p[0]?.toUpperCase())
              .join('')}
          </div>
          <div>
            <h1>{user?.fullName || 'Your Profile'}</h1>
            <p>
              {user?.email} · Travel preferences here power every AI itinerary &amp; search default.
            </p>
          </div>
        </div>
      </div>

      <ErrorBox error={error} onClose={() => setError('')} />
      <OkBox message={message} onClose={() => setMessage('')} />

      <div className="grid hero" style={{ alignItems: 'start' }}>
        <form className="card" onSubmit={save}>
          <h3>Details</h3>
          <div className="grid c2" style={{ gap: 12 }}>
            <label className="field">
              <span>Full name</span>
              <input
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                required
              />
            </label>
            <label className="field">
              <span>Phone</span>
              <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </label>
          </div>

          <div className="grid c2" style={{ gap: 12 }}>
            <label className="field">
              <span>Email</span>
              <input value={user?.email || ''} disabled />
              <div className="hint">Email cannot be changed here.</div>
            </label>
            <label className="field">
              <span>Home city</span>
              <input
                value={form.homeCity}
                onChange={(e) => setForm({ ...form, homeCity: e.target.value })}
                placeholder="Optional"
              />
            </label>
          </div>

          <label className="field">
            <span>Interests</span>
            <div className="chips">
              {INTERESTS.map((i) => (
                <button
                  type="button"
                  key={i}
                  className={`chip ${form.interests.includes(i) ? 'on' : ''}`}
                  onClick={() => toggle(i)}
                >
                  {i}
                </button>
              ))}
            </div>
          </label>

          <div className="grid c3" style={{ gap: 12 }}>
            <label className="field">
              <span>Default days</span>
              <input
                type="number"
                min="1"
                max="30"
                value={form.defaultDays}
                onChange={(e) => setForm({ ...form, defaultDays: e.target.value })}
              />
            </label>
            <label className="field">
              <span>Default travellers</span>
              <input
                type="number"
                min="1"
                max="20"
                value={form.defaultTravellers}
                onChange={(e) => setForm({ ...form, defaultTravellers: e.target.value })}
              />
            </label>
            <label className="field">
              <span>Default budget (Rs)</span>
              <input
                type="number"
                min="0"
                step="1000"
                value={form.defaultBudget}
                onChange={(e) => setForm({ ...form, defaultBudget: e.target.value })}
              />
            </label>
          </div>

          <button className="primary" disabled={busy}>
            {busy ? (
              <>
                <span className="spin" /> Saving
              </>
            ) : (
              'Save profile'
            )}
          </button>
        </form>

        <div className="stack">
          <div className="card" style={{ borderColor: currentPlan.highlight ? '#0D9488' : undefined }}>
            <div className="row between" style={{ marginBottom: 8 }}>
              <h3 style={{ margin: 0 }}>Subscription Plan</h3>
              <StatusBadge status="ACTIVE" />
            </div>
            <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--navy)', marginBottom: 2 }}>
              {currentPlan.name}
            </div>
            <p style={{ fontSize: 12.5, color: 'var(--muted)', margin: '0 0 10px' }}>
              {activeSub
                ? `${rupees(activeSub.amount)} / ${activeSub.billingCycle === 'yearly' ? 'yr' : 'mo'} · active membership`
                : 'Default free tier · upgrade anytime for exports & family seats.'}
            </p>
            {pendingSub && (
              <div className="alert info" style={{ padding: '8px 10px', fontSize: 12, marginBottom: 10 }}>
                Upgrade to <b>{pendingSub.planName}</b> ({pendingSub.id}) is awaiting Admin approval.
              </div>
            )}
            <Link to="/pricing" className="btn primary sm block">
              {currentPlan.id === 'free' ? 'View Plans & Upgrade' : 'Manage Subscription'}
            </Link>
          </div>

          <div className="card">
            <h3>Language</h3>
            <p style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 10 }}>
              Choose your preferred display language across navigation and key screens.
            </p>
            <div className="chips">
              {languages.map((l) => (
                <button
                  type="button"
                  key={l.code}
                  className={`chip ${lang === l.code ? 'on' : ''}`}
                  onClick={() => setLang(l.code)}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>

          <form className="card" onSubmit={changePassword}>
            <h3>Password</h3>
            <label className="field">
              <span>Current password</span>
              <input
                type="password"
                value={passwords.currentPassword}
                onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
                required
              />
            </label>
            <label className="field">
              <span>New password</span>
              <input
                type="password"
                value={passwords.newPassword}
                onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
                minLength={6}
                required
              />
              <div className="hint">At least 6 characters.</div>
            </label>
            <button>Update password</button>
          </form>

          <div className="card">
            <h3>Account</h3>
            <div className="kv">
              <span>Role</span>
              <b style={{ fontFamily: 'var(--sans)' }}>
                {user?.role === 'ADMIN' ? 'Administrator' : 'Traveller'}
              </b>
            </div>
            <div className="kv">
              <span>Member since</span>
              <b style={{ fontFamily: 'var(--sans)' }}>{prettyDate(user?.createdAt)}</b>
            </div>
            {user?.lastLoginAt && (
              <div className="kv">
                <span>Last sign-in</span>
                <b style={{ fontFamily: 'var(--sans)' }}>{prettyDate(user.lastLoginAt)}</b>
              </div>
            )}
            <div className="kv">
              <span>Travel loan eligible</span>
              <b style={{ fontFamily: 'var(--sans)' }}>{user?.loanEligible ? 'Yes' : 'Not yet'}</b>
            </div>
            <div className="hint" style={{ marginTop: 12 }}>
              HANGOVA is not a lender. Visit Travel Finance for the savings-first planner and
              external partner status.
            </div>
          </div>
        </div>
      </div>

      <div style={{ marginTop: 22 }}>
        <ByokPanel compact={false} />
      </div>
    </>
  )
}
