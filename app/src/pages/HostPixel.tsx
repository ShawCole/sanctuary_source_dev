import { useState, useEffect } from 'react'

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const colors = {
    primary: '#E07A5F',
    gold: '#F2CC8F',
    success: '#81B29A',
    text: '#222222',
    textSecondary: '#717171',
    border: '#ebebeb',
    surface: '#f7f7f7',
}

const PIXEL_ID = 'ark-px-7f2e4c89d1a3b56e0f8c2d7a94e1f3b8c6d0a4b1'

const INSTALL_SNIPPET = `<script>
  (function(w,d,s,id){
    if(d.getElementById(id))return;
    var js=d.createElement(s);js.id=id;
    js.src='https://cdn.arkdata.io/px/'+id+'.js';
    js.async=true;
    d.getElementsByTagName('head')[0].appendChild(js);
  })(window,document,'script','${PIXEL_ID}');
</script>`

// ---------------------------------------------------------------------------
// Mock Data
// ---------------------------------------------------------------------------

const RETREAT_PAGES = [
    '7-Day Yoga Retreat in Tulum',
    '5-Day Silent Meditation',
    'Beachfront Breathwork Weekend',
    '10-Day Ayahuasca Ceremony',
    '3-Day Corporate Wellness',
    'Mountain Healing Immersion',
    'Surf & Yoga Week',
    'Women\'s Empowerment Retreat',
    'Couples Reconnection Journey',
    'Plant Medicine Integration',
]

const STATES = [
    'California', 'New York', 'Texas', 'Florida', 'Colorado',
    'Arizona', 'Oregon', 'Washington', 'Illinois', 'Massachusetts',
    'Georgia', 'North Carolina', 'Virginia', 'Tennessee', 'Nevada',
]

const CITIES: Record<string, string[]> = {
    California: ['Los Angeles', 'San Francisco', 'San Diego', 'Sacramento'],
    'New York': ['New York City', 'Brooklyn', 'Albany', 'Buffalo'],
    Texas: ['Austin', 'Houston', 'Dallas', 'San Antonio'],
    Florida: ['Miami', 'Tampa', 'Orlando', 'Fort Lauderdale'],
    Colorado: ['Denver', 'Boulder', 'Aspen', 'Colorado Springs'],
    Arizona: ['Scottsdale', 'Phoenix', 'Sedona', 'Tucson'],
    Oregon: ['Portland', 'Bend', 'Eugene', 'Ashland'],
    Washington: ['Seattle', 'Bellevue', 'Spokane', 'Tacoma'],
    Illinois: ['Chicago', 'Evanston', 'Naperville', 'Oak Park'],
    Massachusetts: ['Boston', 'Cambridge', 'Brookline', 'Salem'],
    Georgia: ['Atlanta', 'Savannah', 'Athens', 'Decatur'],
    'North Carolina': ['Asheville', 'Charlotte', 'Raleigh', 'Durham'],
    Virginia: ['Arlington', 'Richmond', 'Alexandria', 'Charlottesville'],
    Tennessee: ['Nashville', 'Memphis', 'Chattanooga', 'Knoxville'],
    Nevada: ['Las Vegas', 'Reno', 'Henderson', 'Boulder City'],
}

const FIRST_NAMES = [
    'Sarah', 'Michael', 'Elena', 'James', 'Priya', 'David', 'Maria', 'Robert',
    'Jessica', 'Daniel', 'Olivia', 'Marcus', 'Sophia', 'Thomas', 'Aisha',
    'Brandon', 'Lena', 'Christopher', 'Rachel', 'Anthony',
]

const LAST_NAMES = [
    'Chen', 'Rodriguez', 'Patel', 'Williams', 'Nakamura', 'Thompson', 'Garcia',
    'Mitchell', 'Kim', 'Anderson', 'Santos', 'Harris', 'Johansson', 'Bennett',
    'Okafor', 'Wallace', 'Petrov', 'Campbell', 'Rosenberg', 'Delgado',
]

const INCOME_BRACKETS = ['$75k-$100k', '$100k-$150k', '$150k-$200k', '$200k-$250k', '$250k-$500k', '$500k+']
const NET_WORTH_BRACKETS = ['$250k-$500k', '$500k-$1M', '$1M-$2M', '$2M-$5M', '$5M+']
const CREDIT_RANGES = ['680-719', '720-759', '760-799', '800-850']
const AGE_RANGES = ['28-34', '35-41', '42-48', '49-55', '56-62', '63-70']
const MARITAL_STATUSES = ['Single', 'Married', 'Divorced', 'Widowed']
const HOMEOWNER_STATUSES = ['Homeowner', 'Renter']
const VISITOR_STATUSES: VisitorStatus[] = ['New', 'Returning', 'Converted']

type IntentLevel = 'Hot' | 'Warm' | 'Cold'
type VisitorStatus = 'New' | 'Returning' | 'Converted'

interface Visitor {
    id: number
    firstName: string
    lastName: string
    state: string
    city: string
    page: string
    minutesAgo: number
    intentScore: number
    intentLevel: IntentLevel
    age: string
    income: string
    netWorth: string
    homeowner: string
    marital: string
    credit: string
    email: string
    phone: string
    status: VisitorStatus
}

function seededRandom(seed: number): () => number {
    let s = seed
    return () => {
        s = (s * 16807 + 0) % 2147483647
        return s / 2147483647
    }
}

function generateVisitors(): Visitor[] {
    const rand = seededRandom(42)
    const pick = <T,>(arr: T[]): T => arr[Math.floor(rand() * arr.length)]

    return Array.from({ length: 20 }, (_, i) => {
        const state = pick(STATES)
        const city = pick(CITIES[state] || ['Unknown'])
        const intentScore = Math.floor(rand() * 30) + 70 // 70-99
        const intentLevel: IntentLevel = intentScore >= 90 ? 'Hot' : intentScore >= 80 ? 'Warm' : 'Cold'
        const firstName = FIRST_NAMES[i]
        const lastName = LAST_NAMES[i]
        const emailDomain = pick(['gmail.com', 'yahoo.com', 'outlook.com', 'icloud.com', 'protonmail.com'])
        const rawEmail = `${firstName.toLowerCase()}.${lastName.toLowerCase()}@${emailDomain}`
        const maskedEmail = rawEmail[0] + '***' + rawEmail.slice(rawEmail.indexOf('@') - 1)
        const areaCode = String(Math.floor(rand() * 900) + 100)
        const maskedPhone = `(${areaCode}) ***-${String(Math.floor(rand() * 9000) + 1000)}`
        const minutesAgo = i === 0 ? 1 : i < 5 ? Math.floor(rand() * 10) + 2
            : i < 10 ? Math.floor(rand() * 30) + 10
            : i < 15 ? Math.floor(rand() * 60) + 30
            : Math.floor(rand() * 180) + 60

        return {
            id: i + 1,
            firstName,
            lastName,
            state,
            city,
            page: pick(RETREAT_PAGES),
            minutesAgo,
            intentScore,
            intentLevel,
            age: pick(AGE_RANGES),
            income: pick(INCOME_BRACKETS),
            netWorth: pick(NET_WORTH_BRACKETS),
            homeowner: pick(HOMEOWNER_STATUSES),
            marital: pick(MARITAL_STATUSES),
            credit: pick(CREDIT_RANGES),
            email: maskedEmail,
            phone: maskedPhone,
            status: pick(VISITOR_STATUSES),
        }
    })
}

const MOCK_VISITORS = generateVisitors()

const TOP_PAGES = [
    { page: '7-Day Yoga Retreat in Tulum', views: 284 },
    { page: '5-Day Silent Meditation', views: 197 },
    { page: 'Beachfront Breathwork Weekend', views: 142 },
    { page: 'Mountain Healing Immersion', views: 118 },
    { page: 'Surf & Yoga Week', views: 96 },
]

const TOP_STATES = [
    { state: 'California', count: 198 },
    { state: 'New York', count: 156 },
    { state: 'Texas', count: 121 },
    { state: 'Florida', count: 104 },
    { state: 'Colorado', count: 87 },
]

const HOURLY_TRAFFIC = [
    8, 5, 3, 2, 2, 4, 12, 28, 45, 52, 61, 58,
    54, 48, 42, 39, 44, 56, 62, 58, 47, 35, 22, 14,
]

const intentBadgeColors: Record<IntentLevel, { bg: string; text: string }> = {
    Hot: { bg: '#fde2e2', text: '#dc2626' },
    Warm: { bg: '#fde8e2', text: '#E07A5F' },
    Cold: { bg: '#dbeafe', text: '#3b82f6' },
}

const statusBadgeColors: Record<VisitorStatus, { bg: string; text: string }> = {
    New: { bg: '#dbeafe', text: '#3b82f6' },
    Returning: { bg: '#fde8e2', text: '#E07A5F' },
    Converted: { bg: '#d1fae5', text: '#059669' },
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function formatTimeAgo(minutes: number): string {
    if (minutes < 60) return `${minutes}m ago`
    const hours = Math.floor(minutes / 60)
    return `${hours}h ago`
}

function copyToClipboard(text: string) {
    navigator.clipboard.writeText(text).catch(() => {
        // Fallback for older browsers
        const ta = document.createElement('textarea')
        ta.value = text
        document.body.appendChild(ta)
        ta.select()
        document.execCommand('copy')
        document.body.removeChild(ta)
    })
}

function getInitials(first: string, last: string): string {
    return (first[0] + last[0]).toUpperCase()
}

// ---------------------------------------------------------------------------
// Subcomponents
// ---------------------------------------------------------------------------

function PixelSetupCard() {
    const [pixelActive] = useState(true)
    const [copiedId, setCopiedId] = useState(false)
    const [copiedSnippet, setCopiedSnippet] = useState(false)
    const [verifying, setVerifying] = useState(false)

    const handleCopyId = () => {
        copyToClipboard(PIXEL_ID)
        setCopiedId(true)
        setTimeout(() => setCopiedId(false), 2000)
    }

    const handleCopySnippet = () => {
        copyToClipboard(INSTALL_SNIPPET)
        setCopiedSnippet(true)
        setTimeout(() => setCopiedSnippet(false), 2000)
    }

    const handleVerify = () => {
        setVerifying(true)
        setTimeout(() => setVerifying(false), 2000)
    }

    return (
        <div style={{
            background: '#ffffff',
            border: `1px solid ${colors.border}`,
            borderRadius: 12,
            padding: 28,
            marginBottom: 24,
        }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
                <h2 style={{ fontSize: 18, fontWeight: 700, color: colors.text, margin: 0 }}>Pixel Setup</h2>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{
                        width: 8, height: 8, borderRadius: '50%',
                        background: pixelActive ? '#22c55e' : '#ef4444',
                    }} />
                    <span style={{ fontSize: 13, fontWeight: 500, color: pixelActive ? '#22c55e' : '#ef4444' }}>
                        {pixelActive ? 'Active' : 'Not detected'}
                    </span>
                </div>
            </div>

            {/* Pixel ID */}
            <div style={{ marginBottom: 16 }}>
                <div style={{ fontSize: 12, fontWeight: 500, color: colors.textSecondary, marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    Pixel ID
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <code style={{
                        flex: 1, padding: '10px 14px', background: colors.surface, borderRadius: 8,
                        fontSize: 13, fontFamily: 'monospace', color: colors.text, border: `1px solid ${colors.border}`,
                    }}>
                        {PIXEL_ID}
                    </code>
                    <button
                        onClick={handleCopyId}
                        style={{
                            padding: '10px 16px', borderRadius: 8, border: `1px solid ${colors.border}`,
                            background: copiedId ? colors.success : '#ffffff', color: copiedId ? '#ffffff' : colors.text,
                            fontSize: 13, fontWeight: 500, cursor: 'pointer', transition: 'all 0.15s', whiteSpace: 'nowrap',
                        }}
                    >
                        {copiedId ? 'Copied!' : 'Copy'}
                    </button>
                </div>
            </div>

            {/* Install Snippet */}
            <div style={{ marginBottom: 16 }}>
                <div style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6,
                }}>
                    <span style={{ fontSize: 12, fontWeight: 500, color: colors.textSecondary, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                        Install Snippet
                    </span>
                    <button
                        onClick={handleCopySnippet}
                        style={{
                            padding: '4px 12px', borderRadius: 6, border: `1px solid ${colors.border}`,
                            background: copiedSnippet ? colors.success : '#ffffff', color: copiedSnippet ? '#ffffff' : colors.textSecondary,
                            fontSize: 12, fontWeight: 500, cursor: 'pointer', transition: 'all 0.15s',
                        }}
                    >
                        {copiedSnippet ? 'Copied!' : 'Copy snippet'}
                    </button>
                </div>
                <pre style={{
                    padding: '14px 16px', background: '#1e1e1e', borderRadius: 8, fontSize: 12,
                    fontFamily: 'monospace', color: '#d4d4d4', overflowX: 'auto', margin: 0, lineHeight: 1.6,
                }}>
                    {INSTALL_SNIPPET}
                </pre>
            </div>

            {/* Verify + Stats */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
                <button
                    onClick={handleVerify}
                    style={{
                        padding: '10px 24px', borderRadius: 8, border: 'none',
                        background: colors.primary, color: '#ffffff',
                        fontSize: 14, fontWeight: 600, cursor: 'pointer', opacity: verifying ? 0.7 : 1,
                        transition: 'opacity 0.15s',
                    }}
                >
                    {verifying ? 'Verifying...' : 'Verify Installation'}
                </button>

                <div style={{ display: 'flex', gap: 32 }}>
                    {[
                        { label: 'Pages tracked', value: '12' },
                        { label: 'Avg daily visitors', value: '847' },
                        { label: 'Resolution rate', value: '62%' },
                    ].map(stat => (
                        <div key={stat.label} style={{ textAlign: 'center' }}>
                            <div style={{ fontSize: 20, fontWeight: 700, color: colors.text }}>{stat.value}</div>
                            <div style={{ fontSize: 12, color: colors.textSecondary, marginTop: 2 }}>{stat.label}</div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}

function LiveVisitorFeed({ onAddToLeads }: { onAddToLeads: (v: Visitor) => void }) {
    const [expandedId, setExpandedId] = useState<number | null>(null)

    return (
        <div style={{
            background: '#ffffff',
            border: `1px solid ${colors.border}`,
            borderRadius: 12,
            padding: 0,
            marginBottom: 24,
            overflow: 'hidden',
        }}>
            <div style={{
                padding: '20px 24px', borderBottom: `1px solid ${colors.border}`,
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{
                        width: 8, height: 8, borderRadius: '50%', background: '#22c55e',
                        animation: 'pulse 2s infinite',
                    }} />
                    <h2 style={{ fontSize: 16, fontWeight: 700, color: colors.text, margin: 0 }}>Live Visitor Feed</h2>
                </div>
                <span style={{ fontSize: 13, color: colors.textSecondary }}>
                    {MOCK_VISITORS.length} identified visitors
                </span>
            </div>

            <div style={{ maxHeight: 520, overflowY: 'auto' }}>
                {MOCK_VISITORS.map(v => {
                    const isExpanded = expandedId === v.id
                    const badgeColor = intentBadgeColors[v.intentLevel]

                    return (
                        <div key={v.id}>
                            <div
                                onClick={() => setExpandedId(isExpanded ? null : v.id)}
                                style={{
                                    display: 'flex', alignItems: 'center', gap: 14, padding: '14px 24px',
                                    borderBottom: `1px solid ${colors.border}`, cursor: 'pointer',
                                    background: isExpanded ? 'rgba(224,122,95,0.03)' : 'transparent',
                                    transition: 'background 0.15s',
                                }}
                                onMouseOver={e => { if (!isExpanded) e.currentTarget.style.background = colors.surface }}
                                onMouseOut={e => { if (!isExpanded) e.currentTarget.style.background = 'transparent' }}
                            >
                                {/* Avatar */}
                                <div style={{
                                    width: 40, height: 40, borderRadius: '50%', flexShrink: 0,
                                    background: `linear-gradient(135deg, ${colors.primary}, ${colors.gold})`,
                                    display: 'grid', placeItems: 'center',
                                    fontSize: 14, fontWeight: 600, color: '#ffffff',
                                }}>
                                    {getInitials(v.firstName, v.lastName)}
                                </div>

                                {/* Info */}
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
                                        <span style={{ fontSize: 14, fontWeight: 600, color: colors.text }}>
                                            {v.firstName} {v.lastName}
                                        </span>
                                        <span style={{ fontSize: 12, color: colors.textSecondary }}>
                                            {v.city}, {v.state}
                                        </span>
                                    </div>
                                    <div style={{
                                        fontSize: 13, color: colors.textSecondary,
                                        overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                                    }}>
                                        {v.page}
                                    </div>
                                </div>

                                {/* Time */}
                                <span style={{ fontSize: 12, color: colors.textSecondary, flexShrink: 0 }}>
                                    {formatTimeAgo(v.minutesAgo)}
                                </span>

                                {/* Intent badge */}
                                <span style={{
                                    padding: '4px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600,
                                    background: badgeColor.bg, color: badgeColor.text, flexShrink: 0, whiteSpace: 'nowrap',
                                }}>
                                    {v.intentLevel} {v.intentScore}%
                                </span>

                                {/* Expand arrow */}
                                <span style={{
                                    fontSize: 12, color: colors.textSecondary, transition: 'transform 0.2s',
                                    transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                                }}>
                                    &#9660;
                                </span>
                            </div>

                            {/* Expanded enrichment */}
                            {isExpanded && (
                                <div style={{
                                    padding: '16px 24px 16px 78px',
                                    background: colors.surface,
                                    borderBottom: `1px solid ${colors.border}`,
                                }}>
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px 24px', marginBottom: 14 }}>
                                        {[
                                            { label: 'Age', value: v.age },
                                            { label: 'Income', value: v.income },
                                            { label: 'Net Worth', value: v.netWorth },
                                            { label: 'Credit', value: v.credit },
                                            { label: 'Homeowner', value: v.homeowner },
                                            { label: 'Marital', value: v.marital },
                                            { label: 'Email', value: v.email },
                                            { label: 'Phone', value: v.phone },
                                        ].map(field => (
                                            <div key={field.label}>
                                                <div style={{ fontSize: 11, fontWeight: 500, color: colors.textSecondary, textTransform: 'uppercase', letterSpacing: '0.3px', marginBottom: 2 }}>
                                                    {field.label}
                                                </div>
                                                <div style={{ fontSize: 13, fontWeight: 500, color: colors.text }}>
                                                    {field.value}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    <button
                                        onClick={(e) => { e.stopPropagation(); onAddToLeads(v) }}
                                        style={{
                                            padding: '8px 20px', borderRadius: 8, border: 'none',
                                            background: colors.primary, color: '#ffffff',
                                            fontSize: 13, fontWeight: 600, cursor: 'pointer',
                                        }}
                                    >
                                        + Add to Leads
                                    </button>
                                </div>
                            )}
                        </div>
                    )
                })}
            </div>

            {/* Pulse animation */}
            <style>{`
                @keyframes pulse {
                    0%, 100% { opacity: 1; }
                    50% { opacity: 0.4; }
                }
            `}</style>
        </div>
    )
}

function Sidebar() {
    const [visitorCount, setVisitorCount] = useState(0)
    const targetCount = 847

    useEffect(() => {
        let current = 0
        const step = Math.ceil(targetCount / 40)
        const interval = setInterval(() => {
            current += step
            if (current >= targetCount) {
                current = targetCount
                clearInterval(interval)
            }
            setVisitorCount(current)
        }, 30)
        return () => clearInterval(interval)
    }, [])

    const identifiedPct = 62
    const anonymousPct = 38
    const maxViews = TOP_PAGES[0].views
    const maxStateCount = TOP_STATES[0].count
    const maxHourly = Math.max(...HOURLY_TRAFFIC)

    return (
        <div style={{ width: 280, minWidth: 280, display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* Today's Visitors */}
            <div style={{
                background: '#ffffff', border: `1px solid ${colors.border}`, borderRadius: 12, padding: 20,
            }}>
                <div style={{ fontSize: 12, fontWeight: 500, color: colors.textSecondary, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 8 }}>
                    Today's Visitors
                </div>
                <div style={{ fontSize: 36, fontWeight: 700, color: colors.primary, lineHeight: 1 }}>
                    {visitorCount.toLocaleString()}
                </div>
                <div style={{ fontSize: 12, color: colors.success, marginTop: 4 }}>
                    +12.4% vs yesterday
                </div>
            </div>

            {/* Identified vs Anonymous */}
            <div style={{
                background: '#ffffff', border: `1px solid ${colors.border}`, borderRadius: 12, padding: 20,
            }}>
                <div style={{ fontSize: 12, fontWeight: 500, color: colors.textSecondary, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 14 }}>
                    Identification Rate
                </div>
                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 14 }}>
                    <div style={{
                        width: 120, height: 120, borderRadius: '50%',
                        background: `conic-gradient(${colors.primary} 0deg ${identifiedPct * 3.6}deg, ${colors.border} ${identifiedPct * 3.6}deg 360deg)`,
                        display: 'grid', placeItems: 'center',
                    }}>
                        <div style={{
                            width: 80, height: 80, borderRadius: '50%', background: '#ffffff',
                            display: 'grid', placeItems: 'center',
                        }}>
                            <span style={{ fontSize: 20, fontWeight: 700, color: colors.text }}>{identifiedPct}%</span>
                        </div>
                    </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'center', gap: 20, fontSize: 12 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <div style={{ width: 8, height: 8, borderRadius: 2, background: colors.primary }} />
                        <span style={{ color: colors.textSecondary }}>Identified ({identifiedPct}%)</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <div style={{ width: 8, height: 8, borderRadius: 2, background: colors.border }} />
                        <span style={{ color: colors.textSecondary }}>Anonymous ({anonymousPct}%)</span>
                    </div>
                </div>
            </div>

            {/* Top Pages */}
            <div style={{
                background: '#ffffff', border: `1px solid ${colors.border}`, borderRadius: 12, padding: 20,
            }}>
                <div style={{ fontSize: 12, fontWeight: 500, color: colors.textSecondary, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 14 }}>
                    Top Pages
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {TOP_PAGES.map(p => (
                        <div key={p.page}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                                <span style={{ fontSize: 12, color: colors.text, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 180 }}>
                                    {p.page}
                                </span>
                                <span style={{ fontSize: 12, fontWeight: 600, color: colors.textSecondary, flexShrink: 0, marginLeft: 8 }}>
                                    {p.views}
                                </span>
                            </div>
                            <div style={{ height: 4, borderRadius: 2, background: colors.surface }}>
                                <div style={{
                                    height: '100%', borderRadius: 2,
                                    background: colors.primary,
                                    width: `${(p.views / maxViews) * 100}%`,
                                    transition: 'width 0.3s',
                                }} />
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Top States */}
            <div style={{
                background: '#ffffff', border: `1px solid ${colors.border}`, borderRadius: 12, padding: 20,
            }}>
                <div style={{ fontSize: 12, fontWeight: 500, color: colors.textSecondary, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 14 }}>
                    Top States
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {TOP_STATES.map(s => (
                        <div key={s.state} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <span style={{ fontSize: 12, color: colors.text, width: 80, flexShrink: 0 }}>{s.state}</span>
                            <div style={{ flex: 1, height: 6, borderRadius: 3, background: colors.surface }}>
                                <div style={{
                                    height: '100%', borderRadius: 3,
                                    background: `linear-gradient(90deg, ${colors.primary}, ${colors.gold})`,
                                    width: `${(s.count / maxStateCount) * 100}%`,
                                }} />
                            </div>
                            <span style={{ fontSize: 11, color: colors.textSecondary, width: 28, textAlign: 'right', flexShrink: 0 }}>{s.count}</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Peak Hours */}
            <div style={{
                background: '#ffffff', border: `1px solid ${colors.border}`, borderRadius: 12, padding: 20,
            }}>
                <div style={{ fontSize: 12, fontWeight: 500, color: colors.textSecondary, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 14 }}>
                    Peak Hours (today)
                </div>
                <div style={{ display: 'flex', alignItems: 'flex-end', gap: 2, height: 60 }}>
                    {HOURLY_TRAFFIC.map((val, i) => (
                        <div
                            key={i}
                            title={`${i}:00 — ${val} visitors`}
                            style={{
                                flex: 1, borderRadius: 2,
                                height: `${(val / maxHourly) * 100}%`,
                                background: val === maxHourly ? colors.primary
                                    : val > maxHourly * 0.7 ? colors.gold
                                    : colors.border,
                                minHeight: 2,
                                transition: 'height 0.3s',
                            }}
                        />
                    ))}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6 }}>
                    <span style={{ fontSize: 10, color: colors.textSecondary }}>12am</span>
                    <span style={{ fontSize: 10, color: colors.textSecondary }}>6am</span>
                    <span style={{ fontSize: 10, color: colors.textSecondary }}>12pm</span>
                    <span style={{ fontSize: 10, color: colors.textSecondary }}>6pm</span>
                    <span style={{ fontSize: 10, color: colors.textSecondary }}>11pm</span>
                </div>
            </div>
        </div>
    )
}

type SortField = 'name' | 'location' | 'page' | 'intent' | 'time' | 'status'
type SortDir = 'asc' | 'desc'

function VisitorTable({ visitors, onAddToCampaign }: {
    visitors: Visitor[]
    onAddToCampaign: (ids: number[]) => void
}) {
    const [search, setSearch] = useState('')
    const [intentFilter, setIntentFilter] = useState<IntentLevel | 'All'>('All')
    const [sortField, setSortField] = useState<SortField>('time')
    const [sortDir, setSortDir] = useState<SortDir>('asc')
    const [selected, setSelected] = useState<Set<number>>(new Set())

    const handleSort = (field: SortField) => {
        if (sortField === field) {
            setSortDir(d => d === 'asc' ? 'desc' : 'asc')
        } else {
            setSortField(field)
            setSortDir('asc')
        }
    }

    const filtered = visitors.filter(v => {
        const matchesSearch = search === '' ||
            `${v.firstName} ${v.lastName}`.toLowerCase().includes(search.toLowerCase()) ||
            v.city.toLowerCase().includes(search.toLowerCase()) ||
            v.state.toLowerCase().includes(search.toLowerCase()) ||
            v.page.toLowerCase().includes(search.toLowerCase())
        const matchesIntent = intentFilter === 'All' || v.intentLevel === intentFilter
        return matchesSearch && matchesIntent
    })

    const sorted = [...filtered].sort((a, b) => {
        const dir = sortDir === 'asc' ? 1 : -1
        switch (sortField) {
            case 'name': return dir * `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`)
            case 'location': return dir * `${a.city}, ${a.state}`.localeCompare(`${b.city}, ${b.state}`)
            case 'page': return dir * a.page.localeCompare(b.page)
            case 'intent': return dir * (a.intentScore - b.intentScore)
            case 'time': return dir * (a.minutesAgo - b.minutesAgo)
            case 'status': return dir * a.status.localeCompare(b.status)
            default: return 0
        }
    })

    const toggleSelect = (id: number) => {
        setSelected(prev => {
            const next = new Set(prev)
            if (next.has(id)) next.delete(id)
            else next.add(id)
            return next
        })
    }

    const toggleAll = () => {
        if (selected.size === sorted.length) {
            setSelected(new Set())
        } else {
            setSelected(new Set(sorted.map(v => v.id)))
        }
    }

    const SortHeader = ({ field, label, width }: { field: SortField; label: string; width?: number }) => (
        <th
            onClick={() => handleSort(field)}
            style={{
                padding: '12px 14px', textAlign: 'left', fontSize: 12, fontWeight: 600,
                color: colors.textSecondary, textTransform: 'uppercase', letterSpacing: '0.3px',
                cursor: 'pointer', userSelect: 'none', borderBottom: `1px solid ${colors.border}`,
                background: colors.surface, whiteSpace: 'nowrap',
                width: width || 'auto',
            }}
        >
            {label} {sortField === field ? (sortDir === 'asc' ? ' \u2191' : ' \u2193') : ''}
        </th>
    )

    return (
        <div style={{
            background: '#ffffff', border: `1px solid ${colors.border}`, borderRadius: 12, overflow: 'hidden',
        }}>
            {/* Header */}
            <div style={{
                padding: '16px 24px', borderBottom: `1px solid ${colors.border}`,
                display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12,
            }}>
                <h2 style={{ fontSize: 16, fontWeight: 700, color: colors.text, margin: 0 }}>Visitor Directory</h2>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    {/* Search */}
                    <input
                        type="text"
                        placeholder="Search visitors..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        style={{
                            padding: '8px 14px', borderRadius: 8, border: `1px solid ${colors.border}`,
                            fontSize: 13, color: colors.text, outline: 'none', width: 200,
                        }}
                    />
                    {/* Intent filter */}
                    <select
                        value={intentFilter}
                        onChange={e => setIntentFilter(e.target.value as IntentLevel | 'All')}
                        style={{
                            padding: '8px 14px', borderRadius: 8, border: `1px solid ${colors.border}`,
                            fontSize: 13, color: colors.text, background: '#ffffff', cursor: 'pointer',
                        }}
                    >
                        <option value="All">All Intent</option>
                        <option value="Hot">Hot (90%+)</option>
                        <option value="Warm">Warm (80%+)</option>
                        <option value="Cold">Cold (70%+)</option>
                    </select>
                    {/* Bulk action */}
                    {selected.size > 0 && (
                        <button
                            onClick={() => onAddToCampaign(Array.from(selected))}
                            style={{
                                padding: '8px 18px', borderRadius: 8, border: 'none',
                                background: colors.primary, color: '#ffffff',
                                fontSize: 13, fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap',
                            }}
                        >
                            Add {selected.size} to Campaign
                        </button>
                    )}
                </div>
            </div>

            {/* Table */}
            <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr>
                            <th style={{
                                padding: '12px 14px', borderBottom: `1px solid ${colors.border}`,
                                background: colors.surface, width: 40,
                            }}>
                                <input
                                    type="checkbox"
                                    checked={selected.size === sorted.length && sorted.length > 0}
                                    onChange={toggleAll}
                                    style={{ cursor: 'pointer' }}
                                />
                            </th>
                            <SortHeader field="name" label="Name" />
                            <SortHeader field="location" label="Location" />
                            <SortHeader field="page" label="Page" width={200} />
                            <SortHeader field="intent" label="Intent" />
                            <SortHeader field="time" label="Time" />
                            <SortHeader field="status" label="Status" />
                        </tr>
                    </thead>
                    <tbody>
                        {sorted.map(v => {
                            const badgeColor = intentBadgeColors[v.intentLevel]
                            const statusColor = statusBadgeColors[v.status]
                            return (
                                <tr
                                    key={v.id}
                                    style={{ transition: 'background 0.1s' }}
                                    onMouseOver={e => e.currentTarget.style.background = colors.surface}
                                    onMouseOut={e => e.currentTarget.style.background = 'transparent'}
                                >
                                    <td style={{ padding: '10px 14px', borderBottom: `1px solid ${colors.border}` }}>
                                        <input
                                            type="checkbox"
                                            checked={selected.has(v.id)}
                                            onChange={() => toggleSelect(v.id)}
                                            style={{ cursor: 'pointer' }}
                                        />
                                    </td>
                                    <td style={{ padding: '10px 14px', borderBottom: `1px solid ${colors.border}` }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                            <div style={{
                                                width: 32, height: 32, borderRadius: '50%', flexShrink: 0,
                                                background: `linear-gradient(135deg, ${colors.primary}, ${colors.gold})`,
                                                display: 'grid', placeItems: 'center',
                                                fontSize: 11, fontWeight: 600, color: '#ffffff',
                                            }}>
                                                {getInitials(v.firstName, v.lastName)}
                                            </div>
                                            <span style={{ fontSize: 13, fontWeight: 500, color: colors.text, whiteSpace: 'nowrap' }}>
                                                {v.firstName} {v.lastName}
                                            </span>
                                        </div>
                                    </td>
                                    <td style={{ padding: '10px 14px', borderBottom: `1px solid ${colors.border}`, fontSize: 13, color: colors.textSecondary, whiteSpace: 'nowrap' }}>
                                        {v.city}, {v.state}
                                    </td>
                                    <td style={{
                                        padding: '10px 14px', borderBottom: `1px solid ${colors.border}`,
                                        fontSize: 13, color: colors.text, maxWidth: 200,
                                        overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                                    }}>
                                        {v.page}
                                    </td>
                                    <td style={{ padding: '10px 14px', borderBottom: `1px solid ${colors.border}` }}>
                                        <span style={{
                                            padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600,
                                            background: badgeColor.bg, color: badgeColor.text,
                                        }}>
                                            {v.intentLevel} {v.intentScore}%
                                        </span>
                                    </td>
                                    <td style={{ padding: '10px 14px', borderBottom: `1px solid ${colors.border}`, fontSize: 13, color: colors.textSecondary, whiteSpace: 'nowrap' }}>
                                        {formatTimeAgo(v.minutesAgo)}
                                    </td>
                                    <td style={{ padding: '10px 14px', borderBottom: `1px solid ${colors.border}` }}>
                                        <span style={{
                                            padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 500,
                                            background: statusColor.bg, color: statusColor.text,
                                        }}>
                                            {v.status}
                                        </span>
                                    </td>
                                </tr>
                            )
                        })}
                    </tbody>
                </table>
            </div>

            {/* Footer */}
            <div style={{
                padding: '12px 24px', borderTop: `1px solid ${colors.border}`,
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            }}>
                <span style={{ fontSize: 13, color: colors.textSecondary }}>
                    Showing {sorted.length} of {visitors.length} visitors
                </span>
                <span style={{ fontSize: 12, color: colors.textSecondary }}>
                    {selected.size > 0 ? `${selected.size} selected` : ''}
                </span>
            </div>
        </div>
    )
}

// ---------------------------------------------------------------------------
// Main Component
// ---------------------------------------------------------------------------

export default function HostPixel() {
    const [addedLeads, setAddedLeads] = useState<Set<number>>(new Set())
    const [campaignToast, setCampaignToast] = useState<string | null>(null)

    const handleAddToLeads = (v: Visitor) => {
        setAddedLeads(prev => new Set(prev).add(v.id))
        setCampaignToast(`${v.firstName} ${v.lastName} added to leads`)
        setTimeout(() => setCampaignToast(null), 2500)
    }

    const handleAddToCampaign = (ids: number[]) => {
        setCampaignToast(`${ids.length} visitor${ids.length > 1 ? 's' : ''} added to campaign`)
        setTimeout(() => setCampaignToast(null), 2500)
    }

    return (
        <div style={{ position: 'relative' }}>
            {/* Toast */}
            {campaignToast && (
                <div style={{
                    position: 'fixed', top: 20, right: 32, zIndex: 1000,
                    padding: '12px 24px', borderRadius: 10,
                    background: colors.success, color: '#ffffff',
                    fontSize: 14, fontWeight: 600, boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
                    animation: 'slideIn 0.2s ease-out',
                }}>
                    {campaignToast}
                </div>
            )}

            {/* Pixel Setup */}
            <PixelSetupCard />

            {/* Main content: Feed + Sidebar */}
            <div style={{ display: 'flex', gap: 24, marginBottom: 24 }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                    <LiveVisitorFeed onAddToLeads={handleAddToLeads} />
                </div>
                <Sidebar />
            </div>

            {/* Visitor Table */}
            <VisitorTable visitors={MOCK_VISITORS} onAddToCampaign={handleAddToCampaign} />

            <style>{`
                @keyframes slideIn {
                    from { transform: translateY(-10px); opacity: 0; }
                    to { transform: translateY(0); opacity: 1; }
                }
            `}</style>
        </div>
    )
}
