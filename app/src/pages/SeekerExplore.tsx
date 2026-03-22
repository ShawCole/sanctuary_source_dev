import { useMemo, useState, useCallback, useEffect, useRef } from 'react'
import { MOCK_RETREATS, type ExploreQuery, type Retreat } from '../data/retreats'
import RetreatCard from '../components/RetreatCard'

// ---------------------------------------------------------------------------
// Responsive hook
// ---------------------------------------------------------------------------

function useIsMobile(breakpoint = 768) {
    const [isMobile, setIsMobile] = useState(() => typeof window !== 'undefined' && window.innerWidth < breakpoint)
    useEffect(() => {
        const mq = window.matchMedia(`(max-width: ${breakpoint - 1}px)`)
        const handler = (e: MediaQueryListEvent | MediaQueryList) => setIsMobile(e.matches)
        handler(mq)
        mq.addEventListener('change', handler as (e: MediaQueryListEvent) => void)
        return () => mq.removeEventListener('change', handler as (e: MediaQueryListEvent) => void)
    }, [breakpoint])
    return isMobile
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const C = {
    primary: '#E07A5F',
    primaryHover: '#c9674f',
    gold: '#F2CC8F',
    success: '#81B29A',
    text: '#222222',
    textSecondary: '#717171',
    border: '#ebebeb',
    borderHover: '#dddddd',
    surface: '#f7f7f7',
    white: '#ffffff',
} as const

const THEMES = ['Yoga', 'Meditation', 'Plant Medicine', 'Healing', 'Silent', 'Mindfulness', 'Corporate', 'Breathwork']
const VENUES = ['Beachfront', 'Eco-Lodge', 'Jungle', 'Urban', 'Mountain', 'Desert']
const GROUP_SIZES: { value: Retreat['groupSize']; label: string }[] = [
    { value: 'small', label: 'Small' },
    { value: 'medium', label: 'Medium' },
    { value: 'large', label: 'Large' },
]

const PRICE_MIN = 0
const PRICE_MAX = 3000
const PRICE_STEP = 50

// ---------------------------------------------------------------------------
// Filter logic
// ---------------------------------------------------------------------------

function matchesQuery(r: Retreat, q: ExploreQuery): boolean {
    const text = (q.q || '').toLowerCase()
    const textOk = !text || [r.title, r.location, r.guide, r.venue, r.theme.join(' ')].some(v => v.toLowerCase().includes(text))
    const themeOk = !q.theme || q.theme.length === 0 || q.theme.some(t => r.theme.includes(t))
    const priceOk = (q.priceMin == null || r.price >= q.priceMin) && (q.priceMax == null || r.price <= q.priceMax)
    const venueOk = !q.venueType || q.venueType.length === 0 || q.venueType.includes(r.venueType)
    const groupOk = !q.groupSize || q.groupSize === r.groupSize
    const durationOk = !q.duration || r.duration === q.duration
    return textOk && themeOk && priceOk && venueOk && groupOk && durationOk
}

function sortResults(items: Retreat[], sortBy: NonNullable<ExploreQuery['sortBy']>): Retreat[] {
    const copy = [...items]
    switch (sortBy) {
        case 'price_asc': copy.sort((a, b) => a.price - b.price); break
        case 'price_desc': copy.sort((a, b) => b.price - a.price); break
        case 'rating': copy.sort((a, b) => b.rating - a.rating); break
        default: break
    }
    return copy
}

// ---------------------------------------------------------------------------
// Count active filters
// ---------------------------------------------------------------------------

function countActiveFilters(q: ExploreQuery): number {
    let count = 0
    if (q.theme && q.theme.length > 0) count += q.theme.length
    if (q.venueType && q.venueType.length > 0) count += q.venueType.length
    if (q.groupSize) count += 1
    if (q.priceMin != null && q.priceMin > PRICE_MIN) count += 1
    if (q.priceMax != null && q.priceMax < PRICE_MAX) count += 1
    return count
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function FilterPill({ label, active, onClick, count }: {
    label: string
    active: boolean
    onClick: () => void
    count?: number
}) {
    const [hovered, setHovered] = useState(false)
    return (
        <button
            onClick={onClick}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '7px 14px',
                borderRadius: 20,
                border: `1.5px solid ${active ? C.primary : hovered ? C.borderHover : C.border}`,
                background: active ? C.primary : hovered ? C.surface : C.white,
                color: active ? C.white : C.text,
                fontSize: 13,
                fontWeight: active ? 600 : 500,
                cursor: 'pointer',
                transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                transform: active ? 'scale(1)' : hovered ? 'scale(1.02)' : 'scale(1)',
                userSelect: 'none',
                whiteSpace: 'nowrap',
                lineHeight: 1.3,
            }}
        >
            {label}
            {count !== undefined && count > 0 && (
                <span style={{
                    fontSize: 11,
                    fontWeight: 700,
                    background: active ? 'rgba(255,255,255,0.25)' : C.surface,
                    color: active ? C.white : C.textSecondary,
                    borderRadius: 99,
                    padding: '1px 6px',
                    minWidth: 18,
                    textAlign: 'center',
                }}>
                    {count}
                </span>
            )}
        </button>
    )
}

function SegmentControl({ options, value, onChange }: {
    options: { value: string; label: string }[]
    value: string | undefined
    onChange: (val: string | undefined) => void
}) {
    return (
        <div style={{
            display: 'flex',
            borderRadius: 10,
            border: `1.5px solid ${C.border}`,
            overflow: 'hidden',
            background: C.surface,
        }}>
            {options.map((opt, i) => {
                const active = value === opt.value
                return (
                    <button
                        key={opt.value}
                        onClick={() => onChange(active ? undefined : opt.value)}
                        style={{
                            flex: 1,
                            padding: '9px 4px',
                            fontSize: 13,
                            fontWeight: active ? 600 : 500,
                            color: active ? C.white : C.text,
                            background: active ? C.primary : 'transparent',
                            border: 'none',
                            borderRight: i < options.length - 1 ? `1px solid ${C.border}` : 'none',
                            cursor: 'pointer',
                            transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                            textTransform: 'capitalize',
                        }}
                    >
                        {opt.label}
                    </button>
                )
            })}
        </div>
    )
}

function DualRangeSlider({ min, max, step, valueLow, valueHigh, onChange }: {
    min: number
    max: number
    step: number
    valueLow: number
    valueHigh: number
    onChange: (low: number, high: number) => void
}) {
    const trackRef = useRef<HTMLDivElement>(null)
    const pctLow = ((valueLow - min) / (max - min)) * 100
    const pctHigh = ((valueHigh - min) / (max - min)) * 100

    const getSnapped = useCallback((clientX: number) => {
        const track = trackRef.current
        if (!track) return null
        const rect = track.getBoundingClientRect()
        const pct = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width))
        return Math.round((min + pct * (max - min)) / step) * step
    }, [min, max, step])

    const handleMouseDown = useCallback((thumb: 'low' | 'high') => (e: React.MouseEvent) => {
        e.preventDefault()
        const move = (ev: MouseEvent) => {
            const snapped = getSnapped(ev.clientX)
            if (snapped == null) return
            if (thumb === 'low') onChange(Math.min(snapped, valueHigh - step), valueHigh)
            else onChange(valueLow, Math.max(snapped, valueLow + step))
        }
        const up = () => { window.removeEventListener('mousemove', move); window.removeEventListener('mouseup', up) }
        window.addEventListener('mousemove', move)
        window.addEventListener('mouseup', up)
    }, [getSnapped, step, valueLow, valueHigh, onChange])

    const handleTouchStart = useCallback((thumb: 'low' | 'high') => (e: React.TouchEvent) => {
        const move = (ev: TouchEvent) => {
            ev.preventDefault()
            const snapped = getSnapped(ev.touches[0].clientX)
            if (snapped == null) return
            if (thumb === 'low') onChange(Math.min(snapped, valueHigh - step), valueHigh)
            else onChange(valueLow, Math.max(snapped, valueLow + step))
        }
        const up = () => { window.removeEventListener('touchmove', move); window.removeEventListener('touchend', up) }
        window.addEventListener('touchmove', move, { passive: false })
        window.addEventListener('touchend', up)
    }, [getSnapped, step, valueLow, valueHigh, onChange])

    return (
        <div style={{ padding: '14px 14px 8px' }}>
            <div
                ref={trackRef}
                style={{
                    position: 'relative',
                    height: 6,
                    borderRadius: 3,
                    background: C.border,
                    cursor: 'pointer',
                }}
            >
                {/* Active range */}
                <div style={{
                    position: 'absolute',
                    left: `${pctLow}%`,
                    right: `${100 - pctHigh}%`,
                    height: '100%',
                    borderRadius: 3,
                    background: C.primary,
                    transition: 'left 0.05s, right 0.05s',
                }} />
                {/* Low thumb */}
                <div
                    onMouseDown={handleMouseDown('low')}
                    onTouchStart={handleTouchStart('low')}
                    style={{
                        position: 'absolute',
                        left: `${pctLow}%`,
                        top: '50%',
                        transform: 'translate(-50%, -50%)',
                        width: 24,
                        height: 24,
                        borderRadius: '50%',
                        background: C.white,
                        border: `2px solid ${C.primary}`,
                        boxShadow: '0 1px 4px rgba(0,0,0,0.15)',
                        cursor: 'grab',
                        zIndex: 2,
                        touchAction: 'none',
                    }}
                />
                {/* High thumb */}
                <div
                    onMouseDown={handleMouseDown('high')}
                    onTouchStart={handleTouchStart('high')}
                    style={{
                        position: 'absolute',
                        left: `${pctHigh}%`,
                        top: '50%',
                        transform: 'translate(-50%, -50%)',
                        width: 24,
                        height: 24,
                        borderRadius: '50%',
                        background: C.white,
                        border: `2px solid ${C.primary}`,
                        boxShadow: '0 1px 4px rgba(0,0,0,0.15)',
                        cursor: 'grab',
                        zIndex: 2,
                        touchAction: 'none',
                    }}
                />
            </div>
        </div>
    )
}

function CollapsibleSection({ title, defaultOpen = true, activeCount, children }: {
    title: string
    defaultOpen?: boolean
    activeCount?: number
    children: React.ReactNode
}) {
    const [open, setOpen] = useState(defaultOpen)
    return (
        <div style={{
            borderBottom: `1px solid ${C.border}`,
            padding: '16px 0',
        }}>
            <button
                onClick={() => setOpen(o => !o)}
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    width: '100%',
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    cursor: 'pointer',
                    color: C.text,
                }}
            >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 14, fontWeight: 600, color: C.text }}>{title}</span>
                    {activeCount !== undefined && activeCount > 0 && (
                        <span style={{
                            fontSize: 11,
                            fontWeight: 700,
                            background: C.primary,
                            color: C.white,
                            borderRadius: 99,
                            width: 20,
                            height: 20,
                            display: 'grid',
                            placeItems: 'center',
                            lineHeight: 1,
                        }}>
                            {activeCount}
                        </span>
                    )}
                </div>
                <span style={{
                    fontSize: 12,
                    color: C.textSecondary,
                    transition: 'transform 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
                    transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
                    display: 'inline-block',
                }}>
                    &#9660;
                </span>
            </button>
            <div style={{
                maxHeight: open ? 500 : 0,
                overflow: open ? 'visible' : 'hidden',
                transition: open ? 'max-height 0.3s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.25s ease' : 'max-height 0.3s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.25s ease, overflow 0s 0.3s',
                opacity: open ? 1 : 0,
                marginTop: open ? 12 : 0,
            }}>
                {children}
            </div>
        </div>
    )
}

// ---------------------------------------------------------------------------
// Filter content (shared between sidebar & mobile sheet)
// ---------------------------------------------------------------------------

function FilterContent({ query, setQuery, allRetreats }: {
    query: ExploreQuery
    setQuery: (q: ExploreQuery) => void
    allRetreats: Retreat[]
}) {
    const themeCounts = useMemo(() => {
        const counts: Record<string, number> = {}
        THEMES.forEach(t => {
            const testQuery = { ...query, theme: [t] }
            counts[t] = allRetreats.filter(r => matchesQuery(r, testQuery)).length
        })
        return counts
    }, [query, allRetreats])

    const venueCounts = useMemo(() => {
        const counts: Record<string, number> = {}
        VENUES.forEach(v => {
            const testQuery = { ...query, venueType: [v] }
            counts[v] = allRetreats.filter(r => matchesQuery(r, testQuery)).length
        })
        return counts
    }, [query, allRetreats])

    const priceLow = query.priceMin ?? PRICE_MIN
    const priceHigh = query.priceMax ?? PRICE_MAX

    function toggleArray<K extends keyof ExploreQuery>(key: K, value: string) {
        const arr = new Set<string>((query[key] as string[] | undefined) || [])
        arr.has(value) ? arr.delete(value) : arr.add(value)
        setQuery({ ...query, [key]: Array.from(arr) } as ExploreQuery)
    }

    return (
        <>
            <CollapsibleSection title="Theme" defaultOpen={true} activeCount={(query.theme || []).length}>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {THEMES.map(t => (
                        <FilterPill key={t} label={t} active={(query.theme || []).includes(t)} onClick={() => toggleArray('theme', t)} count={themeCounts[t]} />
                    ))}
                </div>
            </CollapsibleSection>

            <CollapsibleSection title="Venue" defaultOpen={true} activeCount={(query.venueType || []).length}>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {VENUES.map(v => (
                        <FilterPill key={v} label={v} active={(query.venueType || []).includes(v)} onClick={() => toggleArray('venueType', v)} count={venueCounts[v]} />
                    ))}
                </div>
            </CollapsibleSection>

            <CollapsibleSection title="Group Size" defaultOpen={true} activeCount={query.groupSize ? 1 : 0}>
                <SegmentControl options={GROUP_SIZES} value={query.groupSize} onChange={val => setQuery({ ...query, groupSize: val as Retreat['groupSize'] | undefined })} />
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, fontSize: 12, color: C.textSecondary }}>
                    <span>1-8 guests</span><span>9-18 guests</span><span>19+ guests</span>
                </div>
            </CollapsibleSection>

            <CollapsibleSection title="Price Range" defaultOpen={true} activeCount={(priceLow > PRICE_MIN ? 1 : 0) + (priceHigh < PRICE_MAX ? 1 : 0)}>
                <DualRangeSlider
                    min={PRICE_MIN} max={PRICE_MAX} step={PRICE_STEP}
                    valueLow={priceLow} valueHigh={priceHigh}
                    onChange={(low, high) => setQuery({ ...query, priceMin: low > PRICE_MIN ? low : undefined, priceMax: high < PRICE_MAX ? high : undefined })}
                />
                <div style={{ display: 'flex', gap: 12, marginTop: 12 }}>
                    <div style={{ flex: 1, border: `1.5px solid ${C.border}`, borderRadius: 10, padding: '8px 12px' }}>
                        <div style={{ fontSize: 10, fontWeight: 600, color: C.textSecondary, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 2 }}>Minimum</div>
                        <input type="number" value={priceLow} onChange={e => { const v = Number(e.target.value); if (!isNaN(v)) setQuery({ ...query, priceMin: v > PRICE_MIN ? v : undefined }) }}
                            style={{ width: '100%', border: 'none', outline: 'none', fontSize: 14, fontWeight: 600, color: C.text, background: 'transparent', padding: 0 }} />
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', color: C.textSecondary, fontSize: 14 }}>—</div>
                    <div style={{ flex: 1, border: `1.5px solid ${C.border}`, borderRadius: 10, padding: '8px 12px' }}>
                        <div style={{ fontSize: 10, fontWeight: 600, color: C.textSecondary, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 2 }}>Maximum</div>
                        <input type="number" value={priceHigh} onChange={e => { const v = Number(e.target.value); if (!isNaN(v)) setQuery({ ...query, priceMax: v < PRICE_MAX ? v : undefined }) }}
                            style={{ width: '100%', border: 'none', outline: 'none', fontSize: 14, fontWeight: 600, color: C.text, background: 'transparent', padding: 0 }} />
                    </div>
                </div>
                <PriceHistogram retreats={allRetreats} min={PRICE_MIN} max={PRICE_MAX} activeLow={priceLow} activeHigh={priceHigh} />
            </CollapsibleSection>
        </>
    )
}

// ---------------------------------------------------------------------------
// Mobile filter bottom sheet
// ---------------------------------------------------------------------------

function MobileFilterSheet({ open, onClose, query, setQuery, resultCount, allRetreats }: {
    open: boolean
    onClose: () => void
    query: ExploreQuery
    setQuery: (q: ExploreQuery) => void
    resultCount: number
    allRetreats: Retreat[]
}) {
    const activeCount = countActiveFilters(query)

    // Lock body scroll when open
    useEffect(() => {
        if (open) {
            document.body.style.overflow = 'hidden'
            return () => { document.body.style.overflow = '' }
        }
    }, [open])

    function clearAll() {
        setQuery({ ...query, theme: undefined, venueType: undefined, groupSize: undefined, priceMin: undefined, priceMax: undefined })
    }

    return (
        <>
            {/* Backdrop */}
            <div
                onClick={onClose}
                style={{
                    position: 'fixed',
                    inset: 0,
                    background: 'rgba(0,0,0,0.4)',
                    zIndex: 999,
                    opacity: open ? 1 : 0,
                    pointerEvents: open ? 'auto' : 'none',
                    transition: 'opacity 0.3s ease',
                }}
            />
            {/* Sheet */}
            <div style={{
                position: 'fixed',
                left: 0,
                right: 0,
                bottom: 0,
                zIndex: 1000,
                background: C.white,
                borderRadius: '20px 20px 0 0',
                maxHeight: '92vh',
                display: 'flex',
                flexDirection: 'column',
                transform: open ? 'translateY(0)' : 'translateY(100%)',
                transition: 'transform 0.35s cubic-bezier(0.32, 0.72, 0, 1)',
                boxShadow: '0 -4px 24px rgba(0,0,0,0.12)',
            }}>
                {/* Handle */}
                <div style={{ display: 'flex', justifyContent: 'center', padding: '12px 0 4px' }}>
                    <div style={{ width: 36, height: 4, borderRadius: 2, background: C.border }} />
                </div>

                {/* Header */}
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 20px 14px',
                    borderBottom: `1px solid ${C.border}`,
                }}>
                    <button onClick={clearAll} style={{
                        background: 'none', border: 'none', color: activeCount > 0 ? C.primary : 'transparent',
                        fontSize: 14, fontWeight: 600, cursor: 'pointer', padding: 0, textDecoration: 'underline', textUnderlineOffset: 2,
                    }}>
                        Clear all
                    </button>
                    <span style={{ fontSize: 16, fontWeight: 700, color: C.text }}>Filters</span>
                    <button onClick={onClose} style={{
                        background: 'none', border: 'none', fontSize: 22, cursor: 'pointer', color: C.text, padding: '0 4px', lineHeight: 1,
                    }}>
                        &times;
                    </button>
                </div>

                {/* Scrollable content */}
                <div style={{
                    flex: 1,
                    overflowY: 'auto',
                    overflowX: 'hidden',
                    padding: '0 20px',
                    WebkitOverflowScrolling: 'touch',
                }}>
                    <div style={{ overflow: 'hidden' }}>
                        <FilterContent query={query} setQuery={setQuery} allRetreats={allRetreats} />
                    </div>
                </div>

                {/* Sticky footer */}
                <div style={{
                    padding: '12px 20px',
                    paddingBottom: 'max(12px, env(safe-area-inset-bottom))',
                    borderTop: `1px solid ${C.border}`,
                    background: C.white,
                }}>
                    <button
                        onClick={onClose}
                        style={{
                            width: '100%',
                            padding: '14px 0',
                            borderRadius: 12,
                            border: 'none',
                            background: C.text,
                            color: C.white,
                            fontSize: 15,
                            fontWeight: 600,
                            cursor: 'pointer',
                        }}
                    >
                        Show {resultCount} retreat{resultCount !== 1 ? 's' : ''}
                    </button>
                </div>
            </div>
        </>
    )
}

// ---------------------------------------------------------------------------
// Sidebar (desktop)
// ---------------------------------------------------------------------------

function FilterSidebar({ query, setQuery, resultCount, allRetreats }: {
    query: ExploreQuery
    setQuery: (q: ExploreQuery) => void
    resultCount: number
    allRetreats: Retreat[]
}) {
    const activeCount = countActiveFilters(query)

    function clearAll() {
        setQuery({ ...query, theme: undefined, venueType: undefined, groupSize: undefined, priceMin: undefined, priceMax: undefined })
    }

    return (
        <aside style={{
            background: C.white,
            border: `1px solid ${C.border}`,
            borderRadius: 16,
            padding: '4px 20px 0',
            position: 'sticky',
            top: 120,
            alignSelf: 'start',
            maxHeight: 'calc(100vh - 140px)',
            overflowY: 'auto',
            overflowX: 'hidden',
            scrollbarWidth: 'thin',
            scrollbarColor: `${C.border} transparent`,
        }}>
            {/* Header */}
            <div style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '16px 0 4px', borderBottom: `1px solid ${C.border}`,
                position: 'sticky', top: -4, background: C.white, zIndex: 2,
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 15, fontWeight: 700, color: C.text }}>Filters</span>
                    {activeCount > 0 && (
                        <span style={{ fontSize: 11, fontWeight: 700, background: C.primary, color: C.white, borderRadius: 99, padding: '2px 8px' }}>
                            {activeCount}
                        </span>
                    )}
                </div>
                {activeCount > 0 && (
                    <button onClick={clearAll} style={{
                        background: 'none', border: 'none', color: C.primary, fontSize: 13, fontWeight: 600,
                        cursor: 'pointer', padding: '4px 0', textDecoration: 'underline', textUnderlineOffset: 2,
                    }}>
                        Clear all
                    </button>
                )}
            </div>

            <div style={{ overflow: 'hidden' }}>
                <FilterContent query={query} setQuery={setQuery} allRetreats={allRetreats} />
            </div>

            {/* Sticky footer */}
            <div style={{ position: 'sticky', bottom: 0, background: C.white, padding: '16px 0', borderTop: `1px solid ${C.border}`, zIndex: 5 }}>
                <button
                    style={{
                        width: '100%', padding: '12px 0', borderRadius: 10, border: 'none',
                        background: C.text, color: C.white, fontSize: 14, fontWeight: 600,
                        cursor: 'pointer', transition: 'background 0.15s',
                    }}
                    onMouseEnter={e => (e.currentTarget.style.background = '#000')}
                    onMouseLeave={e => (e.currentTarget.style.background = C.text)}
                >
                    Show {resultCount} retreat{resultCount !== 1 ? 's' : ''}
                </button>
            </div>
        </aside>
    )
}

// ---------------------------------------------------------------------------
// Price histogram
// ---------------------------------------------------------------------------

function PriceHistogram({ retreats, min, max, activeLow, activeHigh }: {
    retreats: Retreat[]
    min: number
    max: number
    activeLow: number
    activeHigh: number
}) {
    const bucketCount = 12
    const bucketSize = (max - min) / bucketCount

    const buckets = useMemo(() => {
        const b = new Array(bucketCount).fill(0) as number[]
        retreats.forEach(r => {
            const idx = Math.min(Math.floor((r.price - min) / bucketSize), bucketCount - 1)
            if (idx >= 0) b[idx]++
        })
        return b
    }, [retreats, min, max])

    const maxCount = Math.max(...buckets, 1)

    return (
        <div style={{
            display: 'flex',
            alignItems: 'flex-end',
            gap: 2,
            height: 40,
            marginTop: 12,
        }}>
            {buckets.map((count, i) => {
                const bucketStart = min + i * bucketSize
                const bucketEnd = bucketStart + bucketSize
                const inRange = bucketEnd > activeLow && bucketStart < activeHigh
                const h = Math.max((count / maxCount) * 36, 2)
                return (
                    <div
                        key={i}
                        style={{
                            flex: 1,
                            height: h,
                            borderRadius: '2px 2px 0 0',
                            background: inRange ? C.primary : C.border,
                            transition: 'background 0.2s, height 0.2s',
                            opacity: inRange ? 1 : 0.5,
                        }}
                    />
                )
            })}
        </div>
    )
}

// ---------------------------------------------------------------------------
// Active filter chips (horizontal bar above results)
// ---------------------------------------------------------------------------

function ActiveFilterChips({ query, setQuery }: { query: ExploreQuery; setQuery: (q: ExploreQuery) => void }) {
    const chips: { label: string; remove: () => void }[] = []

    ;(query.theme || []).forEach(t => {
        chips.push({ label: t, remove: () => {
            const next = (query.theme || []).filter(x => x !== t)
            setQuery({ ...query, theme: next.length > 0 ? next : undefined })
        }})
    })
    ;(query.venueType || []).forEach(v => {
        chips.push({ label: v, remove: () => {
            const next = (query.venueType || []).filter(x => x !== v)
            setQuery({ ...query, venueType: next.length > 0 ? next : undefined })
        }})
    })
    if (query.groupSize) {
        chips.push({ label: `${query.groupSize} group`, remove: () => setQuery({ ...query, groupSize: undefined }) })
    }
    if (query.priceMin != null && query.priceMin > PRICE_MIN) {
        chips.push({ label: `Min $${query.priceMin}`, remove: () => setQuery({ ...query, priceMin: undefined }) })
    }
    if (query.priceMax != null && query.priceMax < PRICE_MAX) {
        chips.push({ label: `Max $${query.priceMax}`, remove: () => setQuery({ ...query, priceMax: undefined }) })
    }

    if (chips.length === 0) return null

    return (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
            {chips.map((c, i) => (
                <span
                    key={i}
                    style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        padding: '5px 10px 5px 12px',
                        borderRadius: 99,
                        background: C.surface,
                        border: `1px solid ${C.border}`,
                        fontSize: 12,
                        fontWeight: 500,
                        color: C.text,
                    }}
                >
                    {c.label}
                    <button
                        onClick={c.remove}
                        style={{
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer',
                            fontSize: 14,
                            color: C.textSecondary,
                            padding: '0 2px',
                            lineHeight: 1,
                            display: 'grid',
                            placeItems: 'center',
                        }}
                    >
                        &times;
                    </button>
                </span>
            ))}
        </div>
    )
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

export default function SeekerExplore() {
    const [query, setQuery] = useState<ExploreQuery>({ sortBy: 'relevance', page: 1, pageSize: 12 })
    const [saved, setSaved] = useState<string[]>([])
    const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)
    const isMobile = useIsMobile()

    const filtered = useMemo(() => MOCK_RETREATS.filter(r => matchesQuery(r, query)), [query])
    const items = useMemo(() => sortResults(filtered, (query.sortBy || 'relevance') as NonNullable<ExploreQuery['sortBy']>), [filtered, query.sortBy])
    const activeCount = countActiveFilters(query)

    function toggleSave(id: string) {
        setSaved(s => s.includes(id) ? s.filter(x => x !== id) : [...s, id])
    }

    return (
        <main style={{ padding: isMobile ? '12px 16px' : '16px 40px', maxWidth: 1760, margin: '0 auto' }}>
            {/* Header */}
            <h2 style={{ fontSize: isMobile ? 22 : 28, fontWeight: 700, marginBottom: 4, color: C.text }}>Explore Retreats</h2>
            <p style={{ color: C.textSecondary, marginBottom: isMobile ? 12 : 16, fontSize: isMobile ? 14 : 15 }}>Find your perfect escape.</p>

            {/* Search toolbar */}
            <div style={{
                background: C.white,
                border: `1px solid ${C.border}`,
                borderRadius: isMobile ? 12 : 16,
                padding: isMobile ? '10px 12px' : '12px 16px',
                display: 'flex',
                flexDirection: isMobile ? 'column' : 'row',
                alignItems: isMobile ? 'stretch' : 'center',
                gap: isMobile ? 8 : 12,
                position: 'sticky',
                top: isMobile ? 0 : 82,
                zIndex: 10,
                boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
            }}>
                <div style={{ position: 'relative', flex: 1 }}>
                    <span style={{
                        position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)',
                        fontSize: 16, color: C.textSecondary, pointerEvents: 'none',
                    }}>
                        {'\u2315'}
                    </span>
                    <input
                        placeholder={isMobile ? 'Search retreats...' : 'Search by keyword, theme, guide...'}
                        value={query.q || ''}
                        onChange={e => setQuery({ ...query, q: e.target.value })}
                        style={{
                            width: '100%',
                            border: `1.5px solid ${C.border}`,
                            borderRadius: 12,
                            padding: '10px 14px 10px 38px',
                            fontSize: 14,
                            color: C.text,
                            outline: 'none',
                            transition: 'border-color 0.15s',
                            boxSizing: 'border-box',
                        }}
                        onFocus={e => (e.currentTarget.style.borderColor = C.primary)}
                        onBlur={e => (e.currentTarget.style.borderColor = C.border)}
                    />
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                    {/* Mobile: Filter button inline */}
                    {isMobile && (
                        <button
                            onClick={() => setMobileFiltersOpen(true)}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 6,
                                padding: '10px 14px',
                                borderRadius: 12,
                                border: `1.5px solid ${activeCount > 0 ? C.primary : C.border}`,
                                background: activeCount > 0 ? C.primary : C.white,
                                color: activeCount > 0 ? C.white : C.text,
                                fontSize: 14,
                                fontWeight: 600,
                                cursor: 'pointer',
                                whiteSpace: 'nowrap',
                            }}
                        >
                            Filters
                            {activeCount > 0 && (
                                <span style={{
                                    fontSize: 11, fontWeight: 700,
                                    background: 'rgba(255,255,255,0.3)',
                                    borderRadius: 99, padding: '1px 6px', minWidth: 18, textAlign: 'center',
                                }}>
                                    {activeCount}
                                </span>
                            )}
                        </button>
                    )}
                    <select
                        value={query.sortBy}
                        onChange={e => setQuery({ ...query, sortBy: e.target.value as ExploreQuery['sortBy'] })}
                        style={{
                            flex: isMobile ? 1 : undefined,
                            border: `1.5px solid ${C.border}`,
                            borderRadius: 12,
                            padding: '10px 14px',
                            fontSize: 14,
                            color: C.text,
                            background: C.white,
                            cursor: 'pointer',
                            outline: 'none',
                            fontWeight: 500,
                        }}
                    >
                        <option value="relevance">Relevance</option>
                        <option value="price_asc">Price: Low to High</option>
                        <option value="price_desc">Price: High to Low</option>
                        <option value="rating">Highest Rated</option>
                    </select>
                </div>
            </div>

            {/* Active filter chips (mobile: horizontal scroll) */}
            {isMobile && activeCount > 0 && (
                <div style={{
                    display: 'flex',
                    gap: 8,
                    marginTop: 12,
                    overflowX: 'auto',
                    scrollbarWidth: 'none',
                    WebkitOverflowScrolling: 'touch',
                    paddingBottom: 4,
                }}>
                    <ActiveFilterChips query={query} setQuery={setQuery} />
                </div>
            )}

            {/* Grid: sidebar + results */}
            <div style={{
                display: isMobile ? 'block' : 'grid',
                gridTemplateColumns: isMobile ? undefined : '280px 1fr',
                gap: 28,
                marginTop: isMobile ? 16 : 20,
                maxWidth: 1280,
                alignItems: 'start',
            }}>
                {/* Filter sidebar — desktop only */}
                {!isMobile && (
                    <FilterSidebar
                        query={query}
                        setQuery={setQuery}
                        resultCount={items.length}
                        allRetreats={MOCK_RETREATS}
                    />
                )}

                {/* Results */}
                <section>
                    {/* Desktop: show chips above results */}
                    {!isMobile && <ActiveFilterChips query={query} setQuery={setQuery} />}
                    <div style={{
                        fontSize: 14,
                        color: C.textSecondary,
                        marginBottom: isMobile ? 12 : 16,
                        fontWeight: 500,
                    }}>
                        {items.length} retreat{items.length !== 1 ? 's' : ''} found
                    </div>
                    {items.length === 0 ? (
                        <div style={{
                            background: C.surface,
                            borderRadius: 16,
                            padding: isMobile ? '36px 20px' : '48px 24px',
                            textAlign: 'center',
                        }}>
                            <div style={{ fontSize: 40, marginBottom: 12 }}>{'\u{1F50D}'}</div>
                            <div style={{ fontSize: 16, fontWeight: 600, color: C.text, marginBottom: 4 }}>No retreats match your filters</div>
                            <div style={{ fontSize: 14, color: C.textSecondary, marginBottom: 16 }}>Try broadening your search or removing some filters.</div>
                            <button
                                onClick={() => setQuery({ sortBy: 'relevance', page: 1, pageSize: 12 })}
                                style={{
                                    padding: '10px 24px', borderRadius: 10,
                                    border: `1.5px solid ${C.primary}`, background: 'transparent',
                                    color: C.primary, fontSize: 14, fontWeight: 600, cursor: 'pointer',
                                }}
                            >
                                Clear all filters
                            </button>
                        </div>
                    ) : (
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: isMobile ? 'repeat(auto-fill, minmax(160px, 1fr))' : 'repeat(auto-fill, minmax(280px, 1fr))',
                            gap: isMobile ? 16 : 24,
                        }}>
                            {items.map(r => <RetreatCard key={r.id} r={r} onSave={toggleSave} saved={saved.includes(r.id)} />)}
                        </div>
                    )}
                </section>
            </div>

            {/* Mobile: floating filter FAB (when scrolled past toolbar) */}
            {isMobile && !mobileFiltersOpen && (
                <button
                    onClick={() => setMobileFiltersOpen(true)}
                    style={{
                        position: 'fixed',
                        bottom: 'max(20px, env(safe-area-inset-bottom))',
                        left: '50%',
                        transform: 'translateX(-50%)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        padding: '12px 24px',
                        borderRadius: 99,
                        border: 'none',
                        background: C.text,
                        color: C.white,
                        fontSize: 14,
                        fontWeight: 600,
                        cursor: 'pointer',
                        boxShadow: '0 4px 16px rgba(0,0,0,0.2)',
                        zIndex: 50,
                    }}
                >
                    Filters
                    {activeCount > 0 && (
                        <span style={{
                            fontSize: 11, fontWeight: 700,
                            background: C.primary, borderRadius: 99,
                            padding: '2px 7px', minWidth: 18, textAlign: 'center',
                        }}>
                            {activeCount}
                        </span>
                    )}
                </button>
            )}

            {/* Mobile: filter bottom sheet */}
            {isMobile && (
                <MobileFilterSheet
                    open={mobileFiltersOpen}
                    onClose={() => setMobileFiltersOpen(false)}
                    query={query}
                    setQuery={setQuery}
                    resultCount={items.length}
                    allRetreats={MOCK_RETREATS}
                />
            )}
        </main>
    )
}
