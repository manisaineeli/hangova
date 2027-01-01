import { Suspense, lazy, useEffect, useState } from 'react'
import { NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { useAuth } from './auth'
import { useI18n } from './i18n'
import { useSubscriptions } from './subscriptions'
import NatureCanvas from './three/NatureCanvas'
import { DEFAULT_BIOME } from './three/biomes'
import { PageTransition } from './motion'
import CommandPalette from './components/CommandPalette'
import PaletteSwitcher from './components/PaletteSwitcher'
import WelcomeModal, { shouldAutoOpenWelcome } from './components/WelcomeModal'
import {
  IconGlobe,
  IconHome,
  IconLogOut,
  IconRoute,
  IconSearch,
  IconSettings,
  IconSparkles,
  IconTag,
  IconUser,
  IconUsers,
  IconWallet,
} from './components/Icons'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Sacred from './pages/Sacred'
import Explore from './pages/Explore'
import Planner from './pages/Planner'
import TripDetail from './pages/TripDetail'
import Book from './pages/Book'
import Trips from './pages/Trips'
import Circles from './pages/Circles'
import Journal from './pages/Journal'
import Quests from './pages/Quests'
const Themes = lazy(() => import('./pages/Themes'))
import Help from './pages/Help'
import Pricing from './pages/Pricing'
import Bookings from './pages/Bookings'
import Loans from './pages/Loans'
import Expenses from './pages/Expenses'
import Admin from './pages/Admin'
import Profile from './pages/Profile'

function initials(name = '') {
  return (
    name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() || '')
      .join('') || 'H'
  )
}

function TopBar({ onOpenCmd, onOpenWelcome, scrollPct }) {
  const { user, isAdmin, logout } = useAuth()
  const { lang, setLang, t } = useI18n()
  const { rows: subRows } = useSubscriptions()
  const pendingSubCount = subRows.filter((s) => s.status === 'PENDING_APPROVAL').length

  const desktopLinks = [
    { to: '/', label: t.navHome, Icon: IconHome, end: true },
    { to: '/explore', label: t.navExplore, Icon: IconGlobe },
    { to: '/circles', label: 'Communities', Icon: IconUsers },
    { to: '/plan', label: 'Studio', Icon: IconSparkles },
    { to: '/trips', label: t.navTrips, Icon: IconRoute },
    { to: '/loans', label: 'Finance', Icon: IconWallet },
    { to: '/pricing', label: 'Plans', Icon: IconTag },
  ]

  return (
    <header className="topbar">
      <NavLink to="/" className="brand" aria-label="HANGOVA home">
        <span className="brand-mark" style={{ fontFamily: 'var(--sans)', fontWeight: 800, fontSize: 18 }}>
          H
        </span>
        <span className="brand-word">
          <span className="brand-title" style={{ fontFamily: 'var(--sans)', fontWeight: 800, letterSpacing: '1.2px', fontSize: 18 }}>
            HAN<span className="accent-go">GO</span>VA
          </span>
          <small>Belong Somewhere</small>
        </span>
      </NavLink>

      <nav className="nav" aria-label="Primary navigation">
        {desktopLinks.map(({ to, label, Icon, end }) => (
          <NavLink key={to} to={to} end={end}>
            <span className="ic">
              <Icon size={14} />
            </span>
            {label}
          </NavLink>
        ))}
        {isAdmin && (
          <NavLink to="/admin" title={pendingSubCount ? `${pendingSubCount} pending subscription approval(s)` : 'Admin Console'}>
            <span className="ic">
              <IconSettings size={14} />
            </span>
            Admin
            {pendingSubCount > 0 && (
              <span
                aria-label={`${pendingSubCount} pending approvals`}
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: '50%',
                  background: '#F59E0B',
                  display: 'inline-block',
                  marginLeft: 1,
                }}
              />
            )}
          </NavLink>
        )}
      </nav>

      <select
        value={lang}
        onChange={(e) => setLang(e.target.value)}
        aria-label="Language"
        className="lang-select"
      >
        <option value="en">EN</option>
        <option value="te">తెలుగు</option>
        <option value="hi">हिन्दी</option>
      </select>

      <button
        type="button"
        className="cmd-trigger"
        onClick={onOpenWelcome}
        title="Why HANGOVA is different & app comparison"
      >
        Why?
      </button>

      <PaletteSwitcher />

      <button
        type="button"
        className="cmd-trigger"
        onClick={onOpenCmd}
        title="Quick search & jump (Ctrl+K)"
      >
        <IconSearch size={13} />
        <kbd>Ctrl+K</kbd>
      </button>

      <div className="who">
        <NavLink to="/profile" className="who-pill" title={user?.email}>
          <div className="avatar">{initials(user?.fullName)}</div>
          <div className="who-name">
            <b>{user?.fullName}</b>
            <span>{isAdmin ? 'Admin' : 'Explorer'}</span>
          </div>
        </NavLink>
        <button className="logout-btn" onClick={logout} title="Sign out">
          <IconLogOut size={13} />
          <span>Logout</span>
        </button>
      </div>
      <div className="scroll-progress" style={{ transform: `scaleX(${scrollPct})` }} aria-hidden="true" />
    </header>
  )
}

function MobileBottomNav() {
  const { t } = useI18n()
  const mobileLinks = [
    { to: '/', label: t.navHome, Icon: IconHome, end: true },
    { to: '/explore', label: t.navExplore, Icon: IconGlobe },
    { to: '/plan', label: t.navStudio, Icon: IconSparkles },
    { to: '/loans', label: 'Finance', Icon: IconWallet },
    { to: '/profile', label: t.navProfile, Icon: IconUser },
  ]
  return (
    <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
      {mobileLinks.map(({ to, label, Icon, end }) => (
        <NavLink key={to} to={to} end={end}>
          <Icon size={18} />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  )
}

function SiteFooter() {
  const { t } = useI18n()
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div className="row" style={{ gap: 11 }}>
          <span className="brand-mark" style={{ width: 32, height: 32, fontSize: 15, fontFamily: 'var(--sans)', fontWeight: 800 }}>
            H
          </span>
          <div>
            <div style={{ color: '#FAFBF9', fontFamily: 'var(--sans)', fontWeight: 800, letterSpacing: '1px', fontSize: 16 }}>
              HAN<span style={{ color: 'var(--gold)' }}>GO</span>VA
            </div>
            <div style={{ fontSize: 11.5, color: 'rgba(246,247,245,0.68)' }}>
              {t.tagline} · Travel discovery, planning, finance &amp; communities.
            </div>
          </div>
        </div>
        <div className="row" style={{ gap: 16 }}>
          <NavLink to="/explore">Explore</NavLink>
          <NavLink to="/sacred">Pilgrimage</NavLink>
          <NavLink to="/circles">Communities</NavLink>
          <NavLink to="/plan">Trip Studio</NavLink>
          <NavLink to="/journal">Journal</NavLink>
          <NavLink to="/quests">Quests</NavLink>
          <NavLink to="/loans">Travel Finance</NavLink>
          <NavLink to="/expenses">Expense Split</NavLink>
          <NavLink to="/bookings">Bookings</NavLink>
          <NavLink to="/themes">3D Studio</NavLink>
          <NavLink to="/pricing">Plans &amp; Comparison</NavLink>
          <NavLink to="/help">Help &amp; Safety</NavLink>
        </div>
      </div>
    </footer>
  )
}

export default function App() {
  const { user, ready } = useAuth()
  const location = useLocation()
  const [cmdOpen, setCmdOpen] = useState(false)
  const [welcomeOpen, setWelcomeOpen] = useState(() => shouldAutoOpenWelcome())
  const [scrollPct, setScrollPct] = useState(0)
  const [showTop, setShowTop] = useState(false)
  const isHome = location.pathname === '/'

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [location.pathname])

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY || 0
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
      setScrollPct(Math.min(1, Math.max(0, y / max)))
      setShowTop(y > 520)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [location.pathname])

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setCmdOpen((v) => !v)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  if (!ready) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'grid',
          placeItems: 'center',
          background: '#0B1220',
          color: '#FAFBF9',
        }}
      >
        <div className="row" style={{ gap: 10, fontWeight: 600 }}>
          <span
            className="spin"
            style={{ borderTopColor: '#14B8A6', borderColor: 'rgba(246,247,245,0.2)' }}
          />
          Loading HANGOVA…
        </div>
      </div>
    )
  }

  if (!user) {
    return <Login />
  }

  return (
    <div className="app">
      <TopBar
        onOpenCmd={() => setCmdOpen(true)}
        onOpenWelcome={() => setWelcomeOpen(true)}
        scrollPct={scrollPct}
      />
      <main className={isHome ? 'page full-bleed' : 'page'}>
        <PageTransition key={location.pathname}>
          <Routes location={location}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/sacred" element={<Sacred />} />
            <Route path="/explore" element={<Explore />} />
            <Route path="/plan" element={<Planner />} />
            <Route path="/plan/:id" element={<TripDetail />} />
            <Route path="/book" element={<Book />} />
            <Route path="/trips" element={<Trips />} />
            <Route path="/circles" element={<Circles />} />
            <Route path="/journal" element={<Journal />} />
            <Route path="/quests" element={<Quests />} />
            <Route
              path="/themes"
              element={
                <Suspense fallback={<div style={{ padding: 48, textAlign: 'center', color: 'var(--muted)' }}>Loading 3D Theme Studio…</div>}>
                  <Themes />
                </Suspense>
              }
            />
            <Route path="/pricing" element={<Pricing />} />
            <Route path="/help" element={<Help />} />
            <Route path="/bookings" element={<Bookings />} />
            <Route path="/loans" element={<Loans />} />
            <Route path="/expenses" element={<Expenses />} />
            <Route path="/profile" element={<Profile />} />
            <Route
              path="/admin"
              element={
                <RequireAdmin>
                  <Admin />
                </RequireAdmin>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </PageTransition>
      </main>
      <SiteFooter />
      <MobileBottomNav />
      <CommandPalette open={cmdOpen} onClose={() => setCmdOpen(false)} />
      <WelcomeModal open={welcomeOpen} onClose={() => setWelcomeOpen(false)} />
      {showTop && (
        <button
          type="button"
          className="scroll-top-btn"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Scroll back to top"
          title="Back to top"
        >
          ↑
        </button>
      )}
    </div>
  )
}

function RequireAdmin({ children }) {
  const { isAdmin } = useAuth()
  if (!isAdmin) return <Navigate to="/" replace />
  return children
}
