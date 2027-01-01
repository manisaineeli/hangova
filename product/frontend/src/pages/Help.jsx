import { useState } from 'react'
import { api } from '../api'
import { useAuth } from '../auth'
import { useToast } from '../components/Toast'
import { IconCheck, IconInfo, IconShield } from '../components/Icons'

const TABS = [
  { id: 'faq', label: 'FAQs' },
  { id: 'safety', label: 'Safety & Helplines' },
  { id: 'refunds', label: 'Cancellation & Refunds' },
  { id: 'terms', label: 'Terms & Disclosures' },
  { id: 'privacy', label: 'Privacy & Data Export' },
]

const FAQS = [
  {
    q: 'Are the hotel rooms, flights, trains and buses live supplier inventory?',
    a: 'Not yet. Listing availability and pricing come from HANGOVA’s curated preview catalogue. Live OTA/GDS supplier APIs and regulated payment webhooks are scheduled for the next release phase.',
  },
  {
    q: 'Are temple timings and darshan slots guaranteed?',
    a: 'No. HANGOVA Sacred intentionally avoids inventing opening hours, darshan slots, festival dates or ticket fees. Always verify directly through each shrine’s official trust/government portal linked in the temple detail modal.',
  },
  {
    q: 'How does the weather forecast work?',
    a: 'Weather uses the free Open-Meteo API whenever reachable and explicitly badges results as "Live Forecast". If unreachable, the app falls back to a clearly labelled "Seasonal Estimate".',
  },
  {
    q: 'How does Hangova Travel Finance work?',
    a: 'HANGOVA is NOT a lender. The Travel Finance hub (/loans) provides a 0% Savings-First Planner, an individual travel loan request tracker, and status updates on future authorized external lending partners.',
  },
]

const HELPLINES = [
  { label: 'National Emergency Response', num: '112', desc: 'All-in-one police, fire & ambulance across India.' },
  { label: 'Police', num: '100', desc: 'Emergency law enforcement assistance.' },
  { label: 'Medical / Ambulance', num: '108', desc: 'Emergency medical services across participating states.' },
  { label: 'Incredible India Tourist Helpline', num: '1363', desc: '24×7 toll-free multilingual tourist support.' },
  { label: 'Indian Railways Helpline', num: '139', desc: 'Rail enquiries, security and grievance support.' },
  { label: 'Women Helpline', num: '1091', desc: 'Emergency support and assistance.' },
]

export default function Help() {
  const { user } = useAuth()
  const toast = useToast()
  const [tab, setTab] = useState('faq')
  const [exporting, setExporting] = useState(false)

  async function handleExportData() {
    setExporting(true)
    try {
      const [trips, bookings, loans, expenses] = await Promise.all([
        api.myTrips().catch(() => []),
        api.myBookings().catch(() => []),
        api.myLoans().catch(() => []),
        api.expenses().catch(() => []),
      ])
      const payload = {
        exportedAt: new Date().toISOString(),
        environment: 'pilot-preview',
        account: {
          fullName: user?.fullName,
          email: user?.email,
          role: user?.role,
          interests: user?.interests,
        },
        trips,
        bookings,
        loans,
        expenses,
        savedPlacesLocal: JSON.parse(localStorage.getItem('hangovaa.saved') || '[]'),
        circleInterestsLocal: JSON.parse(localStorage.getItem('hangova.communities.v2') || 'null'),
        subscriptionsLocal: JSON.parse(localStorage.getItem('hangova.subscriptions.db') || '[]'),
        journalLocal: JSON.parse(localStorage.getItem('hangova.journal.entries') || '[]'),
        questsLocal: JSON.parse(localStorage.getItem('hangova.quests.done') || '[]'),
      }
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `HANGOVA-Data-Export-${new Date().toISOString().slice(0, 10)}.json`
      a.click()
      URL.revokeObjectURL(url)
      toast.push('Account data exported as JSON', 'ok')
    } catch {
      toast.push('Could not export account data', 'error')
    } finally {
      setExporting(false)
    }
  }

  return (
    <>
      <div className="inner-hero">
        <span className="mmt-eyebrow" style={{ marginBottom: 8 }}>
          <IconShield size={12} /> Trust, Safety &amp; Governance
        </span>
        <h1>Help, Safety &amp; Policies</h1>
        <p>
          Clear cancellation terms, Indian emergency helplines, platform disclosures and personal
          data export controls — accessible anytime without deep menus.
        </p>
      </div>

      <div className="chips" style={{ marginBottom: 18 }}>
        {TABS.map((t) => (
          <button
            type="button"
            key={t.id}
            className={`chip ${tab === t.id ? 'on' : ''}`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'faq' && (
        <div className="stack">
          {FAQS.map((f) => (
            <div className="card" key={f.q}>
              <h2 style={{ fontSize: 19, marginBottom: 6 }}>{f.q}</h2>
              <p style={{ margin: 0, color: 'var(--text-2)' }}>{f.a}</p>
            </div>
          ))}
        </div>
      )}

      {tab === 'safety' && (
        <>
          <div className="truth-banner">
            <IconInfo size={18} style={{ flexShrink: 0 }} />
            <span>
              In an active emergency, dial <b>112</b> immediately. Numbers below are standard public
              Indian emergency &amp; travel helplines.
            </span>
          </div>
          <div className="grid c3">
            {HELPLINES.map((h) => (
              <div className="card" key={h.num}>
                <div className="mono" style={{ fontSize: 28, fontWeight: 800, color: 'var(--navy)' }}>
                  {h.num}
                </div>
                <b style={{ display: 'block', fontSize: 14.5, margin: '4px 0', color: 'var(--sage-dark)' }}>
                  {h.label}
                </b>
                <p style={{ margin: 0, fontSize: 13, color: 'var(--muted)' }}>{h.desc}</p>
              </div>
            ))}
          </div>
        </>
      )}

      {tab === 'refunds' && (
        <div className="card">
          <h2>Cancellation &amp; Refund Policy</h2>
          <p>
            Every booking product displays its policy before confirmation. Preview refunds are
            computed transparently as follows:
          </p>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Timing Before Travel / Check-in</th>
                  <th>Refund Eligibility</th>
                  <th>Notes</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><b>More than 72 hours</b></td>
                  <td><span className="badge green">100% Refund</span></td>
                  <td>Full booking amount refunded on refundable listings.</td>
                </tr>
                <tr>
                  <td><b>24 to 72 hours</b></td>
                  <td><span className="badge amber">50% Refund</span></td>
                  <td>Partial refund calculated automatically.</td>
                </tr>
                <tr>
                  <td><b>Same day / &lt; 24 hours</b></td>
                  <td><span className="badge rose">No Refund</span></td>
                  <td>Non-refundable under standard cancellation terms.</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="hint" style={{ marginTop: 12 }}>
            Commercial policies for Phase 5 live operations require legal, tax and supplier contract
            review prior to launch.
          </div>
        </div>
      )}

      {tab === 'terms' && (
        <div className="card">
          <h2>Terms &amp; Platform Disclosures</h2>
          <ul className="tips">
            <li>Stay &amp; transport bookings currently use preview listings — no real payment card is charged.</li>
            <li>HANGOVA is not a lender; Travel Finance focuses on 0% savings plans and future authorized lending partners.</li>
            <li>AI-generated itineraries are recommendations with explicit assumptions — always verify official temple timings.</li>
            <li>Community Circles and Group Trip Marketplace features expand across upcoming releases.</li>
          </ul>
        </div>
      )}

      {tab === 'privacy' && (
        <div className="card">
          <h2>Privacy &amp; Account Data Controls</h2>
          <p>
            HANGOVA applies data minimization, opt-in preferences and role-based access control.
            You can export a complete JSON snapshot of your account records right now:
          </p>
          <div className="row" style={{ marginTop: 14 }}>
            <button
              type="button"
              className="primary"
              disabled={exporting}
              onClick={handleExportData}
            >
              {exporting ? (
                <>
                  <span className="spin" style={{ borderTopColor: '#D6B77A' }} /> Preparing Export…
                </>
              ) : (
                <>
                  <IconCheck size={15} /> Export My Data (JSON)
                </>
              )}
            </button>
          </div>
          <div className="hint" style={{ marginTop: 12 }}>
            Includes your profile summary, saved itineraries, bookings, loans, expenses and
            saved Sacred/Explore items. Passwords and secrets are never included.
          </div>
        </div>
      )}
    </>
  )
}
