import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../auth'
import {
  IconArrowRight,
  IconChart,
  IconGlobe,
  IconHome,
  IconHotel,
  IconLayers,
  IconSearch,
  IconSettings,
  IconShield,
  IconSparkles,
  IconTemple,
  IconTicket,
  IconUser,
  IconUsers,
  IconWallet,
} from './Icons'

const BASE_ITEMS = [
  { to: '/', label: 'Home', group: 'Navigate', desc: 'Discover hidden gems, communities & Smart Trip Studio', Icon: IconHome },
  { to: '/explore', label: 'Explore Destinations', group: 'Navigate', desc: 'Curated destinations, filters & pilgrimage discovery', Icon: IconGlobe },
  { to: '/sacred', label: 'Temples & Pilgrimage', group: 'Navigate', desc: 'Source-attributed sacred circuits & official portals', Icon: IconTemple },
  { to: '/circles', label: 'Communities', group: 'Navigate', desc: 'Backpackers, Weekend Explorers, Temple Travellers & more', Icon: IconUsers },
  { to: '/trips', label: 'Trips & Experiences', group: 'Navigate', desc: 'Saved trips, community & managed trip models', Icon: IconLayers },
  { to: '/plan', label: 'Smart Trip Studio (AI)', group: 'Studio', desc: 'Itineraries, packing assistant & budget recommendations', Icon: IconSparkles },
  { to: '/book', label: 'Stays & Transport', group: 'Studio', desc: 'Hotels, flights, trains & bus route browser', Icon: IconHotel },
  { to: '/expenses', label: 'Group Expense Splitting', group: 'Studio', desc: 'Equal/custom splits & simplest settlement transfers', Icon: IconChart },
  { to: '/loans', label: 'Travel Finance & Loans', group: 'Finance', desc: 'Savings planner, loan readiness & partner financing options', Icon: IconWallet },
  { to: '/bookings', label: 'My Bookings & Checklist', group: 'Journey', desc: 'Vouchers, print receipts, refunds & safety', Icon: IconTicket },
  { to: '/journal', label: 'Journey Journal', group: 'Memories', desc: 'Private travel memories, stories & tagged companions', Icon: IconLayers },
  { to: '/quests', label: 'Optional Travel Quests', group: 'Explore', desc: 'Safe heritage, nature, food & photo challenges', Icon: IconSparkles },
  { to: '/themes', label: '3D Theme Studio', group: 'Customize', desc: 'Switch between 8 WebGL 3D scenes', Icon: IconLayers },
  { to: '/pricing', label: 'Plans & App Comparison', group: 'SaaS', desc: 'Free, Plus, Family, Host Pro & comparison matrix', Icon: IconSparkles },
  { to: '/help', label: 'Help, Safety & Data Export', group: 'Support', desc: 'FAQs, helplines, policies & JSON export', Icon: IconShield },
  { to: '/profile', label: 'Profile & Language', group: 'Account', desc: 'Preferences, English/Telugu/Hindi & password', Icon: IconUser },
]

export default function CommandPalette({ open, onClose }) {
  const navigate = useNavigate()
  const { isAdmin } = useAuth()
  const [query, setQuery] = useState('')
  const inputRef = useRef(null)

  useEffect(() => {
    if (open) {
      setQuery('')
      setTimeout(() => inputRef.current?.focus(), 40)
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  const items = useMemo(() => {
    const all = isAdmin
      ? [
          ...BASE_ITEMS,
          { to: '/admin', label: 'Admin & Nominee Console', group: 'Account', desc: 'Loans, bookings, users & audit trail', Icon: IconSettings },
        ]
      : BASE_ITEMS
    const q = query.trim().toLowerCase()
    if (!q) return all
    return all.filter((i) => `${i.label} ${i.desc} ${i.group}`.toLowerCase().includes(q))
  }, [query, isAdmin])

  if (!open) return null

  function go(to) {
    navigate(to)
    onClose()
  }

  return (
    <div className="modal-backdrop cmd-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="Quick navigation">
      <div className="cmd-card" onClick={(e) => e.stopPropagation()}>
        <div className="cmd-input-row">
          <IconSearch size={18} style={{ color: 'var(--muted)', flexShrink: 0 }} />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to a page, tool or setting… (e.g. Sacred, 3D, Bookings, Help)"
            aria-label="Search commands"
          />
          <kbd className="cmd-kbd">ESC</kbd>
        </div>

        <div className="cmd-list">
          {items.length === 0 ? (
            <div style={{ padding: '28px 18px', textAlign: 'center', color: 'var(--muted)', fontSize: 13.5 }}>
              No matching pages for &ldquo;{query}&rdquo;.
            </div>
          ) : (
            items.map(({ to, label, desc, group, Icon }) => (
              <button type="button" key={to} className="cmd-item" onClick={() => go(to)}>
                <div className="cmd-ic">
                  <Icon size={16} />
                </div>
                <div style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
                  <b>{label}</b>
                  <span>{desc}</span>
                </div>
                <span className="badge grey">{group}</span>
                <IconArrowRight size={14} style={{ color: 'var(--faint)' }} />
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
