import { useState, useMemo, useEffect, useCallback } from 'react'

// ---------------------------------------------------------------------------
// Color tokens
// ---------------------------------------------------------------------------
const C = {
    primary: '#E07A5F',
    primaryHover: '#c9674f',
    gold: '#F2CC8F',
    success: '#81B29A',
    text: '#222222',
    textSecondary: '#717171',
    border: '#ebebeb',
    surface: '#f7f7f7',
    white: '#ffffff',
    danger: '#d94040',
} as const

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
type IntentTopic = {
    id: string
    name: string
    searchers: number
    trend: number // % change, positive = up
    sparkline: number[] // 7 data points
    icon: string
}

type AgeBracket = { label: string; pct: number }
type IncomeBracket = { label: string; pct: number }
type NetWorthBracket = { label: string; pct: number }
type GenderSplit = { female: number; male: number; other: number }
type MaritalSplit = { single: number; married: number; divorced: number }

type TopicDemographics = {
    age: AgeBracket[]
    income: IncomeBracket[]
    gender: GenderSplit
    netWorth: NetWorthBracket[]
    homeownerPct: number
    marital: MaritalSplit
}

type StateData = {
    abbr: string
    name: string
    count: number
    x: number // % position on map
    y: number // % position on map
}

type ChannelCard = {
    id: string
    icon: string
    title: string
    description: string
    metric: string
    metricLabel: string
    activated: boolean
}

// ---------------------------------------------------------------------------
// Mock intent topics
// ---------------------------------------------------------------------------
const INTENT_TOPICS: IntentTopic[] = [
    {
        id: 'yoga-retreat',
        name: 'Yoga Retreat',
        searchers: 12400,
        trend: 18,
        sparkline: [62, 58, 71, 65, 78, 82, 91],
        icon: '🧘',
    },
    {
        id: 'spa-wellness',
        name: 'Spa & Wellness',
        searchers: 8200,
        trend: 12,
        sparkline: [45, 48, 52, 49, 55, 58, 61],
        icon: '💆',
    },
    {
        id: 'corporate-retreat',
        name: 'Corporate Retreat',
        searchers: 6100,
        trend: -3,
        sparkline: [72, 68, 71, 65, 63, 60, 58],
        icon: '🏢',
    },
    {
        id: 'mountain-retreat',
        name: 'Mountain Retreat',
        searchers: 5800,
        trend: 24,
        sparkline: [30, 35, 42, 48, 55, 62, 72],
        icon: '🏔️',
    },
    {
        id: 'beachfront-retreat',
        name: 'Beachfront Retreat',
        searchers: 7300,
        trend: 8,
        sparkline: [50, 52, 48, 55, 54, 58, 60],
        icon: '🏖️',
    },
    {
        id: 'silent-meditation',
        name: 'Silent / Meditation',
        searchers: 6047,
        trend: 31,
        sparkline: [20, 28, 35, 40, 52, 60, 78],
        icon: '🕯️',
    },
]

// ---------------------------------------------------------------------------
// Mock demographics per topic
// ---------------------------------------------------------------------------
const DEMOGRAPHICS: Record<string, TopicDemographics> = {
    'yoga-retreat': {
        age: [
            { label: '18-24', pct: 8 },
            { label: '25-34', pct: 32 },
            { label: '35-44', pct: 28 },
            { label: '45-54', pct: 18 },
            { label: '55-64', pct: 10 },
            { label: '65+', pct: 4 },
        ],
        income: [
            { label: 'Under $50k', pct: 14 },
            { label: '$50-100k', pct: 32 },
            { label: '$100-150k', pct: 28 },
            { label: '$150-250k', pct: 18 },
            { label: '$250k+', pct: 8 },
        ],
        gender: { female: 68, male: 28, other: 4 },
        netWorth: [
            { label: '$0-100k', pct: 18 },
            { label: '$100-250k', pct: 28 },
            { label: '$250-500k', pct: 24 },
            { label: '$500k-1M', pct: 20 },
            { label: '$1M+', pct: 10 },
        ],
        homeownerPct: 54,
        marital: { single: 38, married: 42, divorced: 20 },
    },
    'spa-wellness': {
        age: [
            { label: '18-24', pct: 6 },
            { label: '25-34', pct: 22 },
            { label: '35-44', pct: 30 },
            { label: '45-54', pct: 24 },
            { label: '55-64', pct: 12 },
            { label: '65+', pct: 6 },
        ],
        income: [
            { label: 'Under $50k', pct: 8 },
            { label: '$50-100k', pct: 22 },
            { label: '$100-150k', pct: 30 },
            { label: '$150-250k', pct: 26 },
            { label: '$250k+', pct: 14 },
        ],
        gender: { female: 62, male: 34, other: 4 },
        netWorth: [
            { label: '$0-100k', pct: 12 },
            { label: '$100-250k', pct: 22 },
            { label: '$250-500k', pct: 28 },
            { label: '$500k-1M', pct: 24 },
            { label: '$1M+', pct: 14 },
        ],
        homeownerPct: 62,
        marital: { single: 28, married: 52, divorced: 20 },
    },
    'corporate-retreat': {
        age: [
            { label: '18-24', pct: 2 },
            { label: '25-34', pct: 14 },
            { label: '35-44', pct: 34 },
            { label: '45-54', pct: 30 },
            { label: '55-64', pct: 16 },
            { label: '65+', pct: 4 },
        ],
        income: [
            { label: 'Under $50k', pct: 4 },
            { label: '$50-100k', pct: 12 },
            { label: '$100-150k', pct: 22 },
            { label: '$150-250k', pct: 34 },
            { label: '$250k+', pct: 28 },
        ],
        gender: { female: 38, male: 58, other: 4 },
        netWorth: [
            { label: '$0-100k', pct: 6 },
            { label: '$100-250k', pct: 14 },
            { label: '$250-500k', pct: 22 },
            { label: '$500k-1M', pct: 30 },
            { label: '$1M+', pct: 28 },
        ],
        homeownerPct: 78,
        marital: { single: 18, married: 68, divorced: 14 },
    },
    'mountain-retreat': {
        age: [
            { label: '18-24', pct: 12 },
            { label: '25-34', pct: 28 },
            { label: '35-44', pct: 26 },
            { label: '45-54', pct: 18 },
            { label: '55-64', pct: 10 },
            { label: '65+', pct: 6 },
        ],
        income: [
            { label: 'Under $50k', pct: 16 },
            { label: '$50-100k', pct: 30 },
            { label: '$100-150k', pct: 26 },
            { label: '$150-250k', pct: 18 },
            { label: '$250k+', pct: 10 },
        ],
        gender: { female: 44, male: 52, other: 4 },
        netWorth: [
            { label: '$0-100k', pct: 20 },
            { label: '$100-250k', pct: 26 },
            { label: '$250-500k', pct: 24 },
            { label: '$500k-1M', pct: 18 },
            { label: '$1M+', pct: 12 },
        ],
        homeownerPct: 58,
        marital: { single: 34, married: 46, divorced: 20 },
    },
    'beachfront-retreat': {
        age: [
            { label: '18-24', pct: 10 },
            { label: '25-34', pct: 26 },
            { label: '35-44', pct: 28 },
            { label: '45-54', pct: 20 },
            { label: '55-64', pct: 10 },
            { label: '65+', pct: 6 },
        ],
        income: [
            { label: 'Under $50k', pct: 10 },
            { label: '$50-100k', pct: 24 },
            { label: '$100-150k', pct: 28 },
            { label: '$150-250k', pct: 24 },
            { label: '$250k+', pct: 14 },
        ],
        gender: { female: 56, male: 40, other: 4 },
        netWorth: [
            { label: '$0-100k', pct: 14 },
            { label: '$100-250k', pct: 22 },
            { label: '$250-500k', pct: 26 },
            { label: '$500k-1M', pct: 22 },
            { label: '$1M+', pct: 16 },
        ],
        homeownerPct: 64,
        marital: { single: 30, married: 50, divorced: 20 },
    },
    'silent-meditation': {
        age: [
            { label: '18-24', pct: 6 },
            { label: '25-34', pct: 24 },
            { label: '35-44', pct: 26 },
            { label: '45-54', pct: 22 },
            { label: '55-64', pct: 14 },
            { label: '65+', pct: 8 },
        ],
        income: [
            { label: 'Under $50k', pct: 18 },
            { label: '$50-100k', pct: 28 },
            { label: '$100-150k', pct: 26 },
            { label: '$150-250k', pct: 18 },
            { label: '$250k+', pct: 10 },
        ],
        gender: { female: 52, male: 44, other: 4 },
        netWorth: [
            { label: '$0-100k', pct: 22 },
            { label: '$100-250k', pct: 26 },
            { label: '$250-500k', pct: 22 },
            { label: '$500k-1M', pct: 18 },
            { label: '$1M+', pct: 12 },
        ],
        homeownerPct: 52,
        marital: { single: 42, married: 38, divorced: 20 },
    },
}

// ---------------------------------------------------------------------------
// Mock geographic data per topic
// ---------------------------------------------------------------------------
const GEO_DATA: Record<string, StateData[]> = {
    'yoga-retreat': [
        { abbr: 'CA', name: 'California', count: 2480, x: 10, y: 48 },
        { abbr: 'NY', name: 'New York', count: 1860, x: 82, y: 28 },
        { abbr: 'TX', name: 'Texas', count: 1240, x: 38, y: 72 },
        { abbr: 'FL', name: 'Florida', count: 1116, x: 78, y: 80 },
        { abbr: 'CO', name: 'Colorado', count: 868, x: 30, y: 42 },
        { abbr: 'WA', name: 'Washington', count: 744, x: 12, y: 14 },
        { abbr: 'MA', name: 'Massachusetts', count: 620, x: 88, y: 24 },
        { abbr: 'OR', name: 'Oregon', count: 558, x: 10, y: 24 },
        { abbr: 'IL', name: 'Illinois', count: 496, x: 58, y: 38 },
        { abbr: 'AZ', name: 'Arizona', count: 434, x: 20, y: 58 },
        { abbr: 'NC', name: 'North Carolina', count: 372, x: 76, y: 52 },
        { abbr: 'GA', name: 'Georgia', count: 348, x: 74, y: 62 },
        { abbr: 'VA', name: 'Virginia', count: 310, x: 78, y: 44 },
        { abbr: 'NJ', name: 'New Jersey', count: 280, x: 84, y: 34 },
        { abbr: 'HI', name: 'Hawaii', count: 248, x: 22, y: 88 },
    ],
    'spa-wellness': [
        { abbr: 'CA', name: 'California', count: 1804, x: 10, y: 48 },
        { abbr: 'NY', name: 'New York', count: 1312, x: 82, y: 28 },
        { abbr: 'FL', name: 'Florida', count: 984, x: 78, y: 80 },
        { abbr: 'TX', name: 'Texas', count: 820, x: 38, y: 72 },
        { abbr: 'AZ', name: 'Arizona', count: 574, x: 20, y: 58 },
        { abbr: 'NV', name: 'Nevada', count: 410, x: 14, y: 40 },
        { abbr: 'CO', name: 'Colorado', count: 369, x: 30, y: 42 },
        { abbr: 'MA', name: 'Massachusetts', count: 328, x: 88, y: 24 },
        { abbr: 'IL', name: 'Illinois', count: 287, x: 58, y: 38 },
        { abbr: 'GA', name: 'Georgia', count: 246, x: 74, y: 62 },
        { abbr: 'PA', name: 'Pennsylvania', count: 230, x: 78, y: 32 },
        { abbr: 'WA', name: 'Washington', count: 213, x: 12, y: 14 },
        { abbr: 'NC', name: 'North Carolina', count: 198, x: 76, y: 52 },
        { abbr: 'NJ', name: 'New Jersey', count: 180, x: 84, y: 34 },
        { abbr: 'VA', name: 'Virginia', count: 165, x: 78, y: 44 },
    ],
    'corporate-retreat': [
        { abbr: 'CA', name: 'California', count: 1098, x: 10, y: 48 },
        { abbr: 'NY', name: 'New York', count: 976, x: 82, y: 28 },
        { abbr: 'TX', name: 'Texas', count: 793, x: 38, y: 72 },
        { abbr: 'IL', name: 'Illinois', count: 549, x: 58, y: 38 },
        { abbr: 'FL', name: 'Florida', count: 488, x: 78, y: 80 },
        { abbr: 'MA', name: 'Massachusetts', count: 366, x: 88, y: 24 },
        { abbr: 'WA', name: 'Washington', count: 305, x: 12, y: 14 },
        { abbr: 'CO', name: 'Colorado', count: 280, x: 30, y: 42 },
        { abbr: 'GA', name: 'Georgia', count: 244, x: 74, y: 62 },
        { abbr: 'PA', name: 'Pennsylvania', count: 220, x: 78, y: 32 },
        { abbr: 'VA', name: 'Virginia', count: 195, x: 78, y: 44 },
        { abbr: 'NJ', name: 'New Jersey', count: 171, x: 84, y: 34 },
        { abbr: 'NC', name: 'North Carolina', count: 153, x: 76, y: 52 },
        { abbr: 'MN', name: 'Minnesota', count: 134, x: 48, y: 22 },
        { abbr: 'OH', name: 'Ohio', count: 128, x: 68, y: 36 },
    ],
    'mountain-retreat': [
        { abbr: 'CO', name: 'Colorado', count: 1160, x: 30, y: 42 },
        { abbr: 'CA', name: 'California', count: 812, x: 10, y: 48 },
        { abbr: 'UT', name: 'Utah', count: 580, x: 22, y: 42 },
        { abbr: 'MT', name: 'Montana', count: 464, x: 26, y: 16 },
        { abbr: 'WA', name: 'Washington', count: 406, x: 12, y: 14 },
        { abbr: 'OR', name: 'Oregon', count: 348, x: 10, y: 24 },
        { abbr: 'NC', name: 'North Carolina', count: 290, x: 76, y: 52 },
        { abbr: 'NY', name: 'New York', count: 261, x: 82, y: 28 },
        { abbr: 'VT', name: 'Vermont', count: 232, x: 85, y: 18 },
        { abbr: 'WY', name: 'Wyoming', count: 203, x: 28, y: 28 },
        { abbr: 'ID', name: 'Idaho', count: 174, x: 18, y: 24 },
        { abbr: 'NM', name: 'New Mexico', count: 145, x: 26, y: 60 },
        { abbr: 'AZ', name: 'Arizona', count: 130, x: 20, y: 58 },
        { abbr: 'TN', name: 'Tennessee', count: 110, x: 66, y: 52 },
        { abbr: 'NH', name: 'New Hampshire', count: 95, x: 87, y: 20 },
    ],
    'beachfront-retreat': [
        { abbr: 'FL', name: 'Florida', count: 1752, x: 78, y: 80 },
        { abbr: 'CA', name: 'California', count: 1314, x: 10, y: 48 },
        { abbr: 'HI', name: 'Hawaii', count: 730, x: 22, y: 88 },
        { abbr: 'TX', name: 'Texas', count: 584, x: 38, y: 72 },
        { abbr: 'NY', name: 'New York', count: 511, x: 82, y: 28 },
        { abbr: 'SC', name: 'South Carolina', count: 438, x: 76, y: 58 },
        { abbr: 'NC', name: 'North Carolina', count: 365, x: 76, y: 52 },
        { abbr: 'MA', name: 'Massachusetts', count: 292, x: 88, y: 24 },
        { abbr: 'NJ', name: 'New Jersey', count: 257, x: 84, y: 34 },
        { abbr: 'GA', name: 'Georgia', count: 219, x: 74, y: 62 },
        { abbr: 'VA', name: 'Virginia', count: 190, x: 78, y: 44 },
        { abbr: 'WA', name: 'Washington', count: 168, x: 12, y: 14 },
        { abbr: 'OR', name: 'Oregon', count: 146, x: 10, y: 24 },
        { abbr: 'CT', name: 'Connecticut', count: 124, x: 86, y: 28 },
        { abbr: 'MD', name: 'Maryland', count: 110, x: 80, y: 40 },
    ],
    'silent-meditation': [
        { abbr: 'CA', name: 'California', count: 1209, x: 10, y: 48 },
        { abbr: 'NY', name: 'New York', count: 847, x: 82, y: 28 },
        { abbr: 'MA', name: 'Massachusetts', count: 605, x: 88, y: 24 },
        { abbr: 'CO', name: 'Colorado', count: 484, x: 30, y: 42 },
        { abbr: 'OR', name: 'Oregon', count: 363, x: 10, y: 24 },
        { abbr: 'WA', name: 'Washington', count: 302, x: 12, y: 14 },
        { abbr: 'FL', name: 'Florida', count: 272, x: 78, y: 80 },
        { abbr: 'TX', name: 'Texas', count: 242, x: 38, y: 72 },
        { abbr: 'NC', name: 'North Carolina', count: 211, x: 76, y: 52 },
        { abbr: 'VT', name: 'Vermont', count: 181, x: 85, y: 18 },
        { abbr: 'NM', name: 'New Mexico', count: 157, x: 26, y: 60 },
        { abbr: 'AZ', name: 'Arizona', count: 139, x: 20, y: 58 },
        { abbr: 'PA', name: 'Pennsylvania', count: 121, x: 78, y: 32 },
        { abbr: 'IL', name: 'Illinois', count: 108, x: 58, y: 38 },
        { abbr: 'HI', name: 'Hawaii', count: 96, x: 22, y: 88 },
    ],
}

// ---------------------------------------------------------------------------
// Mock activation channel data per topic
// ---------------------------------------------------------------------------
function getChannels(topicId: string): ChannelCard[] {
    const topic = INTENT_TOPICS.find((t) => t.id === topicId)
    const count = topic?.searchers ?? 0
    const demo = DEMOGRAPHICS[topicId]
    const emailPct = topicId === 'corporate-retreat' ? 0.72 : 0.48
    const homeowners = demo ? Math.round(count * (demo.homeownerPct / 100)) : 0
    return [
        {
            id: 'meta',
            icon: '📱',
            title: 'Meta Ads',
            description: 'Sync to Custom Audience on Facebook & Instagram',
            metric: `${(count * 0.85).toLocaleString()} est. reach`,
            metricLabel: '$0.80 - $2.40 CPM',
            activated: topicId === 'yoga-retreat',
        },
        {
            id: 'email',
            icon: '✉️',
            title: 'Email Outreach',
            description: 'Send personalized emails to verified addresses',
            metric: `${Math.round(count * emailPct).toLocaleString()} emails available`,
            metricLabel: `${Math.round(emailPct * 100)}% match rate`,
            activated: false,
        },
        {
            id: 'display',
            icon: '🖥️',
            title: 'Display Ads',
            description: 'Programmatic across premium sites & apps',
            metric: `${(count * 12).toLocaleString()} est. impressions/mo`,
            metricLabel: '$1.20 - $4.80 CPM',
            activated: false,
        },
        {
            id: 'directmail',
            icon: '📬',
            title: 'Direct Mail',
            description: 'Physical postcards to verified homeowners',
            metric: `${homeowners.toLocaleString()} homeowners`,
            metricLabel: '$0.42 - $0.68 per piece',
            activated: false,
        },
    ]
}

// ---------------------------------------------------------------------------
// Counting animation hook
// ---------------------------------------------------------------------------
function useCountUp(target: number, duration: number = 2000): number {
    const [value, setValue] = useState(0)
    useEffect(() => {
        let start = 0
        const startTime = Date.now()
        const tick = () => {
            const elapsed = Date.now() - startTime
            const progress = Math.min(elapsed / duration, 1)
            // ease out cubic
            const eased = 1 - Math.pow(1 - progress, 3)
            start = Math.round(eased * target)
            setValue(start)
            if (progress < 1) requestAnimationFrame(tick)
        }
        requestAnimationFrame(tick)
    }, [target, duration])
    return value
}

// ---------------------------------------------------------------------------
// Mini Sparkline SVG
// ---------------------------------------------------------------------------
function Sparkline({
    data,
    color,
    width = 80,
    height = 28,
}: {
    data: number[]
    color: string
    width?: number
    height?: number
}) {
    const max = Math.max(...data)
    const min = Math.min(...data)
    const range = max - min || 1
    const points = data
        .map((v, i) => {
            const x = (i / (data.length - 1)) * width
            const y = height - ((v - min) / range) * (height - 4) - 2
            return `${x},${y}`
        })
        .join(' ')
    return (
        <svg width={width} height={height} style={{ display: 'block' }}>
            <polyline
                points={points}
                fill="none"
                stroke={color}
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    )
}

// ---------------------------------------------------------------------------
// Horizontal bar component
// ---------------------------------------------------------------------------
function HBar({
    label,
    pct,
    color,
    count,
}: {
    label: string
    pct: number
    color: string
    count?: number
}) {
    return (
        <div style={{ marginBottom: 8 }}>
            <div
                style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: 13,
                    color: C.text,
                    marginBottom: 3,
                }}
            >
                <span>{label}</span>
                <span style={{ color: C.textSecondary }}>
                    {count !== undefined ? count.toLocaleString() : `${pct}%`}
                </span>
            </div>
            <div
                style={{
                    height: 8,
                    background: C.surface,
                    borderRadius: 4,
                    overflow: 'hidden',
                }}
            >
                <div
                    style={{
                        height: '100%',
                        width: `${pct}%`,
                        background: color,
                        borderRadius: 4,
                        transition: 'width 0.6s ease',
                    }}
                />
            </div>
        </div>
    )
}

// ---------------------------------------------------------------------------
// Stacked bar for gender
// ---------------------------------------------------------------------------
function GenderBar({ gender }: { gender: GenderSplit }) {
    return (
        <div>
            <div
                style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: 13,
                    color: C.textSecondary,
                    marginBottom: 4,
                }}
            >
                <span>Female {gender.female}%</span>
                <span>Male {gender.male}%</span>
                {gender.other > 0 && <span>Other {gender.other}%</span>}
            </div>
            <div
                style={{
                    display: 'flex',
                    height: 12,
                    borderRadius: 6,
                    overflow: 'hidden',
                }}
            >
                <div
                    style={{
                        width: `${gender.female}%`,
                        background: C.primary,
                        transition: 'width 0.6s ease',
                    }}
                />
                <div
                    style={{
                        width: `${gender.male}%`,
                        background: C.gold,
                        transition: 'width 0.6s ease',
                    }}
                />
                {gender.other > 0 && (
                    <div
                        style={{
                            width: `${gender.other}%`,
                            background: C.success,
                            transition: 'width 0.6s ease',
                        }}
                    />
                )}
            </div>
        </div>
    )
}

// ---------------------------------------------------------------------------
// Marital display
// ---------------------------------------------------------------------------
function MaritalDisplay({ marital }: { marital: MaritalSplit }) {
    const items = [
        { label: 'Single', pct: marital.single, color: C.primary },
        { label: 'Married', pct: marital.married, color: C.success },
        { label: 'Divorced', pct: marital.divorced, color: C.gold },
    ]
    return (
        <div style={{ display: 'flex', gap: 16 }}>
            {items.map((item) => (
                <div
                    key={item.label}
                    style={{ textAlign: 'center', flex: 1 }}
                >
                    <div
                        style={{
                            width: 48,
                            height: 48,
                            borderRadius: '50%',
                            border: `3px solid ${item.color}`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            margin: '0 auto 4px',
                            fontSize: 14,
                            fontWeight: 700,
                            color: item.color,
                        }}
                    >
                        {item.pct}%
                    </div>
                    <div style={{ fontSize: 12, color: C.textSecondary }}>
                        {item.label}
                    </div>
                </div>
            ))}
        </div>
    )
}

// ---------------------------------------------------------------------------
// State map dot
// ---------------------------------------------------------------------------
function MapDot({
    state,
    maxCount,
    onHover,
    onLeave,
    hovered,
}: {
    state: StateData
    maxCount: number
    onHover: (s: StateData) => void
    onLeave: () => void
    hovered: boolean
}) {
    const size = 8 + (state.count / maxCount) * 20
    const opacity = 0.4 + (state.count / maxCount) * 0.6
    return (
        <div
            onMouseEnter={() => onHover(state)}
            onMouseLeave={onLeave}
            style={{
                position: 'absolute',
                left: `${state.x}%`,
                top: `${state.y}%`,
                width: size,
                height: size,
                borderRadius: '50%',
                background: C.primary,
                opacity: hovered ? 1 : opacity,
                transform: `translate(-50%, -50%) ${hovered ? 'scale(1.3)' : 'scale(1)'}`,
                transition: 'all 0.2s ease',
                cursor: 'pointer',
                boxShadow: hovered
                    ? `0 0 0 4px ${C.primary}33`
                    : 'none',
                zIndex: hovered ? 10 : 1,
            }}
        />
    )
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------
export default function HostAudience() {
    const [selectedTopic, setSelectedTopic] = useState<string | null>(null)
    const [hoveredState, setHoveredState] = useState<StateData | null>(null)
    const [activatedChannels, setActivatedChannels] = useState<Set<string>>(
        new Set(['yoga-retreat:meta'])
    )
    const [digestEnabled, setDigestEnabled] = useState(false)

    const totalSearchers = useMemo(
        () => INTENT_TOPICS.reduce((sum, t) => sum + t.searchers, 0),
        []
    )
    const animatedTotal = useCountUp(totalSearchers, 2400)

    const selectedData = useMemo(() => {
        if (!selectedTopic) return null
        return {
            topic: INTENT_TOPICS.find((t) => t.id === selectedTopic)!,
            demographics: DEMOGRAPHICS[selectedTopic],
            geo: GEO_DATA[selectedTopic] ?? [],
            channels: getChannels(selectedTopic),
        }
    }, [selectedTopic])

    const geoMaxCount = useMemo(() => {
        if (!selectedData) return 1
        return Math.max(...selectedData.geo.map((s) => s.count), 1)
    }, [selectedData])

    const topGrowingTopic = useMemo(() => {
        return [...INTENT_TOPICS].sort((a, b) => b.trend - a.trend)[0]
    }, [])

    const newSearchersThisWeek = useMemo(() => {
        return INTENT_TOPICS.reduce((sum, t) => {
            const weeklyGain = Math.round(t.searchers * (t.trend / 100) * 0.14)
            return sum + Math.max(weeklyGain, 0)
        }, 0)
    }, [])

    const handleActivate = useCallback(
        (channelId: string) => {
            if (!selectedTopic) return
            const key = `${selectedTopic}:${channelId}`
            setActivatedChannels((prev) => {
                const next = new Set(prev)
                if (next.has(key)) next.delete(key)
                else next.add(key)
                return next
            })
        },
        [selectedTopic]
    )

    // -----------------------------------------------------------------------
    // Styles
    // -----------------------------------------------------------------------
    const pageStyle: React.CSSProperties = {
        maxWidth: 1200,
        margin: '0 auto',
        padding: '32px 24px 64px',
        fontFamily:
            '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        color: C.text,
    }

    const heroStyle: React.CSSProperties = {
        background: `linear-gradient(135deg, ${C.primary}12 0%, ${C.gold}18 100%)`,
        borderRadius: 16,
        padding: '48px 40px',
        textAlign: 'center',
        marginBottom: 32,
        border: `1px solid ${C.border}`,
    }

    const sectionTitle: React.CSSProperties = {
        fontSize: 20,
        fontWeight: 700,
        color: C.text,
        marginBottom: 16,
    }

    const cardBase: React.CSSProperties = {
        background: C.white,
        borderRadius: 12,
        border: `1px solid ${C.border}`,
        padding: 20,
    }

    // -----------------------------------------------------------------------
    // Render
    // -----------------------------------------------------------------------
    return (
        <div style={pageStyle}>
            {/* ============================================================= */}
            {/* HERO BANNER                                                    */}
            {/* ============================================================= */}
            <div style={heroStyle}>
                <div
                    style={{
                        fontSize: 56,
                        fontWeight: 800,
                        color: C.primary,
                        lineHeight: 1.1,
                        marginBottom: 8,
                        letterSpacing: '-1px',
                    }}
                >
                    {animatedTotal.toLocaleString()}
                </div>
                <div
                    style={{
                        fontSize: 22,
                        fontWeight: 600,
                        color: C.text,
                        marginBottom: 6,
                    }}
                >
                    people actively searching for retreats like yours
                </div>
                <div
                    style={{
                        fontSize: 15,
                        color: C.textSecondary,
                        marginBottom: 28,
                    }}
                >
                    Updated daily from intent signals across 27,000+ topics
                </div>
                <div
                    style={{
                        display: 'flex',
                        gap: 12,
                        justifyContent: 'center',
                        flexWrap: 'wrap',
                    }}
                >
                    <button
                        style={{
                            background: C.primary,
                            color: C.white,
                            border: 'none',
                            borderRadius: 8,
                            padding: '12px 28px',
                            fontSize: 15,
                            fontWeight: 600,
                            cursor: 'pointer',
                        }}
                        onMouseEnter={(e) =>
                            (e.currentTarget.style.background = C.primaryHover)
                        }
                        onMouseLeave={(e) =>
                            (e.currentTarget.style.background = C.primary)
                        }
                    >
                        Activate Audience
                    </button>
                    <button
                        style={{
                            background: 'transparent',
                            color: C.primary,
                            border: `2px solid ${C.primary}`,
                            borderRadius: 8,
                            padding: '12px 28px',
                            fontSize: 15,
                            fontWeight: 600,
                            cursor: 'pointer',
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.background = `${C.primary}08`
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.background = 'transparent'
                        }}
                    >
                        Export Data
                    </button>
                </div>
            </div>

            {/* ============================================================= */}
            {/* INTENT TOPIC CARDS (horizontal scroll)                         */}
            {/* ============================================================= */}
            <div style={{ marginBottom: 32 }}>
                <h2 style={sectionTitle}>Intent Topics</h2>
                <div
                    style={{
                        display: 'flex',
                        gap: 16,
                        overflowX: 'auto',
                        paddingBottom: 8,
                        scrollSnapType: 'x mandatory',
                    }}
                >
                    {INTENT_TOPICS.map((topic) => {
                        const isSelected = selectedTopic === topic.id
                        const trendUp = topic.trend >= 0
                        return (
                            <div
                                key={topic.id}
                                onClick={() =>
                                    setSelectedTopic(
                                        isSelected ? null : topic.id
                                    )
                                }
                                style={{
                                    ...cardBase,
                                    minWidth: 180,
                                    flex: '0 0 auto',
                                    cursor: 'pointer',
                                    scrollSnapAlign: 'start',
                                    border: isSelected
                                        ? `2px solid ${C.primary}`
                                        : `1px solid ${C.border}`,
                                    boxShadow: isSelected
                                        ? `0 0 0 3px ${C.primary}22`
                                        : '0 1px 3px rgba(0,0,0,0.04)',
                                    transition: 'all 0.2s ease',
                                    position: 'relative',
                                }}
                            >
                                <div
                                    style={{
                                        fontSize: 24,
                                        marginBottom: 8,
                                    }}
                                >
                                    {topic.icon}
                                </div>
                                <div
                                    style={{
                                        fontSize: 15,
                                        fontWeight: 600,
                                        color: C.text,
                                        marginBottom: 4,
                                    }}
                                >
                                    {topic.name}
                                </div>
                                <div
                                    style={{
                                        fontSize: 22,
                                        fontWeight: 700,
                                        color: C.text,
                                        marginBottom: 4,
                                    }}
                                >
                                    {topic.searchers.toLocaleString()}
                                </div>
                                <div
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 6,
                                        marginBottom: 10,
                                    }}
                                >
                                    <span
                                        style={{
                                            fontSize: 13,
                                            fontWeight: 600,
                                            color: trendUp
                                                ? C.success
                                                : C.danger,
                                        }}
                                    >
                                        {trendUp ? '▲' : '▼'}{' '}
                                        {Math.abs(topic.trend)}%
                                    </span>
                                    <span
                                        style={{
                                            fontSize: 12,
                                            color: C.textSecondary,
                                        }}
                                    >
                                        7-day
                                    </span>
                                </div>
                                <Sparkline
                                    data={topic.sparkline}
                                    color={trendUp ? C.success : C.danger}
                                />
                                <div
                                    style={{
                                        marginTop: 10,
                                        fontSize: 13,
                                        fontWeight: 600,
                                        color: C.primary,
                                    }}
                                >
                                    {isSelected
                                        ? 'Selected'
                                        : 'View Details →'}
                                </div>
                            </div>
                        )
                    })}
                </div>
            </div>

            {/* ============================================================= */}
            {/* TOPIC DETAIL BREAKDOWN (only when selected)                    */}
            {/* ============================================================= */}
            {selectedData && (
                <>
                    {/* Header for selected topic */}
                    <div
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 12,
                            marginBottom: 24,
                            paddingBottom: 16,
                            borderBottom: `1px solid ${C.border}`,
                        }}
                    >
                        <span style={{ fontSize: 28 }}>
                            {selectedData.topic.icon}
                        </span>
                        <div>
                            <h2
                                style={{
                                    fontSize: 22,
                                    fontWeight: 700,
                                    margin: 0,
                                    color: C.text,
                                }}
                            >
                                {selectedData.topic.name}
                            </h2>
                            <p
                                style={{
                                    margin: 0,
                                    fontSize: 14,
                                    color: C.textSecondary,
                                }}
                            >
                                {selectedData.topic.searchers.toLocaleString()}{' '}
                                active searchers
                                {' · '}
                                <span
                                    style={{
                                        color:
                                            selectedData.topic.trend >= 0
                                                ? C.success
                                                : C.danger,
                                        fontWeight: 600,
                                    }}
                                >
                                    {selectedData.topic.trend >= 0
                                        ? '+'
                                        : ''}
                                    {selectedData.topic.trend}% this week
                                </span>
                            </p>
                        </div>
                    </div>

                    {/* ------------------------------------------------------- */}
                    {/* GEO + DEMOGRAPHICS side by side                          */}
                    {/* ------------------------------------------------------- */}
                    <div
                        style={{
                            display: 'flex',
                            gap: 24,
                            marginBottom: 32,
                            flexWrap: 'wrap',
                        }}
                    >
                        {/* Geographic Distribution (60%) */}
                        <div
                            style={{
                                ...cardBase,
                                flex: '1 1 58%',
                                minWidth: 340,
                            }}
                        >
                            <h3
                                style={{
                                    ...sectionTitle,
                                    fontSize: 16,
                                    marginBottom: 12,
                                }}
                            >
                                Geographic Distribution
                            </h3>
                            <p
                                style={{
                                    fontSize: 13,
                                    color: C.textSecondary,
                                    margin: '0 0 16px',
                                    fontStyle: 'italic',
                                }}
                            >
                                This is where your next guests are
                            </p>

                            {/* Map placeholder */}
                            <div
                                style={{
                                    position: 'relative',
                                    width: '100%',
                                    height: 260,
                                    background: `${C.surface}`,
                                    borderRadius: 10,
                                    border: `1px solid ${C.border}`,
                                    marginBottom: 20,
                                    overflow: 'hidden',
                                }}
                            >
                                {/* Faint outline hint */}
                                <div
                                    style={{
                                        position: 'absolute',
                                        inset: 0,
                                        opacity: 0.06,
                                        fontSize: 140,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        pointerEvents: 'none',
                                        userSelect: 'none',
                                    }}
                                >
                                    🇺🇸
                                </div>
                                {selectedData.geo.map((s) => (
                                    <MapDot
                                        key={s.abbr}
                                        state={s}
                                        maxCount={geoMaxCount}
                                        hovered={
                                            hoveredState?.abbr === s.abbr
                                        }
                                        onHover={setHoveredState}
                                        onLeave={() =>
                                            setHoveredState(null)
                                        }
                                    />
                                ))}

                                {/* Tooltip */}
                                {hoveredState && (
                                    <div
                                        style={{
                                            position: 'absolute',
                                            left: `${hoveredState.x}%`,
                                            top: `${hoveredState.y}%`,
                                            transform:
                                                'translate(-50%, -140%)',
                                            background: C.text,
                                            color: C.white,
                                            padding: '4px 10px',
                                            borderRadius: 6,
                                            fontSize: 12,
                                            fontWeight: 600,
                                            whiteSpace: 'nowrap',
                                            pointerEvents: 'none',
                                            zIndex: 20,
                                            boxShadow:
                                                '0 2px 8px rgba(0,0,0,0.2)',
                                        }}
                                    >
                                        {hoveredState.name}:{' '}
                                        {hoveredState.count.toLocaleString()}
                                    </div>
                                )}
                            </div>

                            {/* Top 10 states bar chart */}
                            <h4
                                style={{
                                    fontSize: 14,
                                    fontWeight: 600,
                                    marginBottom: 10,
                                    color: C.text,
                                }}
                            >
                                Top 10 States
                            </h4>
                            {selectedData.geo.slice(0, 10).map((s) => (
                                <HBar
                                    key={s.abbr}
                                    label={s.name}
                                    pct={
                                        (s.count / geoMaxCount) * 100
                                    }
                                    color={C.primary}
                                    count={s.count}
                                />
                            ))}
                        </div>

                        {/* Demographics Panel (40%) */}
                        <div
                            style={{
                                ...cardBase,
                                flex: '1 1 36%',
                                minWidth: 300,
                            }}
                        >
                            <h3
                                style={{
                                    ...sectionTitle,
                                    fontSize: 16,
                                    marginBottom: 16,
                                }}
                            >
                                Demographics
                            </h3>

                            {/* Age */}
                            <h4
                                style={{
                                    fontSize: 13,
                                    fontWeight: 600,
                                    color: C.textSecondary,
                                    marginBottom: 8,
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.5px',
                                }}
                            >
                                Age Distribution
                            </h4>
                            {selectedData.demographics.age.map((b) => (
                                <HBar
                                    key={b.label}
                                    label={b.label}
                                    pct={b.pct}
                                    color={C.primary}
                                />
                            ))}

                            <div style={{ height: 20 }} />

                            {/* Income */}
                            <h4
                                style={{
                                    fontSize: 13,
                                    fontWeight: 600,
                                    color: C.textSecondary,
                                    marginBottom: 8,
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.5px',
                                }}
                            >
                                Income
                            </h4>
                            {selectedData.demographics.income.map((b) => (
                                <HBar
                                    key={b.label}
                                    label={b.label}
                                    pct={b.pct}
                                    color={C.gold}
                                />
                            ))}

                            <div style={{ height: 20 }} />

                            {/* Gender */}
                            <h4
                                style={{
                                    fontSize: 13,
                                    fontWeight: 600,
                                    color: C.textSecondary,
                                    marginBottom: 8,
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.5px',
                                }}
                            >
                                Gender
                            </h4>
                            <GenderBar
                                gender={selectedData.demographics.gender}
                            />

                            <div style={{ height: 20 }} />

                            {/* Net Worth */}
                            <h4
                                style={{
                                    fontSize: 13,
                                    fontWeight: 600,
                                    color: C.textSecondary,
                                    marginBottom: 8,
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.5px',
                                }}
                            >
                                Net Worth
                            </h4>
                            {selectedData.demographics.netWorth.map((b) => (
                                <HBar
                                    key={b.label}
                                    label={b.label}
                                    pct={b.pct}
                                    color={C.success}
                                />
                            ))}

                            <div style={{ height: 20 }} />

                            {/* Homeowner */}
                            <h4
                                style={{
                                    fontSize: 13,
                                    fontWeight: 600,
                                    color: C.textSecondary,
                                    marginBottom: 8,
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.5px',
                                }}
                            >
                                Homeowner
                            </h4>
                            <div
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 12,
                                }}
                            >
                                <div
                                    style={{
                                        flex: 1,
                                        height: 12,
                                        background: C.surface,
                                        borderRadius: 6,
                                        overflow: 'hidden',
                                    }}
                                >
                                    <div
                                        style={{
                                            height: '100%',
                                            width: `${selectedData.demographics.homeownerPct}%`,
                                            background: C.success,
                                            borderRadius: 6,
                                            transition: 'width 0.6s ease',
                                        }}
                                    />
                                </div>
                                <span
                                    style={{
                                        fontSize: 14,
                                        fontWeight: 700,
                                        color: C.success,
                                        minWidth: 42,
                                    }}
                                >
                                    {selectedData.demographics.homeownerPct}%
                                </span>
                            </div>

                            <div style={{ height: 20 }} />

                            {/* Marital */}
                            <h4
                                style={{
                                    fontSize: 13,
                                    fontWeight: 600,
                                    color: C.textSecondary,
                                    marginBottom: 8,
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.5px',
                                }}
                            >
                                Marital Status
                            </h4>
                            <MaritalDisplay
                                marital={
                                    selectedData.demographics.marital
                                }
                            />
                        </div>
                    </div>

                    {/* ------------------------------------------------------- */}
                    {/* ACTIVATION PANEL                                         */}
                    {/* ------------------------------------------------------- */}
                    <div style={{ marginBottom: 32 }}>
                        <h2 style={sectionTitle}>Reach These People</h2>
                        <p
                            style={{
                                fontSize: 14,
                                color: C.textSecondary,
                                marginTop: -10,
                                marginBottom: 16,
                            }}
                        >
                            Activate {selectedData.topic.name} searchers
                            across channels
                        </p>
                        <div
                            style={{
                                display: 'grid',
                                gridTemplateColumns:
                                    'repeat(auto-fill, minmax(260px, 1fr))',
                                gap: 16,
                            }}
                        >
                            {selectedData.channels.map((ch) => {
                                const key = `${selectedTopic}:${ch.id}`
                                const isActive =
                                    activatedChannels.has(key) ||
                                    ch.activated
                                return (
                                    <div
                                        key={ch.id}
                                        style={{
                                            ...cardBase,
                                            display: 'flex',
                                            flexDirection: 'column',
                                            gap: 10,
                                            position: 'relative',
                                            border: isActive
                                                ? `1px solid ${C.success}`
                                                : `1px solid ${C.border}`,
                                        }}
                                    >
                                        {isActive && (
                                            <div
                                                style={{
                                                    position: 'absolute',
                                                    top: 12,
                                                    right: 12,
                                                    width: 22,
                                                    height: 22,
                                                    borderRadius: '50%',
                                                    background: C.success,
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent:
                                                        'center',
                                                    fontSize: 13,
                                                    color: C.white,
                                                }}
                                            >
                                                ✓
                                            </div>
                                        )}
                                        <div style={{ fontSize: 28 }}>
                                            {ch.icon}
                                        </div>
                                        <div
                                            style={{
                                                fontSize: 16,
                                                fontWeight: 700,
                                                color: C.text,
                                            }}
                                        >
                                            {ch.title}
                                        </div>
                                        <div
                                            style={{
                                                fontSize: 13,
                                                color: C.textSecondary,
                                                lineHeight: 1.4,
                                            }}
                                        >
                                            {ch.description}
                                        </div>
                                        <div
                                            style={{
                                                fontSize: 18,
                                                fontWeight: 700,
                                                color: C.text,
                                            }}
                                        >
                                            {ch.metric}
                                        </div>
                                        <div
                                            style={{
                                                fontSize: 12,
                                                color: C.textSecondary,
                                            }}
                                        >
                                            {ch.metricLabel}
                                        </div>
                                        <button
                                            onClick={() =>
                                                handleActivate(ch.id)
                                            }
                                            style={{
                                                marginTop: 'auto',
                                                padding: '10px 0',
                                                borderRadius: 8,
                                                border: isActive
                                                    ? `1px solid ${C.success}`
                                                    : 'none',
                                                background: isActive
                                                    ? 'transparent'
                                                    : C.primary,
                                                color: isActive
                                                    ? C.success
                                                    : C.white,
                                                fontSize: 14,
                                                fontWeight: 600,
                                                cursor: 'pointer',
                                                transition:
                                                    'all 0.2s ease',
                                            }}
                                            onMouseEnter={(e) => {
                                                if (!isActive) {
                                                    e.currentTarget.style.background =
                                                        C.primaryHover
                                                }
                                            }}
                                            onMouseLeave={(e) => {
                                                if (!isActive) {
                                                    e.currentTarget.style.background =
                                                        C.primary
                                                }
                                            }}
                                        >
                                            {isActive
                                                ? 'Activated'
                                                : 'Activate'}
                                        </button>
                                    </div>
                                )
                            })}
                        </div>
                    </div>
                </>
            )}

            {/* ============================================================= */}
            {/* WEEKLY DIGEST PREVIEW                                          */}
            {/* ============================================================= */}
            <div
                style={{
                    ...cardBase,
                    background: `linear-gradient(135deg, ${C.white} 0%, ${C.surface} 100%)`,
                    padding: 28,
                }}
            >
                <div
                    style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        flexWrap: 'wrap',
                        gap: 20,
                    }}
                >
                    <div style={{ flex: '1 1 auto', minWidth: 260 }}>
                        <h2
                            style={{
                                fontSize: 18,
                                fontWeight: 700,
                                color: C.text,
                                margin: '0 0 4px',
                            }}
                        >
                            Your Weekly Audience Digest
                        </h2>
                        <p
                            style={{
                                fontSize: 13,
                                color: C.textSecondary,
                                margin: '0 0 20px',
                            }}
                        >
                            Preview of your Monday morning email
                        </p>

                        {/* Digest content preview */}
                        <div
                            style={{
                                background: C.white,
                                border: `1px solid ${C.border}`,
                                borderRadius: 10,
                                padding: 20,
                                maxWidth: 480,
                            }}
                        >
                            <div
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 8,
                                    marginBottom: 14,
                                    paddingBottom: 14,
                                    borderBottom: `1px solid ${C.border}`,
                                }}
                            >
                                <div
                                    style={{
                                        width: 32,
                                        height: 32,
                                        borderRadius: 8,
                                        background: C.primary,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        fontSize: 16,
                                        color: C.white,
                                    }}
                                >
                                    S
                                </div>
                                <div>
                                    <div
                                        style={{
                                            fontSize: 14,
                                            fontWeight: 700,
                                            color: C.text,
                                        }}
                                    >
                                        Sanctuary Audience Report
                                    </div>
                                    <div
                                        style={{
                                            fontSize: 11,
                                            color: C.textSecondary,
                                        }}
                                    >
                                        Week of Mar 10, 2026
                                    </div>
                                </div>
                            </div>

                            <div style={{ marginBottom: 14 }}>
                                <div
                                    style={{
                                        fontSize: 12,
                                        fontWeight: 600,
                                        color: C.textSecondary,
                                        textTransform: 'uppercase',
                                        letterSpacing: '0.5px',
                                        marginBottom: 4,
                                    }}
                                >
                                    Top Growing Topic
                                </div>
                                <div
                                    style={{
                                        fontSize: 16,
                                        fontWeight: 700,
                                        color: C.text,
                                    }}
                                >
                                    {topGrowingTopic.icon}{' '}
                                    {topGrowingTopic.name}
                                    <span
                                        style={{
                                            color: C.success,
                                            marginLeft: 8,
                                            fontSize: 14,
                                        }}
                                    >
                                        +{topGrowingTopic.trend}%
                                    </span>
                                </div>
                            </div>

                            <div style={{ marginBottom: 14 }}>
                                <div
                                    style={{
                                        fontSize: 12,
                                        fontWeight: 600,
                                        color: C.textSecondary,
                                        textTransform: 'uppercase',
                                        letterSpacing: '0.5px',
                                        marginBottom: 4,
                                    }}
                                >
                                    New Searchers This Week
                                </div>
                                <div
                                    style={{
                                        fontSize: 16,
                                        fontWeight: 700,
                                        color: C.text,
                                    }}
                                >
                                    +{newSearchersThisWeek.toLocaleString()}
                                </div>
                            </div>

                            <div
                                style={{
                                    background: `${C.success}10`,
                                    border: `1px solid ${C.success}30`,
                                    borderRadius: 8,
                                    padding: '10px 14px',
                                    fontSize: 13,
                                    color: C.text,
                                    lineHeight: 1.5,
                                }}
                            >
                                <strong>Recommended action:</strong> Activate
                                the {topGrowingTopic.name} audience on Meta
                                Ads — this topic saw the largest growth this
                                week and aligns with your retreat profile.
                            </div>
                        </div>
                    </div>

                    {/* Toggle */}
                    <div
                        style={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            gap: 8,
                            paddingTop: 4,
                        }}
                    >
                        <div
                            style={{
                                fontSize: 13,
                                fontWeight: 600,
                                color: digestEnabled
                                    ? C.success
                                    : C.textSecondary,
                            }}
                        >
                            {digestEnabled ? 'Enabled' : 'Disabled'}
                        </div>
                        <div
                            onClick={() => setDigestEnabled(!digestEnabled)}
                            style={{
                                width: 52,
                                height: 28,
                                borderRadius: 14,
                                background: digestEnabled
                                    ? C.success
                                    : '#ccc',
                                cursor: 'pointer',
                                position: 'relative',
                                transition: 'background 0.2s ease',
                            }}
                        >
                            <div
                                style={{
                                    position: 'absolute',
                                    top: 3,
                                    left: digestEnabled ? 27 : 3,
                                    width: 22,
                                    height: 22,
                                    borderRadius: '50%',
                                    background: C.white,
                                    boxShadow:
                                        '0 1px 3px rgba(0,0,0,0.2)',
                                    transition: 'left 0.2s ease',
                                }}
                            />
                        </div>
                        <div
                            style={{
                                fontSize: 12,
                                color: C.textSecondary,
                                textAlign: 'center',
                                maxWidth: 100,
                            }}
                        >
                            Enable Weekly Digest
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
