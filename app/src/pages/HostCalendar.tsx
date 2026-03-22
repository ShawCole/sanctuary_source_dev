import { useState, useMemo, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { MOCK_HOST_RETREATS } from '../data/hostMocks'
import type { HostRetreat } from '../data/hostMocks'

// ---------------------------------------------------------------------------
// Design tokens (match codebase)
// ---------------------------------------------------------------------------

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

const statusBarColors: Record<HostRetreat['status'], string> = {
    draft: '#9ca3af',
    published: '#3b82f6',
    filling: '#E07A5F',
    full: '#81B29A',
    completed: '#9ca3af',
}

const statusDotColors: Record<HostRetreat['status'], string> = {
    draft: '#9ca3af',
    published: '#3b82f6',
    filling: '#E07A5F',
    full: '#059669',
    completed: '#9ca3af',
}

const statusBadgeStyles: Record<HostRetreat['status'], { bg: string; text: string }> = {
    draft: { bg: '#e5e7eb', text: '#717171' },
    published: { bg: '#dbeafe', text: '#3b82f6' },
    filling: { bg: '#fde8e2', text: '#E07A5F' },
    full: { bg: '#d1fae5', text: '#059669' },
    completed: { bg: '#e5e7eb', text: '#717171' },
}

const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTH_NAMES = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
]

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function toDateKey(d: Date): string {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function parseDate(s: string): Date {
    const [y, m, d] = s.split('-').map(Number)
    return new Date(y, m - 1, d)
}

function addDays(d: Date, n: number): Date {
    const r = new Date(d)
    r.setDate(r.getDate() + n)
    return r
}

function isSameDay(a: Date, b: Date): boolean {
    return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
}

function getMonthDays(year: number, month: number): Date[] {
    const first = new Date(year, month, 1)
    const startOffset = first.getDay()
    const start = addDays(first, -startOffset)
    const days: Date[] = []
    for (let i = 0; i < 42; i++) {
        days.push(addDays(start, i))
    }
    return days
}

function formatDateRange(start: string, end: string): string {
    const s = parseDate(start)
    const e = parseDate(end)
    const sMonth = s.toLocaleString('en-US', { month: 'short' })
    const eMonth = e.toLocaleString('en-US', { month: 'short' })
    if (sMonth === eMonth) {
        return `${sMonth} ${s.getDate()}\u2013${e.getDate()}`
    }
    return `${sMonth} ${s.getDate()} \u2013 ${eMonth} ${e.getDate()}`
}

function daysUntil(dateStr: string): number {
    const now = new Date(2026, 2, 10) // March 10, 2026
    const target = parseDate(dateStr)
    return Math.max(0, Math.ceil((target.getTime() - now.getTime()) / 86400000))
}

function getWeekNumber(d: Date): string {
    const start = new Date(d.getFullYear(), 0, 1)
    const diff = d.getTime() - start.getTime()
    const oneWeek = 604800000
    return `${d.getFullYear()}-W${String(Math.ceil((diff / oneWeek) + 1)).padStart(2, '0')}`
}

function getWeekLabel(d: Date): string {
    const sun = new Date(d)
    sun.setDate(sun.getDate() - sun.getDay())
    const sat = addDays(sun, 6)
    const sMonth = sun.toLocaleString('en-US', { month: 'short' })
    const eMonth = sat.toLocaleString('en-US', { month: 'short' })
    if (sMonth === eMonth) {
        return `${sMonth} ${sun.getDate()}\u2013${sat.getDate()}`
    }
    return `${sMonth} ${sun.getDate()} \u2013 ${eMonth} ${sat.getDate()}`
}

// ---------------------------------------------------------------------------
// Retreat bar placement engine
// ---------------------------------------------------------------------------

type RetreatBarSegment = {
    retreat: HostRetreat
    dayIndex: number       // 0-based index in the 42-day grid
    spanDays: number       // how many cells this bar segment spans
    isStart: boolean       // true if this is the first visible day of the retreat
    isEnd: boolean         // true if this is the last visible day of the retreat
    row: number            // stacking row within the cell (0-based)
}

function computeBarSegments(retreats: HostRetreat[], gridDays: Date[]): RetreatBarSegment[] {
    const segments: RetreatBarSegment[] = []
    const gridStart = gridDays[0]
    const gridEnd = gridDays[gridDays.length - 1]

    // Track row allocation per day index
    const dayRowOccupancy: Map<number, string[]>[] = []
    for (let i = 0; i < 42; i++) {
        dayRowOccupancy.push(new Map())
    }

    // Sort retreats by start date, then by duration (longer first for stable stacking)
    const sorted = [...retreats].sort((a, b) => {
        const diff = a.dates[0].localeCompare(b.dates[0])
        if (diff !== 0) return diff
        return b.duration - a.duration
    })

    // Row allocation tracker: for each day index, which rows are taken by which retreat
    const rowsByDay: string[][] = Array.from({ length: 42 }, () => [])

    for (const retreat of sorted) {
        const rStart = parseDate(retreat.dates[0])
        const rEnd = parseDate(retreat.dates[1])

        if (rEnd < gridStart || rStart > gridEnd) continue

        // Find the day indices this retreat spans in the grid
        const startIdx = Math.max(0, Math.round((rStart.getTime() - gridStart.getTime()) / 86400000))
        const endIdx = Math.min(41, Math.round((rEnd.getTime() - gridStart.getTime()) / 86400000))

        if (startIdx > 41 || endIdx < 0) continue

        // Determine the row for this retreat (find lowest row not occupied across its span)
        let row = 0
        while (true) {
            let fits = true
            for (let d = startIdx; d <= endIdx; d++) {
                if (rowsByDay[d][row] && rowsByDay[d][row] !== retreat.id) {
                    fits = false
                    break
                }
            }
            if (fits) break
            row++
        }

        // Reserve the row
        for (let d = startIdx; d <= endIdx; d++) {
            rowsByDay[d][row] = retreat.id
        }

        // Break into week-row segments (bars break at Sunday boundaries)
        let cursor = startIdx
        while (cursor <= endIdx) {
            const weekEnd = cursor + (6 - (cursor % 7)) // Saturday of this row
            const segEnd = Math.min(endIdx, weekEnd)
            segments.push({
                retreat,
                dayIndex: cursor,
                spanDays: segEnd - cursor + 1,
                isStart: cursor === startIdx,
                isEnd: segEnd === endIdx,
                row,
            })
            cursor = segEnd + 1
        }
    }

    return segments
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

type ViewMode = 'month' | 'list'

function FillBar({ booked, capacity, height = 6 }: { booked: number; capacity: number; height?: number }) {
    const pct = Math.min(Math.round((booked / capacity) * 100), 100)
    return (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%' }}>
            <div style={{ background: colors.border, borderRadius: height / 2, height, flex: 1 }}>
                <div style={{
                    background: pct >= 90 ? colors.success : colors.primary,
                    borderRadius: height / 2,
                    height,
                    width: `${pct}%`,
                    transition: 'width 0.3s ease',
                }} />
            </div>
            <span style={{ fontSize: 11, color: colors.textSecondary, whiteSpace: 'nowrap' }}>
                {pct}%
            </span>
        </div>
    )
}

function StatusBadge({ status }: { status: HostRetreat['status'] }) {
    const c = statusBadgeStyles[status]
    return (
        <span style={{
            display: 'inline-block',
            padding: '2px 8px',
            borderRadius: 999,
            fontSize: 11,
            fontWeight: 600,
            background: c.bg,
            color: c.text,
            textTransform: 'capitalize',
        }}>
            {status}
        </span>
    )
}

// ---------------------------------------------------------------------------
// Retreat Detail Popover
// ---------------------------------------------------------------------------

function RetreatPopover({ retreat, position, onClose }: {
    retreat: HostRetreat
    position: { top: number; left: number }
    onClose: () => void
}) {
    const fillPct = Math.min(Math.round((retreat.booked / retreat.capacity) * 100), 100)

    return (
        <>
            <div onClick={onClose} style={{ position: 'fixed', inset: 0, zIndex: 99 }} />
            <div style={{
                position: 'fixed',
                top: position.top,
                left: position.left,
                zIndex: 100,
                background: '#fff',
                border: `1px solid ${colors.border}`,
                borderRadius: 12,
                boxShadow: '0 8px 32px rgba(0,0,0,0.14)',
                padding: 20,
                width: 300,
                maxWidth: 'calc(100vw - 40px)',
            }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                    <div>
                        <div style={{ fontSize: 15, fontWeight: 700, color: colors.text, marginBottom: 2 }}>
                            {retreat.title}
                        </div>
                        <div style={{ fontSize: 12, color: colors.textSecondary }}>
                            {retreat.location}
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        style={{
                            background: 'none', border: 'none', fontSize: 18,
                            cursor: 'pointer', color: colors.textSecondary, padding: '0 4px', lineHeight: 1,
                        }}
                    >
                        &times;
                    </button>
                </div>

                <div style={{ fontSize: 13, color: colors.text, marginBottom: 8 }}>
                    {formatDateRange(retreat.dates[0], retreat.dates[1])} ({retreat.duration} days)
                </div>

                <StatusBadge status={retreat.status} />

                <div style={{ marginTop: 12, marginBottom: 6 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: colors.textSecondary, marginBottom: 4 }}>
                        <span>{retreat.booked} / {retreat.capacity} booked</span>
                        <span>{fillPct}%</span>
                    </div>
                    <FillBar booked={retreat.booked} capacity={retreat.capacity} height={8} />
                </div>

                <div style={{
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    marginTop: 12, paddingTop: 12, borderTop: `1px solid ${colors.border}`,
                }}>
                    <div>
                        <div style={{ fontSize: 11, color: colors.textSecondary, textTransform: 'uppercase', letterSpacing: 0.5 }}>Revenue</div>
                        <div style={{ fontSize: 18, fontWeight: 700, color: colors.text }}>{currency.format(retreat.revenue)}</div>
                    </div>
                    <Link
                        to="/host/retreats"
                        style={{
                            fontSize: 12, fontWeight: 600, color: colors.primary,
                            textDecoration: 'none', padding: '6px 14px',
                            borderRadius: 6, border: `1.5px solid ${colors.primary}`,
                            transition: 'all 0.2s ease',
                        }}
                    >
                        View Details
                    </Link>
                </div>
            </div>
        </>
    )
}

// ---------------------------------------------------------------------------
// Month Grid View
// ---------------------------------------------------------------------------

function MonthGrid({ year, month, retreats, today }: {
    year: number
    month: number
    retreats: HostRetreat[]
    today: Date
}) {
    const [popover, setPopover] = useState<{ retreat: HostRetreat; top: number; left: number } | null>(null)

    const gridDays = useMemo(() => getMonthDays(year, month), [year, month])
    const segments = useMemo(() => computeBarSegments(retreats, gridDays), [retreats, gridDays])

    // Group segments by day index
    const segmentsByDay = useMemo(() => {
        const map: Map<number, RetreatBarSegment[]> = new Map()
        for (const seg of segments) {
            const existing = map.get(seg.dayIndex) || []
            existing.push(seg)
            map.set(seg.dayIndex, existing)
        }
        return map
    }, [segments])

    // Max rows needed for any week to set consistent cell height
    const maxRows = useMemo(() => {
        let max = 0
        for (const segs of segmentsByDay.values()) {
            for (const s of segs) {
                max = Math.max(max, s.row + 1)
            }
        }
        return Math.max(max, 1)
    }, [segmentsByDay])

    const cellMinHeight = 80 + maxRows * 22

    const handleBarClick = useCallback((e: React.MouseEvent, retreat: HostRetreat) => {
        e.stopPropagation()
        const rect = e.currentTarget.getBoundingClientRect()
        let top = rect.bottom + 4
        let left = rect.left
        // Keep popover on screen
        if (top + 320 > window.innerHeight) top = rect.top - 320
        if (left + 300 > window.innerWidth) left = window.innerWidth - 320
        setPopover({ retreat, top, left })
    }, [])

    return (
        <>
            {/* Day headers */}
            <div style={{
                display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)',
                borderBottom: `1px solid ${colors.border}`,
            }}>
                {DAY_NAMES.map(d => (
                    <div key={d} style={{
                        padding: '8px 0', textAlign: 'center',
                        fontSize: 12, fontWeight: 600, color: colors.textSecondary,
                        textTransform: 'uppercase', letterSpacing: 0.5,
                    }}>
                        {d}
                    </div>
                ))}
            </div>

            {/* Grid */}
            <div style={{
                display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)',
                border: `1px solid ${colors.border}`, borderTop: 'none',
                borderRadius: '0 0 12px 12px', overflow: 'hidden',
            }}>
                {gridDays.map((day, idx) => {
                    const isCurrentMonth = day.getMonth() === month
                    const isToday = isSameDay(day, today)
                    const daySegs = segmentsByDay.get(idx) || []

                    return (
                        <div
                            key={idx}
                            style={{
                                minHeight: cellMinHeight,
                                borderRight: (idx % 7 < 6) ? `1px solid ${colors.border}` : 'none',
                                borderBottom: idx < 35 ? `1px solid ${colors.border}` : 'none',
                                background: isToday ? 'rgba(224, 122, 95, 0.04)' : (isCurrentMonth ? '#fff' : colors.surface),
                                padding: '4px 2px 2px 2px',
                                position: 'relative',
                                overflow: 'hidden',
                            }}
                        >
                            {/* Day number */}
                            <div style={{
                                display: 'flex', justifyContent: 'flex-end', padding: '0 4px',
                            }}>
                                <span style={{
                                    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                                    width: 26, height: 26, borderRadius: '50%',
                                    fontSize: 13,
                                    fontWeight: isToday ? 700 : 500,
                                    color: isToday ? '#fff' : (isCurrentMonth ? colors.text : '#bbb'),
                                    background: isToday ? colors.primary : 'transparent',
                                    border: isToday ? 'none' : 'none',
                                }}>
                                    {day.getDate()}
                                </span>
                            </div>

                            {/* Retreat bars */}
                            <div style={{ position: 'relative', marginTop: 2 }}>
                                {daySegs.map((seg) => (
                                    <div
                                        key={`${seg.retreat.id}-${seg.dayIndex}`}
                                        onClick={(e) => handleBarClick(e, seg.retreat)}
                                        title={seg.retreat.title}
                                        style={{
                                            position: 'absolute',
                                            top: seg.row * 22,
                                            left: seg.isStart ? 2 : 0,
                                            right: seg.isEnd ? 2 : 0,
                                            width: seg.spanDays > 1
                                                ? `calc(${seg.spanDays * 100}% - ${(seg.isStart ? 2 : 0) + (seg.isEnd ? 2 : 0)}px)`
                                                : `calc(100% - ${(seg.isStart ? 2 : 0) + (seg.isEnd ? 2 : 0)}px)`,
                                            height: 18,
                                            background: statusBarColors[seg.retreat.status],
                                            borderRadius: `${seg.isStart ? 4 : 0}px ${seg.isEnd ? 4 : 0}px ${seg.isEnd ? 4 : 0}px ${seg.isStart ? 4 : 0}px`,
                                            cursor: 'pointer',
                                            display: 'flex',
                                            alignItems: 'center',
                                            paddingLeft: seg.isStart ? 6 : 2,
                                            paddingRight: 2,
                                            overflow: 'hidden',
                                            zIndex: 2,
                                            transition: 'opacity 0.15s ease',
                                            opacity: 0.9,
                                        }}
                                        onMouseEnter={e => { e.currentTarget.style.opacity = '1' }}
                                        onMouseLeave={e => { e.currentTarget.style.opacity = '0.9' }}
                                    >
                                        {seg.isStart && (
                                            <span style={{
                                                fontSize: 10, fontWeight: 600, color: '#fff',
                                                whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                                            }}>
                                                {seg.retreat.title}
                                            </span>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )
                })}
            </div>

            {/* Popover */}
            {popover && (
                <RetreatPopover
                    retreat={popover.retreat}
                    position={{ top: popover.top, left: popover.left }}
                    onClose={() => setPopover(null)}
                />
            )}
        </>
    )
}

// ---------------------------------------------------------------------------
// List View
// ---------------------------------------------------------------------------

function ListView({ year, month, retreats }: {
    year: number
    month: number
    retreats: HostRetreat[]
}) {
    const monthStart = new Date(year, month, 1)
    const monthEnd = new Date(year, month + 1, 0)

    // Filter retreats that overlap with this month
    const visible = useMemo(() => {
        return retreats.filter(r => {
            const rStart = parseDate(r.dates[0])
            const rEnd = parseDate(r.dates[1])
            return rEnd >= monthStart && rStart <= monthEnd
        }).sort((a, b) => a.dates[0].localeCompare(b.dates[0]))
    }, [retreats, year, month])

    // Group by week
    const grouped = useMemo(() => {
        const groups: Map<string, { label: string; retreats: HostRetreat[] }> = new Map()
        for (const r of visible) {
            const rStart = parseDate(r.dates[0])
            const weekKey = getWeekNumber(rStart)
            if (!groups.has(weekKey)) {
                groups.set(weekKey, { label: getWeekLabel(rStart), retreats: [] })
            }
            groups.get(weekKey)!.retreats.push(r)
        }
        return Array.from(groups.values())
    }, [visible])

    if (visible.length === 0) {
        return (
            <div style={{
                background: '#fff', border: `1px solid ${colors.border}`, borderRadius: 12,
                padding: '60px 20px', textAlign: 'center', color: colors.textSecondary, fontSize: 14,
            }}>
                No retreats scheduled for {MONTH_NAMES[month]} {year}.
            </div>
        )
    }

    return (
        <div style={{
            background: '#fff', border: `1px solid ${colors.border}`, borderRadius: 12,
            overflow: 'hidden',
        }}>
            {grouped.map((group, gi) => (
                <div key={gi}>
                    {/* Week header */}
                    <div style={{
                        padding: '10px 20px',
                        background: colors.surface,
                        borderBottom: `1px solid ${colors.border}`,
                        borderTop: gi > 0 ? `1px solid ${colors.border}` : 'none',
                        fontSize: 12, fontWeight: 700, color: colors.textSecondary,
                        textTransform: 'uppercase', letterSpacing: 0.5,
                    }}>
                        Week of {group.label}
                    </div>

                    {/* Retreat rows */}
                    {group.retreats.map(retreat => {
                        const fillPct = Math.min(Math.round((retreat.booked / retreat.capacity) * 100), 100)
                        return (
                            <div
                                key={retreat.id}
                                style={{
                                    display: 'grid',
                                    gridTemplateColumns: '1.5fr 2fr 1fr 1.2fr 0.6fr',
                                    padding: '14px 20px',
                                    borderBottom: `1px solid ${colors.border}`,
                                    alignItems: 'center',
                                    gap: 12,
                                    transition: 'background 0.15s ease',
                                }}
                                onMouseEnter={e => { e.currentTarget.style.background = colors.surface }}
                                onMouseLeave={e => { e.currentTarget.style.background = 'transparent' }}
                            >
                                {/* Date range */}
                                <div style={{ fontSize: 13, color: colors.text, fontWeight: 500 }}>
                                    {formatDateRange(retreat.dates[0], retreat.dates[1])}
                                    <div style={{ fontSize: 11, color: colors.textSecondary }}>{retreat.duration} days</div>
                                </div>

                                {/* Title + location */}
                                <div>
                                    <div style={{ fontSize: 14, fontWeight: 600, color: colors.text }}>
                                        {retreat.title}
                                    </div>
                                    <div style={{ fontSize: 12, color: colors.textSecondary }}>
                                        {retreat.location}
                                    </div>
                                </div>

                                {/* Status */}
                                <div>
                                    <StatusBadge status={retreat.status} />
                                </div>

                                {/* Fill bar */}
                                <div>
                                    <FillBar booked={retreat.booked} capacity={retreat.capacity} height={6} />
                                    <div style={{ fontSize: 11, color: colors.textSecondary, marginTop: 2 }}>
                                        {retreat.booked}/{retreat.capacity} booked
                                    </div>
                                </div>

                                {/* Capacity count */}
                                <div style={{ textAlign: 'right' }}>
                                    <div style={{
                                        fontSize: 16, fontWeight: 700,
                                        color: fillPct >= 90 ? colors.success : colors.text,
                                    }}>
                                        {fillPct}%
                                    </div>
                                </div>
                            </div>
                        )
                    })}
                </div>
            ))}
        </div>
    )
}

// ---------------------------------------------------------------------------
// Side Panel
// ---------------------------------------------------------------------------

function SidePanel({ year, month, retreats, today }: {
    year: number
    month: number
    retreats: HostRetreat[]
    today: Date
}) {
    const monthStart = new Date(year, month, 1)
    const monthEnd = new Date(year, month + 1, 0)

    const monthRetreats = useMemo(() => {
        return retreats.filter(r => {
            const rStart = parseDate(r.dates[0])
            const rEnd = parseDate(r.dates[1])
            return rEnd >= monthStart && rStart <= monthEnd
        })
    }, [retreats, year, month])

    const totalGuests = monthRetreats.reduce((s, r) => s + r.booked, 0)
    const totalRevenue = monthRetreats.reduce((s, r) => s + r.revenue, 0)

    // Upcoming retreats (from today, sorted by start date, take 3)
    const upcoming = useMemo(() => {
        return retreats
            .filter(r => parseDate(r.dates[0]) >= today && r.status !== 'completed')
            .sort((a, b) => a.dates[0].localeCompare(b.dates[0]))
            .slice(0, 3)
    }, [retreats, today])

    const miniStats = [
        { label: 'Retreats This Month', value: String(monthRetreats.length) },
        { label: 'Total Guests', value: String(totalGuests) },
        { label: 'Revenue', value: currency.format(totalRevenue) },
    ]

    return (
        <div style={{ width: 300, flexShrink: 0 }}>
            {/* Mini Stats */}
            <div style={{
                background: '#fff', border: `1px solid ${colors.border}`, borderRadius: 12,
                padding: 20, marginBottom: 16,
            }}>
                <div style={{
                    fontSize: 14, fontWeight: 700, color: colors.text, marginBottom: 16,
                }}>
                    {MONTH_NAMES[month]} Snapshot
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    {miniStats.map(stat => (
                        <div key={stat.label}>
                            <div style={{ fontSize: 11, color: colors.textSecondary, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 2 }}>
                                {stat.label}
                            </div>
                            <div style={{ fontSize: 22, fontWeight: 700, color: colors.text }}>
                                {stat.value}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Upcoming Retreats */}
            <div style={{
                background: '#fff', border: `1px solid ${colors.border}`, borderRadius: 12,
                padding: 20,
            }}>
                <div style={{
                    fontSize: 14, fontWeight: 700, color: colors.text, marginBottom: 16,
                }}>
                    Upcoming Retreats
                </div>
                {upcoming.length === 0 && (
                    <div style={{ fontSize: 13, color: colors.textSecondary }}>
                        No upcoming retreats scheduled.
                    </div>
                )}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    {upcoming.map(retreat => {
                        const days = daysUntil(retreat.dates[0])
                        const fillPct = Math.min(Math.round((retreat.booked / retreat.capacity) * 100), 100)
                        return (
                            <div key={retreat.id} style={{
                                padding: 12, background: colors.surface, borderRadius: 10,
                                border: `1px solid ${colors.border}`,
                            }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
                                    <div style={{ fontSize: 13, fontWeight: 600, color: colors.text, flex: 1, marginRight: 8 }}>
                                        {retreat.title}
                                    </div>
                                    <span style={{
                                        fontSize: 11, fontWeight: 700,
                                        padding: '2px 8px', borderRadius: 99,
                                        background: days <= 14 ? 'rgba(224, 122, 95, 0.12)' : 'rgba(0,0,0,0.05)',
                                        color: days <= 14 ? colors.primary : colors.textSecondary,
                                        whiteSpace: 'nowrap',
                                    }}>
                                        {days === 0 ? 'Today' : `${days}d`}
                                    </span>
                                </div>
                                <div style={{ fontSize: 11, color: colors.textSecondary, marginBottom: 4 }}>
                                    {formatDateRange(retreat.dates[0], retreat.dates[1])}
                                </div>
                                <div style={{ fontSize: 11, color: colors.textSecondary, marginBottom: 6 }}>
                                    {retreat.location}
                                </div>
                                <FillBar booked={retreat.booked} capacity={retreat.capacity} height={5} />
                                <div style={{ fontSize: 10, color: colors.textSecondary, marginTop: 3 }}>
                                    {retreat.booked}/{retreat.capacity} booked ({fillPct}%)
                                </div>
                            </div>
                        )
                    })}
                </div>
                {upcoming.length > 0 && (
                    <div style={{ marginTop: 14, textAlign: 'center' }}>
                        <Link
                            to="/host/retreats"
                            style={{
                                fontSize: 12, fontWeight: 600, color: colors.primary,
                                textDecoration: 'none',
                            }}
                        >
                            View All Retreats
                        </Link>
                    </div>
                )}
            </div>
        </div>
    )
}

// ---------------------------------------------------------------------------
// Legend
// ---------------------------------------------------------------------------

const legendItems: { label: string; status: HostRetreat['status'] }[] = [
    { label: 'Draft', status: 'draft' },
    { label: 'Published', status: 'published' },
    { label: 'Filling', status: 'filling' },
    { label: 'Full', status: 'full' },
    { label: 'Completed', status: 'completed' },
]

function Legend() {
    return (
        <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
            {legendItems.map(item => (
                <div key={item.status} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    <div style={{
                        width: 8, height: 8, borderRadius: '50%',
                        background: statusDotColors[item.status],
                    }} />
                    <span style={{ fontSize: 12, color: colors.textSecondary }}>{item.label}</span>
                </div>
            ))}
        </div>
    )
}

// ---------------------------------------------------------------------------
// Main Component
// ---------------------------------------------------------------------------

export default function HostCalendar() {
    const today = useMemo(() => new Date(2026, 2, 10), []) // March 10, 2026
    const [year, setYear] = useState(2026)
    const [month, setMonth] = useState(2) // March (0-indexed)
    const [view, setView] = useState<ViewMode>('month')
    const retreats = MOCK_HOST_RETREATS

    const goToPrev = useCallback(() => {
        setMonth(prev => {
            if (prev === 0) { setYear(y => y - 1); return 11 }
            return prev - 1
        })
    }, [])

    const goToNext = useCallback(() => {
        setMonth(prev => {
            if (prev === 11) { setYear(y => y + 1); return 0 }
            return prev + 1
        })
    }, [])

    const goToToday = useCallback(() => {
        setYear(today.getFullYear())
        setMonth(today.getMonth())
    }, [today])

    const isCurrentMonth = year === today.getFullYear() && month === today.getMonth()

    const navButtonStyle: React.CSSProperties = {
        background: 'none',
        border: `1px solid ${colors.border}`,
        borderRadius: 8,
        width: 36,
        height: 36,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
        fontSize: 16,
        color: colors.text,
        transition: 'all 0.15s ease',
    }

    return (
        <main style={{ maxWidth: 1200, margin: '0 auto', padding: '32px 24px' }}>
            {/* Page Title */}
            <h2 style={{ fontSize: 28, fontWeight: 700, color: colors.text, marginBottom: 4 }}>
                Calendar
            </h2>
            <p style={{ fontSize: 14, color: colors.textSecondary, marginBottom: 24 }}>
                View and manage your retreat schedule.
            </p>

            {/* Toolbar */}
            <div style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                marginBottom: 20, flexWrap: 'wrap', gap: 12,
            }}>
                {/* Left: month navigation */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <button onClick={goToPrev} style={navButtonStyle} title="Previous month">
                        &#8249;
                    </button>
                    <button onClick={goToNext} style={navButtonStyle} title="Next month">
                        &#8250;
                    </button>
                    <h3 style={{ fontSize: 20, fontWeight: 700, color: colors.text, margin: '0 8px' }}>
                        {MONTH_NAMES[month]} {year}
                    </h3>
                    {!isCurrentMonth && (
                        <button
                            onClick={goToToday}
                            style={{
                                background: '#fff',
                                border: `1px solid ${colors.border}`,
                                borderRadius: 8,
                                padding: '6px 14px',
                                fontSize: 13,
                                fontWeight: 600,
                                color: colors.primary,
                                cursor: 'pointer',
                                transition: 'all 0.15s ease',
                            }}
                        >
                            Today
                        </button>
                    )}
                </div>

                {/* Right: view toggle + legend */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    <Legend />

                    {/* View toggle pills */}
                    <div style={{
                        display: 'flex', borderRadius: 99,
                        border: `1px solid ${colors.border}`, overflow: 'hidden',
                    }}>
                        {(['month', 'list'] as ViewMode[]).map(v => {
                            const active = view === v
                            return (
                                <button
                                    key={v}
                                    onClick={() => setView(v)}
                                    style={{
                                        padding: '6px 18px',
                                        fontSize: 13,
                                        fontWeight: active ? 600 : 400,
                                        border: 'none',
                                        background: active ? colors.primary : '#fff',
                                        color: active ? '#fff' : colors.textSecondary,
                                        cursor: 'pointer',
                                        transition: 'all 0.15s ease',
                                        textTransform: 'capitalize',
                                    }}
                                >
                                    {v}
                                </button>
                            )
                        })}
                    </div>
                </div>
            </div>

            {/* Content: Calendar + Side Panel */}
            <div style={{ display: 'flex', gap: 24, alignItems: 'flex-start' }}>
                {/* Calendar area */}
                <div style={{ flex: 1, minWidth: 0 }}>
                    {view === 'month' ? (
                        <MonthGrid
                            year={year}
                            month={month}
                            retreats={retreats}
                            today={today}
                        />
                    ) : (
                        <ListView
                            year={year}
                            month={month}
                            retreats={retreats}
                        />
                    )}
                </div>

                {/* Side Panel */}
                <SidePanel
                    year={year}
                    month={month}
                    retreats={retreats}
                    today={today}
                />
            </div>
        </main>
    )
}
