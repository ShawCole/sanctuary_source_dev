import { useMemo, useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { MOCK_DASHBOARD_KPIS, MOCK_HOST_RETREATS } from '../data/hostMocks'

const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })

const colors = {
    primary: '#E07A5F',
    gold: '#F2CC8F',
    success: '#81B29A',
    blue: '#3b82f6',
    text: '#222222',
    textSecondary: '#717171',
    border: '#ebebeb',
    surface: '#f7f7f7',
}

const statusColors: Record<string, { bg: string; text: string }> = {
    draft: { bg: '#e5e7eb', text: '#6b7280' },
    published: { bg: '#dbeafe', text: '#2563eb' },
    filling: { bg: '#fde8e2', text: '#E07A5F' },
    full: { bg: '#d1fae5', text: '#059669' },
    completed: { bg: '#e5e7eb', text: '#6b7280' },
}

const activityDotColors: Record<string, string> = {
    lead: '#E07A5F',
    campaign: '#3b82f6',
    booking: '#81B29A',
    intent: '#F2CC8F',
}

type TimePeriod = '7d' | '30d' | '90d' | '12m'

const timePeriods: { key: TimePeriod; label: string }[] = [
    { key: '7d', label: '7 days' },
    { key: '30d', label: '30 days' },
    { key: '90d', label: '90 days' },
    { key: '12m', label: '12 months' },
]

const periodMultipliers: Record<TimePeriod, { bookings: number; revenue: number; leads: number; fill: number }> = {
    '7d': { bookings: 0.25, revenue: 0.23, leads: 0.6, fill: 1 },
    '30d': { bookings: 1, revenue: 1, leads: 1, fill: 1 },
    '90d': { bookings: 2.8, revenue: 3.1, leads: 1.6, fill: 0.95 },
    '12m': { bookings: 9.4, revenue: 10.2, leads: 2.2, fill: 0.88 },
}

function formatRelativeTime(isoString: string): string {
    const now = new Date('2026-03-09T12:00:00Z')
    const then = new Date(isoString)
    const diffMs = now.getTime() - then.getTime()
    const diffMin = Math.floor(diffMs / 60000)
    const diffHr = Math.floor(diffMs / 3600000)
    const diffDay = Math.floor(diffMs / 86400000)

    if (diffMin < 1) return 'just now'
    if (diffMin < 60) return `${diffMin} min ago`
    if (diffHr < 24) return `${diffHr} hour${diffHr > 1 ? 's' : ''} ago`
    if (diffDay === 1) return 'yesterday'
    if (diffDay < 7) return `${diffDay} days ago`
    if (diffDay < 30) return `${Math.floor(diffDay / 7)} week${Math.floor(diffDay / 7) > 1 ? 's' : ''} ago`
    return `${Math.floor(diffDay / 30)} month${Math.floor(diffDay / 30) > 1 ? 's' : ''} ago`
}

function daysUntil(dateStr: string): number {
    const now = new Date('2026-03-09')
    const target = new Date(dateStr)
    return Math.max(0, Math.ceil((target.getTime() - now.getTime()) / 86400000))
}

function TimePeriodSelector({ selected, onSelect }: { selected: TimePeriod; onSelect: (p: TimePeriod) => void }) {
    return (
        <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
            {timePeriods.map(p => {
                const isActive = p.key === selected
                return (
                    <button
                        key={p.key}
                        onClick={() => onSelect(p.key)}
                        style={{
                            padding: '6px 16px',
                            borderRadius: 99,
                            border: `1px solid ${isActive ? colors.primary : colors.border}`,
                            background: isActive ? colors.primary : '#fff',
                            color: isActive ? '#fff' : colors.textSecondary,
                            fontSize: 13,
                            fontWeight: isActive ? 600 : 400,
                            cursor: 'pointer',
                            transition: 'all 0.2s ease',
                        }}
                    >
                        {p.label}
                    </button>
                )
            })}
        </div>
    )
}

function KPICard({ title, value, subtitle, accent, to }: { title: string; value: React.ReactNode; subtitle: React.ReactNode; accent?: React.ReactNode; to: string }) {
    const [hovered, setHovered] = useState(false)
    return (
        <Link
            to={to}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            style={{
                textDecoration: 'none',
                color: 'inherit',
                flex: 1,
                minWidth: 0,
                display: 'block',
            }}
        >
            <div style={{
                background: '#fff',
                border: `1px solid ${colors.border}`,
                borderLeft: `4px solid ${colors.primary}`,
                borderRadius: 12,
                padding: '20px 24px',
                transition: 'all 0.2s ease',
                transform: hovered ? 'scale(1.01)' : 'scale(1)',
                boxShadow: hovered ? '0 4px 16px rgba(0,0,0,0.08)' : '0 1px 3px rgba(0,0,0,0.03)',
                cursor: 'pointer',
            }}>
                <div style={{ fontSize: 13, color: colors.textSecondary, marginBottom: 4 }}>{title}</div>
                <div style={{ fontSize: 28, fontWeight: 700, color: colors.text, lineHeight: 1.2 }}>{value}</div>
                <div style={{ fontSize: 12, color: colors.textSecondary, marginTop: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
                    {subtitle}
                </div>
                {accent}
            </div>
        </Link>
    )
}

function FillBar({ value, max, height = 6 }: { value: number; max: number; height?: number }) {
    const pct = Math.min((value / max) * 100, 100)
    return (
        <div style={{ background: colors.border, borderRadius: height / 2, height, width: '100%', marginTop: 6 }}>
            <div style={{ background: pct >= 90 ? colors.success : colors.primary, borderRadius: height / 2, height, width: `${pct}%`, transition: 'width 0.3s ease' }} />
        </div>
    )
}

function QuickActionsBar() {
    const actions: { label: string; to: string; filled: boolean }[] = [
        { label: 'Create Retreat', to: '/host/retreats', filled: true },
        { label: 'View Hot Leads', to: '/host/leads', filled: false },
        { label: 'Launch Campaign', to: '/host/campaigns', filled: false },
        { label: 'Export Audience', to: '/host/audience', filled: false },
    ]

    return (
        <div style={{
            display: 'flex',
            gap: 12,
            marginBottom: 32,
            flexWrap: 'wrap',
        }}>
            {actions.map(a => (
                <Link
                    key={a.label}
                    to={a.to}
                    style={{
                        textDecoration: 'none',
                        padding: '10px 20px',
                        borderRadius: 8,
                        fontSize: 13,
                        fontWeight: 600,
                        border: a.filled ? 'none' : `1.5px solid ${colors.border}`,
                        background: a.filled ? colors.primary : '#fff',
                        color: a.filled ? '#fff' : colors.text,
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                    }}
                >
                    {a.label}
                </Link>
            ))}
        </div>
    )
}

function RevenueChart({ data }: { data: { month: string; revenue: number }[] }) {
    const maxVal = Math.max(...data.map(d => d.revenue), 1)
    const [mounted, setMounted] = useState(false)
    const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)

    useEffect(() => {
        const timer = setTimeout(() => setMounted(true), 50)
        return () => clearTimeout(timer)
    }, [])

    return (
        <div style={{
            background: '#fff',
            border: `1px solid ${colors.border}`,
            borderRadius: 12,
            padding: 24,
        }}>
            <div style={{ fontSize: 16, fontWeight: 600, color: colors.text, marginBottom: 20 }}>Revenue (6 months)</div>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12, height: 200 }}>
                {data.map((d, i) => {
                    const barHeight = mounted ? Math.max((d.revenue / maxVal) * 160, 4) : 4
                    const isHovered = hoveredIndex === i
                    return (
                        <div
                            key={d.month}
                            style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, position: 'relative' }}
                            onMouseEnter={() => setHoveredIndex(i)}
                            onMouseLeave={() => setHoveredIndex(null)}
                        >
                            {/* Tooltip */}
                            {isHovered && (
                                <div style={{
                                    position: 'absolute',
                                    bottom: barHeight + 36,
                                    background: colors.text,
                                    color: '#fff',
                                    padding: '4px 10px',
                                    borderRadius: 6,
                                    fontSize: 12,
                                    fontWeight: 600,
                                    whiteSpace: 'nowrap',
                                    zIndex: 10,
                                    pointerEvents: 'none',
                                    boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                                }}>
                                    {currency.format(d.revenue)}
                                    <div style={{
                                        position: 'absolute',
                                        bottom: -4,
                                        left: '50%',
                                        transform: 'translateX(-50%) rotate(45deg)',
                                        width: 8,
                                        height: 8,
                                        background: colors.text,
                                    }} />
                                </div>
                            )}
                            <div style={{
                                width: '100%',
                                maxWidth: 48,
                                height: barHeight,
                                background: isHovered ? '#c75d43' : colors.primary,
                                borderRadius: '4px 4px 0 0',
                                transition: `height 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) ${i * 0.08}s, background 0.2s ease`,
                                cursor: 'pointer',
                            }} />
                            <div style={{ fontSize: 12, color: isHovered ? colors.text : colors.textSecondary, fontWeight: isHovered ? 600 : 400, transition: 'all 0.2s ease' }}>{d.month}</div>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}

function RetreatCard({ retreat }: { retreat: typeof MOCK_HOST_RETREATS[number] }) {
    const statusStyle = statusColors[retreat.status] || statusColors.draft
    const fillPct = Math.round((retreat.booked / retreat.capacity) * 100)
    const [startDate, endDate] = retreat.dates
    const daysLeft = daysUntil(startDate)

    const quickAction = retreat.status === 'filling'
        ? { label: 'Send Campaign', to: '/host/campaigns' }
        : retreat.status === 'published'
            ? { label: 'Boost', to: '/host/audience' }
            : null

    return (
        <div style={{
            background: '#fff',
            border: `1px solid ${colors.border}`,
            borderRadius: 12,
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
        }}>
            <img src={retreat.image} alt={retreat.title} style={{ height: 140, width: '100%', objectFit: 'cover' }} />
            <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 8, flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div style={{ fontSize: 16, fontWeight: 600, color: colors.text }}>{retreat.title}</div>
                    <span style={{
                        fontSize: 11,
                        fontWeight: 600,
                        padding: '2px 8px',
                        borderRadius: 99,
                        background: statusStyle.bg,
                        color: statusStyle.text,
                        textTransform: 'capitalize',
                        whiteSpace: 'nowrap',
                    }}>
                        {retreat.status}
                    </span>
                </div>
                <div style={{ fontSize: 13, color: colors.textSecondary }}>{retreat.location}</div>
                <div style={{ fontSize: 12, color: colors.textSecondary }}>
                    {startDate} — {endDate}
                </div>
                <div style={{
                    fontSize: 12,
                    color: daysLeft <= 14 ? colors.primary : colors.textSecondary,
                    fontWeight: daysLeft <= 14 ? 600 : 400,
                }}>
                    {daysLeft === 0 ? 'Starts today' : `${daysLeft} day${daysLeft !== 1 ? 's' : ''} away`}
                </div>
                <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: colors.textSecondary, marginBottom: 4 }}>
                        <span>{retreat.booked} / {retreat.capacity} booked</span>
                        <span>{fillPct}%</span>
                    </div>
                    <FillBar value={retreat.booked} max={retreat.capacity} />
                </div>
                {quickAction && (
                    <Link
                        to={quickAction.to}
                        style={{
                            marginTop: 4,
                            display: 'inline-block',
                            textDecoration: 'none',
                            fontSize: 12,
                            fontWeight: 600,
                            padding: '6px 14px',
                            borderRadius: 6,
                            background: retreat.status === 'filling' ? colors.primary : 'transparent',
                            color: retreat.status === 'filling' ? '#fff' : colors.primary,
                            border: retreat.status === 'filling' ? 'none' : `1.5px solid ${colors.primary}`,
                            textAlign: 'center',
                            transition: 'all 0.2s ease',
                        }}
                    >
                        {quickAction.label}
                    </Link>
                )}
            </div>
        </div>
    )
}

function ActivityFeed({ activities }: { activities: typeof MOCK_DASHBOARD_KPIS.recentActivity }) {
    return (
        <div style={{
            background: '#fff',
            border: `1px solid ${colors.border}`,
            borderRadius: 12,
            padding: 24,
        }}>
            <div style={{ fontSize: 16, fontWeight: 600, color: colors.text, marginBottom: 16 }}>Recent Activity</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                {activities.map(a => (
                    <div key={a.id} style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: 12,
                        padding: '12px 0',
                        borderBottom: `1px solid ${colors.border}`,
                    }}>
                        <div style={{
                            width: 8,
                            height: 8,
                            borderRadius: '50%',
                            background: activityDotColors[a.type] || colors.primary,
                            marginTop: 5,
                            flexShrink: 0,
                        }} />
                        <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontSize: 14, color: colors.text }}>{a.description}</div>
                            <div style={{ fontSize: 12, color: colors.textSecondary, marginTop: 2 }}>{formatRelativeTime(a.time)}</div>
                        </div>
                    </div>
                ))}
            </div>
            <div style={{ marginTop: 16, textAlign: 'center' }}>
                <Link
                    to="/host/activity"
                    style={{
                        fontSize: 13,
                        fontWeight: 600,
                        color: colors.primary,
                        textDecoration: 'none',
                        padding: '8px 20px',
                        borderRadius: 6,
                        border: `1.5px solid ${colors.primary}`,
                        display: 'inline-block',
                        transition: 'all 0.2s ease',
                    }}
                >
                    View All Activity
                </Link>
            </div>
        </div>
    )
}

export default function HostDashboard() {
    const [period, setPeriod] = useState<TimePeriod>('30d')
    const multiplier = periodMultipliers[period]

    const kpis = MOCK_DASHBOARD_KPIS
    const adjustedBookings = Math.round(kpis.totalBookings * multiplier.bookings)
    const adjustedRevenue = Math.round(kpis.totalRevenue * multiplier.revenue)
    const adjustedLeads = Math.round(kpis.activeLeads * multiplier.leads)
    const adjustedFill = Math.round(kpis.fillRate * multiplier.fill)

    const periodLabels: Record<TimePeriod, string> = {
        '7d': 'past 7 days',
        '30d': 'this month',
        '90d': 'past 90 days',
        '12m': 'past 12 months',
    }

    const upcomingRetreats = useMemo(
        () => MOCK_HOST_RETREATS.filter(r => r.status !== 'completed').slice(0, 3),
        [],
    )

    return (
        <main style={{ maxWidth: 1120, margin: '0 auto', padding: '32px 24px' }}>
            <h2 style={{ fontSize: 28, fontWeight: 700, color: colors.text, marginBottom: 4 }}>Dashboard</h2>
            <p style={{ fontSize: 14, color: colors.textSecondary, marginBottom: 24 }}>Welcome back. Here is your business at a glance.</p>

            {/* Time Period Selector */}
            <TimePeriodSelector selected={period} onSelect={setPeriod} />

            {/* KPI Row */}
            <div style={{ display: 'flex', gap: 16, marginBottom: 20, flexWrap: 'wrap' }}>
                <KPICard
                    title="Total Bookings"
                    value={adjustedBookings}
                    subtitle={periodLabels[period]}
                    to="/host/retreats"
                />
                <KPICard
                    title="Revenue"
                    value={currency.format(adjustedRevenue)}
                    subtitle={<><span style={{ color: colors.success }}>&#9650;</span> trending up</>}
                    to="/host/retreats"
                />
                <KPICard
                    title="Active Leads"
                    value={adjustedLeads}
                    subtitle="from organic + referral"
                    to="/host/leads"
                />
                <KPICard
                    title="Fill Rate"
                    value={`${adjustedFill}%`}
                    subtitle="across active retreats"
                    accent={<FillBar value={adjustedFill} max={100} height={8} />}
                    to="/host/retreats"
                />
            </div>

            {/* Quick Actions Bar */}
            <QuickActionsBar />

            {/* Revenue Chart */}
            <div style={{ marginBottom: 32 }}>
                <RevenueChart data={kpis.monthlyRevenue} />
            </div>

            {/* Upcoming Retreats */}
            <div style={{ marginBottom: 32 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                    <div style={{ fontSize: 16, fontWeight: 600, color: colors.text }}>Upcoming Retreats</div>
                    <Link
                        to="/host/retreats"
                        style={{
                            fontSize: 13,
                            fontWeight: 600,
                            color: colors.primary,
                            textDecoration: 'none',
                        }}
                    >
                        View All
                    </Link>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
                    {upcomingRetreats.map(r => (
                        <RetreatCard key={r.id} retreat={r} />
                    ))}
                </div>
            </div>

            {/* Activity Feed */}
            <ActivityFeed activities={kpis.recentActivity} />
        </main>
    )
}
