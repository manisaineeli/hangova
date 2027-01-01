import { useEffect, useState } from 'react'
import { useAuth } from '../auth'
import { useToast } from '../components/Toast'
import { Bar } from '../components/ui'
import { IconCheck, IconShield, IconSparkles } from '../components/Icons'

const KEY = 'hangova.quests.done'

const QUESTS = [
  { id: 'q1', category: 'Heritage', title: 'Walk a Historic Old Quarter', pts: 50, desc: 'Explore a public heritage street at your own pace and note one architectural detail.' },
  { id: 'q2', category: 'Hidden Gem', title: 'Visit an Off-Peak Local Spot', pts: 60, desc: 'Discover a quiet public café, viewpoint or craft market recommended by locals.' },
  { id: 'q3', category: 'Nature', title: 'Catch a Sunrise or Sunset View', pts: 40, desc: 'Spend 20 quiet minutes at a safe, public lake, hill overlook or beach shoreline.' },
  { id: 'q4', category: 'Local Food', title: 'Try One Regional Dish', pts: 40, desc: 'Taste a traditional dish prepared by a local eatery and log a note in your Journal.' },
  { id: 'q5', category: 'Photography', title: 'Respectful Framing Story', pts: 50, desc: 'Capture three travel photos respecting local guidelines and people’s privacy.' },
  { id: 'q6', category: 'Community', title: 'Plan a Group-Friendly Itinerary', pts: 70, desc: 'Build a shared trip plan in Trip Studio with clear budget and accessibility notes.' },
  { id: 'q7', category: 'Heritage', title: 'Learn One Sacred Tradition', pts: 50, desc: 'Read an official shrine/heritage portal guide before visiting a cultural landmark.' },
  { id: 'q8', category: 'Nature', title: 'Zero-Plastic Travel Day', pts: 60, desc: 'Carry a reusable bottle and bag for an entire day of sightseeing.' },
]

function tierFor(points) {
  if (points >= 300) return 'Pathfinder'
  if (points >= 180) return 'Trailblazer'
  if (points >= 90) return 'Wayfarer'
  return 'New Explorer'
}

export default function Quests() {
  const { user } = useAuth()
  const toast = useToast()
  const [done, setDone] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || '[]')
      return Array.isArray(saved) ? saved : []
    } catch {
      return []
    }
  })

  useEffect(() => {
    const email = encodeURIComponent(user?.email || '')
    if (!email) return
    fetch(`/api/community/quests?email=${email}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d && Array.isArray(d.done)) {
          setDone(d.done)
          localStorage.setItem(KEY, JSON.stringify(d.done))
        }
      })
      .catch(() => {})
  }, [user?.email])

  function toggle(q) {
    setDone((prev) => {
      const exists = prev.includes(q.id)
      const next = exists ? prev.filter((x) => x !== q.id) : [...prev, q.id]
      localStorage.setItem(KEY, JSON.stringify(next))
      if (!exists) toast.push(`Completed "${q.title}" (+${q.pts} pts)`, 'ok')
      return next
    })
    fetch('/api/community/quests/toggle', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: user?.email || 'demo@hangova.ai', questId: q.id }),
    }).catch(() => {})
  }

  const maxPts = QUESTS.reduce((s, q) => s + q.pts, 0)
  const earned = QUESTS.filter((q) => done.includes(q.id)).reduce((s, q) => s + q.pts, 0)

  return (
    <>
      <div className="inner-hero">
        <span className="mmt-eyebrow" style={{ marginBottom: 8 }}>
          <IconSparkles size={12} /> Optional Exploration Quests
        </span>
        <h1>Discover More at Your Own Pace</h1>
        <p>
          Optional, safe challenges celebrating heritage, nature, local food and thoughtful travel —
          strictly no pressure and never encouraging restricted or unsafe places.
        </p>
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <div className="row between" style={{ marginBottom: 6 }}>
          <div>
            <h3>Personal Explorer Tier</h3>
            <h2 style={{ fontSize: 28, margin: 0 }}>{tierFor(earned)}</h2>
          </div>
          <div className="right">
            <div className="mono" style={{ fontSize: 26, fontWeight: 800, color: 'var(--sage-dark)' }}>
              {earned} / {maxPts} pts
            </div>
            <div className="muted" style={{ fontSize: 12 }}>
              {done.length} of {QUESTS.length} optional quests completed
            </div>
          </div>
        </div>
        <Bar value={earned} max={maxPts} />
      </div>

      <div className="truth-banner">
        <IconShield size={18} style={{ flexShrink: 0 }} />
        <span>
          <b>Safety first:</b> Quests are 100% optional and saved locally in your browser. Always
          follow local laws, posted guidelines and posted opening hours — never enter restricted zones.
        </span>
      </div>

      <div className="grid c2">
        {QUESTS.map((q) => {
          const isDone = done.includes(q.id)
          return (
            <div
              key={q.id}
              className="card"
              style={{
                borderColor: isDone ? 'var(--sage)' : undefined,
                background: isDone ? 'var(--sage-soft)' : undefined,
              }}
            >
              <div className="row between" style={{ alignItems: 'flex-start', marginBottom: 8 }}>
                <div className="row" style={{ gap: 6 }}>
                  <span className="badge gold">{q.category}</span>
                  <span className="badge sky">+{q.pts} pts</span>
                </div>
                <button
                  type="button"
                  className={isDone ? 'btn sm' : 'primary sm'}
                  onClick={() => toggle(q)}
                  style={
                    isDone
                      ? { background: '#FFFFFF', borderColor: 'var(--sage)', color: 'var(--sage-dark)' }
                      : undefined
                  }
                >
                  {isDone ? (
                    <>
                      <IconCheck size={14} /> Completed
                    </>
                  ) : (
                    'Mark Done'
                  )}
                </button>
              </div>
              <h2 style={{ fontSize: 20, margin: '0 0 6px' }}>{q.title}</h2>
              <p style={{ margin: 0, fontSize: 13.5, color: 'var(--muted)' }}>{q.desc}</p>
            </div>
          )
        })}
      </div>
    </>
  )
}
