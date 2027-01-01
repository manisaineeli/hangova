import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Modal from './Modal'
import { COMPARISON_ROWS, PLANS } from '../subscriptions'
import { IconArrowRight, IconCheck, IconSparkles } from './Icons'

const DISMISS_KEY = 'hangova.welcome.dismissed'

export function shouldAutoOpenWelcome() {
  try {
    return localStorage.getItem(DISMISS_KEY) !== '1'
  } catch {
    return true
  }
}

export default function WelcomeModal({ open, onClose }) {
  const navigate = useNavigate()
  const [tab, setTab] = useState('diff')
  const [dontShow, setDontShow] = useState(false)

  function handleClose() {
    if (dontShow) {
      try {
        localStorage.setItem(DISMISS_KEY, '1')
      } catch {}
    }
    onClose?.()
  }

  function goToPricing() {
    handleClose()
    navigate('/pricing')
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Why HANGOVA is Different"
      subtitle="One unified travel SaaS ecosystem — instead of juggling 5 separate apps."
      width={820}
      footer={
        <div className="row between" style={{ width: '100%' }}>
          <label className="filter-check" style={{ margin: 0, fontSize: 12.5 }}>
            <input
              type="checkbox"
              checked={dontShow}
              onChange={(e) => setDontShow(e.target.checked)}
            />
            Don&apos;t show automatically on startup
          </label>
          <div className="row" style={{ gap: 8 }}>
            <button type="button" className="btn sm" onClick={() => { handleClose(); navigate('/loans') }}>
              Travel Finance &amp; Loans
            </button>
            <button type="button" className="primary sm" onClick={goToPricing}>
              Explore Plans <IconArrowRight size={14} />
            </button>
          </div>
        </div>
      }
    >
      <div className="chips" style={{ marginBottom: 16 }}>
        <button type="button" className={`chip ${tab === 'diff' ? 'on' : ''}`} onClick={() => setTab('diff')}>
          1. How It&apos;s Different
        </button>
        <button type="button" className={`chip ${tab === 'compare' ? 'on' : ''}`} onClick={() => setTab('compare')}>
          2. HANGOVA vs Other Apps
        </button>
        <button type="button" className={`chip ${tab === 'sub' ? 'on' : ''}`} onClick={() => setTab('sub')}>
          3. Why Subscribe?
        </button>
      </div>

      {tab === 'diff' && (
        <div className="stack" style={{ gap: 12 }}>
          <div className="alert info" style={{ margin: 0 }}>
            <IconSparkles size={14} style={{ verticalAlign: -2 }} /> <b>Most travel apps stop at booking a room.</b>{' '}
            HANGOVA connects discovery, temple pilgrimage guides, AI trip planning, smart packing,
            group expense splitting, memories and SaaS subscription governance in one platform.
          </div>
          <div className="grid c2" style={{ gap: 12 }}>
            {[
              ['Pilgrimage + Tourism Together', 'Dedicated official temple portal links alongside mountains, beaches, heritage and unseen gems.'],
              ['AI Planning + Live Weather', 'Realistic itineraries tied to your budget, live Open-Meteo forecasts and auto-generated packing lists.'],
              ['Travel Finance & Loan Options', '0% savings-first trip planner, loan readiness tracker, and future authorized lender partner referrals.'],
              ['Fair Group Expenses & SaaS Plans', 'Built-in equal/custom split math with simplest settlements, plus transparent Free, Plus, Family & Host Pro tiers.'],
            ].map(([title, desc]) => (
              <div key={title} style={{ padding: 14, borderRadius: 11, border: '1px solid var(--line)', background: '#F8FAFC' }}>
                <b style={{ display: 'block', fontSize: 14, color: 'var(--navy)', marginBottom: 4 }}>
                  <IconCheck size={14} style={{ color: '#0D9488', verticalAlign: -2, marginRight: 5 }} />
                  {title}
                </b>
                <span style={{ fontSize: 12.5, color: 'var(--muted)', lineHeight: 1.5 }}>{desc}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'compare' && (
        <div className="table-wrap" style={{ border: '1px solid var(--line)', borderRadius: 11 }}>
          <table>
            <thead>
              <tr>
                <th>Feature</th>
                <th style={{ color: '#0F766E' }}>HANGOVA</th>
                <th>Booking Apps</th>
                <th>Maps / Reviews</th>
                <th>Splitwise</th>
                <th>ChatGPT</th>
              </tr>
            </thead>
            <tbody>
              {COMPARISON_ROWS.map((row) => (
                <tr key={row.feature}>
                  <td style={{ fontWeight: 600, color: 'var(--navy)' }}>{row.feature}</td>
                  <td><span className="badge teal">{row.hangova}</span></td>
                  <td className="faint">{row.mmt}</td>
                  <td className="faint">{row.maps}</td>
                  <td className="faint">{row.splitwise}</td>
                  <td className="faint">{row.ai}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'sub' && (
        <div className="stack" style={{ gap: 12 }}>
          <p style={{ margin: 0, fontSize: 13.5, color: 'var(--text-2)' }}>
            <b>Why subscribe?</b> The Free tier lets anyone explore and plan. Upgrading unlocks
            unlimited AI itineraries, PDF/Markdown/CSV exports, family sharing, senior-friendly
            filters and Host Pro trip-organizer workflows — approved transparently through the Admin
            Subscription Console.
          </p>
          <div className="grid c2" style={{ gap: 10 }}>
            {PLANS.map((p) => (
              <div key={p.id} style={{ padding: 13, borderRadius: 11, border: p.highlight ? '1.5px solid #0D9488' : '1px solid var(--line)', background: p.highlight ? '#F0FDFA' : '#FFFFFF' }}>
                <div className="row between" style={{ marginBottom: 4 }}>
                  <b style={{ color: 'var(--navy)' }}>{p.name}</b>
                  <span className="mono" style={{ fontWeight: 800, color: '#0F766E' }}>
                    {p.monthly === 0 ? 'Free' : `₹${p.monthly}/mo`}
                  </span>
                </div>
                <div style={{ fontSize: 12, color: 'var(--muted)' }}>{p.tagline}</div>
              </div>
            ))}
          </div>
          <div className="hint" style={{ margin: 0 }}>
            Explore <b>Plans</b> to compare features and activate your tier, or open{' '}
            <b>Finance</b> in the top bar for savings-first and loan readiness options.
          </div>
        </div>
      )}
    </Modal>
  )
}
