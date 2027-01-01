import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import Modal from '../components/Modal'
import { useToast } from '../components/Toast'
import {
  Empty,
  ErrorBox,
  Loading,
  StatusBadge,
  prettyDate,
  rupees,
  shortDateTime,
} from '../components/ui'
import {
  IconBus,
  IconCheck,
  IconCopy,
  IconHotel,
  IconInfo,
  IconPlane,
  IconPlus,
  IconSearch,
  IconShield,
  IconTicket,
  IconTrain,
  IconTrash,
} from '../components/Icons'

const STATUS_FILTERS = [
  { v: '', l: 'All Status' },
  { v: 'CONFIRMED', l: 'Confirmed' },
  { v: 'CANCELLED', l: 'Cancelled' },
]

const TYPE_FILTERS = [
  { v: '', l: 'All Types' },
  { v: 'HOTEL', l: 'Hotels' },
  { v: 'TRANSPORT', l: 'Transport' },
]

const CANCEL_REASONS = [
  'Change of travel dates',
  'Found a better option',
  'Personal / family emergency',
  'Changed travel plans',
]

const CHECKLIST_KEY = 'hangovaa.journey.checklist'
const DEFAULT_CHECKLIST = [
  { id: 'c1', text: 'Verify official temple timings & darshan slots before departure', done: false },
  { id: 'c2', text: 'Carry valid government-issued photo ID for check-in', done: false },
  { id: 'c3', text: 'Check live Open-Meteo weather advisory 48 hours prior', done: false },
  { id: 'c4', text: 'Save offline booking voucher & emergency helpline numbers', done: false },
]

function downloadText(filename, content) {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export default function Bookings() {
  const toast = useToast()
  const [bookings, setBookings] = useState(null)
  const [summary, setSummary] = useState(null)
  const [statusFilter, setStatusFilter] = useState('')
  const [typeFilter, setTypeFilter] = useState('')
  const [query, setQuery] = useState('')
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState(null)

  // Modals
  const [voucherBooking, setVoucherBooking] = useState(null)
  const [cancelTarget, setCancelTarget] = useState(null)
  const [cancelReason, setCancelReason] = useState('')

  // Journey Checklist
  const [checklist, setChecklist] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(CHECKLIST_KEY) || 'null')
      return Array.isArray(saved) && saved.length ? saved : DEFAULT_CHECKLIST
    } catch {
      return DEFAULT_CHECKLIST
    }
  })
  const [newTask, setNewTask] = useState('')

  function persistChecklist(next) {
    setChecklist(next)
    try {
      localStorage.setItem(CHECKLIST_KEY, JSON.stringify(next))
    } catch {}
  }

  async function load() {
    setError('')
    try {
      const [b, s] = await Promise.all([api.myBookings(), api.bookingSummary()])
      setBookings(b)
      setSummary(s)
    } catch (err) {
      setError(err.message)
    }
  }

  useEffect(() => {
    load()
  }, [])

  function copyRef(ref) {
    navigator.clipboard?.writeText(ref).then(
      () => toast.push(`Copied reference ${ref}`, 'ok'),
      () => toast.push(`Reference: ${ref}`, 'info'),
    )
  }

  async function confirmCancel() {
    if (!cancelTarget) return
    setBusyId(cancelTarget.id)
    setError('')
    try {
      const res = await api.cancelBooking(cancelTarget.id, cancelReason.trim() || 'Cancelled by traveller')
      toast.push(
        `${res.reference} cancelled. ${res.refundAmount > 0 ? `Refund: ${rupees(res.refundAmount)}` : 'No refund due.'}`,
        'ok',
      )
      setCancelTarget(null)
      setCancelReason('')
      await load()
    } catch (err) {
      setError(err.message)
      toast.push(err.message, 'error')
    } finally {
      setBusyId(null)
    }
  }

  function exportVoucher(b) {
    const lines = [
      '==========================================',
      '  HANGOVA — BOOKING VOUCHER',
      '==========================================',
      `Reference    : ${b.reference}`,
      `Status       : ${b.status}`,
      `Type         : ${b.type}${b.transportMode ? ` (${b.transportMode})` : ''}`,
      `Title        : ${b.title}`,
      `Details      : ${b.subtitle || '-'}`,
      `Destination  : ${b.destination}`,
      `Amount       : ${rupees(b.amount)}`,
      `Refundable   : ${b.refundable ? 'Yes (policy applies)' : 'No'}`,
      b.refundAmount > 0 ? `Refunded     : ${rupees(b.refundAmount)}` : '',
      b.checkIn ? `Check-in     : ${prettyDate(b.checkIn)}` : '',
      b.checkOut ? `Check-out    : ${prettyDate(b.checkOut)}` : '',
      b.departureTime ? `Departs      : ${b.departureTime}` : '',
      b.arrivalTime ? `Arrives      : ${b.arrivalTime}` : '',
      `Travellers   : ${b.travellers}`,
      `Booked On    : ${shortDateTime(b.createdAt)}`,
      '',
      'IMPORTANT: Generated inside HANGOVA preview workspace.',
      'Not a live airline, railway, bus or hotel confirmation.',
    ].filter(Boolean)
    downloadText(`HANGOVA-Voucher-${b.reference}.txt`, lines.join('\n'))
    toast.push(`Downloaded receipt for ${b.reference}`, 'ok')
  }

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase()
    return (bookings || []).filter((b) => {
      if (statusFilter && b.status !== statusFilter) return false
      if (typeFilter && b.type !== typeFilter) return false
      if (q) {
        return `${b.reference} ${b.title} ${b.destination} ${b.subtitle || ''}`
          .toLowerCase()
          .includes(q)
      }
      return true
    })
  }, [bookings, statusFilter, typeFilter, query])

  const doneCount = checklist.filter((c) => c.done).length

  return (
    <>
      <div className="inner-hero">
        <div className="row between" style={{ position: 'relative', zIndex: 2, alignItems: 'flex-end' }}>
          <div>
            <h1>My Bookings &amp; Trips</h1>
            <p>
              Access your vouchers, download receipts, track cancellations and stay ready for departure.
            </p>
          </div>
          <div className="row">
            <Link to="/help" className="btn" style={{ background: 'rgba(255,255,255,0.14)', color: '#FFFFFF', borderColor: 'rgba(255,255,255,0.3)' }}>
              <IconShield size={14} /> Help &amp; Safety
            </Link>
            <Link to="/book" className="btn gold">
              + New Booking
            </Link>
          </div>
        </div>
      </div>

      <ErrorBox error={error} onClose={() => setError('')} />

      {summary && (
        <div className="grid c4" style={{ marginBottom: 20 }}>
          <div className="stat">
            <div className="v">{summary.totalBookings}</div>
            <div className="l">Total Bookings</div>
            <div className="s">{summary.hotels} stays · {summary.transport} journeys</div>
          </div>
          <div className="stat">
            <div className="v" style={{ color: 'var(--green)' }}>{summary.confirmed}</div>
            <div className="l">Confirmed</div>
            <div className="s">{rupees(summary.totalSpent)} total</div>
          </div>
          <div className="stat">
            <div className="v" style={{ color: 'var(--rose)' }}>{summary.cancelled}</div>
            <div className="l">Cancelled</div>
            <div className="s">{rupees(summary.refunded)} refunded</div>
          </div>
          <div className="stat">
            <div className="v" style={{ color: 'var(--gold-dark)' }}>
              {doneCount}/{checklist.length}
            </div>
            <div className="l">Journey Ready</div>
            <div className="s">Checklist completed</div>
          </div>
        </div>
      )}

      <div className="grid hero" style={{ alignItems: 'start' }}>
        {/* Left: Search, filters & booking vouchers */}
        <div className="stack">
          <div className="card" style={{ padding: 16 }}>
            <div className="row between" style={{ gap: 12 }}>
              <label className="field" style={{ flex: 1, minWidth: 200, margin: 0 }}>
                <span>
                  <IconSearch size={11} style={{ verticalAlign: -2 }} /> Search bookings
                </span>
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Reference, property, operator or city…"
                />
              </label>
              <div className="row" style={{ gap: 6, marginTop: 16 }}>
                {STATUS_FILTERS.map((f) => (
                  <button
                    type="button"
                    key={f.v || 'all-s'}
                    className={`chip ${statusFilter === f.v ? 'on' : ''}`}
                    onClick={() => setStatusFilter(f.v)}
                  >
                    {f.l}
                  </button>
                ))}
              </div>
            </div>
            <div className="chips" style={{ marginTop: 10 }}>
              {TYPE_FILTERS.map((f) => (
                <button
                  type="button"
                  key={f.v || 'all-t'}
                  className={`chip ${typeFilter === f.v ? 'on' : ''}`}
                  onClick={() => setTypeFilter(f.v)}
                >
                  {f.l}
                </button>
              ))}
            </div>
          </div>

          {!bookings ? (
            <Loading label="Loading bookings" />
          ) : bookings.length === 0 ? (
            <div className="card">
              <Empty
                icon={<IconTicket size={26} />}
                title="No bookings yet"
                action={
                  <Link className="btn primary" to="/book">
                    Search Stays &amp; Travel
                  </Link>
                }
              >
                Explore stays, flights, trains and buses to manage vouchers, refunds and trip readiness.
              </Empty>
            </div>
          ) : shown.length === 0 ? (
            <div className="card">
              <Empty
                icon={<IconSearch size={24} />}
                title="No bookings match your filter"
                action={
                  <button
                    className="btn"
                    onClick={() => {
                      setQuery('')
                      setStatusFilter('')
                      setTypeFilter('')
                    }}
                  >
                    Clear filters
                  </button>
                }
              />
            </div>
          ) : (
            shown.map((b) => {
              const Icon =
                b.type === 'HOTEL'
                  ? IconHotel
                  : b.transportMode === 'FLIGHT'
                    ? IconPlane
                    : b.transportMode === 'TRAIN'
                      ? IconTrain
                      : IconBus
              return (
                <div className="voucher-card" key={b.id}>
                  <div className="voucher-head">
                    <div className="row" style={{ gap: 11 }}>
                      <div className="stat-icon" style={{ width: 38, height: 38 }}>
                        <Icon size={18} />
                      </div>
                      <div>
                        <div className="row" style={{ gap: 7 }}>
                          <span className="mono" style={{ fontWeight: 700, fontSize: 13, color: 'var(--navy)' }}>
                            {b.reference}
                          </span>
                          <button
                            type="button"
                            className="ghost sm"
                            style={{ padding: '2px 7px', fontSize: 11 }}
                            onClick={() => copyRef(b.reference)}
                            title="Copy booking reference"
                          >
                            <IconCopy size={12} /> Copy
                          </button>
                          <StatusBadge status={b.status} />
                          {b.borrowRequestId && <span className="badge violet">Loan Funded</span>}
                        </div>
                        <div className="faint" style={{ fontSize: 11.5, marginTop: 2 }}>
                          Booked {shortDateTime(b.createdAt)} ·{' '}
                          {b.refundable ? 'Free cancellation tier' : 'Non-refundable fare'}
                        </div>
                      </div>
                    </div>
                    <div className="right">
                      <div className="mono" style={{ fontSize: 21, fontWeight: 800, color: 'var(--navy)' }}>
                        {rupees(b.amount)}
                      </div>
                      {b.refundAmount > 0 && (
                        <div style={{ fontSize: 12, color: 'var(--green)', fontWeight: 700 }}>
                          Refund {rupees(b.refundAmount)}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="voucher-body">
                    <h2 style={{ fontSize: 20, marginBottom: 2 }}>{b.title}</h2>
                    <p style={{ margin: '0 0 14px', fontSize: 13, color: 'var(--muted)' }}>
                      {b.subtitle} · {b.destination}
                    </p>

                    <div
                      className="grid c4"
                      style={{
                        gap: 12,
                        padding: '12px 14px',
                        background: 'var(--ivory-soft)',
                        borderRadius: 10,
                        border: '1px solid var(--line-soft)',
                      }}
                    >
                      {b.type === 'HOTEL' ? (
                        <>
                          <Detail label="Check In" value={prettyDate(b.checkIn) || '—'} />
                          <Detail label="Check Out" value={prettyDate(b.checkOut) || '—'} />
                          <Detail label="Rooms" value={`${b.rooms} room${b.rooms === 1 ? '' : 's'}`} />
                          <Detail label="Guests" value={b.travellers} />
                        </>
                      ) : (
                        <>
                          <Detail label="Mode" value={b.transportMode} />
                          <Detail label="Departs" value={b.departureTime} />
                          <Detail label="Arrives" value={b.arrivalTime} />
                          <Detail label="Travellers" value={b.travellers} />
                        </>
                      )}
                    </div>

                    {b.status === 'CANCELLED' ? (
                      <div className="row between" style={{ marginTop: 12, alignItems: 'center' }}>
                        <div className="alert error" style={{ flex: 1, margin: 0, padding: '10px 13px', fontSize: 12.5 }}>
                          Cancelled {shortDateTime(b.cancelledAt)} · {b.cancellationReason} ·{' '}
                          <b>
                            {b.refundAmount > 0
                              ? `${rupees(b.refundAmount)} refunded`
                              : 'No refund due under policy.'}
                          </b>
                        </div>
                        <button
                          type="button"
                          className="btn sm"
                          onClick={() => setVoucherBooking(b)}
                        >
                          View Receipt
                        </button>
                      </div>
                    ) : (
                      <div className="row between" style={{ marginTop: 14 }}>
                        <div className="row" style={{ gap: 8 }}>
                          <button
                            type="button"
                            className="primary sm"
                            onClick={() => setVoucherBooking(b)}
                          >
                            View Voucher &amp; Print
                          </button>
                          <button
                            type="button"
                            className="btn sm"
                            onClick={() => exportVoucher(b)}
                          >
                            Download Receipt
                          </button>
                        </div>
                        <button
                          type="button"
                          className="danger sm"
                          disabled={busyId === b.id}
                          onClick={() => {
                            setCancelTarget(b)
                            setCancelReason('')
                          }}
                        >
                          Cancel Booking
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )
            })
          )}
        </div>

        {/* Right: Journey Readiness Checklist & Safety Quick Access */}
        <div className="stack">
          <div className="card">
            <div className="row between" style={{ marginBottom: 6 }}>
              <h3 style={{ margin: 0 }}>Trip Readiness Checklist</h3>
              <span className="badge teal">
                {doneCount}/{checklist.length} done
              </span>
            </div>
            <p style={{ fontSize: 12.5, color: 'var(--muted)', marginBottom: 10 }}>
              Saved locally in this browser for your upcoming journey.
            </p>

            <div>
              {checklist.map((item) => (
                <div key={item.id} className={`checklist-row ${item.done ? 'done' : ''}`}>
                  <input
                    type="checkbox"
                    checked={item.done}
                    onChange={() =>
                      persistChecklist(
                        checklist.map((c) => (c.id === item.id ? { ...c, done: !c.done } : c)),
                      )
                    }
                    aria-label={item.text}
                  />
                  <span style={{ flex: 1 }}>{item.text}</span>
                  <button
                    type="button"
                    className="ghost sm"
                    style={{ padding: 4 }}
                    aria-label="Remove item"
                    onClick={() => persistChecklist(checklist.filter((c) => c.id !== item.id))}
                  >
                    <IconTrash size={13} />
                  </button>
                </div>
              ))}
            </div>

            <form
              className="row"
              style={{ marginTop: 12, gap: 7, flexWrap: 'nowrap' }}
              onSubmit={(e) => {
                e.preventDefault()
                const t = newTask.trim()
                if (!t) return
                persistChecklist([...checklist, { id: `c-${Date.now()}`, text: t, done: false }])
                setNewTask('')
                toast.push('Added checklist item', 'ok', 2200)
              }}
            >
              <input
                value={newTask}
                onChange={(e) => setNewTask(e.target.value)}
                placeholder="Add custom reminder…"
                style={{ padding: '8px 11px', fontSize: 13 }}
              />
              <button type="submit" className="primary sm" aria-label="Add reminder">
                <IconPlus size={14} />
              </button>
            </form>
          </div>

          <div className="card" style={{ background: 'var(--navy)', color: '#FAF8F3', borderColor: 'rgba(214,183,122,0.3)' }}>
            <div className="row" style={{ gap: 9, marginBottom: 8 }}>
              <IconShield size={20} style={{ color: 'var(--gold)' }} />
              <h2 style={{ color: '#FAF8F3', fontSize: 20, margin: 0 }}>Emergency &amp; Support</h2>
            </div>
            <p style={{ color: 'rgba(244,240,232,0.8)', fontSize: 13 }}>
              Quick access to India&apos;s national helplines, cancellation policies, privacy controls
              and full JSON account data export.
            </p>
            <div className="kv" style={{ borderColor: 'rgba(244,240,232,0.14)' }}>
              <span style={{ color: 'rgba(244,240,232,0.72)' }}>National Emergency</span>
              <b style={{ color: 'var(--gold-bright)' }}>112</b>
            </div>
            <div className="kv" style={{ borderColor: 'rgba(244,240,232,0.14)' }}>
              <span style={{ color: 'rgba(244,240,232,0.72)' }}>Tourist Helpline (India)</span>
              <b style={{ color: 'var(--gold-bright)' }}>1363</b>
            </div>
            <div className="kv" style={{ borderColor: 'rgba(244,240,232,0.14)' }}>
              <span style={{ color: 'rgba(244,240,232,0.72)' }}>Railway Helpline</span>
              <b style={{ color: 'var(--gold-bright)' }}>139</b>
            </div>
            <Link to="/help" className="btn gold block sm" style={{ marginTop: 14 }}>
              Open Help &amp; Safety Center
            </Link>
          </div>
        </div>
      </div>

      {/* ---- Printable Voucher Modal ---- */}
      <Modal
        open={Boolean(voucherBooking)}
        onClose={() => setVoucherBooking(null)}
        title="Booking Voucher"
        subtitle={voucherBooking ? `Reference ${voucherBooking.reference}` : ''}
        width={620}
        footer={
          voucherBooking && (
            <>
              <button
                type="button"
                className="btn sm"
                onClick={() => copyRef(voucherBooking.reference)}
              >
                <IconCopy size={13} /> Copy Ref
              </button>
              <button
                type="button"
                className="btn sm"
                onClick={() => exportVoucher(voucherBooking)}
              >
                Download .txt
              </button>
              <button
                type="button"
                className="primary sm"
                onClick={() => window.print()}
              >
                Print / Save PDF
              </button>
            </>
          )
        }
      >
        {voucherBooking && (
          <div className="receipt-sheet">
            <div className="receipt-banner">
              <div>
                <div style={{ fontFamily: 'var(--sans)', fontWeight: 800, letterSpacing: '1px', fontSize: 18 }}>
                  HAN<span style={{ color: 'var(--gold)' }}>GO</span>VA
                </div>
                <div style={{ fontSize: 11, color: 'rgba(244,240,232,0.75)', letterSpacing: 0.7, textTransform: 'uppercase' }}>
                  Digital Journey Voucher
                </div>
              </div>
              <div className="right">
                <div className="mono" style={{ fontSize: 15, fontWeight: 700, color: 'var(--gold-bright)' }}>
                  {voucherBooking.reference}
                </div>
                <div style={{ marginTop: 4 }}>
                  <StatusBadge status={voucherBooking.status} />
                </div>
              </div>
            </div>

            <div className="receipt-grid">
              <div>
                <div className="faint" style={{ fontSize: 10.5, fontWeight: 700, textTransform: 'uppercase' }}>Property / Service</div>
                <b style={{ fontSize: 15, color: 'var(--navy)' }}>{voucherBooking.title}</b>
                <div className="muted" style={{ fontSize: 12.5 }}>{voucherBooking.subtitle}</div>
              </div>
              <div>
                <div className="faint" style={{ fontSize: 10.5, fontWeight: 700, textTransform: 'uppercase' }}>Destination</div>
                <b style={{ fontSize: 15, color: 'var(--navy)' }}>{voucherBooking.destination}</b>
              </div>
              {voucherBooking.type === 'HOTEL' ? (
                <>
                  <Detail label="Check-In" value={prettyDate(voucherBooking.checkIn) || '—'} />
                  <Detail label="Check-Out" value={prettyDate(voucherBooking.checkOut) || '—'} />
                  <Detail label="Rooms" value={`${voucherBooking.rooms} room${voucherBooking.rooms > 1 ? 's' : ''}`} />
                  <Detail label="Guests" value={voucherBooking.travellers} />
                </>
              ) : (
                <>
                  <Detail label="Mode" value={voucherBooking.transportMode} />
                  <Detail label="Travellers" value={voucherBooking.travellers} />
                  <Detail label="Departure" value={voucherBooking.departureTime} />
                  <Detail label="Arrival" value={voucherBooking.arrivalTime} />
                </>
              )}
              <div>
                <div className="faint" style={{ fontSize: 10.5, fontWeight: 700, textTransform: 'uppercase' }}>Total Amount</div>
                <div className="mono" style={{ fontSize: 22, fontWeight: 800, color: 'var(--navy)' }}>
                  {rupees(voucherBooking.amount)}
                </div>
              </div>
              <div>
                <div className="faint" style={{ fontSize: 10.5, fontWeight: 700, textTransform: 'uppercase' }}>Booked On</div>
                <div style={{ fontSize: 13.5, fontWeight: 600 }}>{shortDateTime(voucherBooking.createdAt)}</div>
              </div>
            </div>

            <div style={{ padding: '12px 22px', background: '#FAF5E8', borderTop: '1px solid #E3D2AE', fontSize: 12, color: '#5E4820' }}>
              <b>Preview notice:</b> Generated inside HANGOVA preview workspace. Not a live airline, railway or hotel confirmation.
              financial payment receipt.
            </div>
          </div>
        )}
      </Modal>

      {/* ---- Editorial Cancel Confirmation Modal ---- */}
      <Modal
        open={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        title="Cancel Booking"
        subtitle={cancelTarget ? `${cancelTarget.reference} · ${cancelTarget.title}` : ''}
        width={520}
        footer={
          <>
            <button type="button" className="btn sm" onClick={() => setCancelTarget(null)}>
              Keep Booking
            </button>
            <button
              type="button"
              className="danger sm"
              disabled={busyId === cancelTarget?.id}
              onClick={confirmCancel}
            >
              {busyId === cancelTarget?.id ? (
                <>
                  <span className="spin" /> Cancelling…
                </>
              ) : (
                'Confirm Cancellation'
              )}
            </button>
          </>
        }
      >
        {cancelTarget && (
          <>
            <div className="alert info" style={{ fontSize: 13 }}>
              <IconCheck size={14} style={{ verticalAlign: -2 }} /> Refund is calculated
              automatically from the cancellation tier:{' '}
              <b>100% inside 72h, 50% inside 24h, 0% on the day</b>.
            </div>

            <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: 'var(--muted)', marginBottom: 8 }}>
              Quick reason (optional)
            </div>
            <div className="chips" style={{ marginBottom: 14 }}>
              {CANCEL_REASONS.map((r) => (
                <button
                  type="button"
                  key={r}
                  className={`chip ${cancelReason === r ? 'on' : ''}`}
                  onClick={() => setCancelReason(r)}
                >
                  {r}
                </button>
              ))}
            </div>

            <label className="field" style={{ marginBottom: 0 }}>
              <span>Cancellation note</span>
              <textarea
                rows="3"
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="Write a reason (optional)…"
              />
            </label>
          </>
        )}
      </Modal>
    </>
  )
}

function Detail({ label, value }) {
  return (
    <div>
      <div className="faint" style={{ fontSize: 10.5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.45 }}>
        {label}
      </div>
      <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--navy)', marginTop: 2 }}>
        {value ?? '—'}
      </div>
    </div>
  )
}
