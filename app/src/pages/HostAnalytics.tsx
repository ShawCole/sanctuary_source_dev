import { useState } from 'react'

const colors = {
    primary: '#E07A5F',
    primaryLight: 'rgba(224, 122, 95, 0.15)',
    primaryArea: 'rgba(224, 122, 95, 0.25)',
    gold: '#F2CC8F',
    success: '#81B29A',
    text: '#222222',
    textSecondary: '#717171',
    border: '#ebebeb',
    surface: '#f7f7f7',
}

type TimePeriod = '7d' | '30d' | '90d' | '12m'

const timePeriods: { key: TimePeriod; label: string }[] = [
    { key: '7d', label: '7 days' },
    { key: '30d', label: '30 days' },
    { key: '90d', label: '90 days' },
    { key: '12m', label: '12 months' },
]

// --- Mock Data ---

const kpiByPeriod: Record<TimePeriod, { visitors: number; vTrend: number; identified: number; resolution: number; avgSession: string; conversion: number; cTrend: number }> = {
    '7d': { visitors: 1_948, vTrend: 12.3, identified: 1_129, resolution: 58, avgSession: '3m 42s', conversion: 2.6, cTrend: 0.4 },
    '30d': { visitors: 8_420, vTrend: 8.7, identified: 5_052, resolution: 60, avgSession: '4m 18s', conversion: 2.8, cTrend: 0.6 },
    '90d': { visitors: 23_640, vTrend: 14.2, identified: 14_420, resolution: 61, avgSession: '4m 05s', conversion: 3.1, cTrend: 1.1 },
    '12m': { visitors: 98_200, vTrend: 22.6, identified: 58_920, resolution: 60, avgSession: '3m 56s', conversion: 2.9, cTrend: 0.8 },
}

function generateTrafficData(): { date: string; total: number; identified: number }[] {
    const data: { date: string; total: number; identified: number }[] = []
    const base = new Date('2026-02-09')
    for (let i = 0; i < 30; i++) {
        const d = new Date(base)
        d.setDate(d.getDate() + i)
        const day = d.getDay()
        const weekend = day === 0 || day === 6
        const total = Math.round(180 + Math.random() * 160 + (weekend ? -40 : 30) + Math.sin(i / 4) * 30)
        const identified = Math.round(total * (0.55 + Math.random() * 0.12))
        data.push({
            date: `${d.getMonth() + 1}/${d.getDate()}`,
            total,
            identified,
        })
    }
    return data
}

const trafficData = generateTrafficData()
const maxTraffic = Math.max(...trafficData.map(d => d.total))

const topPages = [
    { page: '/retreats/bali-yoga-immersion', views: 1_842, uniques: 1_210, avgTime: '5m 32s', bounce: 34, trend: [40, 55, 48, 62, 58, 71, 68] },
    { page: '/retreats/tulum-breathwork', views: 1_356, uniques: 924, avgTime: '4m 48s', bounce: 38, trend: [30, 35, 42, 38, 50, 47, 55] },
    { page: '/retreats/sedona-healing', views: 1_124, uniques: 780, avgTime: '6m 12s', bounce: 28, trend: [25, 28, 32, 35, 30, 40, 44] },
    { page: '/retreats/costa-rica-surf', views: 986, uniques: 672, avgTime: '4m 05s', bounce: 42, trend: [20, 18, 25, 30, 28, 35, 32] },
    { page: '/retreats/swiss-alps-meditation', views: 874, uniques: 598, avgTime: '5m 18s', bounce: 31, trend: [15, 20, 18, 22, 28, 25, 30] },
    { page: '/retreats/joshua-tree-silent', views: 642, uniques: 448, avgTime: '7m 02s', bounce: 24, trend: [12, 15, 18, 14, 20, 22, 25] },
    { page: '/retreats/maui-sound-healing', views: 538, uniques: 362, avgTime: '4m 44s', bounce: 46, trend: [10, 12, 8, 14, 16, 12, 18] },
    { page: '/retreats/asheville-plant-med', views: 412, uniques: 284, avgTime: '8m 16s', bounce: 22, trend: [8, 10, 12, 9, 14, 11, 15] },
]

const ageData = [
    { label: '18-24', value: 8 },
    { label: '25-34', value: 28 },
    { label: '35-44', value: 32 },
    { label: '45-54', value: 19 },
    { label: '55-64', value: 9 },
    { label: '65+', value: 4 },
]

const incomeData = [
    { label: 'Under $50k', value: 12 },
    { label: '$50-100k', value: 24 },
    { label: '$100-150k', value: 30 },
    { label: '$150-250k', value: 22 },
    { label: '$250k+', value: 12 },
]

const genderData = { female: 64, male: 36 }

const stateData = [
    { state: 'California', count: 1_842 },
    { state: 'New York', count: 1_124 },
    { state: 'Texas', count: 876 },
    { state: 'Florida', count: 724 },
    { state: 'Colorado', count: 612 },
    { state: 'Washington', count: 498 },
    { state: 'Arizona', count: 384 },
    { state: 'Oregon', count: 342 },
    { state: 'Illinois', count: 298 },
    { state: 'Massachusetts', count: 264 },
]

const funnelStages = [
    { label: 'Visited Site', value: 8_420 },
    { label: 'Viewed Retreat', value: 3_180 },
    { label: 'Started Inquiry', value: 847 },
    { label: 'Completed Booking', value: 234 },
]

const trafficSources = [
    { label: 'Direct', pct: 35, color: colors.primary },
    { label: 'Organic Search', pct: 28, color: colors.success },
    { label: 'Meta Ads', pct: 22, color: '#3b82f6' },
    { label: 'Email Campaign', pct: 10, color: colors.gold },
    { label: 'Referral', pct: 5, color: '#a78bfa' },
]

// --- Helpers ---

function formatNumber(n: number): string {
    if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + 'M'
    if (n >= 1_000) return (n / 1_000).toFixed(n >= 10_000 ? 0 : 1) + 'k'
    return n.toLocaleString()
}

function Sparkline({ data, width = 56, height = 20 }: { data: number[]; width?: number; height?: number }) {
    const max = Math.max(...data)
    const min = Math.min(...data)
    const range = max - min || 1
    const points = data
        .map((v, i) => {
            const x = (i / (data.length - 1)) * width
            const y = height - ((v - min) / range) * height
            return `${x},${y}`
        })
        .join(' ')
    return (
        <svg width={width} height={height} style={{ display: 'block' }}>
            <polyline points={points} fill="none" stroke={colors.primary} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    )
}

// --- Card wrapper ---

function Card({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
    return (
        <div
            style={{
                background: '#ffffff',
                borderRadius: 12,
                border: `1px solid ${colors.border}`,
                padding: 24,
                ...style,
            }}
        >
            {children}
        </div>
    )
}

function SectionTitle({ children }: { children: React.ReactNode }) {
    return (
        <h3 style={{ fontSize: 15, fontWeight: 600, color: colors.text, margin: '0 0 16px' }}>
            {children}
        </h3>
    )
}

// --- Main Component ---

export default function HostAnalytics() {
    const [period, setPeriod] = useState<TimePeriod>('30d')
    const [hoveredBar, setHoveredBar] = useState<number | null>(null)
    const [selectedRow, setSelectedRow] = useState<number | null>(null)

    const kpi = kpiByPeriod[period]

    // KPI card helper
    const kpiCards: { label: string; value: string; sub: string; subColor?: string }[] = [
        {
            label: 'Total Visitors',
            value: formatNumber(kpi.visitors),
            sub: `${kpi.vTrend > 0 ? '\u2191' : '\u2193'} ${kpi.vTrend}% vs prev`,
            subColor: kpi.vTrend > 0 ? colors.success : colors.primary,
        },
        {
            label: 'Unique Identified',
            value: formatNumber(kpi.identified),
            sub: `${kpi.resolution}% resolution rate`,
            subColor: colors.success,
        },
        {
            label: 'Avg Session Duration',
            value: kpi.avgSession,
            sub: 'across all pages',
        },
        {
            label: 'Conversion Rate',
            value: `${kpi.conversion}%`,
            sub: `${kpi.cTrend > 0 ? '\u2191' : '\u2193'} ${kpi.cTrend}% vs prev`,
            subColor: kpi.cTrend > 0 ? colors.success : colors.primary,
        },
    ]

    // Donut conic-gradient
    const donutGradient = (() => {
        let acc = 0
        const stops: string[] = []
        trafficSources.forEach(s => {
            stops.push(`${s.color} ${acc}% ${acc + s.pct}%`)
            acc += s.pct
        })
        return `conic-gradient(${stops.join(', ')})`
    })()

    return (
        <div style={{ maxWidth: 1200 }}>
            {/* Header + Period Selector */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
                <div>
                    <h2 style={{ fontSize: 22, fontWeight: 700, color: colors.text, margin: 0 }}>Site Analytics</h2>
                    <p style={{ fontSize: 13, color: colors.textSecondary, margin: '4px 0 0' }}>
                        Visitor intelligence powered by ArkData pixel
                    </p>
                </div>
                <div style={{ display: 'flex', gap: 4, background: colors.surface, borderRadius: 8, padding: 3 }}>
                    {timePeriods.map(tp => (
                        <button
                            key={tp.key}
                            onClick={() => setPeriod(tp.key)}
                            style={{
                                padding: '6px 14px',
                                fontSize: 13,
                                fontWeight: period === tp.key ? 600 : 400,
                                color: period === tp.key ? '#ffffff' : colors.textSecondary,
                                background: period === tp.key ? colors.primary : 'transparent',
                                border: 'none',
                                borderRadius: 6,
                                cursor: 'pointer',
                                transition: 'all 0.15s',
                            }}
                        >
                            {tp.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* KPI Row */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 }}>
                {kpiCards.map((k, i) => (
                    <Card key={i}>
                        <div style={{ fontSize: 12, fontWeight: 500, color: colors.textSecondary, marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                            {k.label}
                        </div>
                        <div style={{ fontSize: 28, fontWeight: 700, color: colors.text, lineHeight: 1.1 }}>
                            {k.value}
                        </div>
                        <div style={{ fontSize: 12, color: k.subColor || colors.textSecondary, marginTop: 6, fontWeight: 500 }}>
                            {k.sub}
                        </div>
                    </Card>
                ))}
            </div>

            {/* Traffic Chart */}
            <Card style={{ marginBottom: 24 }}>
                <SectionTitle>Traffic Overview (30 days)</SectionTitle>
                <div style={{ display: 'flex', gap: 20, fontSize: 12, color: colors.textSecondary, marginBottom: 16 }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span style={{ width: 12, height: 12, borderRadius: 2, background: colors.primaryArea, display: 'inline-block' }} />
                        Total Visitors
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span style={{ width: 12, height: 12, borderRadius: 2, background: colors.primary, display: 'inline-block' }} />
                        Identified Visitors
                    </span>
                </div>
                <div style={{ position: 'relative', height: 200 }}>
                    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 3, height: '100%' }}>
                        {trafficData.map((d, i) => {
                            const totalH = (d.total / maxTraffic) * 180
                            const idH = (d.identified / maxTraffic) * 180
                            return (
                                <div
                                    key={i}
                                    style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative', cursor: 'pointer' }}
                                    onMouseEnter={() => setHoveredBar(i)}
                                    onMouseLeave={() => setHoveredBar(null)}
                                >
                                    {/* Tooltip */}
                                    {hoveredBar === i && (
                                        <div
                                            style={{
                                                position: 'absolute',
                                                bottom: totalH + 8,
                                                background: colors.text,
                                                color: '#ffffff',
                                                padding: '6px 10px',
                                                borderRadius: 6,
                                                fontSize: 11,
                                                whiteSpace: 'nowrap',
                                                zIndex: 10,
                                                pointerEvents: 'none',
                                                lineHeight: 1.5,
                                            }}
                                        >
                                            <div style={{ fontWeight: 600 }}>{d.date}</div>
                                            <div>Total: {d.total}</div>
                                            <div>Identified: {d.identified}</div>
                                        </div>
                                    )}
                                    {/* Total bar */}
                                    <div
                                        style={{
                                            width: '100%',
                                            height: totalH,
                                            background: hoveredBar === i ? colors.primary : colors.primaryArea,
                                            borderRadius: '3px 3px 0 0',
                                            position: 'relative',
                                            transition: 'background 0.15s',
                                        }}
                                    >
                                        {/* Identified overlay */}
                                        <div
                                            style={{
                                                position: 'absolute',
                                                bottom: 0,
                                                left: 0,
                                                right: 0,
                                                height: idH,
                                                background: colors.primary,
                                                borderRadius: '0',
                                                opacity: 0.7,
                                            }}
                                        />
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                    {/* X-axis labels */}
                    <div style={{ display: 'flex', gap: 3, marginTop: 6 }}>
                        {trafficData.map((d, i) => (
                            <div key={i} style={{ flex: 1, textAlign: 'center', fontSize: 9, color: colors.textSecondary }}>
                                {i % 5 === 0 ? d.date : ''}
                            </div>
                        ))}
                    </div>
                </div>
            </Card>

            {/* Two-column: Top Pages + Demographics */}
            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: 16, marginBottom: 24 }}>
                {/* Top Pages */}
                <Card style={{ overflow: 'hidden', padding: 0 }}>
                    <div style={{ padding: '24px 24px 0' }}>
                        <SectionTitle>Top Pages</SectionTitle>
                    </div>
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                            <thead>
                                <tr style={{ borderBottom: `1px solid ${colors.border}` }}>
                                    {['Page', 'Views', 'Uniques', 'Avg Time', 'Bounce', 'Trend'].map(h => (
                                        <th
                                            key={h}
                                            style={{
                                                padding: '10px 16px',
                                                textAlign: h === 'Page' ? 'left' : 'right',
                                                fontSize: 11,
                                                fontWeight: 600,
                                                color: colors.textSecondary,
                                                textTransform: 'uppercase',
                                                letterSpacing: '0.4px',
                                            }}
                                        >
                                            {h}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {topPages.map((p, i) => {
                                    const isSelected = selectedRow === i
                                    return (
                                        <tr
                                            key={i}
                                            onClick={() => setSelectedRow(isSelected ? null : i)}
                                            style={{
                                                borderBottom: `1px solid ${colors.border}`,
                                                background: isSelected ? 'rgba(224, 122, 95, 0.06)' : 'transparent',
                                                cursor: 'pointer',
                                                transition: 'background 0.12s',
                                            }}
                                            onMouseOver={e => {
                                                if (!isSelected) e.currentTarget.style.background = colors.surface
                                            }}
                                            onMouseOut={e => {
                                                if (!isSelected) e.currentTarget.style.background = 'transparent'
                                            }}
                                        >
                                            <td style={{ padding: '10px 16px', color: colors.text, fontWeight: 500, maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                {p.page}
                                            </td>
                                            <td style={{ padding: '10px 16px', textAlign: 'right', color: colors.text }}>{p.views.toLocaleString()}</td>
                                            <td style={{ padding: '10px 16px', textAlign: 'right', color: colors.textSecondary }}>{p.uniques.toLocaleString()}</td>
                                            <td style={{ padding: '10px 16px', textAlign: 'right', color: colors.textSecondary }}>{p.avgTime}</td>
                                            <td style={{ padding: '10px 16px', textAlign: 'right', color: p.bounce > 40 ? colors.primary : colors.success, fontWeight: 500 }}>{p.bounce}%</td>
                                            <td style={{ padding: '10px 16px', textAlign: 'right' }}>
                                                <Sparkline data={p.trend} />
                                            </td>
                                        </tr>
                                    )
                                })}
                            </tbody>
                        </table>
                    </div>
                </Card>

                {/* Demographics */}
                <Card>
                    <SectionTitle>Visitor Demographics</SectionTitle>
                    <p style={{ fontSize: 11, color: colors.textSecondary, margin: '-10px 0 16px', fontStyle: 'italic' }}>via ArkData enrichment</p>

                    {/* Age Distribution */}
                    <div style={{ marginBottom: 20 }}>
                        <div style={{ fontSize: 12, fontWeight: 600, color: colors.text, marginBottom: 8 }}>Age Distribution</div>
                        {ageData.map(d => (
                            <div key={d.label} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                                <span style={{ fontSize: 11, color: colors.textSecondary, width: 36, textAlign: 'right', flexShrink: 0 }}>{d.label}</span>
                                <div style={{ flex: 1, height: 14, background: colors.surface, borderRadius: 3, overflow: 'hidden' }}>
                                    <div style={{ width: `${(d.value / 32) * 100}%`, height: '100%', background: colors.primary, borderRadius: 3, transition: 'width 0.3s' }} />
                                </div>
                                <span style={{ fontSize: 11, color: colors.text, width: 28, fontWeight: 500 }}>{d.value}%</span>
                            </div>
                        ))}
                    </div>

                    {/* Income */}
                    <div style={{ marginBottom: 20 }}>
                        <div style={{ fontSize: 12, fontWeight: 600, color: colors.text, marginBottom: 8 }}>Income Brackets</div>
                        {incomeData.map(d => (
                            <div key={d.label} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                                <span style={{ fontSize: 11, color: colors.textSecondary, width: 72, textAlign: 'right', flexShrink: 0 }}>{d.label}</span>
                                <div style={{ flex: 1, height: 14, background: colors.surface, borderRadius: 3, overflow: 'hidden' }}>
                                    <div style={{ width: `${(d.value / 30) * 100}%`, height: '100%', background: colors.gold, borderRadius: 3, transition: 'width 0.3s' }} />
                                </div>
                                <span style={{ fontSize: 11, color: colors.text, width: 28, fontWeight: 500 }}>{d.value}%</span>
                            </div>
                        ))}
                    </div>

                    {/* Gender */}
                    <div style={{ marginBottom: 20 }}>
                        <div style={{ fontSize: 12, fontWeight: 600, color: colors.text, marginBottom: 8 }}>Gender Split</div>
                        <div style={{ display: 'flex', height: 22, borderRadius: 4, overflow: 'hidden' }}>
                            <div style={{ width: `${genderData.female}%`, background: colors.primary, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, color: '#ffffff', fontWeight: 600 }}>
                                {genderData.female}% F
                            </div>
                            <div style={{ width: `${genderData.male}%`, background: '#3b82f6', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, color: '#ffffff', fontWeight: 600 }}>
                                {genderData.male}% M
                            </div>
                        </div>
                    </div>

                    {/* Top States */}
                    <div>
                        <div style={{ fontSize: 12, fontWeight: 600, color: colors.text, marginBottom: 8 }}>Top 10 States</div>
                        {stateData.map(d => (
                            <div key={d.state} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 3 }}>
                                <span style={{ fontSize: 11, color: colors.textSecondary, width: 80, textAlign: 'right', flexShrink: 0 }}>{d.state}</span>
                                <div style={{ flex: 1, height: 12, background: colors.surface, borderRadius: 3, overflow: 'hidden' }}>
                                    <div style={{ width: `${(d.count / stateData[0].count) * 100}%`, height: '100%', background: colors.success, borderRadius: 3 }} />
                                </div>
                                <span style={{ fontSize: 10, color: colors.text, width: 36, fontWeight: 500 }}>{d.count.toLocaleString()}</span>
                            </div>
                        ))}
                    </div>
                </Card>
            </div>

            {/* Bottom Row: Funnel + Traffic Sources */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                {/* Conversion Funnel */}
                <Card>
                    <SectionTitle>Conversion Funnel</SectionTitle>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 }}>
                        {funnelStages.map((stage, i) => {
                            const maxVal = funnelStages[0].value
                            const widthPct = (stage.value / maxVal) * 100
                            const dropOff = i > 0
                                ? (((funnelStages[i - 1].value - stage.value) / funnelStages[i - 1].value) * 100).toFixed(1)
                                : null
                            // Gradient from primary to deeper shade
                            const stageColors = [colors.primaryArea, 'rgba(224, 122, 95, 0.45)', 'rgba(224, 122, 95, 0.65)', colors.primary]
                            return (
                                <div key={stage.label}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 4 }}>
                                        <span style={{ fontSize: 13, fontWeight: 500, color: colors.text }}>{stage.label}</span>
                                        <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                                            {dropOff && (
                                                <span style={{ fontSize: 11, color: colors.primary, fontWeight: 500 }}>
                                                    -{dropOff}%
                                                </span>
                                            )}
                                            <span style={{ fontSize: 13, fontWeight: 600, color: colors.text }}>{stage.value.toLocaleString()}</span>
                                        </div>
                                    </div>
                                    <div
                                        style={{
                                            height: 32,
                                            width: `${widthPct}%`,
                                            background: stageColors[i],
                                            borderRadius: 6,
                                            margin: '0 auto',
                                            marginLeft: `${(100 - widthPct) / 2}%`,
                                            transition: 'width 0.3s',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                        }}
                                    />
                                </div>
                            )
                        })}
                        {/* Overall conversion */}
                        <div style={{ textAlign: 'center', marginTop: 8, padding: '10px 0', borderTop: `1px solid ${colors.border}` }}>
                            <span style={{ fontSize: 12, color: colors.textSecondary }}>Overall conversion: </span>
                            <span style={{ fontSize: 14, fontWeight: 700, color: colors.success }}>
                                {((funnelStages[funnelStages.length - 1].value / funnelStages[0].value) * 100).toFixed(1)}%
                            </span>
                        </div>
                    </div>
                </Card>

                {/* Traffic Sources */}
                <Card>
                    <SectionTitle>Traffic Sources</SectionTitle>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 32, marginTop: 8 }}>
                        {/* Donut */}
                        <div style={{ position: 'relative', width: 140, height: 140, flexShrink: 0 }}>
                            <div
                                style={{
                                    width: 140,
                                    height: 140,
                                    borderRadius: '50%',
                                    background: donutGradient,
                                }}
                            />
                            <div
                                style={{
                                    position: 'absolute',
                                    top: '50%',
                                    left: '50%',
                                    transform: 'translate(-50%, -50%)',
                                    width: 80,
                                    height: 80,
                                    borderRadius: '50%',
                                    background: '#ffffff',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                }}
                            >
                                <div style={{ fontSize: 18, fontWeight: 700, color: colors.text, lineHeight: 1 }}>
                                    {formatNumber(kpi.visitors)}
                                </div>
                                <div style={{ fontSize: 10, color: colors.textSecondary, marginTop: 2 }}>visitors</div>
                            </div>
                        </div>

                        {/* Legend */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, flex: 1 }}>
                            {trafficSources.map(s => (
                                <div key={s.label} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                    <span
                                        style={{
                                            width: 10,
                                            height: 10,
                                            borderRadius: '50%',
                                            background: s.color,
                                            flexShrink: 0,
                                        }}
                                    />
                                    <span style={{ fontSize: 13, color: colors.text, flex: 1 }}>{s.label}</span>
                                    <span style={{ fontSize: 13, fontWeight: 600, color: colors.text }}>{s.pct}%</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </Card>
            </div>
        </div>
    )
}
