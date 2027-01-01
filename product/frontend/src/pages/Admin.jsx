import { useEffect, useState } from 'react'
import { api } from '../api'
import { useAuth } from '../auth'
import {
  exportSubscriptionsCsv,
  monthlyEquivalent,
  useSubscriptions,
} from '../subscriptions'
import { useToast } from '../components/Toast'
import Modal from '../components/Modal'
import {
  Empty,
  ErrorBox,
  Loading,
  OkBox,
  StatusBadge,
  prettyDate,
  rupees,
  shortDateTime,
} from '../components/ui'

const TABS = [
  { v: 'subscriptions', l: 'Subscriptions' },
  { v: 'loans', l: 'Loan requests' },
  { v: 'bookings', l: 'Bookings' },
  { v: 'users', l: 'Users' },
  { v: 'activity', l: 'Activity' },
]

const SUB_FILTERS = ['ALL', 'PENDING_APPROVAL', 'ACTIVE', 'REJECTED', 'CANCELLED', 'SUPERSEDED']

export default function Admin() {
  const { user } = useAuth()
  const toast = useToast()
  const { rows: subscriptions, decideSubscription } = useSubscriptions()
  const [tab, setTab] = useState('subscriptions')
  const [subFilter, setSubFilter] = useState('ALL')
  const [overview, setOverview] = useState(null)
  const [loans, setLoans] = useState(null)
  const [bookings, setBookings] = useState(null)
  const [users, setUsers] = useState(null)
  const [activity, setActivity] = useState(null)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [busyId, setBusyId] = useState(null)

  // Clean in-app modal state (replaces browser prompt/confirm)
  const [subDecision, setSubDecision] = useState(null) // { sub, approve }
  const [subNote, setSubNote] = useState('')
  const [loanDecision, setLoanDecision] = useState(null) // { loan, approve }
  const [loanApprovedAmt, setLoanApprovedAmt] = useState('')
  const [loanNote, setLoanNote] = useState('')
  const [disburseTarget, setDisburseTarget] = useState(null)

  useEffect(() => {
    api.adminOverview().then(setOverview).catch(() => setOverview(null))
  }, [])

  useEffect(() => {
    setError('')
    if (tab === 'loans') api.allLoans().then(setLoans).catch((e) => setError(e.message))
    if (tab === 'bookings') api.adminBookings().then(setBookings).catch((e) => setError(e.message))
    if (tab === 'users') api.adminUsers().then(setUsers).catch((e) => setError(e.message))
    if (tab === 'activity') api.adminActivity(60).then(setActivity).catch((e) => setError(e.message))
  }, [tab])

  function confirmSubDecision() {
    if (!subDecision) return
    const { sub, approve } = subDecision
    const note = subNote.trim() || (approve ? 'Approved by administrator' : 'Rejected by administrator')
    decideSubscription(sub.id, approve, user?.email, note)
    toast.push(
      approve ? `Approved ${sub.planName} for ${sub.userEmail}` : `Rejected ${sub.id}`,
      approve ? 'ok' : 'info',
    )
    setSubDecision(null)
    setSubNote('')
  }

  async function confirmLoanDecision() {
    if (!loanDecision) return
    const { loan, approve } = loanDecision
    if (!approve && !loanNote.trim()) {
      setError('Please enter a reason for rejecting this loan request.')
      return
    }
    const approved = approve && loanApprovedAmt.trim() !== '' ? Number(loanApprovedAmt) : undefined
    setBusyId(loan.id)
    setError('')
    setMessage('')
    try {
      const fn = approve ? api.approveLoan : api.rejectLoan
      const res = await fn(loan.id, { approvedAmount: approved, note: loanNote.trim() || undefined })
      setMessage(`${res.reference} ${approve ? 'approved' : 'rejected'}.`)
      setLoans(await api.allLoans())
      setOverview(await api.adminOverview())
      setLoanDecision(null)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusyId(null)
    }
  }

  async function confirmDisburse() {
    if (!disburseTarget) return
    setBusyId(disburseTarget.id)
    setError('')
    try {
      const res = await api.disburseLoan(disburseTarget.id)
      setMessage(`${res.reference} disbursed.`)
      setLoans(await api.allLoans())
      setOverview(await api.adminOverview())
      setDisburseTarget(null)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusyId(null)
    }
  }

  async function toggleUser(u) {
    setBusyId(u.id)
    setError('')
    try {
      await api.adminUpdateUser(u.id, { enabled: !u.enabled })
      setUsers(await api.adminUsers())
      setMessage(`${u.email} ${u.enabled ? 'disabled' : 'enabled'}.`)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusyId(null)
    }
  }

  const pending = (loans || []).filter((l) => l.status === 'PENDING')
  const pendingSubs = subscriptions.filter((s) => s.status === 'PENDING_APPROVAL')
  const activeSubs = subscriptions.filter((s) => s.status === 'ACTIVE')
  const demoMrr = activeSubs.reduce((sum, s) => sum + monthlyEquivalent(s), 0)
  const filteredSubs =
    subFilter === 'ALL' ? subscriptions : subscriptions.filter((s) => s.status === subFilter)
  const bk = overview?.bookings

  return (
    <>
      <div className="inner-hero">
        <span className="mmt-eyebrow" style={{ marginBottom: 8 }}>
          HANGOVA Operations · Admin &amp; Nominee Console
        </span>
        <h1>Operations &amp; Governance</h1>
        <p>
          Approve SaaS subscription requests, review travel loan applications as nominee, monitor
          bookings, manage user accounts and inspect the platform activity log.
        </p>
      </div>

      <ErrorBox error={error} onClose={() => setError('')} />
      <OkBox message={message} onClose={() => setMessage('')} />

      {bk && (
        <div className="grid c4" style={{ marginBottom: 18 }}>
          <div className="stat">
            <div className="v">{bk.total}</div>
            <div className="l">Bookings</div>
            <div className="s">
              {bk.confirmed} confirmed · {bk.cancelled} cancelled
            </div>
          </div>
          <div className="stat">
            <div className="v" style={{ color: 'var(--green)' }}>
              {rupees(bk.confirmedValue)}
            </div>
            <div className="l">Confirmed value</div>
          </div>
          <div className="stat">
            <div className="v" style={{ color: 'var(--amber)' }}>
              {pendingSubs.length}
            </div>
            <div className="l">Pending subscriptions</div>
            <div className="s">{activeSubs.length} active · Est. MRR {rupees(demoMrr)}</div>
          </div>
          <div className="stat">
            <div className="v">{overview?.activityEntries ?? 0}</div>
            <div className="l">Activity entries</div>
          </div>
        </div>
      )}

      <div className="row between" style={{ marginBottom: 16 }}>
        <div className="row">
          {TABS.map((t) => (
            <button
              key={t.v}
              className={`chip ${tab === t.v ? 'on' : ''}`}
              onClick={() => setTab(t.v)}
            >
              {t.l}
              {t.v === 'subscriptions' && pendingSubs.length > 0 ? ` (${pendingSubs.length})` : ''}
              {t.v === 'loans' && pending.length > 0 ? ` (${pending.length})` : ''}
            </button>
          ))}
        </div>
        {tab === 'subscriptions' && subscriptions.length > 0 && (
          <button
            type="button"
            className="sm"
            onClick={() => {
              exportSubscriptionsCsv(subscriptions)
              toast.push('Exported subscriptions CSV', 'ok')
            }}
          >
            Export CSV
          </button>
        )}
      </div>

      {/* ---------------- subscriptions ---------------- */}
      {tab === 'subscriptions' && (
        <div className="stack" style={{ gap: 14 }}>
          {subscriptions.length > 0 && (
            <div className="chips">
              {SUB_FILTERS.map((f) => {
                const count =
                  f === 'ALL'
                    ? subscriptions.length
                    : subscriptions.filter((s) => s.status === f).length
                if (f !== 'ALL' && count === 0) return null
                return (
                  <button
                    key={f}
                    type="button"
                    className={`chip ${subFilter === f ? 'on' : ''}`}
                    onClick={() => setSubFilter(f)}
                    style={{ fontSize: 12 }}
                  >
                    {f.replace('_', ' ')} ({count})
                  </button>
                )
              })}
            </div>
          )}

          {filteredSubs.length === 0 ? (
            <div className="card">
              <Empty icon="★" title={subscriptions.length === 0 ? 'No subscription requests yet' : 'No requests match this filter'}>
                Sign in as a Traveller, open <b>Plans</b>, and request a plan to test approval here.
              </Empty>
            </div>
          ) : (
            filteredSubs.map((s) => (
              <div className="card" key={s.id}>
                <div className="row between" style={{ alignItems: 'flex-start', marginBottom: 10 }}>
                  <div>
                    <div className="row" style={{ gap: 8, marginBottom: 4 }}>
                      <span className="mono faint" style={{ fontSize: 12 }}>{s.id}</span>
                      <StatusBadge status={s.status} />
                    </div>
                    <h2 style={{ fontSize: 19, margin: '0 0 2px' }}>{s.planName}</h2>
                    <p style={{ margin: 0, fontSize: 13 }}>
                      {s.userName} · {s.userEmail} · <span style={{ textTransform: 'capitalize' }}>{s.billingCycle}</span>
                    </p>
                    <div className="faint" style={{ fontSize: 12, marginTop: 4 }}>
                      Requested {shortDateTime(s.requestedAt)}
                      {s.decidedAt ? ` · decided ${shortDateTime(s.decidedAt)} by ${s.decidedBy || 'system'}` : ''}
                    </div>
                    {s.note && (
                      <div className="alert info" style={{ margin: '10px 0 0', padding: '8px 12px', fontSize: 12.5 }}>
                        <b>Requester note:</b> {s.note}
                      </div>
                    )}
                    {s.decisionNote && (
                      <div className="faint" style={{ fontSize: 12.5, marginTop: 6 }}>
                        <b>Decision note:</b> {s.decisionNote}
                      </div>
                    )}
                  </div>
                  <div className="right">
                    <div className="mono" style={{ fontSize: 20, fontWeight: 800 }}>
                      {rupees(s.amount)}
                    </div>
                    <div className="faint" style={{ fontSize: 11.5 }}>{s.billingCycle} billing</div>
                  </div>
                </div>

                {s.status === 'PENDING_APPROVAL' && (
                  <div className="row end" style={{ marginTop: 12, gap: 8 }}>
                    <button
                      type="button"
                      className="primary sm"
                      onClick={() => {
                        setSubNote('Approved by administrator')
                        setSubDecision({ sub: s, approve: true })
                      }}
                    >
                      Approve &amp; Activate
                    </button>
                    <button
                      type="button"
                      className="danger sm"
                      onClick={() => {
                        setSubNote('')
                        setSubDecision({ sub: s, approve: false })
                      }}
                    >
                      Reject
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* ---------------- loans ---------------- */}
      {tab === 'loans' &&
        (!loans ? (
          <Loading label="Loading loan requests" />
        ) : loans.length === 0 ? (
          <div className="card">
            <Empty icon="₹" title="No loan requests" />
          </div>
        ) : (
          <div className="stack">
            {loans.map((l) => (
              <div className="card" key={l.id}>
                <div className="row between" style={{ marginBottom: 10, alignItems: 'flex-start' }}>
                  <div style={{ minWidth: 0 }}>
                    <div className="row" style={{ marginBottom: 4 }}>
                      <span className="mono faint" style={{ fontSize: 12 }}>
                        {l.reference}
                      </span>
                      <StatusBadge status={l.status} />
                    </div>
                    <h2 style={{ fontSize: 16, marginBottom: 2 }}>
                      {l.userName} · {l.userEmail}
                    </h2>
                    <p style={{ margin: 0, fontSize: 13 }}>
                      {l.purpose}
                      {l.destination ? ` · ${l.destination}` : ''}
                      {l.travelDate ? ` · ${prettyDate(l.travelDate)}` : ''} · {l.durationMonths} months
                    </p>
                    {l.contactNumber && (
                      <p className="faint" style={{ margin: '4px 0 0', fontSize: 12.5 }}>
                        Contact {l.contactNumber}
                      </p>
                    )}
                  </div>
                  <div className="right nowrap">
                    <div className="mono" style={{ fontSize: 18 }}>
                      {rupees(l.amount)}
                    </div>
                    {l.approvedAmount > 0 && (
                      <div className="faint" style={{ fontSize: 12 }}>
                        approved {rupees(l.approvedAmount)}
                      </div>
                    )}
                  </div>
                </div>

                {l.decisionNote && (
                  <div className="alert info" style={{ marginBottom: 0 }}>
                    {l.decisionNote}
                    {l.nomineeName ? ` — ${l.nomineeName}, ${shortDateTime(l.decidedAt)}` : ''}
                  </div>
                )}

                {l.status === 'PENDING' && (
                  <div className="row end" style={{ marginTop: 14, gap: 8 }}>
                    <button
                      className="primary sm"
                      disabled={busyId === l.id}
                      onClick={() => {
                        setLoanApprovedAmt('')
                        setLoanNote('')
                        setLoanDecision({ loan: l, approve: true })
                      }}
                    >
                      Approve
                    </button>
                    <button
                      className="danger sm"
                      disabled={busyId === l.id}
                      onClick={() => {
                        setLoanApprovedAmt('')
                        setLoanNote('')
                        setLoanDecision({ loan: l, approve: false })
                      }}
                    >
                      Reject
                    </button>
                  </div>
                )}

                {l.status === 'APPROVED' && (
                  <div className="row end" style={{ marginTop: 14 }}>
                    <button className="sm" disabled={busyId === l.id} onClick={() => setDisburseTarget(l)}>
                      Mark as disbursed
                    </button>
                  </div>
                )}

                {l.fundedBookingIds?.length > 0 && (
                  <div className="faint" style={{ fontSize: 12, marginTop: 10 }}>
                    Funding {l.fundedBookingIds.length} booking
                    {l.fundedBookingIds.length === 1 ? '' : 's'}
                  </div>
                )}
              </div>
            ))}
          </div>
        ))}

      {/* ---------------- bookings ---------------- */}
      {tab === 'bookings' &&
        (!bookings ? (
          <Loading label="Loading bookings" />
        ) : bookings.length === 0 ? (
          <div className="card">
            <Empty icon="☑" title="No bookings yet" />
          </div>
        ) : (
          <div className="card flush">
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Reference</th>
                    <th>Traveller</th>
                    <th>Booking</th>
                    <th>Destination</th>
                    <th>Status</th>
                    <th className="right">Amount</th>
                    <th className="right">Refund</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((b) => (
                    <tr key={b.id}>
                      <td className="mono nowrap">{b.reference}</td>
                      <td>
                        <b>{b.userName}</b>
                        <div className="faint" style={{ fontSize: 12 }}>
                          {b.userEmail}
                        </div>
                      </td>
                      <td>
                        <b>{b.title}</b>
                        <div className="faint" style={{ fontSize: 12 }}>
                          {b.type} · {b.seatOrRoom}
                        </div>
                      </td>
                      <td className="nowrap">{b.destination}</td>
                      <td>
                        <StatusBadge status={b.status} />
                      </td>
                      <td className="right mono nowrap">{rupees(b.amount)}</td>
                      <td className="right mono nowrap">
                        {b.refundAmount > 0 ? rupees(b.refundAmount) : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}

      {/* ---------------- users ---------------- */}
      {tab === 'users' &&
        (!users ? (
          <Loading label="Loading users" />
        ) : (
          <div className="card flush">
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Interests</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Joined</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td>
                        <b>{u.fullName}</b>
                        <div className="faint" style={{ fontSize: 12 }}>
                          {u.email}
                        </div>
                      </td>
                      <td>
                        <div className="chips">
                          {(u.interests || []).slice(0, 3).map((i) => (
                            <span key={i} className="badge grey">
                              {i}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td>
                        <span className={`badge ${u.role === 'ADMIN' ? 'violet' : 'sky'}`}>{u.role}</span>
                      </td>
                      <td>
                        <span className={`badge ${u.enabled ? 'green' : 'rose'}`}>
                          {u.enabled ? 'active' : 'disabled'}
                        </span>
                      </td>
                      <td className="nowrap faint">{prettyDate(u.createdAt)}</td>
                      <td className="right">
                        <button
                          className="sm"
                          disabled={busyId === u.id}
                          onClick={() => toggleUser(u)}
                        >
                          {u.enabled ? 'Disable' : 'Enable'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}

      {/* ---------------- activity ---------------- */}
      {tab === 'activity' &&
        (!activity ? (
          <Loading label="Loading activity" />
        ) : activity.length === 0 ? (
          <div className="card">
            <Empty icon="◷" title="No activity recorded yet" />
          </div>
        ) : (
          <div className="card">
            <div className="stack" style={{ gap: 0 }}>
              {activity.map((a) => (
                <div
                  key={a.id}
                  style={{ padding: '11px 0', borderBottom: '1px solid var(--line-soft)' }}
                >
                  <div className="row between">
                    <div>
                      <span className="badge grey" style={{ marginRight: 8 }}>
                        {a.category}
                      </span>
                      <b style={{ fontSize: 13.5 }}>{a.action}</b>{' '}
                      <span className="muted" style={{ fontSize: 13 }}>
                        {a.subjectLabel}
                      </span>
                    </div>
                    <span className="faint nowrap" style={{ fontSize: 12 }}>
                      {shortDateTime(a.createdAt)}
                    </span>
                  </div>
                  {a.detail && (
                    <div className="faint" style={{ fontSize: 12.5, marginTop: 3 }}>
                      {a.detail}
                      {a.actorName ? ` — by ${a.actorName}` : ''}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}

      {/* ---- Subscription Decision Modal ---- */}
      <Modal
        open={Boolean(subDecision)}
        onClose={() => setSubDecision(null)}
        title={subDecision?.approve ? 'Approve & Activate Plan' : 'Reject Subscription Request'}
        subtitle={subDecision ? `${subDecision.sub.id} · ${subDecision.sub.planName} (${subDecision.sub.userEmail})` : ''}
        width={480}
        footer={
          <div className="row end" style={{ width: '100%', gap: 8 }}>
            <button type="button" className="btn sm" onClick={() => setSubDecision(null)}>
              Cancel
            </button>
            <button
              type="button"
              className={subDecision?.approve ? 'primary sm' : 'danger sm'}
              onClick={confirmSubDecision}
            >
              {subDecision?.approve ? 'Approve & Activate' : 'Confirm Reject'}
            </button>
          </div>
        }
      >
        <p style={{ fontSize: 13, color: 'var(--muted)', marginTop: 0 }}>
          {subDecision?.approve
            ? 'Approving activates this plan immediately and marks any older active plan for this user as SUPERSEDED.'
            : 'Provide a short reason so the traveller knows why this request was rejected.'}
        </p>
        <label className="field" style={{ marginBottom: 0 }}>
          <span>Decision note</span>
          <input
            value={subNote}
            onChange={(e) => setSubNote(e.target.value)}
            placeholder={subDecision?.approve ? 'Approved by administrator' : 'Reason for rejection'}
          />
        </label>
      </Modal>

      {/* ---- Loan Decision Modal ---- */}
      <Modal
        open={Boolean(loanDecision)}
        onClose={() => setLoanDecision(null)}
        title={loanDecision?.approve ? 'Approve Loan Request' : 'Reject Loan Request'}
        subtitle={loanDecision ? `${loanDecision.loan.reference} · ${loanDecision.loan.userEmail}` : ''}
        width={480}
        footer={
          <div className="row end" style={{ width: '100%', gap: 8 }}>
            <button type="button" className="btn sm" onClick={() => setLoanDecision(null)}>
              Cancel
            </button>
            <button
              type="button"
              disabled={busyId === loanDecision?.loan?.id}
              className={loanDecision?.approve ? 'primary sm' : 'danger sm'}
              onClick={confirmLoanDecision}
            >
              {loanDecision?.approve ? 'Confirm Approval' : 'Confirm Reject'}
            </button>
          </div>
        }
      >
        {loanDecision?.approve && (
          <label className="field">
            <span>Approved amount in rupees (optional)</span>
            <input
              type="number"
              min="0"
              value={loanApprovedAmt}
              onChange={(e) => setLoanApprovedAmt(e.target.value)}
              placeholder={`Leave blank to approve ${rupees(loanDecision.loan.amount)} in full`}
            />
          </label>
        )}
        <label className="field" style={{ marginBottom: 0 }}>
          <span>{loanDecision?.approve ? 'Note for traveller (optional)' : 'Reason for rejection (required)'}</span>
          <input
            value={loanNote}
            onChange={(e) => setLoanNote(e.target.value)}
            placeholder={loanDecision?.approve ? 'Approved subject to partner terms' : 'e.g. Incomplete travel details'}
          />
        </label>
      </Modal>

      {/* ---- Disburse Confirm Modal ---- */}
      <Modal
        open={Boolean(disburseTarget)}
        onClose={() => setDisburseTarget(null)}
        title="Mark Loan as Disbursed"
        subtitle={disburseTarget ? `${disburseTarget.reference} · ${rupees(disburseTarget.approvedAmount || disburseTarget.amount)}` : ''}
        width={440}
        footer={
          <div className="row end" style={{ width: '100%', gap: 8 }}>
            <button type="button" className="btn sm" onClick={() => setDisburseTarget(null)}>
              Cancel
            </button>
            <button
              type="button"
              className="primary sm"
              disabled={busyId === disburseTarget?.id}
              onClick={confirmDisburse}
            >
              Confirm Disbursed
            </button>
          </div>
        }
      >
        <p style={{ margin: 0, fontSize: 13.5, color: 'var(--muted)' }}>
          This updates the record to <b>DISBURSED</b> to mark funds released to{' '}
          <b>{disburseTarget?.userEmail}</b>.
        </p>
      </Modal>
    </>
  )
}
