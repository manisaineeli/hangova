/**
 * SaaS Subscription Plans & Demo Approval Database.
 *
 * Uses localStorage as a shared demo table across Traveller & Admin sign-ins
 * in this browser so you can test the full workflow end-to-end:
 *   Traveller requests plan -> Admin approves/rejects in /admin -> Status becomes ACTIVE.
 *
 * Zero real payments are charged; pricing reflects the proposed pilot blueprint.
 */
import { useEffect, useState } from 'react'

const KEY = 'hangova.subscriptions.db'

export const PLANS = [
  {
    id: 'free',
    name: 'HANGOVA Free',
    monthly: 0,
    yearly: 0,
    badge: 'Current Default',
    tagline: 'Everything to discover, explore and plan your first trip.',
    features: [
      'Explore destinations, hidden gems & temples',
      'Basic AI Trip Planner & weather checks',
      'Group Expense Splitter & settlement math',
      'Journey Journal & optional quests',
      'Join public travel communities (Phase 2)',
    ],
  },
  {
    id: 'plus',
    name: 'HANGOVA Plus',
    monthly: 99,
    yearly: 799,
    badge: 'Most Popular',
    highlight: true,
    tagline: 'For frequent explorers who want smarter AI & full trip exports.',
    features: [
      'Unlimited saved itineraries & AI regenerations',
      'Printable vouchers, PDF/Markdown & CSV exports',
      'Smart weather-aware packing assistant',
      'Priority access to verified temple circuit updates',
      'Early access to Travel Finance partner offers',
    ],
  },
  {
    id: 'family',
    name: 'HANGOVA Family',
    monthly: 199,
    yearly: 1599,
    badge: 'Up to 6 Members',
    tagline: 'Built for calm family holidays & senior-friendly pilgrimages.',
    features: [
      'Everything in Plus for up to 6 family profiles',
      'Shared trip checklist & emergency contact card',
      'Accessibility-first shrine & stay filters',
      'Unified family budget & expense tracking',
    ],
  },
  {
    id: 'host-pro',
    name: 'Host Pro',
    monthly: 499,
    yearly: 4999,
    badge: 'For Organizers',
    tagline: 'Launch, manage and settle group trips and travel clubs.',
    features: [
      'Branded community & trip organizer tools',
      'Participant management & trip announcements',
      'Transparent fee/settlement statements',
      'Admin verification badge eligibility',
    ],
  },
]

export const COMPARISON_ROWS = [
  { feature: 'Real Destination & Hidden Gem Discovery', hangova: 'Yes', mmt: 'Partial', maps: 'Yes', splitwise: 'No', ai: 'Text only' },
  { feature: 'Dedicated Temple & Pilgrimage Official Links', hangova: 'Yes', mmt: 'No', maps: 'Unverified', splitwise: 'No', ai: 'Unverified' },
  { feature: 'AI Day-wise Itinerary + Budget Check', hangova: 'Yes', mmt: 'No', maps: 'No', splitwise: 'No', ai: 'Yes' },
  { feature: 'Live Weather-Aware Packing Assistant', hangova: 'Yes', mmt: 'No', maps: 'No', splitwise: 'No', ai: 'Manual' },
  { feature: 'Group Expense Splitting & Settlement Math', hangova: 'Yes', mmt: 'No', maps: 'No', splitwise: 'Yes', ai: 'No' },
  { feature: 'Non-Lender Travel Finance & Savings Planner', hangova: 'Yes', mmt: 'EMI Push', maps: 'No', splitwise: 'No', ai: 'No' },
  { feature: 'Journey Journal & Optional Travel Quests', hangova: 'Yes', mmt: 'No', maps: 'Lists only', splitwise: 'No', ai: 'No' },
  { feature: 'Communities & Group Trip Models', hangova: 'Yes (Preview)', mmt: 'No', maps: 'No', splitwise: 'No', ai: 'No' },
  { feature: 'English, Telugu & Hindi Interface', hangova: 'Yes', mmt: 'Partial', maps: 'Yes', splitwise: 'English', ai: 'Yes' },
  { feature: 'SaaS Subscription Approval Console (Admin)', hangova: 'Yes', mmt: 'N/A', maps: 'N/A', splitwise: 'N/A', ai: 'N/A' },
]

export const PLAN_FAQS = [
  {
    q: 'Is HANGOVA Free really free to use?',
    a: 'Yes. Discovery, temple official links, basic AI itineraries, live weather checks, group expense splitting, and the Journey Journal are available at ₹0 with no credit card required.',
  },
  {
    q: 'How does subscription activation work?',
    a: 'Select a plan and submit your request. Paid plans go through a quick approval step inside the Admin Subscription Console, activating your tier immediately with a downloadable receipt. No payment card is charged during the pilot preview.',
  },
  {
    q: 'Can I switch or upgrade my plan later?',
    a: 'Yes. Upgrading to a higher plan automatically activates your new tier and cleanly marks your previous plan as SUPERSEDED so you only ever maintain one active subscription.',
  },
  {
    q: 'Where can I find travel loan and financing options?',
    a: 'Open Finance in the top navigation bar (or /loans) to use the 0% Savings-First Planner, explore authorized partner onboarding status, and view or submit travel loan readiness requests.',
  },
  {
    q: 'Is HANGOVA a lender or financial guarantor?',
    a: 'No. HANGOVA is not a lender and does not issue, approve, or collect loans. Travel Finance provides savings-first planning and future authorized partner referrals only.',
  },
]

export function getPlan(planId) {
  return PLANS.find((p) => p.id === planId) || PLANS[0]
}

export function yearlySavingsPct(plan) {
  if (!plan || !plan.monthly || !plan.yearly) return 0
  const full = plan.monthly * 12
  return Math.max(0, Math.round(((full - plan.yearly) / full) * 100))
}

export function monthlyEquivalent(sub) {
  if (!sub || !sub.amount) return 0
  return sub.billingCycle === 'yearly' ? Math.round(sub.amount / 12) : Number(sub.amount)
}

export function downloadInvoiceTxt(sub) {
  const lines = [
    'HANGOVA — SaaS Subscription Receipt',
    '===================================',
    `Receipt ID   : ${sub.id}`,
    `Status       : ${sub.status}`,
    `Plan         : ${sub.planName}`,
    `Billing      : ${sub.billingCycle}`,
    `Amount       : Rs ${Number(sub.amount || 0).toLocaleString('en-IN')}`,
    `Subscriber   : ${sub.userName} <${sub.userEmail}>`,
    `Requested At : ${new Date(sub.requestedAt).toLocaleString('en-IN')}`,
    sub.decidedAt ? `Approved At  : ${new Date(sub.decidedAt).toLocaleString('en-IN')}` : null,
    sub.decidedBy ? `Approved By  : ${sub.decidedBy}` : null,
    sub.decisionNote ? `Note         : ${sub.decisionNote}` : null,
    '',
    'HANGOVA — Don\'t just travel. Belong somewhere.',
    'Note: Pilot preview receipt — no payment card was charged.',
  ].filter(Boolean)
  const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${sub.id}-receipt.txt`
  a.click()
  URL.revokeObjectURL(url)
}

export function exportSubscriptionsCsv(rows) {
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
  const header = ['Request ID', 'Plan', 'Billing Cycle', 'Amount (INR)', 'Status', 'User Name', 'User Email', 'Requested At', 'Decided By', 'Decision Note']
  const body = rows.map((r) => [
    r.id, r.planName, r.billingCycle, r.amount, r.status, r.userName, r.userEmail, r.requestedAt, r.decidedBy || '', r.decisionNote || '',
  ].map(esc).join(','))
  const blob = new Blob([[header.map(esc).join(','), ...body].join('\n')], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `hangova-subscriptions-${new Date().toISOString().slice(0, 10)}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

function readDb() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || '[]')
    return Array.isArray(raw) ? raw : []
  } catch {
    return []
  }
}

function writeDb(rows) {
  localStorage.setItem(KEY, JSON.stringify(rows))
  window.dispatchEvent(new Event('hangova-subs-changed'))
}

export function useSubscriptions() {
  const [rows, setRows] = useState(() => readDb())

  async function syncFromMongo() {
    try {
      const res = await fetch('/api/community/subscriptions')
      if (!res.ok) return
      const data = await res.json()
      if (Array.isArray(data.rows)) {
        setRows(data.rows)
        localStorage.setItem(KEY, JSON.stringify(data.rows))
      }
    } catch {}
  }

  useEffect(() => {
    syncFromMongo()
    const sync = () => {
      setRows(readDb())
      syncFromMongo()
    }
    window.addEventListener('hangova-subs-changed', sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener('hangova-subs-changed', sync)
      window.removeEventListener('storage', sync)
    }
  }, [])

  function requestSubscription({ userEmail, userName, planId, billingCycle = 'monthly', note = '' }) {
    const plan = PLANS.find((p) => p.id === planId)
    if (!plan) return null
    const price = billingCycle === 'yearly' ? plan.yearly : plan.monthly
    const record = {
      id: `SUB-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
      userEmail,
      userName,
      planId: plan.id,
      planName: plan.name,
      billingCycle,
      amount: price,
      note,
      status: plan.id === 'free' ? 'ACTIVE' : 'PENDING_APPROVAL',
      requestedAt: new Date().toISOString(),
      decidedAt: plan.id === 'free' ? new Date().toISOString() : null,
      decidedBy: plan.id === 'free' ? 'auto-free-tier' : null,
    }
    const existing = readDb().map((r) =>
      plan.id === 'free' && r.userEmail === userEmail && r.status === 'ACTIVE'
        ? { ...r, status: 'SUPERSEDED', decidedAt: new Date().toISOString() }
        : r,
    )
    writeDb([record, ...existing])
    fetch('/api/community/subscriptions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: record.id, userEmail, userName, planId: plan.id, planName: plan.name, billingCycle, amount: price, note }),
    })
      .then(() => syncFromMongo())
      .catch(() => {})
    return record
  }

  function decideSubscription(id, approve, adminEmail, note = '') {
    const all = readDb()
    const target = all.find((r) => r.id === id)
    if (!target) return
    const now = new Date().toISOString()
    const next = all.map((r) => {
      if (r.id === id) {
        return {
          ...r,
          status: approve ? 'ACTIVE' : 'REJECTED',
          decidedAt: now,
          decidedBy: adminEmail || 'admin@hangova.ai',
          decisionNote: note,
        }
      }
      if (approve && r.userEmail === target.userEmail && r.status === 'ACTIVE') {
        return {
          ...r,
          status: 'SUPERSEDED',
          decidedAt: now,
          decisionNote: `Replaced by ${target.planName} (${target.id})`,
        }
      }
      return r
    })
    writeDb(next)
    fetch(`/api/community/subscriptions/${encodeURIComponent(id)}/decide`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ approve, adminEmail, note }),
    })
      .then(() => syncFromMongo())
      .catch(() => {})
  }

  function cancelSubscription(id) {
    const next = readDb().map((r) =>
      r.id === id ? { ...r, status: 'CANCELLED', decidedAt: new Date().toISOString() } : r,
    )
    writeDb(next)
    fetch(`/api/community/subscriptions/${encodeURIComponent(id)}/cancel`, { method: 'POST' })
      .then(() => syncFromMongo())
      .catch(() => {})
  }

  function resetDemoSubscriptions() {
    writeDb([])
  }

  function activeSubscriptionFor(email) {
    return rows.find((r) => r.userEmail === email && r.status === 'ACTIVE') || null
  }

  function activePlanFor(email) {
    const found = activeSubscriptionFor(email)
    return found ? found.planId : 'free'
  }

  return {
    rows,
    requestSubscription,
    decideSubscription,
    cancelSubscription,
    resetDemoSubscriptions,
    activeSubscriptionFor,
    activePlanFor,
  }
}
