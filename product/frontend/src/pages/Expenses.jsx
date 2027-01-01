import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { api } from '../api'
import Modal from '../components/Modal'
import { useToast } from '../components/Toast'
import { Empty, ErrorBox, Loading, OkBox, prettyDate, rupees, todayIso } from '../components/ui'

const CATEGORIES = ['Stay', 'Transport', 'Food', 'Activities', 'Shopping', 'Miscellaneous']
const PAYMENTS = ['Cash', 'UPI', 'Card', 'Net banking', 'Travel loan']

const TONE = {
  Stay: 'violet',
  Transport: 'sky',
  Food: 'amber',
  Activities: 'green',
  Shopping: 'teal',
  Miscellaneous: 'grey',
}

export default function Expenses() {
  const [params] = useSearchParams()
  const toast = useToast()
  const [tripId, setTripId] = useState(params.get('tripId') || '')

  const [trips, setTrips] = useState([])
  const [expenses, setExpenses] = useState(null)
  const [summary, setSummary] = useState(null)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [query, setQuery] = useState('')
  const [catFilter, setCatFilter] = useState('')

  // Group Expense Splitter (Section 6H) — kept strictly separate from Travel Finance loans
  const [members, setMembers] = useState([
    { id: 'm1', name: 'Member 1', paid: 6000 },
    { id: 'm2', name: 'Member 2', paid: 4000 },
    { id: 'm3', name: 'Member 3', paid: 2000 },
    { id: 'm4', name: 'Member 4', paid: 0 },
  ])
  const [newMemberName, setNewMemberName] = useState('')

  const splitResult = useMemo(() => {
    const count = members.length
    if (count === 0) return { total: 0, share: 0, balances: [], settlements: [] }
    const total = members.reduce((s, m) => s + Math.max(0, Number(m.paid) || 0), 0)
    const share = total / count
    const balances = members.map((m) => ({
      ...m,
      net: Math.round(((Number(m.paid) || 0) - share) * 100) / 100,
    }))
    const debtors = balances.filter((b) => b.net < -0.01).map((b) => ({ name: b.name, amt: -b.net })).sort((a, b) => b.amt - a.amt)
    const creditors = balances.filter((b) => b.net > 0.01).map((b) => ({ name: b.name, amt: b.net })).sort((a, b) => b.amt - a.amt)
    const settlements = []
    let i = 0
    let j = 0
    while (i < debtors.length && j < creditors.length) {
      const pay = Math.min(debtors[i].amt, creditors[j].amt)
      if (pay > 0.01) {
        settlements.push({ from: debtors[i].name, to: creditors[j].name, amount: Math.round(pay) })
      }
      debtors[i].amt -= pay
      creditors[j].amt -= pay
      if (debtors[i].amt <= 0.01) i++
      if (creditors[j].amt <= 0.01) j++
    }
    return { total, share: Math.round(share), balances, settlements }
  }, [members])

  const [form, setForm] = useState({
    category: 'Food',
    description: '',
    amount: '',
    date: todayIso(0),
    paymentMode: 'UPI',
  })

  async function load(id = tripId) {
    setError('')
    try {
      const [e, s] = await Promise.all([api.expenses(id), api.expenseSummary(id)])
      setExpenses(e)
      setSummary(s)
    } catch (err) {
      setError(err.message)
    }
  }

  useEffect(() => {
    api.myTrips().then(setTrips).catch(() => setTrips([]))
  }, [])

  useEffect(() => {
    load(tripId)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tripId])

  async function submit(e) {
    e.preventDefault()
    setError('')
    setMessage('')
    setBusy(true)
    try {
      await api.addExpense({
        category: form.category,
        description: form.description.trim(),
        amount: Number(form.amount),
        date: form.date,
        paymentMode: form.paymentMode,
        tripId: tripId || null,
      })
      setForm({ ...form, description: '', amount: '' })
      setMessage('Expense recorded.')
      await load()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function saveEdit(e) {
    e.preventDefault()
    setError('')
    setMessage('')
    try {
      await api.updateExpense(editing.id, {
        category: editing.category,
        description: editing.description,
        amount: Number(editing.amount),
        date: editing.date,
      })
      setEditing(null)
      setMessage('Expense updated.')
      await load()
    } catch (err) {
      setError(err.message)
    }
  }

  async function confirmRemove() {
    if (!deleteTarget) return
    setError('')
    try {
      await api.deleteExpense(deleteTarget.id)
      toast.push(`Deleted "${deleteTarget.description}"`, 'ok')
      setDeleteTarget(null)
      await load()
    } catch (err) {
      setError(err.message)
      toast.push(err.message, 'error')
    }
  }

  const shownExpenses = useMemo(() => {
    const q = query.trim().toLowerCase()
    return (expenses || []).filter((x) => {
      if (catFilter && x.category !== catFilter) return false
      if (q && !`${x.description} ${x.category} ${x.paymentMode || ''}`.toLowerCase().includes(q)) return false
      return true
    })
  }, [expenses, query, catFilter])

  function exportCsv() {
    const rows = [
      ['Date', 'Category', 'Description', 'Payment Mode', 'Amount (INR)'],
      ...shownExpenses.map((x) => [
        x.date || '',
        x.category || '',
        `"${String(x.description || '').replace(/"/g, '""')}"`,
        x.paymentMode || '',
        x.amount ?? 0,
      ]),
    ]
    const blob = new Blob([rows.map((r) => r.join(',')).join('\n')], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `HANGOVA-Expenses-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
    toast.push('Exported expenses to CSV', 'ok')
  }

  const byCat = summary?.byCategory || {}
  const maxCat = Math.max(1, ...Object.values(byCat).map(Number))
  const budget = summary?.budget

  return (
    <>
      <div className="inner-hero">
        <h1>Trip Expenses &amp; Budget Tracker</h1>
        <p>
          Record what you actually spend and track category-wise spending against your planned trip
          budget in real time.
        </p>
      </div>

      <ErrorBox error={error} onClose={() => setError('')} />
      <OkBox message={message} onClose={() => setMessage('')} />

      <div className="grid hero" style={{ alignItems: 'start' }}>
        <div className="stack">
          {/* summary */}
          <div className="card">
            <div className="card-head">
              <div>
                <h2>Expense summary</h2>
                <p>{summary?.count ?? 0} entries recorded</p>
              </div>
              <select
                value={tripId}
                onChange={(e) => setTripId(e.target.value)}
                style={{ width: 220 }}
              >
                <option value="">All trips</option>
                {trips.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                  </option>
                ))}
              </select>
            </div>

            {!summary ? (
              <Loading label="Loading summary" />
            ) : (
              <>
                <div className="row between" style={{ marginBottom: 16 }}>
                  <div>
                    <div className="faint" style={{ fontSize: 12 }}>
                      TOTAL SPENT
                    </div>
                    <div className="mono" style={{ fontSize: 28, color: 'var(--amber)' }}>
                      {rupees(summary.total)}
                    </div>
                  </div>
                  {budget && Object.keys(budget).length > 0 && (
                    <div className="right">
                      <div className="faint" style={{ fontSize: 12 }}>
                        BUDGET
                      </div>
                      <div className="mono" style={{ fontSize: 20 }}>
                        {rupees(budget.plannedBudget)}
                      </div>
                      <div
                        className="faint"
                        style={{ fontSize: 12, color: budget.withinBudget ? 'var(--green)' : 'var(--rose)' }}
                      >
                        {budget.withinBudget
                          ? `${rupees(budget.variance)} left`
                          : `${rupees(Math.abs(budget.variance))} over`}
                      </div>
                    </div>
                  )}
                </div>

                {CATEGORIES.map((c) => {
                  const v = byCat[c] || 0
                  if (!v) return null
                  return (
                    <div key={c} style={{ marginBottom: 10 }}>
                      <div className="row between" style={{ fontSize: 13 }}>
                        <span className={`badge ${TONE[c]}`}>{c}</span>
                        <b className="mono">{rupees(v)}</b>
                      </div>
                      <div className="bar" style={{ margin: '5px 0 0' }}>
                        <i style={{ width: `${(v / maxCat) * 100}%` }} />
                      </div>
                    </div>
                  )
                })}

                {summary.confirmedBookings > 0 && (
                  <div className="hint" style={{ marginTop: 12 }}>
                    Confirmed bookings for this selection total {rupees(summary.confirmedBookings)}
                    {summary.refunded > 0 ? `, with ${rupees(summary.refunded)} refunded.` : '.'}
                  </div>
                )}
              </>
            )}
          </div>

          {/* list */}
          <div className="card">
            <div className="row between" style={{ marginBottom: 12 }}>
              <h3 style={{ margin: 0 }}>All expenses ({shownExpenses.length})</h3>
              <button
                type="button"
                className="btn sm"
                disabled={!shownExpenses.length}
                onClick={exportCsv}
              >
                Export CSV
              </button>
            </div>
            <div className="row" style={{ gap: 10, marginBottom: 12 }}>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search description, category or payment mode…"
                style={{ flex: 1, minWidth: 180, padding: '8px 11px', fontSize: 13 }}
              />
            </div>
            <div className="chips" style={{ marginBottom: 12 }}>
              <button type="button" className={`chip ${catFilter === '' ? 'on' : ''}`} onClick={() => setCatFilter('')}>
                All
              </button>
              {CATEGORIES.map((c) => (
                <button
                  type="button"
                  key={c}
                  className={`chip ${catFilter === c ? 'on' : ''}`}
                  onClick={() => setCatFilter(c)}
                >
                  {c}
                </button>
              ))}
            </div>
            {!expenses ? (
              <Loading label="Loading expenses" />
            ) : shownExpenses.length === 0 ? (
              <Empty icon="∑" title="Nothing matching this view">
                Add your first expense using the form or clear filters.
              </Empty>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Category</th>
                      <th>Description</th>
                      <th>Paid by</th>
                      <th className="right">Amount</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {shownExpenses.map((x) => (
                      <tr key={x.id}>
                        <td className="nowrap">{prettyDate(x.date)}</td>
                        <td>
                          <span className={`badge ${TONE[x.category] || 'grey'}`}>{x.category}</span>
                        </td>
                        <td>{x.description}</td>
                        <td className="nowrap faint">{x.paymentMode || '—'}</td>
                        <td className="right mono nowrap">{rupees(x.amount)}</td>
                        <td className="right nowrap">
                          <button className="ghost sm" onClick={() => setEditing(x)}>
                            Edit
                          </button>
                          <button className="danger sm" onClick={() => setDeleteTarget(x)}>
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* add form */}
        <div className="stack">
          <form className="card" onSubmit={submit}>
            <h3>Record an expense</h3>

            <label className="field">
              <span>Category</span>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>

            <label className="field">
              <span>Description</span>
              <input
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="What was it for?"
                required
              />
            </label>

            <div className="grid c2" style={{ gap: 12 }}>
              <label className="field">
                <span>Amount (Rs)</span>
                <input
                  type="number"
                  min="1"
                  value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })}
                  required
                />
              </label>
              <label className="field">
                <span>Date</span>
                <input
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                />
              </label>
            </div>

            <label className="field">
              <span>Paid using</span>
              <select
                value={form.paymentMode}
                onChange={(e) => setForm({ ...form, paymentMode: e.target.value })}
              >
                {PAYMENTS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </label>

            <button className="primary block" disabled={busy || !form.description.trim()}>
              {busy ? (
                <>
                  <span className="spin" /> Saving
                </>
              ) : (
                'Add expense'
              )}
            </button>
          </form>

          {editing && (
            <form className="card" onSubmit={saveEdit}>
              <h3>Edit expense</h3>
              <label className="field">
                <span>Category</span>
                <select
                  value={editing.category}
                  onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span>Description</span>
                <input
                  value={editing.description}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                />
              </label>
              <div className="grid c2" style={{ gap: 12 }}>
                <label className="field">
                  <span>Amount (Rs)</span>
                  <input
                    type="number"
                    min="1"
                    value={editing.amount}
                    onChange={(e) => setEditing({ ...editing, amount: e.target.value })}
                  />
                </label>
                <label className="field">
                  <span>Date</span>
                  <input
                    type="date"
                    value={editing.date || ''}
                    onChange={(e) => setEditing({ ...editing, date: e.target.value })}
                  />
                </label>
              </div>
              <div className="row">
                <button className="primary">Save changes</button>
                <button type="button" className="ghost" onClick={() => setEditing(null)}>
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Expense"
        subtitle={deleteTarget?.description}
        width={420}
        footer={
          <>
            <button type="button" className="btn sm" onClick={() => setDeleteTarget(null)}>
              Cancel
            </button>
            <button type="button" className="danger sm" onClick={confirmRemove}>
              Delete
            </button>
          </>
        }
      >
        {deleteTarget && (
          <p style={{ margin: 0 }}>
            Remove <b>{deleteTarget.description}</b> ({rupees(deleteTarget.amount)}) from your expense records?
          </p>
        )}
      </Modal>

      {/* ---- Group Expense Splitting & Automatic Settlement Calculator (Section 6H) ---- */}
      <div className="card" style={{ marginTop: 22 }}>
        <div className="card-head">
          <div>
            <h2>Group Expense Splitter &amp; Settlements</h2>
            <p>
              Equal split with automatic simplest settlement transfers. Kept completely separate from
              any individual&apos;s Travel Finance loan.
            </p>
          </div>
          <div className="right">
            <div className="faint" style={{ fontSize: 10.5, fontWeight: 700, textTransform: 'uppercase' }}>
              Equal Share / Person
            </div>
            <div className="mono" style={{ fontSize: 22, fontWeight: 800, color: 'var(--sage-dark)' }}>
              {rupees(splitResult.share)}
            </div>
          </div>
        </div>

        <div className="grid hero" style={{ alignItems: 'start' }}>
          <div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Traveller</th>
                    <th>Amount Paid (₹)</th>
                    <th className="right">Balance</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {splitResult.balances.map((m) => (
                    <tr key={m.id}>
                      <td>
                        <input
                          value={m.name}
                          onChange={(e) =>
                            setMembers((prev) =>
                              prev.map((x) => (x.id === m.id ? { ...x, name: e.target.value } : x)),
                            )
                          }
                          style={{ padding: '6px 9px', fontSize: 13 }}
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          min="0"
                          value={m.paid}
                          onChange={(e) =>
                            setMembers((prev) =>
                              prev.map((x) =>
                                x.id === m.id ? { ...x, paid: Number(e.target.value) || 0 } : x,
                              ),
                            )
                          }
                          style={{ padding: '6px 9px', fontSize: 13, width: 120 }}
                        />
                      </td>
                      <td
                        className="right mono nowrap"
                        style={{
                          fontWeight: 700,
                          color: m.net > 0 ? 'var(--green)' : m.net < 0 ? 'var(--rose)' : 'var(--muted)',
                        }}
                      >
                        {m.net > 0 ? `+${rupees(Math.round(m.net))}` : m.net < 0 ? `-${rupees(Math.round(-m.net))}` : 'Settled'}
                      </td>
                      <td className="right">
                        {members.length > 2 && (
                          <button
                            type="button"
                            className="ghost sm"
                            onClick={() => setMembers((prev) => prev.filter((x) => x.id !== m.id))}
                          >
                            Remove
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="row" style={{ marginTop: 12, gap: 8 }}>
              <input
                value={newMemberName}
                onChange={(e) => setNewMemberName(e.target.value)}
                placeholder="Add traveller name…"
                style={{ maxWidth: 220, padding: '8px 11px', fontSize: 13 }}
              />
              <button
                type="button"
                className="btn sm"
                onClick={() => {
                  const name = newMemberName.trim() || `Member ${members.length + 1}`
                  setMembers((prev) => [...prev, { id: `m-${Date.now()}`, name, paid: 0 }])
                  setNewMemberName('')
                }}
              >
                + Add Member
              </button>
              <button
                type="button"
                className="btn sm ghost"
                onClick={() => {
                  const total = Number(summary?.total || 0)
                  if (total > 0 && members.length > 0) {
                    setMembers((prev) =>
                      prev.map((x, idx) => ({ ...x, paid: idx === 0 ? Math.round(total) : 0 })),
                    )
                    toast.push(`Loaded ${rupees(total)} from recorded expenses`, 'info')
                  }
                }}
              >
                Sync from Expenses Total
              </button>
            </div>
          </div>

          <div className="card" style={{ background: 'var(--ivory-soft)', padding: 18 }}>
            <h3 style={{ marginBottom: 8 }}>Simplest Settlements</h3>
            <div className="kv">
              <span>Total Group Spend</span>
              <b>{rupees(splitResult.total)}</b>
            </div>
            <div className="kv">
              <span>Equal Share ({members.length} people)</span>
              <b>{rupees(splitResult.share)}</b>
            </div>
            <div style={{ marginTop: 12 }}>
              {splitResult.settlements.length === 0 ? (
                <div className="alert ok" style={{ marginBottom: 0 }}>
                  Everyone is already settled up!
                </div>
              ) : (
                <div className="stack" style={{ gap: 8 }}>
                  {splitResult.settlements.map((s, idx) => (
                    <div
                      key={idx}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '10px 12px',
                        borderRadius: 10,
                        background: '#FFFFFF',
                        border: '1px solid var(--line)',
                        fontSize: 13,
                      }}
                    >
                      <span>
                        <b>{s.from}</b> pays <b>{s.to}</b>
                      </span>
                      <span className="mono" style={{ fontWeight: 800, color: 'var(--sage-dark)' }}>
                        {rupees(s.amount)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="hint" style={{ marginTop: 10 }}>
              Note: No group member is ever responsible for another member&apos;s individual Travel
              Finance loan.
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
