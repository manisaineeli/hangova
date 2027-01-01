import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import { useToast } from '../components/Toast'
import Modal from '../components/Modal'
import {
  Empty,
  ErrorBox,
  Loading,
  StatusBadge,
  prettyDate,
  rupees,
  shortDateTime,
  todayIso,
} from '../components/ui'
import {
  IconArrowRight,
  IconCheck,
  IconCompass,
  IconInfo,
  IconShield,
  IconSparkles,
  IconUsers,
  IconWallet,
} from '../components/Icons'

const PARTNER_CATEGORIES = [
  {
    title: 'Personal Travel Loans',
    tag: 'Banks & NBFCs',
    desc: 'Individual unsecured travel financing for domestic & international trips with independent KYC and terms directly on the lender website.',
    points: ['No group liability — strictly individual', 'Transparent APR shown before application', 'Direct lender repayment & support'],
  },
  {
    title: '0% Savings-First Goal Plan',
    tag: 'Available Now',
    active: true,
    desc: 'Break your trip budget into calm monthly self-funded targets so you travel completely debt-free with zero interest or hidden fees.',
    points: ['Instant monthly target calculator', 'Works alongside group expense splits', 'Adjust budget & months anytime'],
  },
  {
    title: 'Family & Pilgrimage Financing',
    tag: 'Partner Onboarding',
    desc: 'Dedicated flexible payment options for senior-friendly sacred circuits and multi-member family holidays once authorized partners launch.',
    points: ['Optional per-traveller participation', 'No forced auto-debits inside HANGOVA', 'Separate from hotel/stay bookings'],
  },
]

const PROCESS_STEPS = [
  { step: '01', title: 'Calculate your trip budget', desc: 'Use AI Trip Studio or the slider below to estimate total per-person cost.' },
  { step: '02', title: 'Choose savings or financing', desc: 'Save at 0% interest or compare official external loan platforms below.' },
  { step: '03', title: 'Review & independent KYC', desc: 'External platforms handle eligibility, credit checks, APR disclosure and approvals directly.' },
  { step: '04', title: 'Keep group splits separate', desc: 'Shared trip expenses stay transparent inside Expense Split — never mixed with loans.' },
]

const LOAN_PLATFORMS = [
  {
    id: 'slice',
    code: 'SL',
    name: 'slice',
    category: 'Digital / Instant',
    bestFor: 'Young professionals & digital banking users',
    summary: 'Digital banking and credit platform in India (small finance bank ecosystem). Check live products and terms directly on the official site.',
    url: 'https://slice.bank.in',
    accent: '#7C3AED',
  },
  {
    id: 'mpokket',
    code: 'MP',
    name: 'mPokket',
    category: 'Students & Young Pros',
    bestFor: 'College students & first-time salaried borrowers',
    summary: 'Short-term digital credit app catering to students and young professionals. Verify current eligibility, NBFC partner and fees on site.',
    url: 'https://www.mpokket.in',
    accent: '#0D9488',
  },
  {
    id: 'kreditbee',
    code: 'KB',
    name: 'KreditBee',
    category: 'Digital / Instant',
    bestFor: 'Salaried & self-employed personal loans',
    summary: 'Online personal loan marketplace connecting borrowers with registered NBFC/bank lenders. Check current APR and processing fees directly.',
    url: 'https://www.kreditbee.in',
    accent: '#D97706',
  },
  {
    id: 'moneyview',
    code: 'MV',
    name: 'Moneyview',
    category: 'Digital / Instant',
    bestFor: 'Instant digital personal loans',
    summary: 'App-based personal lending platform with digital KYC and flexible tenure options via lending partners.',
    url: 'https://moneyview.in',
    accent: '#059669',
  },
  {
    id: 'fibe',
    code: 'FB',
    name: 'Fibe (EarlySalary)',
    category: 'Students & Young Pros',
    bestFor: 'Salaried young professionals & travel expenses',
    summary: 'Formerly EarlySalary — offers personal and short-tenure digital credit directly via app and registered lending partners.',
    url: 'https://www.fibe.in',
    accent: '#2563EB',
  },
  {
    id: 'cashe',
    code: 'CH',
    name: 'CASHe',
    category: 'Digital / Instant',
    bestFor: 'Salaried professionals seeking app-based credit',
    summary: 'Digital lending platform aimed at salaried borrowers with online documentation and partner-backed personal loans.',
    url: 'https://www.cashe.co.in',
    accent: '#BE123C',
  },
  {
    id: 'navi',
    code: 'NV',
    name: 'Navi',
    category: 'Digital / Instant',
    bestFor: 'Paperless personal cash loans',
    summary: 'Digital financial services app offering personal loans with online KYC. Verify live rates and eligibility inside the official app/site.',
    url: 'https://navi.com',
    accent: '#4F46E5',
  },
  {
    id: 'lazypay',
    code: 'LP',
    name: 'LazyPay',
    category: 'Digital / Instant',
    bestFor: 'Pay-later & personal loan users (XpressLoan)',
    summary: 'Digital credit and XpressLoan platform. Check current availability, repayment dates and disclosed charges directly.',
    url: 'https://lazypay.in/personal-loan',
    accent: '#E11D48',
  },
  {
    id: 'bajaj',
    code: 'BF',
    name: 'Bajaj Finserv',
    category: 'NBFC',
    bestFor: 'Established NBFC personal & travel loans',
    summary: 'Major Indian NBFC offering personal and flexible-tenure loans. Check official documentation, APR and foreclosure rules on site.',
    url: 'https://www.bajajfinserv.in',
    accent: '#0284C7',
  },
  {
    id: 'hdfc',
    code: 'HD',
    name: 'HDFC Bank',
    category: 'Banks',
    bestFor: 'Existing account holders & larger trip budgets',
    summary: 'Leading private-sector bank offering personal loans with transparent Key Fact Statements and branch/digital support.',
    url: 'https://www.hdfcbank.com/personal/borrow/popular-loans/personal-loan',
    accent: '#1D4ED8',
  },
  {
    id: 'icici',
    code: 'IC',
    name: 'ICICI Bank',
    category: 'Banks',
    bestFor: 'Salaried & pre-approved bank customers',
    summary: 'Major Indian private bank offering digital and branch-assisted personal loans. Review live rates and fees on the official page.',
    url: 'https://www.icicibank.com/personal-banking/loans/personal-loan',
    accent: '#C2410C',
  },
  {
    id: 'sbi',
    code: 'SB',
    name: 'State Bank of India (SBI)',
    category: 'Banks',
    bestFor: 'Public-sector bank personal loans',
    summary: 'India’s largest public-sector bank offering personal loan schemes (including Xpress Credit). Check eligibility directly on SBI.',
    url: 'https://sbi.bank.in/web/personal-banking/loans/personal-loans',
    accent: '#0369A1',
  },
  {
    id: 'idfc',
    code: 'ID',
    name: 'IDFC FIRST Bank',
    category: 'Banks',
    bestFor: 'Digital-first bank personal loans',
    summary: 'Private-sector bank offering paperless personal loans with disclosed repayment schedules on its official portal.',
    url: 'https://www.idfcfirstbank.com/personal-banking/loans/personal-loan',
    accent: '#991B1B',
  },
]

const PLATFORM_CATS = ['All', 'Digital / Instant', 'Students & Young Pros', 'Banks', 'NBFC']

export default function Loans() {
  const toast = useToast()
  const [loans, setLoans] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [applyOpen, setApplyOpen] = useState(false)

  // Savings-first planner (0% debt-free)
  const [goalAmount, setGoalAmount] = useState(36000)
  const [saveMonths, setSaveMonths] = useState(6)

  // External loan platforms directory filter
  const [platformCat, setPlatformCat] = useState('All')
  const [platformQuery, setPlatformQuery] = useState('')
  const [loanFilter, setLoanFilter] = useState('ALL')

  // Travel loan request form
  const [amount, setAmount] = useState(40000)
  const [purpose, setPurpose] = useState('')
  const [destination, setDestination] = useState('')
  const [travelDate, setTravelDate] = useState(todayIso(30))
  const [months, setMonths] = useState(12)
  const [contact, setContact] = useState('')

  async function load() {
    setError('')
    try {
      setLoans(await api.myLoans())
    } catch (err) {
      setError(err.message)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const monthlySavings = Math.ceil(Number(goalAmount || 0) / Math.max(1, Number(saveMonths || 1)))
  const totalRequested = (loans || []).reduce((s, l) => s + Number(l.approvedAmount || l.amount || 0), 0)
  const disbursedCount = (loans || []).filter((l) => l.status === 'DISBURSED').length
  const pendingCount = (loans || []).filter((l) => l.status === 'PENDING').length
  const shownPlatforms = LOAN_PLATFORMS.filter((p) => {
    if (platformCat !== 'All' && p.category !== platformCat) return false
    const q = platformQuery.trim().toLowerCase()
    if (!q) return true
    return `${p.name} ${p.category} ${p.bestFor} ${p.summary}`.toLowerCase().includes(q)
  })

  async function submitLoan(e) {
    e.preventDefault()
    if (!purpose.trim()) return
    setError('')
    setBusy(true)
    try {
      const loan = await api.applyLoan({
        amount: Number(amount),
        purpose: purpose.trim(),
        destination: destination.trim() || null,
        travelDate,
        durationMonths: Number(months),
        contactNumber: contact.trim() || null,
      })
      toast.push(`Travel loan request ${loan.reference} submitted`, 'ok')
      setPurpose('')
      setDestination('')
      setApplyOpen(false)
      await load()
    } catch (err) {
      setError(err.message)
      toast.push(err.message, 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <div className="inner-hero">
        <div className="row between" style={{ position: 'relative', zIndex: 2, alignItems: 'flex-end', flexWrap: 'wrap', gap: 16 }}>
          <div style={{ maxWidth: 680 }}>
            <span className="mmt-eyebrow" style={{ marginBottom: 8 }}>
              <IconWallet size={12} /> Hangova Travel Finance &amp; Loan Options
            </span>
            <h1>Flexible Ways to Fund Your Journey</h1>
            <p>
              Plan debt-free with our 0% Savings-First Calculator, track individual travel loan
              requests, and prepare for authorized RBI-regulated partner offers — all separate from
              group expense splitting.
            </p>
          </div>
          <div className="row" style={{ gap: 10 }}>
            <button type="button" className="btn gold" onClick={() => setApplyOpen(true)}>
              Apply for Travel Loan <IconArrowRight size={14} />
            </button>
            <Link to="/expenses" className="btn sm" style={{ background: 'rgba(255,255,255,0.12)', color: '#FFFFFF', border: '1px solid rgba(255,255,255,0.28)', boxShadow: 'none' }}>
              Expense Split
            </Link>
          </div>
        </div>
      </div>

      {/* ---- Finance Summary KPI Strip ---- */}
      <div className="grid c4" style={{ marginBottom: 22 }}>
        <div className="stat">
          <div className="v" style={{ color: '#0F766E' }}>{rupees(monthlySavings)}</div>
          <div className="l">Monthly Savings Target</div>
          <div className="s">0% interest · {saveMonths} months</div>
        </div>
        <div className="stat">
          <div className="v">{loans ? loans.length : '—'}</div>
          <div className="l">Total Loan Requests</div>
          <div className="s">{disbursedCount} disbursed · {pendingCount} pending</div>
        </div>
        <div className="stat">
          <div className="v">{loans ? rupees(totalRequested) : '—'}</div>
          <div className="l">Tracked Loan Volume</div>
          <div className="s">Individual traveller requests</div>
        </div>
        <div className="stat">
          <div className="v" style={{ color: '#0B1220' }}>Non-Lender</div>
          <div className="l">Platform Model</div>
          <div className="s">Zero forced debt or guarantees</div>
        </div>
      </div>

      {/* ---- Interactive Savings Planner + 4-Step Flow ---- */}
      <div className="grid hero" style={{ gap: 20, marginBottom: 22, alignItems: 'stretch' }}>
        <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div className="row between" style={{ marginBottom: 10 }}>
              <div>
                <span className="badge teal" style={{ marginBottom: 6 }}>Available Now</span>
                <h2 style={{ fontSize: 24, margin: 0 }}>0% Savings-First Planner</h2>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 10.5, fontWeight: 800, color: '#0F766E', textTransform: 'uppercase', letterSpacing: 0.7 }}>
                  Target / Month
                </div>
                <div className="mono" style={{ fontSize: 28, fontWeight: 800, color: '#0B1220' }}>
                  {rupees(monthlySavings)}
                </div>
              </div>
            </div>

            <div style={{ marginTop: 18 }}>
              <div className="row between" style={{ fontSize: 13.5, marginBottom: 6 }}>
                <span className="muted">Target trip budget</span>
                <b className="mono">{rupees(goalAmount)}</b>
              </div>
              <input
                type="range"
                min="5000"
                max="300000"
                step="1000"
                value={goalAmount}
                onChange={(e) => setGoalAmount(Number(e.target.value))}
                style={{ width: '100%', padding: 0, border: 'none', background: 'transparent', accentColor: '#0D9488' }}
              />
              <div className="row between faint" style={{ fontSize: 11.5, marginTop: 2 }}>
                <span>₹5,000</span>
                <span>₹1,50,000</span>
                <span>₹3,00,000</span>
              </div>
            </div>

            <div style={{ marginTop: 16 }}>
              <div className="muted" style={{ fontSize: 12.5, fontWeight: 600, marginBottom: 8 }}>
                Saving horizon
              </div>
              <div className="chips">
                {[2, 3, 4, 6, 9, 12, 18].map((m) => (
                  <button
                    type="button"
                    key={m}
                    className={`chip ${saveMonths === m ? 'on' : ''}`}
                    onClick={() => setSaveMonths(m)}
                  >
                    {m} mo
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div
            style={{
              marginTop: 20,
              padding: '14px 16px',
              borderRadius: 12,
              background: '#F0FDFA',
              border: '1px solid #99F6E4',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              flexWrap: 'wrap',
            }}
          >
            <div style={{ fontSize: 13, color: '#134E4A' }}>
              <b>Prefer flexible monthly financing?</b> Submit an individual travel loan request for review.
            </div>
            <button type="button" className="primary sm" onClick={() => { setAmount(goalAmount); setMonths(Math.max(3, saveMonths)); setApplyOpen(true) }}>
              Request {rupees(goalAmount)}
            </button>
          </div>
        </div>

        <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 16 }}>
          <div className="trip-card-visual" aria-label="HANGOVA Trip Card concept preview">
            <div className="row between" style={{ fontSize: 11, fontWeight: 800, letterSpacing: '1.4px', color: 'rgba(244,249,248,0.86)' }}>
              <span>HANGOVA TRIP CARD</span>
              <span style={{ color: '#7CE7DB' }}>VIRTUAL · PREPAID</span>
            </div>
            <div className="mono" style={{ fontSize: 20, letterSpacing: '2.6px', color: '#CCFBF1', margin: '24px 0 20px', fontWeight: 700 }}>
              4532 •••• •••• 8842
            </div>
            <div className="row between" style={{ fontSize: 11, color: 'rgba(244,249,248,0.75)' }}>
              <div>
                <div style={{ fontSize: 9.5, textTransform: 'uppercase', letterSpacing: 0.8 }}>Budget Lock</div>
                <b style={{ fontSize: 14, color: '#FFFFFF' }}>{rupees(goalAmount)}</b>
              </div>
              <div>
                <div style={{ fontSize: 9.5, textTransform: 'uppercase', letterSpacing: 0.8 }}>Tenure</div>
                <b style={{ fontSize: 14, color: '#FFFFFF' }}>{saveMonths} mo goal</b>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 9.5, textTransform: 'uppercase', letterSpacing: 0.8 }}>Issuer</div>
                <b style={{ fontSize: 12.5, color: '#7CE7DB' }}>RBI Partner</b>
              </div>
            </div>
          </div>

          <div>
            <span className="badge gold" style={{ marginBottom: 6 }}>Roadmap Concept · Not Yet Issued</span>
            <h3 style={{ margin: '0 0 4px', textTransform: 'none', letterSpacing: 0, fontSize: 17, color: 'var(--text)' }}>
              Virtual Trip Card &amp; Budget Cap
            </h3>
            <p style={{ fontSize: 12.8, color: 'var(--muted)', margin: 0, lineHeight: 1.5 }}>
              Future prepaid card via an RBI-licensed partner — auto-freezes at trip end with unused balance refunded to UPI/bank.
            </p>
          </div>
        </div>
      </div>

      {/* ---- External Loan & Credit Platforms Directory ---- */}
      <div className="card" style={{ marginBottom: 22 }} id="loan-platforms">
        <div className="row between" style={{ gap: 12, marginBottom: 14, flexWrap: 'wrap' }}>
          <div>
            <div className="row" style={{ gap: 8, marginBottom: 4 }}>
              <h2 style={{ fontSize: 22, margin: 0 }}>Explore External Loan Platforms</h2>
              <span className="badge teal">
                {shownPlatforms.length} official {shownPlatforms.length === 1 ? 'link' : 'links'}
              </span>
            </div>
            <p style={{ margin: 0, fontSize: 13, color: 'var(--muted)' }}>
              Direct links to well-known Indian banks, NBFCs and digital lending apps — including <b>slice</b>, <b>mPokket</b>, <b>KreditBee</b>, <b>Moneyview</b>, <b>Fibe</b> and more.
            </p>
          </div>
          <input
            type="search"
            value={platformQuery}
            onChange={(e) => setPlatformQuery(e.target.value)}
            placeholder="Search slice, mPokket, student, bank…"
            aria-label="Search loan platforms"
            style={{ maxWidth: 260 }}
          />
        </div>

        <div className="chips" style={{ marginBottom: 14 }}>
          {PLATFORM_CATS.map((c) => (
            <button
              type="button"
              key={c}
              className={`chip ${platformCat === c ? 'on' : ''}`}
              onClick={() => setPlatformCat(c)}
            >
              {c}
              {c === 'All' ? ` (${LOAN_PLATFORMS.length})` : ''}
            </button>
          ))}
        </div>

        <div className="alert info" style={{ marginBottom: 16, fontSize: 12.5 }}>
          <IconInfo size={14} style={{ verticalAlign: -2, marginRight: 6 }} />
          <b>Official Reference Directory Only:</b> HANGOVA is <b>not a lender</b> and is not currently partnered with or endorsing these providers. No interest rates, limits or approvals are promised here — always check live APR, processing fees and RBI-regulated lender details directly on each official website.
        </div>

        {shownPlatforms.length === 0 ? (
          <Empty icon={<IconWallet size={22} />} title="No matching loan platforms">
            Try clearing your search or selecting <b>All</b>.
          </Empty>
        ) : (
          <div className="grid c3" style={{ gap: 14 }}>
            {shownPlatforms.map((p) => (
              <div
                key={p.id}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  padding: 16,
                  borderRadius: 14,
                  background: 'var(--bg-soft)',
                  border: '1px solid var(--line)',
                  transition: 'transform 0.16s ease, border-color 0.16s ease',
                }}
              >
                <div className="row between" style={{ marginBottom: 10, alignItems: 'flex-start' }}>
                  <div className="row" style={{ gap: 10 }}>
                    <span
                      className="mono"
                      style={{
                        width: 38,
                        height: 38,
                        borderRadius: 11,
                        background: p.accent,
                        color: '#FFFFFF',
                        display: 'grid',
                        placeItems: 'center',
                        fontSize: 12.5,
                        fontWeight: 800,
                        flexShrink: 0,
                      }}
                    >
                      {p.code}
                    </span>
                    <div>
                      <b style={{ display: 'block', fontSize: 15.5, color: 'var(--text)', lineHeight: 1.2 }}>
                        {p.name}
                      </b>
                      <span style={{ fontSize: 11.2, fontWeight: 700, color: 'var(--gold-dark)' }}>
                        {p.category}
                      </span>
                    </div>
                  </div>
                </div>

                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-2)', marginBottom: 5 }}>
                  Best for: {p.bestFor}
                </div>
                <p style={{ fontSize: 12.5, color: 'var(--muted)', margin: '0 0 14px', lineHeight: 1.5, flex: 1 }}>
                  {p.summary}
                </p>

                <a
                  href={p.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn sm block"
                  style={{ textDecoration: 'none', justifyContent: 'center' }}
                >
                  Visit Official Site ↗
                </a>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ---- My Travel Loan Requests Table (Live records from booking-service) ---- */}
      <div className="card" style={{ marginBottom: 22 }}>
        <div className="row between" style={{ marginBottom: 14, flexWrap: 'wrap', gap: 10 }}>
          <div>
            <h2 style={{ fontSize: 22, margin: 0 }}>My Travel Loan Requests</h2>
            <p style={{ margin: '2px 0 0', fontSize: 13, color: 'var(--muted)' }}>
              Track submitted applications, approval status, and disbursed amounts.
            </p>
          </div>
          <button type="button" className="primary sm" onClick={() => setApplyOpen(true)}>
            + New Loan Request
          </button>
        </div>

        <ErrorBox error={error} onClose={() => setError('')} />

        {loans && loans.length > 0 && (
          <div className="chips" style={{ marginBottom: 12 }}>
            {['ALL', 'PENDING', 'APPROVED', 'DISBURSED', 'REJECTED'].map((st) => {
              const cnt = st === 'ALL' ? loans.length : loans.filter((x) => x.status === st).length
              if (st !== 'ALL' && cnt === 0) return null
              return (
                <button
                  key={st}
                  type="button"
                  className={`chip ${loanFilter === st ? 'on' : ''}`}
                  onClick={() => setLoanFilter(st)}
                  style={{ fontSize: 12 }}
                >
                  {st} ({cnt})
                </button>
              )
            })}
          </div>
        )}

        {!loans ? (
          <Loading label="Loading loan applications" />
        ) : loans.length === 0 ? (
          <Empty
            icon={<IconWallet size={24} />}
            title="No loan requests yet"
            action={
              <button type="button" className="primary sm" onClick={() => setApplyOpen(true)}>
                Create Your First Request
              </button>
            }
          >
            Submit an individual financing request whenever you want flexible trip budgeting.
          </Empty>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Purpose &amp; Trip</th>
                  <th>Tenure</th>
                  <th>Status</th>
                  <th className="right">Amount</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {loans
                  .filter((l) => loanFilter === 'ALL' || l.status === loanFilter)
                  .map((l) => (
                  <tr key={l.id}>
                    <td className="mono">{l.reference}</td>
                    <td>
                      <b>{l.purpose}</b>
                      <div className="faint" style={{ fontSize: 12 }}>
                        {l.destination || 'Flexible destination'}
                        {l.decisionNote ? ` · ${l.decisionNote}` : ''}
                      </div>
                    </td>
                    <td className="nowrap">{l.durationMonths} months</td>
                    <td><StatusBadge status={l.status} /></td>
                    <td className="right mono nowrap">{rupees(l.approvedAmount || l.amount)}</td>
                    <td className="faint nowrap">{prettyDate(l.createdAt) || shortDateTime(l.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ---- Explicit Non-Lender Compliance Disclosure ---- */}
      <div className="card" style={{ borderColor: '#E2E8F0', background: '#F8FAFC' }}>
        <div className="row" style={{ gap: 12, alignItems: 'flex-start' }}>
          <IconShield size={20} style={{ color: '#0F766E', flexShrink: 0, marginTop: 2 }} />
          <div style={{ fontSize: 12.8, color: 'var(--muted)', lineHeight: 1.55 }}>
            <b style={{ color: 'var(--navy)' }}>Non-Lender Disclosure:</b> HANGOVA is <b>not a lender</b>.
            It does not issue loans, guarantee approvals, collect repayments, or act as a credit
            guarantor. External RBI-authorized lending partners independently handle KYC, eligibility,
            interest rates (APR), agreements, disbursement, and repayment. No lender rates or APRs
            are fabricated here; verified partner links appear only after legal onboarding.
          </div>
        </div>
      </div>

      {/* ---- Apply for Travel Loan Modal ---- */}
      <Modal
        open={applyOpen}
        onClose={() => setApplyOpen(false)}
        title="Apply for Travel Loan Review"
        subtitle="Submit an individual trip financing request for nominee review."
        width={580}
        footer={
          <div className="row end" style={{ width: '100%', gap: 8 }}>
            <button type="button" className="btn sm" onClick={() => setApplyOpen(false)}>
              Cancel
            </button>
            <button
              type="submit"
              form="loan-apply-form"
              className="primary sm"
              disabled={busy || !purpose.trim()}
            >
              {busy ? 'Submitting…' : 'Submit Request'}
            </button>
          </div>
        }
      >
        <form id="loan-apply-form" onSubmit={submitLoan}>
          <div className="alert info" style={{ marginBottom: 14 }}>
            <IconInfo size={14} style={{ verticalAlign: -2, marginRight: 5 }} />
            Group expense splitting stays completely separate. Only your individual share should be requested.
          </div>
          <div className="grid c2" style={{ gap: 12 }}>
            <label className="field">
              <span>Amount (₹)</span>
              <input
                type="number"
                min="1000"
                max="500000"
                step="500"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />
            </label>
            <label className="field">
              <span>Preferred tenure</span>
              <select value={months} onChange={(e) => setMonths(Number(e.target.value))}>
                {[3, 6, 9, 12, 18, 24, 36].map((m) => (
                  <option key={m} value={m}>{m} months</option>
                ))}
              </select>
            </label>
          </div>
          <div className="grid c2" style={{ gap: 12 }}>
            <label className="field">
              <span>Destination</span>
              <input
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="e.g. Goa, Kedarnath, Manali"
              />
            </label>
            <label className="field">
              <span>Travel date</span>
              <input
                type="date"
                value={travelDate}
                onChange={(e) => setTravelDate(e.target.value)}
              />
            </label>
          </div>
          <label className="field">
            <span>Trip purpose</span>
            <input
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              placeholder="e.g. Family pilgrimage to Tirupati & Kashi"
              required
            />
          </label>
          <label className="field" style={{ marginBottom: 0 }}>
            <span>Contact number (optional)</span>
            <input
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="Optional callback number"
            />
          </label>
        </form>
      </Modal>
    </>
  )
}
