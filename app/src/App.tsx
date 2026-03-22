import './App.css'
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'
import { useUIConfig } from './config/binder'
import { getNav, getScreenByPath } from './config/reader'
import { ImpersonationBadge } from './components/ImpersonationControls'
import AdminImpersonate from './pages/AdminImpersonate'
import HostImpersonate from './pages/HostImpersonate'
import SeekerProfile from './pages/SeekerProfile'
import SeekerExplore from './pages/SeekerExplore'
import SeekerOverview from './pages/SeekerOverview'
import HostLayout from './components/HostLayout'
import HostDashboard from './pages/HostDashboard'
import HostRetreats from './pages/HostRetreats'
import HostLeads from './pages/HostLeads'
import HostAudience from './pages/HostAudience'
import HostCampaigns from './pages/HostCampaigns'
import HostMessaging from './pages/HostMessaging'
import HostCalendar from './pages/HostCalendar'
import HostSettings from './pages/HostSettings'
import HostGuests from './pages/HostGuests'
import HostAnalytics from './pages/HostAnalytics'
import HostOnboarding from './pages/HostOnboarding'
import HostPixel from './pages/HostPixel'
import HostListingBuilder from './pages/HostListingBuilder'

const categories = [
  { icon: '\u{1F9D8}', label: 'Yoga' },
  { icon: '\u{1F9E0}', label: 'Meditation' },
  { icon: '\u{1F3E2}', label: 'Corporate' },
  { icon: '\u{1F30A}', label: 'Beachfront' },
  { icon: '\u{1F3D4}', label: 'Mountain' },
  { icon: '\u{1F33F}', label: 'Eco-Lodge' },
  { icon: '\u{1F92B}', label: 'Silent' },
  { icon: '\u{1F4A8}', label: 'Breathwork' },
  { icon: '\u{1F3C4}', label: 'Surf' },
  { icon: '\u{1F3B5}', label: 'Sound' },
  { icon: '\u{1F33A}', label: 'Healing' },
  { icon: '\u{1F343}', label: 'Plant Medicine' },
  { icon: '\u{1F3DC}', label: 'Desert' },
  { icon: '\u{1F483}', label: 'Dance' },
  { icon: '\u{1F97E}', label: 'Hiking' },
  { icon: '\u{1F373}', label: 'Cooking' },
]

function TopBar() {
  const cfg = useUIConfig()
  const items = getNav(cfg)
  return (
    <header className="topbar">
      <div className="topbar-inner">
        {/* Logo */}
        <Link to="/" className="brand-link">
          <span className="brand-logo">&#x2B21; </span>
          <span className="brand-text">sanctuary</span>
        </Link>

        {/* Center search pill */}
        <div className="header-search">
          <div className="header-search-section">Anywhere</div>
          <div className="header-search-divider" />
          <div className="header-search-section">Any week</div>
          <div className="header-search-divider" />
          <div className="header-search-section muted">Add guests</div>
          <button className="search-btn">&#x2315;</button>
        </div>

        {/* Right side */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <nav className="nav-links">
            {items.map(i => (
              <Link key={i.path} to={i.path}>{i.label}</Link>
            ))}
          </nav>
          <div className="user-menu">
            <span className="user-menu-icon">&#x2630;</span>
            <div className="user-avatar">P</div>
          </div>
        </div>
      </div>
    </header>
  )
}

function CategoryBar() {
  return (
    <div className="category-bar">
      {categories.map((c, i) => (
        <div key={c.label} className={`category-item${i === 0 ? ' active' : ''}`}>
          <span className="category-icon">{c.icon}</span>
          <span className="category-label">{c.label}</span>
        </div>
      ))}
    </div>
  )
}

function ScreenRenderer() {
  const cfg = useUIConfig()
  const path = location.pathname
  const screen = getScreenByPath(cfg, path)
  if (!screen) return <div className="container">Not found</div>
  return (
    <main className="container">
      <h2 style={{ fontSize: 32, marginBottom: 4 }}>{screen.id}</h2>
      <p className="subtitle">{screen.purpose}</p>
      <div className="card">
        <pre style={{ margin: 0, color: '#222222' }}>{JSON.stringify(screen.layout, null, 2)}</pre>
      </div>
    </main>
  )
}

function GuestShell() {
  return (
    <>
      <TopBar />
      <CategoryBar />
      <Routes>
        <Route path="/" element={<SeekerOverview />} />
        <Route path="/overview" element={<SeekerOverview />} />
        <Route path="/explore" element={<SeekerExplore />} />
        <Route path="/retreats" element={<SeekerExplore />} />
        <Route path="/retreat/:id" element={<ScreenRenderer />} />
        <Route path="/checkout" element={<ScreenRenderer />} />
        <Route path="/saved" element={<ScreenRenderer />} />
        <Route path="/profile" element={<SeekerProfile />} />
        <Route path="/retreat/dashboard" element={<ScreenRenderer />} />
        <Route path="/retreat/spaces" element={<ScreenRenderer />} />
        <Route path="/retreat/calendar" element={<ScreenRenderer />} />
        <Route path="/retreat/impersonate" element={<HostImpersonate />} />
        <Route path="/admin/moderation" element={<ScreenRenderer />} />
        <Route path="/admin/dataops" element={<ScreenRenderer />} />
        <Route path="/admin/pricing" element={<ScreenRenderer />} />
        <Route path="/admin/consent" element={<ScreenRenderer />} />
        <Route path="/admin/impersonate" element={<AdminImpersonate />} />
      </Routes>
    </>
  )
}

function App() {
  return (
    <BrowserRouter>
      <ImpersonationBadge />
      <Routes>
        {/* Host Portal — sidebar layout */}
        <Route path="/host" element={<HostLayout />}>
          <Route path="dashboard" element={<HostDashboard />} />
          <Route path="retreats" element={<HostRetreats />} />
          <Route path="leads" element={<HostLeads />} />
          <Route path="audience" element={<HostAudience />} />
          <Route path="campaigns" element={<HostCampaigns />} />
          <Route path="calendar" element={<HostCalendar />} />
          <Route path="messaging" element={<HostMessaging />} />
          <Route path="guests" element={<HostGuests />} />
          <Route path="analytics" element={<HostAnalytics />} />
          <Route path="settings" element={<HostSettings />} />
          <Route path="pixel" element={<HostPixel />} />
          <Route path="impersonate" element={<HostImpersonate />} />
        </Route>

        {/* Host Onboarding — full-screen, no sidebar */}
        <Route path="/host/onboarding" element={<HostOnboarding />} />

        {/* Listing Builder — full-screen wizard, no sidebar */}
        <Route path="/host/retreats/new" element={<HostListingBuilder />} />

        {/* Guest / Admin — topbar layout */}
        <Route path="*" element={<GuestShell />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
