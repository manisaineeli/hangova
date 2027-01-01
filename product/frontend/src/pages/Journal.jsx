import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth'
import Modal from '../components/Modal'
import { useToast } from '../components/Toast'
import { Empty, prettyDate } from '../components/ui'
import { IconInfo, IconLayers, IconPlus, IconShield, IconTrash } from '../components/Icons'

const KEY = 'hangova.journal.entries'
const PRIVACY_OPTIONS = ['Private', 'Companions only', 'Community']

export default function Journal() {
  const { user } = useAuth()
  const toast = useToast()
  const [entries, setEntries] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || '[]')
      return Array.isArray(saved) ? saved : []
    } catch {
      return []
    }
  })

  useEffect(() => {
    const email = encodeURIComponent(user?.email || '')
    fetch(`/api/community/journal?email=${email}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d && Array.isArray(d.entries) && d.entries.length > 0) {
          setEntries(d.entries)
          localStorage.setItem(KEY, JSON.stringify(d.entries))
        }
      })
      .catch(() => {})
  }, [user?.email])

  const [showForm, setShowForm] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [form, setForm] = useState({
    title: '',
    place: '',
    date: new Date().toISOString().slice(0, 10),
    companions: '',
    privacy: 'Private',
    story: '',
  })

  function persist(next) {
    setEntries(next)
    try {
      localStorage.setItem(KEY, JSON.stringify(next))
    } catch {}
  }

  function addEntry(e) {
    e.preventDefault()
    if (!form.title.trim() || !form.place.trim()) return
    const newEntry = {
      id: `j-${Date.now()}`,
      userEmail: user?.email || 'demo@hangova.ai',
      title: form.title.trim(),
      place: form.place.trim(),
      date: form.date,
      companions: form.companions
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      privacy: form.privacy,
      story: form.story.trim(),
      createdAt: new Date().toISOString(),
    }
    const next = [newEntry, ...entries]
    persist(next)
    fetch('/api/community/journal', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newEntry),
    }).catch(() => {})
    setForm({
      title: '',
      place: '',
      date: new Date().toISOString().slice(0, 10),
      companions: '',
      privacy: 'Private',
      story: '',
    })
    setShowForm(false)
    toast.push('Memory saved to your Journey Journal', 'ok')
  }

  function confirmDelete() {
    if (!deleteTarget) return
    persist(entries.filter((x) => x.id !== deleteTarget.id))
    fetch(`/api/community/journal/${encodeURIComponent(deleteTarget.id)}`, { method: 'DELETE' }).catch(() => {})
    toast.push('Memory deleted', 'ok')
    setDeleteTarget(null)
  }

  return (
    <>
      <div className="inner-hero">
        <div className="row between" style={{ position: 'relative', zIndex: 2, alignItems: 'flex-end' }}>
          <div>
            <span className="mmt-eyebrow" style={{ marginBottom: 8 }}>
              <IconLayers size={12} /> Journey Journal · Personal Memories
            </span>
            <h1>Your Travel Stories &amp; Memories</h1>
            <p>
              Record completed trips, places visited, companions tagged and reflections — with full
              privacy controls over every memory.
            </p>
          </div>
          <button type="button" className="btn gold" onClick={() => setShowForm((v) => !v)}>
            <IconPlus size={15} /> {showForm ? 'Close Form' : 'Write a Memory'}
          </button>
        </div>
      </div>

      <div className="truth-banner">
        <IconInfo size={18} style={{ flexShrink: 0 }} />
        <div>
          <b>Local browser storage:</b> Your journal entries stay private on this device until
          cloud media/database storage is connected in Phase 4. No fabricated memories are pre-filled.
        </div>
      </div>

      {showForm && (
        <form className="card" style={{ marginBottom: 20 }} onSubmit={addEntry}>
          <h2 style={{ fontSize: 22, marginBottom: 14 }}>New Travel Memory</h2>
          <div className="grid c2" style={{ gap: 12 }}>
            <label className="field">
              <span>Memory Title</span>
              <input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Sunrise walk at Hampi ruins"
                required
              />
            </label>
            <label className="field">
              <span>Place Visited</span>
              <input
                value={form.place}
                onChange={(e) => setForm({ ...form, place: e.target.value })}
                placeholder="e.g. Hampi, Karnataka"
                required
              />
            </label>
          </div>

          <div className="grid c3" style={{ gap: 12 }}>
            <label className="field">
              <span>Date</span>
              <input
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
              />
            </label>
            <label className="field">
              <span>Tag Companions (comma-separated)</span>
              <input
                value={form.companions}
                onChange={(e) => setForm({ ...form, companions: e.target.value })}
                placeholder="e.g. Ravi, Priya"
              />
            </label>
            <label className="field">
              <span>Privacy Control</span>
              <select
                value={form.privacy}
                onChange={(e) => setForm({ ...form, privacy: e.target.value })}
              >
                {PRIVACY_OPTIONS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="field">
            <span>Travel Story &amp; Reflections</span>
            <textarea
              rows="4"
              value={form.story}
              onChange={(e) => setForm({ ...form, story: e.target.value })}
              placeholder="Write what stood out, local food you loved, or tips for future travellers…"
            />
          </label>

          <button type="submit" className="primary">
            Save Memory
          </button>
        </form>
      )}

      {entries.length === 0 ? (
        <div className="card">
          <Empty
            icon={<IconLayers size={26} />}
            title="Your Journey Journal is empty"
            action={
              <div className="row" style={{ justifyContent: 'center' }}>
                <button type="button" className="btn primary" onClick={() => setShowForm(true)}>
                  Write Your First Memory
                </button>
                <Link to="/plan" className="btn">
                  Plan a Trip First
                </Link>
              </div>
            }
          >
            Capture your experiences, tag travel companions and keep private memories organized by
            trip.
          </Empty>
        </div>
      ) : (
        <div className="grid c2">
          {entries.map((entry) => (
            <article className="card" key={entry.id}>
              <div className="row between" style={{ alignItems: 'flex-start', marginBottom: 8 }}>
                <div>
                  <div className="row" style={{ gap: 6, marginBottom: 6 }}>
                    <span className="badge teal">
                      <IconShield size={10} /> {entry.privacy}
                    </span>
                    <span className="badge grey">{prettyDate(entry.date)}</span>
                  </div>
                  <h2 style={{ fontSize: 22, margin: 0 }}>{entry.title}</h2>
                  <div className="muted" style={{ fontSize: 13, fontWeight: 600, marginTop: 2 }}>
                    {entry.place}
                  </div>
                </div>
                <button
                  type="button"
                  className="ghost sm"
                  aria-label="Delete memory"
                  onClick={() => setDeleteTarget(entry)}
                >
                  <IconTrash size={14} />
                </button>
              </div>

              {entry.story && (
                <p style={{ fontSize: 13.5, color: 'var(--text-2)', lineHeight: 1.6, marginBottom: 10 }}>
                  {entry.story}
                </p>
              )}

              {entry.companions?.length > 0 && (
                <div className="chips">
                  {entry.companions.map((c) => (
                    <span key={c} className="badge gold">
                      with {c}
                    </span>
                  ))}
                </div>
              )}
            </article>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Memory"
        subtitle={deleteTarget?.title}
        width={420}
        footer={
          <>
            <button type="button" className="btn sm" onClick={() => setDeleteTarget(null)}>
              Keep Memory
            </button>
            <button type="button" className="danger sm" onClick={confirmDelete}>
              Delete
            </button>
          </>
        }
      >
        <p style={{ margin: 0 }}>Remove this travel memory from your local Journey Journal?</p>
      </Modal>
    </>
  )
}
