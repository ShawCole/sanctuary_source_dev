import { Link, Outlet, useLocation } from 'react-router-dom'

const NAV_ITEMS = [
    { icon: '\u{1F4CA}', label: 'Dashboard', path: '/host/dashboard' },
    { icon: '\u{1F3D5}', label: 'Retreats', path: '/host/retreats' },
    { icon: '\u{1F465}', label: 'Leads', path: '/host/leads' },
    { icon: '\u{1F4E1}', label: 'Audience', path: '/host/audience' },
    { icon: '\u{1F4E2}', label: 'Campaigns', path: '/host/campaigns' },
    { icon: '\u{1F4C5}', label: 'Calendar', path: '/host/calendar' },
    { icon: '\u{1F4AC}', label: 'Messages', path: '/host/messaging' },
    { icon: '\u{1F9D1}', label: 'Guests', path: '/host/guests' },
    { icon: '\u{1F4C8}', label: 'Analytics', path: '/host/analytics' },
    { icon: '\u{2699}', label: 'Settings', path: '/host/settings' },
    { icon: '\u{1F4E1}', label: 'Pixel', path: '/host/pixel' },
]

const PAGE_TITLES: Record<string, string> = {
    '/host/dashboard': 'Dashboard',
    '/host/retreats': 'Retreats',
    '/host/leads': 'Leads',
    '/host/audience': 'Audience',
    '/host/campaigns': 'Campaigns',
    '/host/calendar': 'Calendar',
    '/host/messaging': 'Messages',
    '/host/guests': 'Guests',
    '/host/analytics': 'Analytics',
    '/host/settings': 'Settings',
    '/host/pixel': 'Pixel',
}

export default function HostLayout() {
    const location = useLocation()
    const currentPath = location.pathname
    const pageTitle = PAGE_TITLES[currentPath] || 'Host Portal'

    return (
        <div style={{ display: 'flex', minHeight: '100vh', background: '#ffffff' }}>
            {/* Sidebar */}
            <aside
                style={{
                    width: 240,
                    minWidth: 240,
                    height: '100vh',
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    display: 'flex',
                    flexDirection: 'column',
                    background: '#fafafa',
                    borderRight: '1px solid #ebebeb',
                    zIndex: 100,
                }}
            >
                {/* Brand */}
                <div style={{ padding: '28px 24px 8px' }}>
                    <div style={{ fontSize: 20, fontWeight: 700, color: '#E07A5F', letterSpacing: '-0.3px' }}>
                        &#x2B21; sanctuary
                    </div>
                    <div style={{ fontSize: 12, fontWeight: 500, color: '#717171', marginTop: 4, letterSpacing: '0.5px', textTransform: 'uppercase' }}>
                        Host Portal
                    </div>
                </div>

                {/* Nav */}
                <nav style={{ flex: 1, paddingTop: 20 }}>
                    {NAV_ITEMS.map(item => {
                        const isActive = currentPath === item.path || currentPath.startsWith(item.path + '/')
                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 12,
                                    padding: '11px 24px',
                                    fontSize: 14,
                                    fontWeight: isActive ? 600 : 400,
                                    color: isActive ? '#E07A5F' : '#222222',
                                    textDecoration: 'none',
                                    borderLeft: isActive ? '3px solid #E07A5F' : '3px solid transparent',
                                    background: isActive ? 'rgba(224, 122, 95, 0.06)' : 'transparent',
                                    transition: 'background 0.15s, color 0.15s',
                                }}
                                onMouseOver={e => {
                                    if (!isActive) {
                                        e.currentTarget.style.background = 'rgba(224, 122, 95, 0.03)'
                                    }
                                }}
                                onMouseOut={e => {
                                    if (!isActive) {
                                        e.currentTarget.style.background = 'transparent'
                                    }
                                }}
                            >
                                <span style={{ fontSize: 16, lineHeight: 1 }}>{item.icon}</span>
                                <span>{item.label}</span>
                            </Link>
                        )
                    })}
                </nav>

                {/* Host Profile Stub */}
                <div
                    style={{
                        padding: '16px 24px',
                        borderTop: '1px solid #ebebeb',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12,
                    }}
                >
                    <div
                        style={{
                            width: 36,
                            height: 36,
                            borderRadius: '50%',
                            background: 'linear-gradient(135deg, #E07A5F, #F2CC8F)',
                            display: 'grid',
                            placeItems: 'center',
                            fontSize: 14,
                            fontWeight: 600,
                            color: '#ffffff',
                            flexShrink: 0,
                        }}
                    >
                        AD
                    </div>
                    <div>
                        <div style={{ fontSize: 13, fontWeight: 600, color: '#222222', lineHeight: 1.3 }}>
                            Aisha Delgado
                        </div>
                        <div style={{ fontSize: 12, color: '#717171', lineHeight: 1.3 }}>
                            Host
                        </div>
                    </div>
                </div>
            </aside>

            {/* Content Area */}
            <div style={{ marginLeft: 240, flex: 1, display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
                {/* Top Bar */}
                <header
                    style={{
                        height: 56,
                        minHeight: 56,
                        display: 'flex',
                        alignItems: 'center',
                        padding: '0 32px',
                        borderBottom: '1px solid #ebebeb',
                        background: '#ffffff',
                        position: 'sticky',
                        top: 0,
                        zIndex: 50,
                    }}
                >
                    <div>
                        <span style={{ fontSize: 12, color: '#717171' }}>Host Portal</span>
                        <span style={{ fontSize: 12, color: '#717171', margin: '0 6px' }}>/</span>
                        <span style={{ fontSize: 14, fontWeight: 600, color: '#222222' }}>{pageTitle}</span>
                    </div>
                </header>

                {/* Scrollable Content */}
                <main style={{ flex: 1, padding: 32, overflowY: 'auto' }}>
                    <Outlet />
                </main>
            </div>
        </div>
    )
}
