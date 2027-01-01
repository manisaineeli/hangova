import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth'
import { useToast } from '../components/Toast'
import Modal from '../components/Modal'
import LivePlaceIntel from '../components/LivePlaceIntel'
import {
  IconCheck,
  IconMapPin,
  IconPlus,
  IconRoute,
  IconSearch,
  IconUsers,
} from '../components/Icons'

const STORE_KEY = 'hangova.communities.v2'

const CATEGORIES = [
  'All',
  'Unseen Explorers',
  'Backpackers Club',
  'Weekend Explorers',
  'Temple Travellers',
  'Photography Lovers',
  'Family Travel Circle',
  'Senior Pilgrimage Groups',
  'Heritage Explorers',
  'Food Discovery Club',
  'Adventure Communities',
]

const SEED_COMMUNITIES = [
  {
    id: 'unseen-south',
    name: 'South India Hidden Trails',
    category: 'Unseen Explorers',
    city: 'Chennai / Tirupati',
    privacy: 'Public',
    targetPlace: 'Tiruttani',
    membersCount: 148,
    desc: 'Discover quiet hill shrines, lesser-known waterfalls and weekend railway escapes beyond tourist crowds.',
    posts: [
      { id: 'p1', author: 'Karthik R.', at: 'Today, 09:20 am', text: 'Planning a Sunday morning train group to Tiruttani from Chennai Central — easy return by evening!' },
      { id: 'p2', author: 'Ananya S.', at: 'Yesterday', text: 'Tip: Use the Live Unseen-Place Guide below to check nearby ATMs & medical shops before rural rides.' },
    ],
    poll: {
      question: 'Next Sunday unseen group trip?',
      options: [
        { id: 'o1', label: 'Tiruttani Hill & Shrines', votes: 19 },
        { id: 'o2', label: 'Talakona Waterfalls', votes: 14 },
        { id: 'o3', label: 'Pulicat Bird Lagoon', votes: 11 },
      ],
    },
  },
  {
    id: 'backpackers',
    name: 'Backpackers Club',
    category: 'Backpackers Club',
    city: 'Pan-India',
    privacy: 'Public',
    targetPlace: 'Hampi',
    membersCount: 312,
    desc: 'Budget rail/bus routes, safe hostels and spontaneous multi-stop backpacking plans.',
    posts: [
      { id: 'p3', author: 'Rohan M.', at: '2 days ago', text: 'Overnight train to Hospet + local bus works cleanly for a ₹4,500 weekend in Hampi.' },
    ],
    poll: {
      question: 'Next budget backpacking loop?',
      options: [
        { id: 'o1', label: 'Hampi + Badami', votes: 24 },
        { id: 'o2', label: 'Gokarna + Honnavar', votes: 18 },
      ],
    },
  },
  {
    id: 'weekend',
    name: 'Weekend Explorers',
    category: 'Weekend Explorers',
    city: 'Hyderabad / Bengaluru',
    privacy: 'Public',
    targetPlace: 'Araku Valley',
    membersCount: 224,
    desc: 'Short 2–3 day escapes from busy tech cities with realistic drive times and calm homestays.',
    posts: [
      { id: 'p4', author: 'Meera K.', at: 'Yesterday', text: 'Vistadome train to Araku Valley books fast — reserve 3 weeks ahead for window seats!' },
    ],
    poll: {
      question: 'Preferred weekend format?',
      options: [
        { id: 'o1', label: 'Sat–Sun road trip', votes: 21 },
        { id: 'o2', label: 'Fri night train escape', votes: 16 },
      ],
    },
  },
  {
    id: 'temple',
    name: 'Temple Travellers',
    category: 'Temple Travellers',
    city: 'Pan-India',
    privacy: 'Public',
    targetPlace: 'Varanasi',
    membersCount: 196,
    desc: 'Sacred circuits, official shrine portal links, respectful pacing and senior-friendly planning.',
    posts: [],
    poll: {
      question: 'Next sacred circuit?',
      options: [
        { id: 'o1', label: 'Kashi + Ayodhya + Prayagraj', votes: 27 },
        { id: 'o2', label: 'Madurai + Rameshwaram', votes: 19 },
      ],
    },
  },
  {
    id: 'photo',
    name: 'Photography Lovers',
    category: 'Photography Lovers',
    city: 'Pan-India',
    privacy: 'Public',
    targetPlace: 'Dzukou Valley',
    membersCount: 132,
    desc: 'Golden-hour heritage walks, sunrise/sunset checks and quiet landscape shoots across unseen India.',
    posts: [],
    poll: {
      question: 'Sunrise shoot spot?',
      options: [
        { id: 'o1', label: 'Dzukou Valley Mist', votes: 15 },
        { id: 'o2', label: 'Spiti Milky Way', votes: 22 },
      ],
    },
  },
  {
    id: 'family',
    name: 'Family Travel Circle',
    category: 'Family Travel Circle',
    city: 'Pan-India',
    privacy: 'Public',
    targetPlace: 'Munnar',
    membersCount: 164,
    desc: 'Comfort-first itineraries, clean stays, medical access checks and multi-generational tips.',
    posts: [],
    poll: null,
  },
  {
    id: 'senior',
    name: 'Senior Pilgrimage Groups',
    category: 'Senior Pilgrimage Groups',
    city: 'Pan-India',
    privacy: 'Public',
    targetPlace: 'Tirupati',
    membersCount: 91,
    desc: 'Gentle-paced yatras with rest breaks, accessibility notes and trusted companions.',
    posts: [],
    poll: null,
  },
  {
    id: 'heritage',
    name: 'Heritage Explorers',
    category: 'Heritage Explorers',
    city: 'Rajasthan / Karnataka',
    privacy: 'Public',
    targetPlace: 'Jaipur',
    membersCount: 118,
    desc: 'Forts, UNESCO sites, living history museums and stepwell architecture trails.',
    posts: [],
    poll: null,
  },
  {
    id: 'adventure',
    name: 'Adventure Communities',
    category: 'Adventure Communities',
    city: 'Himalayas / NE India',
    privacy: 'Public',
    targetPlace: 'Spiti',
    membersCount: 175,
    desc: 'High-altitude road trips, treks, safety-first group prep and offbeat valleys.',
    posts: [],
    poll: null,
  },
]

function loadState() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORE_KEY) || 'null')
    if (raw && Array.isArray(raw.communities)) return raw
  } catch {}
  return { communities: SEED_COMMUNITIES, joinedIds: ['unseen-south'], voted: {} }
}

function saveState(state) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state))
  } catch {}
}

export default function Circles() {
  const { user } = useAuth()
  const toast = useToast()

  const [state, setState] = useState(() => loadState())
  const [view, setView] = useState('all')
  const [category, setCategory] = useState('All')
  const [query, setQuery] = useState('')
  const [createOpen, setCreateOpen] = useState(false)
  const [activeId, setActiveId] = useState(null)
  const [postText, setPostText] = useState('')

  const [form, setForm] = useState({
    name: '',
    category: 'Unseen Explorers',
    city: '',
    privacy: 'Public',
    targetPlace: '',
    desc: '',
  })

  const [dbLive, setDbLive] = useState(false)

  useEffect(() => {
    saveState(state)
  }, [state])

  useEffect(() => {
    const email = encodeURIComponent(user?.email || '')
    fetch(`/api/community/circles?email=${email}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d && Array.isArray(d.communities)) {
          setState({ communities: d.communities, joinedIds: d.joinedIds || [], voted: d.voted || {} })
          setDbLive(true)
        }
      })
      .catch(() => setDbLive(false))
  }, [user?.email])

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase()
    return state.communities.filter((c) => {
      if (view === 'joined' && !state.joinedIds.includes(c.id)) return false
      if (category !== 'All' && c.category !== category) return false
      if (!q) return true
      return `${c.name} ${c.category} ${c.city} ${c.targetPlace} ${c.desc}`.toLowerCase().includes(q)
    })
  }, [state, view, category, query])

  const activeGroup = state.communities.find((c) => c.id === activeId) || null
  const isJoined = (id) => state.joinedIds.includes(id)

  function toggleJoin(id) {
    setState((prev) => {
      const joined = prev.joinedIds.includes(id)
      const nextJoined = joined ? prev.joinedIds.filter((x) => x !== id) : [...prev.joinedIds, id]
      const nextComms = prev.communities.map((c) =>
        c.id === id ? { ...c, membersCount: Math.max(1, c.membersCount + (joined ? -1 : 1)) } : c,
      )
      toast.push(joined ? 'Left community' : 'Joined community group!', joined ? 'info' : 'ok')
      return { ...prev, joinedIds: nextJoined, communities: nextComms }
    })
    fetch(`/api/community/circles/${encodeURIComponent(id)}/join`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: user?.email || 'demo@hangova.ai' }),
    }).catch(() => {})
  }

  function createCommunity(e) {
    e.preventDefault()
    if (!form.name.trim()) return
    const payload = {
      name: form.name.trim(),
      category: form.category,
      city: form.city.trim() || 'India',
      privacy: form.privacy,
      targetPlace: form.targetPlace.trim() || 'Tiruttani',
      desc: form.desc.trim() || `Explore ${form.targetPlace.trim() || 'unseen places'} together as a group.`,
      author: user?.fullName || 'Community Host',
      email: user?.email || 'demo@hangova.ai',
    }
    const newComm = {
      id: `comm-${Date.now()}`,
      ...payload,
      membersCount: 1,
      posts: [
        {
          id: `p-${Date.now()}`,
          author: payload.author,
          at: 'Just now',
          text: `Welcome to ${payload.name}! Share route ideas and tips for exploring ${payload.targetPlace} together.`,
        },
      ],
      poll: {
        question: 'When should we plan our first group trip?',
        options: [
          { id: 'o1', label: 'This Weekend', votes: 1 },
          { id: 'o2', label: 'Next Weekend', votes: 0 },
          { id: 'o3', label: 'Next Month', votes: 0 },
        ],
      },
    }
    setState((prev) => ({
      ...prev,
      communities: [newComm, ...prev.communities],
      joinedIds: [newComm.id, ...prev.joinedIds],
    }))
    fetch('/api/community/circles', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((saved) => {
        if (saved?.id) {
          setState((prev) => ({
            ...prev,
            communities: prev.communities.map((c) => (c.id === newComm.id ? saved : c)),
            joinedIds: prev.joinedIds.map((x) => (x === newComm.id ? saved.id : x)),
          }))
          setActiveId(saved.id)
        }
      })
      .catch(() => {})
    setForm({ name: '', category: 'Unseen Explorers', city: '', privacy: 'Public', targetPlace: '', desc: '' })
    setCreateOpen(false)
    setActiveId(newComm.id)
    toast.push(`Created & joined "${newComm.name}"`, 'ok')
  }

  function addPost(e) {
    e.preventDefault()
    if (!activeGroup || !postText.trim()) return
    const post = {
      id: `p-${Date.now()}`,
      author: user?.fullName || 'Explorer',
      at: 'Just now',
      text: postText.trim(),
    }
    setState((prev) => ({
      ...prev,
      communities: prev.communities.map((c) =>
        c.id === activeGroup.id ? { ...c, posts: [post, ...(c.posts || [])] } : c,
      ),
    }))
    fetch(`/api/community/circles/${encodeURIComponent(activeGroup.id)}/posts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ author: post.author, text: post.text, email: user?.email }),
    }).catch(() => {})
    setPostText('')
    toast.push('Posted to group feed', 'ok')
  }

  function votePoll(commId, optId) {
    const prevVote = state.voted?.[commId]
    if (prevVote === optId) return
    setState((prev) => ({
      ...prev,
      voted: { ...(prev.voted || {}), [commId]: optId },
      communities: prev.communities.map((c) => {
        if (c.id !== commId || !c.poll) return c
        return {
          ...c,
          poll: {
            ...c.poll,
            options: c.poll.options.map((o) => {
              if (o.id === optId) return { ...o, votes: o.votes + 1 }
              if (o.id === prevVote) return { ...o, votes: Math.max(0, o.votes - 1) }
              return o
            }),
          },
        }
      }),
    }))
    fetch(`/api/community/circles/${encodeURIComponent(commId)}/vote`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: user?.email || 'demo@hangova.ai', optId }),
    }).catch(() => {})
    toast.push('Vote recorded', 'ok')
  }

  return (
    <>
      <div className="inner-hero">
        <div className="row between" style={{ position: 'relative', zIndex: 2, alignItems: 'flex-end', flexWrap: 'wrap', gap: 16 }}>
          <div style={{ maxWidth: 660 }}>
            <span className="mmt-eyebrow" style={{ marginBottom: 8 }}>
              <IconUsers size={12} /> HANGOVA Core Mission · Group Exploration
            </span>
            <h1>Communities &amp; Unseen Places</h1>
            <p>
              Create a travel community, join fellow explorers by city or interest, vote on hidden
              destinations, check live essentials, and launch trips together.
            </p>
          </div>
          <button type="button" className="btn gold" onClick={() => setCreateOpen(true)}>
            <IconPlus size={15} /> Create Community
          </button>
        </div>
      </div>

      {/* ---- Filter Toolbar ---- */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="row between" style={{ gap: 12, flexWrap: 'wrap', marginBottom: 12 }}>
          <div className="row" style={{ gap: 6 }}>
            <button type="button" className={`chip ${view === 'all' ? 'on' : ''}`} onClick={() => setView('all')}>
              All Communities ({state.communities.length})
            </button>
            <button type="button" className={`chip ${view === 'joined' ? 'on' : ''}`} onClick={() => setView('joined')}>
              My Groups ({state.joinedIds.length})
            </button>
          </div>
          <div className="row" style={{ gap: 6 }}>
            <IconSearch size={14} style={{ color: 'var(--muted)' }} />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search club, city or unseen place…"
              style={{ width: 240 }}
            />
          </div>
        </div>
        <div className="chips">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              className={`chip ${category === c ? 'on' : ''}`}
              onClick={() => setCategory(c)}
              style={{ fontSize: 12 }}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* ---- Community Grid ---- */}
      <div className="grid c3" style={{ gap: 18, marginBottom: 22 }}>
        {shown.map((c) => {
          const joined = isJoined(c.id)
          return (
            <div className="card" key={c.id} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div className="row between" style={{ alignItems: 'flex-start' }}>
                <span className="badge teal">{c.category}</span>
                <span className="badge grey">{c.privacy}</span>
              </div>
              <div>
                <h2 style={{ fontSize: 21, margin: '0 0 4px' }}>{c.name}</h2>
                <div className="row" style={{ gap: 10, fontSize: 12, color: 'var(--gold-dark)', fontWeight: 700 }}>
                  <span><IconMapPin size={12} style={{ verticalAlign: -2 }} /> {c.targetPlace}</span>
                  <span className="muted">· {c.city}</span>
                </div>
              </div>
              <p style={{ margin: 0, fontSize: 13, color: 'var(--muted)', flex: 1, lineHeight: 1.5 }}>{c.desc}</p>
              <div className="faint" style={{ fontSize: 12 }}>
                <b>{c.membersCount}</b> members · {(c.posts || []).length} post{(c.posts || []).length === 1 ? '' : 's'}
                {c.poll ? ' · active poll' : ''}
              </div>
              <div className="row" style={{ gap: 8 }}>
                <button
                  type="button"
                  className={joined ? 'btn sm' : 'primary sm'}
                  style={{ flex: 1 }}
                  onClick={() => toggleJoin(c.id)}
                >
                  {joined ? <><IconCheck size={14} /> Joined</> : 'Join Group'}
                </button>
                <button type="button" className="btn sm" style={{ flex: 1 }} onClick={() => setActiveId(c.id)}>
                  Open Group →
                </button>
              </div>
            </div>
          )
        })}
      </div>

      <div style={{ height: 4 }} />

      {/* ---- Create Community Modal ---- */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create a Travel Community"
        subtitle="Gather travellers around a city, interest or unseen destination."
        width={560}
        footer={
          <div className="row end" style={{ width: '100%', gap: 8 }}>
            <button type="button" className="btn sm" onClick={() => setCreateOpen(false)}>Cancel</button>
            <button type="submit" form="create-comm-form" className="primary sm" disabled={!form.name.trim()}>
              Create &amp; Join
            </button>
          </div>
        }
      >
        <form id="create-comm-form" onSubmit={createCommunity}>
          <label className="field">
            <span>Community Name</span>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Tiruttani Dawn Trekkers"
              required
            />
          </label>
          <div className="grid c2" style={{ gap: 12 }}>
            <label className="field">
              <span>Category</span>
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {CATEGORIES.filter((x) => x !== 'All').map((x) => (
                  <option key={x} value={x}>{x}</option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Privacy</span>
              <select value={form.privacy} onChange={(e) => setForm({ ...form, privacy: e.target.value })}>
                <option value="Public">Public</option>
                <option value="Private">Private (invite only)</option>
              </select>
            </label>
          </div>
          <div className="grid c2" style={{ gap: 12 }}>
            <label className="field">
              <span>Base City / Region</span>
              <input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="e.g. Chennai / Hyderabad" />
            </label>
            <label className="field">
              <span>Target Unseen Place</span>
              <input value={form.targetPlace} onChange={(e) => setForm({ ...form, targetPlace: e.target.value })} placeholder="e.g. Tiruttani, Araku Valley" />
            </label>
          </div>
          <label className="field" style={{ marginBottom: 0 }}>
            <span>Short Description</span>
            <input value={form.desc} onChange={(e) => setForm({ ...form, desc: e.target.value })} placeholder="Who should join and what places you'll explore together" />
          </label>
        </form>
      </Modal>

      {/* ---- Community Workspace Modal ---- */}
      <Modal
        open={Boolean(activeGroup)}
        onClose={() => setActiveId(null)}
        title={activeGroup?.name || ''}
        subtitle={activeGroup ? `${activeGroup.category} · ${activeGroup.city} · ${activeGroup.membersCount} members` : ''}
        width={860}
        footer={
          activeGroup && (
            <div className="row between" style={{ width: '100%', flexWrap: 'wrap', gap: 8 }}>
              <button type="button" className="btn sm" onClick={() => toggleJoin(activeGroup.id)}>
                {isJoined(activeGroup.id) ? 'Leave Group' : 'Join Group'}
              </button>
              <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
                <Link
                  to="/expenses"
                  className="btn sm"
                  onClick={() => setActiveId(null)}
                >
                  Split Expenses
                </Link>
                <Link
                  to="/loans"
                  className="btn sm"
                  onClick={() => setActiveId(null)}
                >
                  Finance &amp; Loans
                </Link>
                <Link
                  to={`/plan?destination=${encodeURIComponent(activeGroup.targetPlace)}&travellers=4`}
                  className="btn primary sm"
                  onClick={() => setActiveId(null)}
                >
                  <IconRoute size={14} /> Plan Group Trip
                </Link>
              </div>
            </div>
          )
        }
      >
        {activeGroup && (
          <div className="stack" style={{ gap: 16 }}>
            <p style={{ margin: 0, fontSize: 13.5, color: 'var(--muted)' }}>{activeGroup.desc}</p>

            {/* Live Unseen-Place Intel (Wikipedia + Sunrise + OSM) */}
            <LivePlaceIntel initialPlace={activeGroup.targetPlace} compact />

            {/* Group Trip Poll */}
            {activeGroup.poll && (
              <div style={{ padding: 14, borderRadius: 12, background: 'var(--bg-soft)', border: '1px solid var(--line)' }}>
                <b style={{ display: 'block', fontSize: 14, color: 'var(--text)', marginBottom: 10 }}>
                  Poll: {activeGroup.poll.question}
                </b>
                <div className="stack" style={{ gap: 8 }}>
                  {(() => {
                    const total = Math.max(1, activeGroup.poll.options.reduce((s, o) => s + o.votes, 0))
                    const myVote = state.voted?.[activeGroup.id]
                    return activeGroup.poll.options.map((o) => {
                      const pct = Math.round((o.votes / total) * 100)
                      const selected = myVote === o.id
                      return (
                        <button
                          key={o.id}
                          type="button"
                          onClick={() => votePoll(activeGroup.id, o.id)}
                          style={{
                            position: 'relative',
                            overflow: 'hidden',
                            display: 'flex',
                            justifyContent: 'space-between',
                            padding: '9px 12px',
                            borderRadius: 10,
                            border: `1.5px solid ${selected ? 'var(--gold)' : 'var(--line)'}`,
                            background: 'var(--surface)',
                            color: 'var(--text)',
                            fontWeight: 600,
                            fontSize: 13,
                            boxShadow: 'none',
                            cursor: 'pointer',
                          }}
                        >
                          <span
                            aria-hidden="true"
                            style={{
                              position: 'absolute',
                              inset: 0,
                              width: `${pct}%`,
                              background: 'var(--gold-soft)',
                              transition: 'width 0.3s ease',
                            }}
                          />
                          <span style={{ position: 'relative', zIndex: 1 }}>{o.label}{selected ? ' ✓' : ''}</span>
                          <span className="mono" style={{ position: 'relative', zIndex: 1 }}>{o.votes} ({pct}%)</span>
                        </button>
                      )
                    })
                  })()}
                </div>
              </div>
            )}

            {/* Group Discussion Feed */}
            <div>
              <h3 style={{ margin: '0 0 10px', fontSize: 15, textTransform: 'none', letterSpacing: 0 }}>
                Group Discussions &amp; Route Tips
              </h3>
              <form className="row" style={{ gap: 8, marginBottom: 12 }} onSubmit={addPost}>
                <input
                  value={postText}
                  onChange={(e) => setPostText(e.target.value)}
                  placeholder="Share a route tip, meetup time or hidden spot…"
                  style={{ flex: 1 }}
                />
                <button type="submit" className="primary sm" disabled={!postText.trim()}>
                  Post
                </button>
              </form>
              <div className="stack" style={{ gap: 8 }}>
                {(activeGroup.posts || []).length === 0 ? (
                  <div className="faint" style={{ fontSize: 12.5 }}>No posts yet — start the conversation for this group!</div>
                ) : (
                  activeGroup.posts.map((p) => (
                    <div key={p.id} style={{ padding: '10px 12px', borderRadius: 10, background: 'var(--bg-soft)', border: '1px solid var(--line)' }}>
                      <div className="row between" style={{ marginBottom: 3, fontSize: 12 }}>
                        <b style={{ color: 'var(--text)' }}>{p.author}</b>
                        <span className="faint">{p.at}</span>
                      </div>
                      <div style={{ fontSize: 13, color: 'var(--text-2)' }}>{p.text}</div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </>
  )
}
