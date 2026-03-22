import { useState, useMemo, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { MOCK_HOST_RETREATS } from '../data/hostMocks'
import type { HostRetreat } from '../data/hostMocks'

const colors = {
    primary: '#E07A5F',
    gold: '#F2CC8F',
    success: '#81B29A',
    text: '#222222',
    textSecondary: '#717171',
    border: '#ebebeb',
    surface: '#f7f7f7',
}

const statusColors: Record<HostRetreat['status'], { bg: string; text: string }> = {
    draft: { bg: '#e5e7eb', text: '#717171' },
    published: { bg: '#dbeafe', text: '#3b82f6' },
    filling: { bg: '#fde8e2', text: '#E07A5F' },
    full: { bg: '#d1fae5', text: '#81B29A' },
    completed: { bg: '#e5e7eb', text: '#717171' },
}

const ALL_STATUSES: HostRetreat['status'][] = ['draft', 'published', 'filling', 'full', 'completed']
const STATUS_CYCLE: HostRetreat['status'][] = ['draft', 'published', 'filling', 'full']
const VENUE_TYPES = ['Beachfront', 'Mountain', 'Desert', 'Jungle', 'Urban', 'Eco-Lodge']

const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })

function formatDateRange(start: string, end: string): string {
    const s = new Date(start)
    const e = new Date(end)
    const sMonth = s.toLocaleString('en-US', { month: 'short' })
    const eMonth = e.toLocaleString('en-US', { month: 'short' })
    if (sMonth === eMonth) {
        return `${sMonth} ${s.getDate()}–${e.getDate()}`
    }
    return `${sMonth} ${s.getDate()} – ${eMonth} ${e.getDate()}`
}

type SortKey = 'title' | 'dates' | 'fillRate' | 'status' | 'revenue'
type SortDir = 'asc' | 'desc'

// ─── Sub-components ──────────────────────────────────────────────────────────

function FillBar({ booked, capacity, large }: { booked: number; capacity: number; large?: boolean }) {
    const pct = Math.min(Math.round((booked / capacity) * 100), 100)
    return (
        <div style={{ display: 'flex', alignItems: 'center', gap: large ? 12 : 8, minWidth: large ? 200 : 140 }}>
            <div style={{ background: colors.border, borderRadius: 3, height: large ? 10 : 6, flex: 1 }}>
                <div style={{
                    background: pct >= 90 ? colors.success : colors.primary,
                    borderRadius: 3,
                    height: large ? 10 : 6,
                    width: `${pct}%`,
                    transition: 'width 0.3s ease',
                }} />
            </div>
            <span style={{ fontSize: large ? 14 : 12, color: colors.textSecondary, whiteSpace: 'nowrap' }}>
                {booked}/{capacity} ({pct}%)
            </span>
        </div>
    )
}

function StatusBadge({ status, onClick }: { status: HostRetreat['status']; onClick?: (e: React.MouseEvent) => void }) {
    const c = statusColors[status]
    return (
        <span
            onClick={onClick}
            style={{
                display: 'inline-block',
                padding: '3px 10px',
                borderRadius: 999,
                fontSize: 12,
                fontWeight: 600,
                background: c.bg,
                color: c.text,
                textTransform: 'capitalize',
                cursor: onClick ? 'pointer' : 'default',
                userSelect: 'none',
            }}
        >
            {status}
        </span>
    )
}

function StatusDropdown({ current, onSelect }: { current: HostRetreat['status']; onSelect: (s: HostRetreat['status']) => void }) {
    return (
        <div style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            marginTop: 4,
            background: '#fff',
            border: `1px solid ${colors.border}`,
            borderRadius: 8,
            boxShadow: '0 4px 16px rgba(0,0,0,0.12)',
            zIndex: 300,
            overflow: 'hidden',
            minWidth: 130,
        }}>
            {STATUS_CYCLE.map(s => (
                <div
                    key={s}
                    onClick={(e) => { e.stopPropagation(); onSelect(s) }}
                    style={{
                        padding: '8px 14px',
                        fontSize: 13,
                        cursor: 'pointer',
                        background: s === current ? colors.surface : '#fff',
                        fontWeight: s === current ? 600 : 400,
                        color: statusColors[s].text,
                        textTransform: 'capitalize',
                    }}
                    onMouseEnter={e => (e.currentTarget.style.background = colors.surface)}
                    onMouseLeave={e => (e.currentTarget.style.background = s === current ? colors.surface : '#fff')}
                >
                    {s}
                </div>
            ))}
        </div>
    )
}

// ─── Drawer Overlay ──────────────────────────────────────────────────────────

function Overlay({ onClick }: { onClick: () => void }) {
    return (
        <div
            onClick={onClick}
            style={{
                position: 'fixed',
                inset: 0,
                background: 'rgba(0,0,0,0.35)',
                zIndex: 199,
            }}
        />
    )
}

// ─── Form types ──────────────────────────────────────────────────────────────

type RetreatFormData = {
    title: string
    location: string
    startDate: string
    endDate: string
    price: string
    capacity: string
    venueType: string
    theme: string
}

const emptyForm: RetreatFormData = {
    title: '',
    location: '',
    startDate: '',
    endDate: '',
    price: '',
    capacity: '',
    venueType: 'Beachfront',
    theme: '',
}

function formFromRetreat(r: HostRetreat): RetreatFormData {
    return {
        title: r.title,
        location: r.location,
        startDate: r.dates[0],
        endDate: r.dates[1],
        price: String(r.price),
        capacity: String(r.capacity),
        venueType: r.venueType,
        theme: r.theme.join(', '),
    }
}

function formToRetreat(form: RetreatFormData, status: HostRetreat['status'], base?: HostRetreat): HostRetreat {
    const capacity = parseInt(form.capacity, 10) || 0
    const start = form.startDate
    const end = form.endDate
    const d1 = new Date(start)
    const d2 = new Date(end)
    const duration = Math.max(1, Math.round((d2.getTime() - d1.getTime()) / 86400000))
    return {
        id: base?.id ?? `hr-${Date.now()}`,
        title: form.title,
        location: form.location,
        dates: [start, end],
        duration,
        theme: form.theme.split(',').map(t => t.trim()).filter(Boolean),
        venueType: form.venueType,
        price: parseInt(form.price, 10) || 0,
        capacity,
        booked: base?.booked ?? 0,
        status,
        revenue: base?.revenue ?? 0,
        guide: base?.guide ?? '',
        venue: base?.venue ?? '',
        image: base?.image ?? '/images/retreats/default.jpg',
    }
}

// ─── Retreat Form ────────────────────────────────────────────────────────────

function RetreatForm({ form, onChange, onSaveDraft, onPublish }: {
    form: RetreatFormData
    onChange: (f: RetreatFormData) => void
    onSaveDraft: () => void
    onPublish: () => void
}) {
    const set = (key: keyof RetreatFormData, val: string) => onChange({ ...form, [key]: val })

    const inputStyle: React.CSSProperties = {
        width: '100%',
        padding: '10px 12px',
        fontSize: 14,
        border: `1px solid ${colors.border}`,
        borderRadius: 8,
        outline: 'none',
        color: colors.text,
        boxSizing: 'border-box',
    }

    const labelStyle: React.CSSProperties = {
        display: 'block',
        fontSize: 12,
        fontWeight: 600,
        color: colors.textSecondary,
        marginBottom: 4,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    }

    const fieldGap = 16

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: fieldGap }}>
            <div>
                <label style={labelStyle}>Title</label>
                <input style={inputStyle} value={form.title} onChange={e => set('title', e.target.value)} placeholder="e.g. Tulum Vinyasa Immersion" />
            </div>
            <div>
                <label style={labelStyle}>Location</label>
                <input style={inputStyle} value={form.location} onChange={e => set('location', e.target.value)} placeholder="e.g. Tulum, Mexico" />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                    <label style={labelStyle}>Start Date</label>
                    <input style={inputStyle} type="date" value={form.startDate} onChange={e => set('startDate', e.target.value)} />
                </div>
                <div>
                    <label style={labelStyle}>End Date</label>
                    <input style={inputStyle} type="date" value={form.endDate} onChange={e => set('endDate', e.target.value)} />
                </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                    <label style={labelStyle}>Price ($)</label>
                    <input style={inputStyle} type="number" value={form.price} onChange={e => set('price', e.target.value)} placeholder="3200" />
                </div>
                <div>
                    <label style={labelStyle}>Capacity</label>
                    <input style={inputStyle} type="number" value={form.capacity} onChange={e => set('capacity', e.target.value)} placeholder="24" />
                </div>
            </div>
            <div>
                <label style={labelStyle}>Venue Type</label>
                <select style={{ ...inputStyle, background: '#fff' }} value={form.venueType} onChange={e => set('venueType', e.target.value)}>
                    {VENUE_TYPES.map(v => <option key={v} value={v}>{v}</option>)}
                </select>
            </div>
            <div>
                <label style={labelStyle}>Theme Tags (comma-separated)</label>
                <input style={inputStyle} value={form.theme} onChange={e => set('theme', e.target.value)} placeholder="Yoga, Breathwork, Meditation" />
            </div>
            <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
                <button
                    onClick={onSaveDraft}
                    style={{
                        flex: 1,
                        padding: '12px 0',
                        fontSize: 14,
                        fontWeight: 600,
                        border: `2px solid ${colors.primary}`,
                        borderRadius: 8,
                        background: '#fff',
                        color: colors.primary,
                        cursor: 'pointer',
                    }}
                >
                    Save as Draft
                </button>
                <button
                    onClick={onPublish}
                    style={{
                        flex: 1,
                        padding: '12px 0',
                        fontSize: 14,
                        fontWeight: 600,
                        border: 'none',
                        borderRadius: 8,
                        background: colors.primary,
                        color: '#fff',
                        cursor: 'pointer',
                    }}
                >
                    Publish
                </button>
            </div>
        </div>
    )
}

// ─── Create Drawer ───────────────────────────────────────────────────────────

function CreateDrawer({ onClose, onSave }: {
    onClose: () => void
    onSave: (retreat: HostRetreat) => void
}) {
    const [form, setForm] = useState<RetreatFormData>(emptyForm)

    const handleSave = (status: HostRetreat['status']) => {
        if (!form.title.trim()) return
        onSave(formToRetreat(form, status))
        onClose()
    }

    return (
        <>
            <Overlay onClick={onClose} />
            <div style={{
                position: 'fixed',
                top: 0,
                right: 0,
                width: 480,
                height: '100%',
                background: '#fff',
                zIndex: 200,
                boxShadow: '-8px 0 32px rgba(0,0,0,0.15)',
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden',
            }}>
                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 24px', borderBottom: `1px solid ${colors.border}` }}>
                    <h2 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: colors.text }}>Create New Retreat</h2>
                    <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: 22, cursor: 'pointer', color: colors.textSecondary, padding: '4px 8px', lineHeight: 1 }}>&times;</button>
                </div>
                {/* Body */}
                <div style={{ flex: 1, overflow: 'auto', padding: 24 }}>
                    <RetreatForm
                        form={form}
                        onChange={setForm}
                        onSaveDraft={() => handleSave('draft')}
                        onPublish={() => handleSave('published')}
                    />
                </div>
            </div>
        </>
    )
}

// ─── Detail Drawer ───────────────────────────────────────────────────────────

function DetailDrawer({ retreat, onClose, onUpdate, onDuplicate, onArchive }: {
    retreat: HostRetreat
    onClose: () => void
    onUpdate: (r: HostRetreat) => void
    onDuplicate: (r: HostRetreat) => void
    onArchive: (id: string) => void
}) {
    const [editing, setEditing] = useState(false)
    const [form, setForm] = useState<RetreatFormData>(formFromRetreat(retreat))

    const handleSave = (status: HostRetreat['status']) => {
        onUpdate(formToRetreat(form, status, retreat))
        setEditing(false)
    }

    const pct = Math.min(Math.round((retreat.booked / retreat.capacity) * 100), 100)
    const costPerGuest = retreat.booked > 0 ? retreat.revenue / retreat.booked : 0

    return (
        <>
            <Overlay onClick={onClose} />
            <div style={{
                position: 'fixed',
                top: 0,
                right: 0,
                width: 480,
                height: '100%',
                background: '#fff',
                zIndex: 200,
                boxShadow: '-8px 0 32px rgba(0,0,0,0.15)',
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden',
            }}>
                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 24px', borderBottom: `1px solid ${colors.border}` }}>
                    <h2 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: colors.text }}>{editing ? 'Edit Retreat' : 'Retreat Details'}</h2>
                    <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: 22, cursor: 'pointer', color: colors.textSecondary, padding: '4px 8px', lineHeight: 1 }}>&times;</button>
                </div>

                {/* Body */}
                <div style={{ flex: 1, overflow: 'auto', padding: 24 }}>
                    {editing ? (
                        <RetreatForm
                            form={form}
                            onChange={setForm}
                            onSaveDraft={() => handleSave(retreat.status === 'completed' ? 'draft' : retreat.status)}
                            onPublish={() => handleSave('published')}
                        />
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                            {/* Image */}
                            <div style={{
                                width: '100%',
                                height: 200,
                                borderRadius: 12,
                                background: colors.border,
                                backgroundImage: `url(${retreat.image})`,
                                backgroundSize: 'cover',
                                backgroundPosition: 'center',
                            }} />

                            {/* Title & Location */}
                            <div>
                                <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: colors.text }}>{retreat.title}</h3>
                                <p style={{ margin: '4px 0 0', fontSize: 14, color: colors.textSecondary }}>{retreat.location}</p>
                            </div>

                            {/* Detail grid */}
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                                {[
                                    { label: 'Dates', value: formatDateRange(retreat.dates[0], retreat.dates[1]) },
                                    { label: 'Duration', value: `${retreat.duration} days` },
                                    { label: 'Price', value: currency.format(retreat.price) },
                                    { label: 'Venue', value: retreat.venueType },
                                    { label: 'Guide', value: retreat.guide || '—' },
                                    { label: 'Venue Name', value: retreat.venue || '—' },
                                ].map(d => (
                                    <div key={d.label}>
                                        <div style={{ fontSize: 11, color: colors.textSecondary, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 2 }}>{d.label}</div>
                                        <div style={{ fontSize: 14, fontWeight: 600, color: colors.text }}>{d.value}</div>
                                    </div>
                                ))}
                            </div>

                            {/* Tags */}
                            {retreat.theme.length > 0 && (
                                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                                    {retreat.theme.map(t => (
                                        <span key={t} style={{
                                            padding: '4px 10px',
                                            fontSize: 12,
                                            borderRadius: 999,
                                            background: colors.surface,
                                            border: `1px solid ${colors.border}`,
                                            color: colors.textSecondary,
                                        }}>{t}</span>
                                    ))}
                                </div>
                            )}

                            {/* Status */}
                            <div>
                                <div style={{ fontSize: 11, color: colors.textSecondary, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 6 }}>Status</div>
                                <StatusBadge status={retreat.status} />
                            </div>

                            {/* Fill Rate (large) */}
                            <div>
                                <div style={{ fontSize: 11, color: colors.textSecondary, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 6 }}>Fill Rate</div>
                                <FillBar booked={retreat.booked} capacity={retreat.capacity} large />
                            </div>

                            {/* Revenue Breakdown */}
                            <div style={{ background: colors.surface, borderRadius: 12, padding: 16 }}>
                                <div style={{ fontSize: 11, color: colors.textSecondary, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 10 }}>Revenue Breakdown</div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                        <span style={{ fontSize: 13, color: colors.textSecondary }}>Total Revenue</span>
                                        <span style={{ fontSize: 14, fontWeight: 700, color: colors.text }}>{currency.format(retreat.revenue)}</span>
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                        <span style={{ fontSize: 13, color: colors.textSecondary }}>Per Guest</span>
                                        <span style={{ fontSize: 14, fontWeight: 600, color: colors.text }}>{currency.format(costPerGuest)}</span>
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                        <span style={{ fontSize: 13, color: colors.textSecondary }}>Fill %</span>
                                        <span style={{ fontSize: 14, fontWeight: 600, color: pct >= 90 ? colors.success : colors.primary }}>{pct}%</span>
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                        <span style={{ fontSize: 13, color: colors.textSecondary }}>Potential (at full)</span>
                                        <span style={{ fontSize: 14, fontWeight: 600, color: colors.textSecondary }}>{currency.format(retreat.price * retreat.capacity)}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div style={{ display: 'flex', gap: 10 }}>
                                <button
                                    onClick={() => { setForm(formFromRetreat(retreat)); setEditing(true) }}
                                    style={{
                                        flex: 1,
                                        padding: '10px 0',
                                        fontSize: 13,
                                        fontWeight: 600,
                                        border: `2px solid ${colors.primary}`,
                                        borderRadius: 8,
                                        background: '#fff',
                                        color: colors.primary,
                                        cursor: 'pointer',
                                    }}
                                >
                                    Edit
                                </button>
                                <button
                                    onClick={() => { onDuplicate(retreat); onClose() }}
                                    style={{
                                        flex: 1,
                                        padding: '10px 0',
                                        fontSize: 13,
                                        fontWeight: 600,
                                        border: `2px solid ${colors.gold}`,
                                        borderRadius: 8,
                                        background: '#fff',
                                        color: '#b8941f',
                                        cursor: 'pointer',
                                    }}
                                >
                                    Duplicate
                                </button>
                                <button
                                    onClick={() => { onArchive(retreat.id); onClose() }}
                                    style={{
                                        flex: 1,
                                        padding: '10px 0',
                                        fontSize: 13,
                                        fontWeight: 600,
                                        border: `2px solid ${colors.border}`,
                                        borderRadius: 8,
                                        background: '#fff',
                                        color: colors.textSecondary,
                                        cursor: 'pointer',
                                    }}
                                >
                                    Archive
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </>
    )
}

// ─── Sort Arrow ──────────────────────────────────────────────────────────────

function SortArrow({ active, dir }: { active: boolean; dir: SortDir }) {
    if (!active) return <span style={{ marginLeft: 4, opacity: 0.3, fontSize: 10 }}>&#9650;&#9660;</span>
    return <span style={{ marginLeft: 4, fontSize: 10, color: colors.primary }}>{dir === 'asc' ? '\u25B2' : '\u25BC'}</span>
}

// ─── Main Component ──────────────────────────────────────────────────────────

export default function HostRetreats() {
    const navigate = useNavigate()
    const [retreats, setRetreats] = useState<HostRetreat[]>(() => [...MOCK_HOST_RETREATS])
    const [filterTab, setFilterTab] = useState<'all' | HostRetreat['status']>('all')
    const [search, setSearch] = useState('')
    const [showCreate, setShowCreate] = useState(false)
    const [detailId, setDetailId] = useState<string | null>(null)
    const [statusDropdownId, setStatusDropdownId] = useState<string | null>(null)
    const [sortKey, setSortKey] = useState<SortKey | null>(null)
    const [sortDir, setSortDir] = useState<SortDir>('asc')

    // ── Sort toggle ──
    const handleSort = useCallback((key: SortKey) => {
        if (sortKey === key) {
            setSortDir(d => d === 'asc' ? 'desc' : 'asc')
        } else {
            setSortKey(key)
            setSortDir('asc')
        }
    }, [sortKey])

    // ── Counts per status ──
    const statusCounts = useMemo(() => {
        const counts: Record<string, number> = { all: retreats.length }
        ALL_STATUSES.forEach(s => { counts[s] = 0 })
        retreats.forEach(r => { counts[r.status]++ })
        return counts
    }, [retreats])

    // ── Filtered + sorted list ──
    const displayed = useMemo(() => {
        let list = retreats
        if (filterTab !== 'all') {
            list = list.filter(r => r.status === filterTab)
        }
        if (search.trim()) {
            const q = search.toLowerCase()
            list = list.filter(r =>
                r.title.toLowerCase().includes(q) || r.location.toLowerCase().includes(q)
            )
        }
        if (sortKey) {
            const dir = sortDir === 'asc' ? 1 : -1
            list = [...list].sort((a, b) => {
                switch (sortKey) {
                    case 'title': return dir * a.title.localeCompare(b.title)
                    case 'dates': return dir * (new Date(a.dates[0]).getTime() - new Date(b.dates[0]).getTime())
                    case 'fillRate': return dir * ((a.booked / a.capacity) - (b.booked / b.capacity))
                    case 'status': return dir * a.status.localeCompare(b.status)
                    case 'revenue': return dir * (a.revenue - b.revenue)
                    default: return 0
                }
            })
        }
        return list
    }, [retreats, filterTab, search, sortKey, sortDir])

    // ── Stats ──
    const stats = useMemo(() => {
        const total = retreats.length
        const active = retreats.filter(r => r.status === 'published' || r.status === 'filling').length
        const totalRevenue = retreats.reduce((sum, r) => sum + r.revenue, 0)
        return { total, active, totalRevenue }
    }, [retreats])

    // ── Handlers ──
    const addRetreat = useCallback((r: HostRetreat) => {
        setRetreats(prev => [r, ...prev])
    }, [])

    const updateRetreat = useCallback((updated: HostRetreat) => {
        setRetreats(prev => prev.map(r => r.id === updated.id ? updated : r))
    }, [])

    const duplicateRetreat = useCallback((r: HostRetreat) => {
        const copy: HostRetreat = {
            ...r,
            id: `hr-${Date.now()}`,
            title: `Copy of ${r.title}`,
            status: 'draft',
            booked: 0,
            revenue: 0,
        }
        setRetreats(prev => [copy, ...prev])
    }, [])

    const archiveRetreat = useCallback((id: string) => {
        setRetreats(prev => prev.map(r => r.id === id ? { ...r, status: 'completed' as const } : r))
    }, [])

    const changeStatus = useCallback((id: string, status: HostRetreat['status']) => {
        setRetreats(prev => prev.map(r => r.id === id ? { ...r, status } : r))
        setStatusDropdownId(null)
    }, [])

    const detailRetreat = detailId ? retreats.find(r => r.id === detailId) ?? null : null

    // ── Tab labels ──
    const tabs: { key: 'all' | HostRetreat['status']; label: string }[] = [
        { key: 'all', label: 'All' },
        { key: 'draft', label: 'Draft' },
        { key: 'published', label: 'Published' },
        { key: 'filling', label: 'Filling' },
        { key: 'full', label: 'Full' },
        { key: 'completed', label: 'Completed' },
    ]

    // ── Sortable header ──
    const headerCols: { key: SortKey; label: string }[] = [
        { key: 'title', label: 'Retreat' },
        { key: 'dates', label: 'Dates' },
        { key: 'fillRate', label: 'Fill Rate' },
        { key: 'status', label: 'Status' },
        { key: 'revenue', label: 'Revenue' },
    ]

    return (
        <div style={{ padding: '32px 40px', maxWidth: 1200, margin: '0 auto' }}>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
                <h1 style={{ fontSize: 28, fontWeight: 700, color: colors.text, margin: 0 }}>Your Retreats</h1>
                <button
                    onClick={() => navigate('/host/retreats/new')}
                    style={{
                        background: colors.primary,
                        color: '#fff',
                        border: 'none',
                        borderRadius: 8,
                        padding: '10px 22px',
                        fontSize: 14,
                        fontWeight: 600,
                        cursor: 'pointer',
                    }}
                >
                    Create New Retreat
                </button>
            </div>

            {/* Stats Row */}
            <div style={{ display: 'flex', gap: 16, marginBottom: 28 }}>
                {[
                    { label: 'Total Retreats', value: stats.total },
                    { label: 'Active', value: stats.active },
                    { label: 'Total Revenue', value: currency.format(stats.totalRevenue) },
                ].map(s => (
                    <div key={s.label} style={{
                        flex: 1,
                        background: '#fff',
                        border: `1px solid ${colors.border}`,
                        borderLeft: `4px solid ${colors.primary}`,
                        borderRadius: 12,
                        padding: '16px 20px',
                    }}>
                        <div style={{ fontSize: 12, color: colors.textSecondary, marginBottom: 4 }}>{s.label}</div>
                        <div style={{ fontSize: 24, fontWeight: 700, color: colors.text }}>{s.value}</div>
                    </div>
                ))}
            </div>

            {/* Filter Tabs */}
            <div style={{ display: 'flex', gap: 0, borderBottom: `1px solid ${colors.border}`, marginBottom: 16 }}>
                {tabs.map(tab => {
                    const active = filterTab === tab.key
                    return (
                        <button
                            key={tab.key}
                            onClick={() => setFilterTab(tab.key)}
                            style={{
                                background: 'none',
                                border: 'none',
                                borderBottom: active ? `3px solid ${colors.primary}` : '3px solid transparent',
                                padding: '10px 20px',
                                fontSize: 13,
                                fontWeight: active ? 700 : 500,
                                color: active ? colors.primary : colors.textSecondary,
                                cursor: 'pointer',
                                transition: 'all 0.15s ease',
                            }}
                        >
                            {tab.label}
                            <span style={{
                                marginLeft: 6,
                                fontSize: 11,
                                background: active ? colors.primary : colors.border,
                                color: active ? '#fff' : colors.textSecondary,
                                borderRadius: 999,
                                padding: '1px 7px',
                                fontWeight: 600,
                            }}>
                                {statusCounts[tab.key]}
                            </span>
                        </button>
                    )
                })}
            </div>

            {/* Search */}
            <div style={{ marginBottom: 16, position: 'relative' }}>
                <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', fontSize: 16, color: colors.textSecondary, pointerEvents: 'none' }}>
                    {'\u2315'}
                </span>
                <input
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    placeholder="Search retreats by title or location..."
                    style={{
                        width: '100%',
                        padding: '10px 14px 10px 38px',
                        fontSize: 14,
                        border: `1px solid ${colors.border}`,
                        borderRadius: 24,
                        outline: 'none',
                        color: colors.text,
                        boxSizing: 'border-box',
                        transition: 'border-color 0.15s ease',
                    }}
                    onFocus={e => (e.currentTarget.style.borderColor = colors.primary)}
                    onBlur={e => (e.currentTarget.style.borderColor = colors.border)}
                />
            </div>

            {/* Retreat Table */}
            <div style={{
                background: '#fff',
                border: `1px solid ${colors.border}`,
                borderRadius: 12,
                overflow: 'hidden',
            }}>
                {/* Table Header */}
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: '2fr 1fr 1.2fr 1fr 0.8fr 0.8fr',
                    padding: '12px 20px',
                    background: colors.surface,
                    borderBottom: `1px solid ${colors.border}`,
                    fontSize: 12,
                    fontWeight: 600,
                    color: colors.textSecondary,
                    textTransform: 'uppercase',
                    letterSpacing: 0.5,
                }}>
                    {headerCols.map(col => (
                        <div
                            key={col.key}
                            onClick={() => handleSort(col.key)}
                            style={{ cursor: 'pointer', userSelect: 'none', display: 'flex', alignItems: 'center' }}
                        >
                            {col.label}
                            <SortArrow active={sortKey === col.key} dir={sortDir} />
                        </div>
                    ))}
                    <div style={{ textAlign: 'right' }}>Actions</div>
                </div>

                {/* Rows */}
                {displayed.length === 0 && (
                    <div style={{ padding: '40px 20px', textAlign: 'center', color: colors.textSecondary, fontSize: 14 }}>
                        No retreats found.
                    </div>
                )}
                {displayed.map(retreat => (
                    <div
                        key={retreat.id}
                        onClick={() => setDetailId(retreat.id)}
                        style={{
                            display: 'grid',
                            gridTemplateColumns: '2fr 1fr 1.2fr 1fr 0.8fr 0.8fr',
                            padding: '14px 20px',
                            borderBottom: `1px solid ${colors.border}`,
                            alignItems: 'center',
                            cursor: 'pointer',
                            transition: 'background 0.15s ease',
                            opacity: retreat.status === 'completed' ? 0.55 : 1,
                        }}
                        onMouseEnter={e => (e.currentTarget.style.background = colors.surface)}
                        onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                    >
                        {/* Title + Location + Image */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                            <div style={{
                                width: 48,
                                height: 48,
                                borderRadius: '50%',
                                background: colors.border,
                                backgroundImage: `url(${retreat.image})`,
                                backgroundSize: 'cover',
                                backgroundPosition: 'center',
                                flexShrink: 0,
                            }} />
                            <div>
                                <div style={{ fontSize: 14, fontWeight: 600, color: colors.text }}>{retreat.title}</div>
                                <div style={{ fontSize: 12, color: colors.textSecondary }}>{retreat.location}</div>
                            </div>
                        </div>

                        {/* Dates */}
                        <div style={{ fontSize: 13, color: colors.text }}>
                            {formatDateRange(retreat.dates[0], retreat.dates[1])}
                            <div style={{ fontSize: 11, color: colors.textSecondary }}>{retreat.duration} days</div>
                        </div>

                        {/* Fill Rate */}
                        <FillBar booked={retreat.booked} capacity={retreat.capacity} />

                        {/* Status — clickable with dropdown */}
                        <div style={{ position: 'relative' }} onClick={e => e.stopPropagation()}>
                            <StatusBadge
                                status={retreat.status}
                                onClick={(e) => {
                                    e.stopPropagation()
                                    setStatusDropdownId(prev => prev === retreat.id ? null : retreat.id)
                                }}
                            />
                            {statusDropdownId === retreat.id && (
                                <StatusDropdown
                                    current={retreat.status}
                                    onSelect={(s) => changeStatus(retreat.id, s)}
                                />
                            )}
                        </div>

                        {/* Revenue */}
                        <div style={{ fontSize: 14, fontWeight: 600, color: colors.text }}>
                            {currency.format(retreat.revenue)}
                        </div>

                        {/* Actions */}
                        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }} onClick={e => e.stopPropagation()}>
                            <button
                                onClick={() => { setDetailId(retreat.id) }}
                                style={{
                                    background: 'none',
                                    border: 'none',
                                    color: colors.primary,
                                    fontSize: 13,
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                    padding: '4px 8px',
                                }}
                            >
                                Edit
                            </button>
                            <button
                                onClick={() => duplicateRetreat(retreat)}
                                style={{
                                    background: 'none',
                                    border: 'none',
                                    color: colors.textSecondary,
                                    fontSize: 13,
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                    padding: '4px 8px',
                                }}
                            >
                                Duplicate
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {/* ── Drawers ── */}
            {showCreate && (
                <CreateDrawer
                    onClose={() => setShowCreate(false)}
                    onSave={addRetreat}
                />
            )}
            {detailRetreat && (
                <DetailDrawer
                    retreat={detailRetreat}
                    onClose={() => setDetailId(null)}
                    onUpdate={(r) => { updateRetreat(r); setDetailId(null) }}
                    onDuplicate={duplicateRetreat}
                    onArchive={archiveRetreat}
                />
            )}
        </div>
    )
}
