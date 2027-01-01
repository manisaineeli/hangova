import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth'
import { useToast } from '../components/Toast'
import Modal from '../components/Modal'
import {
  COMPARISON_ROWS,
  PLAN_FAQS,
  PLANS,
  downloadInvoiceTxt,
  useSubscriptions,
  yearlySavingsPct,
} from '../subscriptions'
import { StatusBadge, rupees, shortDateTime } from '../components/ui'
import {
  IconArrowRight,
  IconCheck,
  IconShield,
  IconSparkles,
  IconWallet,
} from '../components/Icons'

export default function Pricing() {
  const { user, isAdmin } = useAuth()
  const toast = useToast()
  const {
    rows,
    requestSubscription,
    cancelSubscription,
    activePlanFor,
  } = useSubscriptions()

  const [cycle, setCycle] = useState('monthly')
  const [checkoutPlan, setCheckoutPlan] = useState(null)
  const [checkoutNote, setCheckoutNote] = useState('')
  const [onlyHangovaEdges, setOnlyHangovaEdges] = useState(false)
  const [openFaq, setOpenFaq] = useState(0)

  const mySubs = rows.filter((r) => r.userEmail === user?.email)
  const currentPlanId = activePlanFor(user?.email)
  const shownRows = onlyHangovaEdges
    ? COMPARISON_ROWS.filter((r) => r.mmt !== 'Yes' && r.maps !== 'Yes')
    : COMPARISON_ROWS

  function openRequestModal(plan) {
    if (plan.id === 'free') {
      const rec = requestSubscription({
        userEmail: user?.email || 'traveller@hangova.ai',
        userName: user?.fullName || 'Traveller',
        planId: 'free',
        billingCycle: 'monthly',
        note: 'Switched back to free tier',
      })
      if (rec) toast.push('Switched to HANGOVA Free plan', 'ok')
      return
    }
    const existingPending = mySubs.find(
      (s) => s.planId === plan.id && s.status === 'PENDING_APPROVAL',
    )
    if (existingPending) {
      toast.push(`${plan.name} is already awaiting approval`, 'info')
      return
    }
    setCheckoutNote('')
    setCheckoutPlan(plan)
  }

  function submitCheckout() {
    if (!checkoutPlan) return
    const rec = requestSubscription({
      userEmail: user?.email || 'traveller@hangova.ai',
      userName: user?.fullName || 'Traveller',
      planId: checkoutPlan.id,
      billingCycle: cycle,
      note: checkoutNote.trim() || 'Requested via Plans & Subscriptions',
    })
    if (rec) {
      toast.push(`Requested ${checkoutPlan.name} (${rec.id}) — pending approval`, 'ok')
    }
    setCheckoutPlan(null)
    setCheckoutNote('')
  }

  const checkoutPrice = checkoutPlan
    ? cycle === 'yearly'
      ? checkoutPlan.yearly
      : checkoutPlan.monthly
    : 0

  return (
    <>
      <div className="inner-hero">
        <div className="row between" style={{ position: 'relative', zIndex: 2, alignItems: 'flex-end' }}>
          <div>
            <span className="mmt-eyebrow" style={{ marginBottom: 8 }}>
              <IconSparkles size={12} /> Plans &amp; Membership
            </span>
            <h1>One Plan. Every Journey Covered.</h1>
            <p>
              Replace five disconnected travel apps with one unified workspace for AI itineraries,
              sacred circuits, live weather, expense splitting, and travel finance.
            </p>
          </div>
          <div className="row" style={{ gap: 6, background: 'rgba(255,255,255,0.1)', padding: 4, borderRadius: 999 }}>
            <button
              type="button"
              className="sm"
              onClick={() => setCycle('monthly')}
              style={{
                border: 'none',
                boxShadow: 'none',
                background: cycle === 'monthly' ? '#FFFFFF' : 'transparent',
                color: cycle === 'monthly' ? '#0B1220' : '#FFFFFF',
              }}
            >
              Monthly
            </button>
            <button
              type="button"
              className="sm"
              onClick={() => setCycle('yearly')}
              style={{
                border: 'none',
                boxShadow: 'none',
                background: cycle === 'yearly' ? '#FFFFFF' : 'transparent',
                color: cycle === 'yearly' ? '#0B1220' : '#FFFFFF',
              }}
            >
              Yearly (Save up to 33%)
            </button>
          </div>
        </div>
      </div>

      {/* ---- 4 SaaS Plan Cards ---- */}
      <div className="grid c4" style={{ marginBottom: 26, alignItems: 'stretch' }}>
        {PLANS.map((p) => {
          const price = cycle === 'yearly' ? p.yearly : p.monthly
          const savePct = yearlySavingsPct(p)
          const isCurrent = currentPlanId === p.id
          const hasPending = mySubs.some((s) => s.planId === p.id && s.status === 'PENDING_APPROVAL')
          return (
            <div
              key={p.id}
              className="card saas-plan-card"
              style={{
                display: 'flex',
                flexDirection: 'column',
                borderColor: p.highlight ? '#0D9488' : '#E2E8F0',
                borderWidth: p.highlight ? 2 : 1,
                boxShadow: p.highlight ? '0 16px 36px rgba(13, 148, 136, 0.14)' : undefined,
                position: 'relative',
              }}
            >
              <div className="row between" style={{ marginBottom: 10 }}>
                <span className={`badge ${p.highlight ? 'teal' : 'grey'}`}>{p.badge}</span>
                {isCurrent ? (
                  <span className="badge green">Active</span>
                ) : hasPending ? (
                  <span className="badge amber">Pending</span>
                ) : null}
              </div>
              <h2 style={{ fontSize: 23, margin: '0 0 6px' }}>{p.name}</h2>
              <div className="mono" style={{ fontSize: 32, fontWeight: 800, color: 'var(--navy)', marginBottom: 4 }}>
                {price === 0 ? '₹0' : rupees(price)}
                <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--muted)' }}>
                  {price === 0 ? ' forever' : cycle === 'yearly' ? '/yr' : '/mo'}
                </span>
              </div>
              {cycle === 'yearly' && savePct > 0 ? (
                <div style={{ fontSize: 12, fontWeight: 700, color: '#0F766E', marginBottom: 8 }}>
                  Save {savePct}% vs monthly ({rupees(Math.round(price / 12))}/mo)
                </div>
              ) : (
                <div style={{ height: 18, marginBottom: 8 }} />
              )}
              <p style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 16 }}>{p.tagline}</p>

              <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 20px', display: 'flex', flexDirection: 'column', gap: 9, flex: 1 }}>
                {p.features.map((f) => (
                  <li key={f} style={{ display: 'flex', gap: 8, fontSize: 13, color: 'var(--text-2)', alignItems: 'flex-start' }}>
                    <IconCheck size={14} style={{ color: '#0D9488', flexShrink: 0, marginTop: 3 }} />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                className={p.highlight ? 'primary block sm' : 'btn block sm'}
                disabled={isCurrent}
                onClick={() => openRequestModal(p)}
              >
                {isCurrent
                  ? 'Current Active Plan'
                  : hasPending
                    ? 'Awaiting Approval'
                    : p.id === 'free'
                      ? 'Switch to Free'
                      : 'Choose Plan'}
              </button>
            </div>
          )
        })}
      </div>

      {/* ---- My Subscription Requests ---- */}
      <div className="card" style={{ marginBottom: 26 }}>
        <div className="row between" style={{ marginBottom: 12 }}>
          <div>
            <h2 style={{ fontSize: 22, margin: 0 }}>Billing &amp; Subscription History</h2>
            <p style={{ margin: '2px 0 0', fontSize: 13, color: 'var(--muted)' }}>
              Track your active membership, approval status, and downloadable receipts.
            </p>
          </div>
          {isAdmin && (
            <Link to="/admin" className="btn primary sm">
              <IconShield size={14} /> Review Approvals
            </Link>
          )}
        </div>

        {mySubs.length === 0 ? (
          <div className="alert info" style={{ marginBottom: 0 }}>
            You are currently on <b>HANGOVA Free</b>. Select any plan above to upgrade your workspace.
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Plan</th>
                  <th>Billing</th>
                  <th>Status</th>
                  <th>Requested</th>
                  <th className="right">Amount</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {mySubs.map((s) => (
                  <tr key={s.id}>
                    <td className="mono">{s.id}</td>
                    <td>
                      <b>{s.planName}</b>
                      {s.decisionNote && (
                        <div className="faint" style={{ fontSize: 11.5 }}>{s.decisionNote}</div>
                      )}
                    </td>
                    <td className="nowrap" style={{ textTransform: 'capitalize' }}>{s.billingCycle}</td>
                    <td><StatusBadge status={s.status} /></td>
                    <td className="faint nowrap">{shortDateTime(s.requestedAt)}</td>
                    <td className="right mono nowrap">{rupees(s.amount)}</td>
                    <td className="right nowrap">
                      <div className="row end" style={{ gap: 6 }}>
                        {(s.status === 'ACTIVE' || s.status === 'SUPERSEDED') && (
                          <button type="button" className="sm" onClick={() => downloadInvoiceTxt(s)}>
                            Receipt
                          </button>
                        )}
                        {s.status === 'PENDING_APPROVAL' && (
                          <button type="button" className="danger sm" onClick={() => cancelSubscription(s.id)}>
                            Cancel
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ---- App Comparison Matrix ---- */}
      <div className="card" style={{ marginBottom: 26 }}>
        <div className="row between" style={{ marginBottom: 14 }}>
          <div>
            <h2 style={{ fontSize: 22, margin: 0 }}>HANGOVA vs Other Travel Apps</h2>
            <p style={{ margin: '2px 0 0', fontSize: 13, color: 'var(--muted)' }}>
              Why travellers and organizers choose one unified platform over five separate apps.
            </p>
          </div>
          <label className="filter-check" style={{ margin: 0, fontSize: 12.5 }}>
            <input
              type="checkbox"
              checked={onlyHangovaEdges}
              onChange={(e) => setOnlyHangovaEdges(e.target.checked)}
            />
            Show only unique advantages
          </label>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Capability</th>
                <th style={{ color: '#0F766E' }}>HANGOVA</th>
                <th>MakeMyTrip / Booking</th>
                <th>Google Maps / Reviews</th>
                <th>Splitwise</th>
                <th>ChatGPT</th>
              </tr>
            </thead>
            <tbody>
              {shownRows.map((row) => (
                <tr key={row.feature}>
                  <td style={{ fontWeight: 600, color: 'var(--navy)' }}>{row.feature}</td>
                  <td><span className="badge teal">{row.hangova}</span></td>
                  <td className="muted">{row.mmt}</td>
                  <td className="muted">{row.maps}</td>
                  <td className="muted">{row.splitwise}</td>
                  <td className="muted">{row.ai}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ---- SaaS Buyer FAQ ---- */}
      <div className="card">
        <h2 style={{ fontSize: 22, margin: '0 0 12px' }}>Frequently Asked Questions</h2>
        <div className="stack" style={{ gap: 0 }}>
          {PLAN_FAQS.map((item, idx) => {
            const isOpen = openFaq === idx
            return (
              <div key={item.q} style={{ borderBottom: idx < PLAN_FAQS.length - 1 ? '1px solid var(--line)' : 'none' }}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  style={{
                    width: '100%',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '13px 0',
                    background: 'transparent',
                    border: 'none',
                    boxShadow: 'none',
                    color: 'var(--navy)',
                    fontWeight: 700,
                    fontSize: 14,
                    textAlign: 'left',
                    cursor: 'pointer',
                  }}
                >
                  <span>{item.q}</span>
                  <span style={{ color: '#0D9488', fontSize: 18, lineHeight: 1 }}>{isOpen ? '−' : '+'}</span>
                </button>
                {isOpen && (
                  <p style={{ margin: '0 0 14px', fontSize: 13.5, color: 'var(--muted)', lineHeight: 1.6 }}>
                    {item.a}
                  </p>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* ---- Plan Request Modal ---- */}
      <Modal
        open={Boolean(checkoutPlan)}
        onClose={() => setCheckoutPlan(null)}
        title={`Upgrade to ${checkoutPlan?.name || ''}`}
        subtitle="Review your plan summary before submitting."
        width={520}
        footer={
          <div className="row end" style={{ width: '100%', gap: 8 }}>
            <button type="button" className="btn sm" onClick={() => setCheckoutPlan(null)}>
              Cancel
            </button>
            <button type="button" className="primary sm" onClick={submitCheckout}>
              Submit Plan Request
            </button>
          </div>
        }
      >
        {checkoutPlan && (
          <div className="stack" style={{ gap: 14 }}>
            <div style={{ padding: 14, borderRadius: 12, background: '#F8FAFC', border: '1px solid var(--line)' }}>
              <div className="row between" style={{ marginBottom: 4 }}>
                <b>{checkoutPlan.name}</b>
                <span className="mono" style={{ fontWeight: 800, color: 'var(--navy)' }}>
                  {rupees(checkoutPrice)} / {cycle === 'yearly' ? 'yr' : 'mo'}
                </span>
              </div>
              <div style={{ fontSize: 12.5, color: 'var(--muted)' }}>
                Account: {user?.fullName || 'Traveller'} ({user?.email})
              </div>
              {cycle === 'yearly' && yearlySavingsPct(checkoutPlan) > 0 && (
                <div style={{ fontSize: 12, fontWeight: 700, color: '#0F766E', marginTop: 6 }}>
                  You save {yearlySavingsPct(checkoutPlan)}% with annual billing.
                </div>
              )}
            </div>

            <div className="alert info" style={{ margin: 0 }}>
              No payment card is charged today. Once approved by your workspace administrator, your
              new tier activates immediately with a downloadable receipt.
            </div>

            <label className="field" style={{ marginBottom: 0 }}>
              <span>Optional note</span>
              <input
                value={checkoutNote}
                onChange={(e) => setCheckoutNote(e.target.value)}
                placeholder="e.g. Planning a 5-member family pilgrimage next month"
              />
            </label>
          </div>
        )}
      </Modal>
    </>
  )
}
