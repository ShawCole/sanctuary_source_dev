import { useState, useMemo, useCallback } from 'react'
import { MOCK_LEADS, MOCK_HOST_RETREATS } from '../data/hostMocks'
import type { Lead } from '../data/hostMocks'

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

const intentColors: Record<Lead['intentScore'], string> = {
    hot: '#dc2626',
    warm: '#E07A5F',
    cold: '#3b82f6',
}

const stageColorMap: Record<Lead['stage'], string> = {
    new: '#3b82f6',
    contacted: '#d97706',
    qualified: '#059669',
    proposal: '#7c3aed',
    booked: '#15803d',
    lost: '#717171',
}

const stageColors: Record<Lead['stage'], { bg: string; text: string }> = {
    new: { bg: '#dbeafe', text: '#3b82f6' },
    contacted: { bg: '#fef3c7', text: '#d97706' },
    qualified: { bg: '#d1fae5', text: '#059669' },
    proposal: { bg: '#ede9fe', text: '#7c3aed' },
    booked: { bg: '#bbf7d0', text: '#15803d' },
    lost: { bg: '#e5e7eb', text: '#717171' },
}

const sourceLabels: Record<Lead['source'], string> = {
    intent_data: 'Intent Data',
    website: 'Website',
    referral: 'Referral',
    campaign: 'Campaign',
}

const sourceColors: Record<Lead['source'], string> = {
    intent_data: '#E07A5F',
    website: '#3b82f6',
    referral: '#81B29A',
    campaign: '#F2CC8F',
}

const STAGES: Lead['stage'][] = ['new', 'contacted', 'qualified', 'proposal', 'booked', 'lost']
const PIPELINE_STAGES: Lead['stage'][] = ['new', 'contacted', 'qualified', 'proposal', 'booked']
const TIMELINE_STAGES: Lead['stage'][] = ['new', 'contacted', 'qualified', 'proposal', 'booked']

const intentOrder: Record<Lead['intentScore'], number> = { hot: 0, warm: 1, cold: 2 }
const stageOrder: Record<Lead['stage'], number> = { new: 0, contacted: 1, qualified: 2, proposal: 3, booked: 4, lost: 5 }

const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })

type FilterType = 'all' | 'hot' | 'warm' | 'cold'
type SortKey = 'name' | 'intentScore' | 'stage' | 'value' | 'lastActivity'
type SortDir = 'asc' | 'desc'

const retreatMap = new Map(MOCK_HOST_RETREATS.map(r => [r.id, r]))

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function formatActivity(dateStr: string): string {
    const date = new Date(dateStr)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))
    if (diffDays === 0) return 'Today'
    if (diffDays === 1) return 'Yesterday'
    if (diffDays < 7) return `${diffDays}d ago`
    if (diffDays < 30) return `${Math.floor(diffDays / 7)}w ago`
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function formatDate(dateStr: string): string {
    return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' })
}

function intentExplanation(lead: Lead): string {
    const days = lead.intentScore === 'hot' ? 7 : lead.intentScore === 'warm' ? 14 : 30
    const verb = lead.intentScore === 'hot' ? 'Actively searching' : lead.intentScore === 'warm' ? 'Showing interest in' : 'Browsing content about'
    return `${verb} "${lead.intentTopic}" in the last ${days} days`
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function HostLeads() {
    const [leads, setLeads] = useState<Lead[]>(() => [...MOCK_LEADS])
    const [filter, setFilter] = useState<FilterType>('all')
    const [search, setSearch] = useState('')
    const [expandedId, setExpandedId] = useState<string | null>(null)
    const [stageDropdownId, setStageDropdownId] = useState<string | null>(null)
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
    const [sortKey, setSortKey] = useState<SortKey>('lastActivity')
    const [sortDir, setSortDir] = useState<SortDir>('desc')

    // --- Derived ---

    const filteredLeads = useMemo(() => {
        let list = leads
        if (filter !== 'all') list = list.filter(l => l.intentScore === filter)
        if (search.trim()) {
            const q = search.trim().toLowerCase()
            list = list.filter(l =>
                l.name.toLowerCase().includes(q) ||
                l.email.toLowerCase().includes(q) ||
                l.city.toLowerCase().includes(q) ||
                l.intentTopic.toLowerCase().includes(q)
            )
        }
        // sort
        const sorted = [...list].sort((a, b) => {
            let cmp = 0
            switch (sortKey) {
                case 'name': cmp = a.name.localeCompare(b.name); break
                case 'intentScore': cmp = intentOrder[a.intentScore] - intentOrder[b.intentScore]; break
                case 'stage': cmp = stageOrder[a.stage] - stageOrder[b.stage]; break
                case 'value': cmp = a.value - b.value; break
                case 'lastActivity': cmp = new Date(a.lastActivity).getTime() - new Date(b.lastActivity).getTime(); break
            }
            return sortDir === 'asc' ? cmp : -cmp
        })
        return sorted
    }, [leads, filter, search, sortKey, sortDir])

    const stats = useMemo(() => {
        return {
            total: leads.length,
            hot: leads.filter(l => l.intentScore === 'hot').length,
            qualified: leads.filter(l => l.stage === 'qualified' || l.stage === 'proposal' || l.stage === 'booked').length,
            pipelineValue: leads.reduce((sum, l) => sum + l.value, 0),
        }
    }, [leads])

    // Source breakdown for donut
    const sourceBreakdown = useMemo(() => {
        const counts: Record<Lead['source'], number> = { intent_data: 0, website: 0, referral: 0, campaign: 0 }
        leads.forEach(l => counts[l.source]++)
        const total = leads.length
        return (Object.keys(counts) as Lead['source'][]).map(src => ({
            source: src,
            count: counts[src],
            pct: total > 0 ? Math.round((counts[src] / total) * 100) : 0,
        }))
    }, [leads])

    // Pipeline stage counts
    const pipelineCounts = useMemo(() => {
        const counts: Record<Lead['stage'], number> = { new: 0, contacted: 0, qualified: 0, proposal: 0, booked: 0, lost: 0 }
        leads.forEach(l => counts[l.stage]++)
        return counts
    }, [leads])

    // --- Handlers ---

    const handleSort = useCallback((key: SortKey) => {
        setSortKey(prev => {
            if (prev === key) {
                setSortDir(d => d === 'asc' ? 'desc' : 'asc')
                return key
            }
            setSortDir(key === 'name' ? 'asc' : 'desc')
            return key
        })
    }, [])

    const handleStageChange = useCallback((leadId: string, newStage: Lead['stage']) => {
        setLeads(prev => prev.map(l => l.id === leadId ? { ...l, stage: newStage, lastActivity: new Date().toISOString() } : l))
        setStageDropdownId(null)
    }, [])

    const handleMarkLost = useCallback((leadId: string) => {
        handleStageChange(leadId, 'lost')
        setExpandedId(null)
    }, [handleStageChange])

    const handleMoveNext = useCallback((leadId: string) => {
        setLeads(prev => prev.map(l => {
            if (l.id !== leadId) return l
            const idx = PIPELINE_STAGES.indexOf(l.stage)
            if (idx < 0 || idx >= PIPELINE_STAGES.length - 1) return l
            return { ...l, stage: PIPELINE_STAGES[idx + 1], lastActivity: new Date().toISOString() }
        }))
    }, [])

    const toggleSelect = useCallback((id: string) => {
        setSelectedIds(prev => {
            const next = new Set(prev)
            if (next.has(id)) next.delete(id); else next.add(id)
            return next
        })
    }, [])

    const toggleSelectAll = useCallback(() => {
        const visibleIds = filteredLeads.map(l => l.id)
        setSelectedIds(prev => {
            const allSelected = visibleIds.every(id => prev.has(id))
            if (allSelected) return new Set()
            return new Set(visibleIds)
        })
    }, [filteredLeads])

    const handleBulkStage = useCallback((stage: Lead['stage']) => {
        setLeads(prev => prev.map(l => selectedIds.has(l.id) ? { ...l, stage, lastActivity: new Date().toISOString() } : l))
        setSelectedIds(new Set())
    }, [selectedIds])

    const handleBulkEmail = useCallback(() => {
        const emails = leads.filter(l => selectedIds.has(l.id)).map(l => l.email).join(',')
        window.location.href = `mailto:${emails}`
    }, [leads, selectedIds])

    const handleExportSelected = useCallback(() => {
        const selected = leads.filter(l => selectedIds.has(l.id))
        const csv = [
            ['Name', 'Email', 'Phone', 'City', 'State', 'Intent', 'Topic', 'Source', 'Stage', 'Value'].join(','),
            ...selected.map(l => [l.name, l.email, l.phone || '', l.city, l.state, l.intentScore, l.intentTopic, l.source, l.stage, l.value].join(','))
        ].join('\n')
        const blob = new Blob([csv], { type: 'text/csv' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url; a.download = 'leads-export.csv'; a.click()
        URL.revokeObjectURL(url)
    }, [leads, selectedIds])

    // --- Filter pills config ---
    const filters: { key: FilterType; label: string }[] = [
        { key: 'all', label: 'All' },
        { key: 'hot', label: 'Hot' },
        { key: 'warm', label: 'Warm' },
        { key: 'cold', label: 'Cold' },
    ]

    // --- Donut conic-gradient ---
    const donutGradient = useMemo(() => {
        let cumulative = 0
        const stops: string[] = []
        sourceBreakdown.forEach(s => {
            const start = cumulative
            cumulative += s.pct
            stops.push(`${sourceColors[s.source]} ${start}% ${cumulative}%`)
        })
        return `conic-gradient(${stops.join(', ')})`
    }, [sourceBreakdown])

    // --- Sort indicator ---
    const sortArrow = (key: SortKey) => {
        if (sortKey !== key) return ' \u2195'
        return sortDir === 'asc' ? ' \u2191' : ' \u2193'
    }

    // --- Render ---
    return (
        <div style={{ padding: '32px 40px', maxWidth: 1200, margin: '0 auto' }}>
            {/* Header */}
            <div style={{ marginBottom: 6 }}>
                <h1 style={{ fontSize: 28, fontWeight: 700, color: colors.text, margin: 0 }}>Lead Pipeline</h1>
                <p style={{ fontSize: 13, color: colors.textSecondary, margin: '6px 0 0 0', fontStyle: 'italic' }}>
                    This is the data advantage — these leads come from intent data, people actively searching for retreats like yours.
                </p>
            </div>

            {/* Pipeline Visualization */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 0, margin: '20px 0 16px', overflow: 'hidden', borderRadius: 10 }}>
                {PIPELINE_STAGES.map((stage, i) => {
                    const count = pipelineCounts[stage]
                    const total = leads.filter(l => l.stage !== 'lost').length || 1
                    const widthPct = Math.max(12, (count / total) * 100)
                    return (
                        <div key={stage} style={{
                            flex: `0 0 ${widthPct}%`,
                            minWidth: 80,
                            background: stageColorMap[stage],
                            color: '#fff',
                            padding: '10px 14px',
                            textAlign: 'center',
                            position: 'relative',
                            fontSize: 13,
                            fontWeight: 600,
                            textTransform: 'capitalize',
                            borderRight: i < PIPELINE_STAGES.length - 1 ? '2px solid rgba(255,255,255,0.3)' : 'none',
                        }}>
                            {stage} ({count})
                        </div>
                    )
                })}
                {pipelineCounts.lost > 0 && (
                    <div style={{
                        marginLeft: 12,
                        background: stageColorMap.lost,
                        color: '#fff',
                        padding: '10px 14px',
                        borderRadius: 8,
                        fontSize: 13,
                        fontWeight: 600,
                        whiteSpace: 'nowrap',
                    }}>
                        Lost ({pipelineCounts.lost})
                    </div>
                )}
            </div>

            {/* Source Donut + Filter Pills + Search */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 24, margin: '16px 0 24px', flexWrap: 'wrap' }}>
                {/* Source Donut */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
                    <div style={{
                        width: 52,
                        height: 52,
                        borderRadius: '50%',
                        background: donutGradient,
                        position: 'relative',
                    }}>
                        <div style={{
                            position: 'absolute',
                            top: '50%', left: '50%',
                            transform: 'translate(-50%, -50%)',
                            width: 28, height: 28,
                            borderRadius: '50%',
                            background: '#fff',
                        }} />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        {sourceBreakdown.filter(s => s.count > 0).map(s => (
                            <div key={s.source} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: colors.textSecondary }}>
                                <span style={{ width: 8, height: 8, borderRadius: '50%', background: sourceColors[s.source], flexShrink: 0 }} />
                                {sourceLabels[s.source]} {s.pct}%
                            </div>
                        ))}
                    </div>
                </div>

                {/* Filter Pills */}
                <div style={{ display: 'flex', gap: 8 }}>
                    {filters.map(f => {
                        const active = filter === f.key
                        const dotColor = f.key === 'all' ? undefined : intentColors[f.key as Lead['intentScore']]
                        return (
                            <button
                                key={f.key}
                                onClick={() => setFilter(f.key)}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 6,
                                    padding: '6px 16px',
                                    borderRadius: 999,
                                    border: `1px solid ${active ? colors.primary : colors.border}`,
                                    background: active ? colors.primary : '#fff',
                                    color: active ? '#fff' : colors.text,
                                    fontSize: 13,
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                    transition: 'all 0.15s ease',
                                }}
                            >
                                {dotColor && (
                                    <span style={{
                                        width: 8,
                                        height: 8,
                                        borderRadius: '50%',
                                        background: active ? '#fff' : dotColor,
                                        flexShrink: 0,
                                    }} />
                                )}
                                {f.label}
                            </button>
                        )
                    })}
                </div>

                {/* Search */}
                <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
                    <span style={{
                        position: 'absolute',
                        left: 12,
                        top: '50%',
                        transform: 'translateY(-50%)',
                        fontSize: 15,
                        color: colors.textSecondary,
                        pointerEvents: 'none',
                    }}>
                        &#x2315;
                    </span>
                    <input
                        type="text"
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        placeholder="Search by name, email, city, or topic..."
                        style={{
                            width: '100%',
                            padding: '8px 12px 8px 32px',
                            borderRadius: 999,
                            border: `1px solid ${colors.border}`,
                            fontSize: 13,
                            color: colors.text,
                            outline: 'none',
                            background: '#fff',
                            boxSizing: 'border-box',
                        }}
                        onFocus={e => e.currentTarget.style.borderColor = colors.primary}
                        onBlur={e => e.currentTarget.style.borderColor = colors.border}
                    />
                </div>
            </div>

            {/* Pipeline Stats */}
            <div style={{ display: 'flex', gap: 16, marginBottom: 28 }}>
                {[
                    { label: 'Total Leads', value: stats.total },
                    { label: 'Hot Leads', value: stats.hot, accent: '#dc2626' },
                    { label: 'Qualified', value: stats.qualified, accent: colors.success },
                    { label: 'Pipeline Value', value: currency.format(stats.pipelineValue) },
                ].map(s => (
                    <div key={s.label} style={{
                        flex: 1,
                        background: '#fff',
                        border: `1px solid ${colors.border}`,
                        borderLeft: `4px solid ${s.accent || colors.primary}`,
                        borderRadius: 12,
                        padding: '16px 20px',
                    }}>
                        <div style={{ fontSize: 12, color: colors.textSecondary, marginBottom: 4 }}>{s.label}</div>
                        <div style={{ fontSize: 24, fontWeight: 700, color: colors.text }}>{s.value}</div>
                    </div>
                ))}
            </div>

            {/* Lead Table */}
            <div style={{
                background: '#fff',
                border: `1px solid ${colors.border}`,
                borderRadius: 12,
                overflow: 'hidden',
                position: 'relative',
            }}>
                {/* Table Header */}
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: '40px 0.3fr 1.8fr 1fr 1.2fr 0.8fr 0.8fr 0.7fr 0.7fr',
                    padding: '12px 20px',
                    background: colors.surface,
                    borderBottom: `1px solid ${colors.border}`,
                    fontSize: 12,
                    fontWeight: 600,
                    color: colors.textSecondary,
                    textTransform: 'uppercase',
                    letterSpacing: 0.5,
                    alignItems: 'center',
                }}>
                    <div>
                        <input
                            type="checkbox"
                            checked={filteredLeads.length > 0 && filteredLeads.every(l => selectedIds.has(l.id))}
                            onChange={toggleSelectAll}
                            style={{ cursor: 'pointer', accentColor: colors.primary }}
                        />
                    </div>
                    <div></div>
                    <div onClick={() => handleSort('name')} style={{ cursor: 'pointer', userSelect: 'none' }}>
                        Name{sortArrow('name')}
                    </div>
                    <div>Location</div>
                    <div>Intent Topic</div>
                    <div>Source</div>
                    <div onClick={() => handleSort('stage')} style={{ cursor: 'pointer', userSelect: 'none' }}>
                        Stage{sortArrow('stage')}
                    </div>
                    <div onClick={() => handleSort('lastActivity')} style={{ cursor: 'pointer', userSelect: 'none' }}>
                        Activity{sortArrow('lastActivity')}
                    </div>
                    <div onClick={() => handleSort('value')} style={{ cursor: 'pointer', userSelect: 'none', textAlign: 'right' }}>
                        Value{sortArrow('value')}
                    </div>
                </div>

                {/* Rows */}
                {filteredLeads.map(lead => {
                    const isExpanded = expandedId === lead.id
                    const isSelected = selectedIds.has(lead.id)
                    const retreat = lead.retreatInterest ? retreatMap.get(lead.retreatInterest) : null

                    return (
                        <div key={lead.id}>
                            {/* Main Row */}
                            <div
                                style={{
                                    display: 'grid',
                                    gridTemplateColumns: '40px 0.3fr 1.8fr 1fr 1.2fr 0.8fr 0.8fr 0.7fr 0.7fr',
                                    padding: '12px 20px',
                                    borderBottom: isExpanded ? 'none' : `1px solid ${colors.border}`,
                                    alignItems: 'center',
                                    transition: 'background 0.15s ease',
                                    cursor: 'pointer',
                                    background: isExpanded ? colors.surface : isSelected ? '#fef7f5' : 'transparent',
                                }}
                                onMouseEnter={e => { if (!isExpanded && !isSelected) e.currentTarget.style.background = colors.surface }}
                                onMouseLeave={e => { if (!isExpanded && !isSelected) e.currentTarget.style.background = 'transparent' }}
                                onClick={(e) => {
                                    // Don't expand when clicking checkbox or stage badge
                                    if ((e.target as HTMLElement).closest('[data-no-expand]')) return
                                    setExpandedId(prev => prev === lead.id ? null : lead.id)
                                    setStageDropdownId(null)
                                }}
                            >
                                {/* Checkbox */}
                                <div data-no-expand="true" onClick={e => e.stopPropagation()}>
                                    <input
                                        type="checkbox"
                                        checked={isSelected}
                                        onChange={() => toggleSelect(lead.id)}
                                        style={{ cursor: 'pointer', accentColor: colors.primary }}
                                    />
                                </div>

                                {/* Intent Dot */}
                                <div>
                                    <span style={{
                                        display: 'inline-block',
                                        width: 10,
                                        height: 10,
                                        borderRadius: '50%',
                                        background: intentColors[lead.intentScore],
                                    }} />
                                </div>

                                {/* Name + Email */}
                                <div>
                                    <div style={{ fontSize: 14, fontWeight: 600, color: colors.text }}>{lead.name}</div>
                                    <div style={{ fontSize: 12, color: colors.textSecondary }}>{lead.email}</div>
                                </div>

                                {/* Location */}
                                <div style={{ fontSize: 13, color: colors.text }}>
                                    {lead.city}, {lead.state}
                                </div>

                                {/* Intent Topic */}
                                <div style={{ fontSize: 13, color: colors.text }}>{lead.intentTopic}</div>

                                {/* Source Badge */}
                                <div>
                                    <span style={{
                                        display: 'inline-block',
                                        padding: '2px 8px',
                                        borderRadius: 999,
                                        fontSize: 11,
                                        fontWeight: 600,
                                        background: colors.surface,
                                        color: colors.textSecondary,
                                        border: `1px solid ${colors.border}`,
                                    }}>
                                        {sourceLabels[lead.source]}
                                    </span>
                                </div>

                                {/* Stage Badge — clickable dropdown */}
                                <div style={{ position: 'relative' }} data-no-expand="true">
                                    <span
                                        onClick={(e) => {
                                            e.stopPropagation()
                                            setStageDropdownId(prev => prev === lead.id ? null : lead.id)
                                        }}
                                        style={{
                                            display: 'inline-block',
                                            padding: '2px 8px',
                                            borderRadius: 999,
                                            fontSize: 11,
                                            fontWeight: 600,
                                            background: stageColors[lead.stage].bg,
                                            color: stageColors[lead.stage].text,
                                            textTransform: 'capitalize',
                                            cursor: 'pointer',
                                            border: `1px solid transparent`,
                                            transition: 'border-color 0.15s',
                                        }}
                                        onMouseEnter={e => e.currentTarget.style.borderColor = stageColors[lead.stage].text}
                                        onMouseLeave={e => e.currentTarget.style.borderColor = 'transparent'}
                                    >
                                        {lead.stage} &#9662;
                                    </span>
                                    {stageDropdownId === lead.id && (
                                        <div style={{
                                            position: 'absolute',
                                            top: '100%',
                                            left: 0,
                                            marginTop: 4,
                                            background: '#fff',
                                            border: `1px solid ${colors.border}`,
                                            borderRadius: 8,
                                            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                                            zIndex: 100,
                                            minWidth: 120,
                                            overflow: 'hidden',
                                        }}>
                                            {STAGES.map(s => (
                                                <div
                                                    key={s}
                                                    onClick={(e) => {
                                                        e.stopPropagation()
                                                        handleStageChange(lead.id, s)
                                                    }}
                                                    style={{
                                                        padding: '8px 14px',
                                                        fontSize: 12,
                                                        fontWeight: lead.stage === s ? 700 : 500,
                                                        color: stageColors[s].text,
                                                        cursor: 'pointer',
                                                        background: lead.stage === s ? stageColors[s].bg : 'transparent',
                                                        textTransform: 'capitalize',
                                                        transition: 'background 0.1s',
                                                    }}
                                                    onMouseEnter={e => { if (lead.stage !== s) e.currentTarget.style.background = colors.surface }}
                                                    onMouseLeave={e => { if (lead.stage !== s) e.currentTarget.style.background = 'transparent' }}
                                                >
                                                    {s}
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                {/* Last Activity */}
                                <div style={{ fontSize: 12, color: colors.textSecondary }}>
                                    {formatActivity(lead.lastActivity)}
                                </div>

                                {/* Value */}
                                <div style={{ fontSize: 14, fontWeight: 600, color: colors.text, textAlign: 'right' }}>
                                    {currency.format(lead.value)}
                                </div>
                            </div>

                            {/* Expanded Detail Panel */}
                            {isExpanded && (
                                <div style={{
                                    padding: '20px 24px 20px 60px',
                                    background: colors.surface,
                                    borderBottom: `1px solid ${colors.border}`,
                                    position: 'relative',
                                }}>
                                    {/* Close button */}
                                    <button
                                        onClick={(e) => { e.stopPropagation(); setExpandedId(null) }}
                                        style={{
                                            position: 'absolute',
                                            top: 12,
                                            right: 16,
                                            background: 'none',
                                            border: 'none',
                                            fontSize: 18,
                                            color: colors.textSecondary,
                                            cursor: 'pointer',
                                            lineHeight: 1,
                                            padding: '2px 6px',
                                            borderRadius: 4,
                                        }}
                                        onMouseEnter={e => e.currentTarget.style.color = colors.text}
                                        onMouseLeave={e => e.currentTarget.style.color = colors.textSecondary}
                                    >
                                        &#x2715;
                                    </button>

                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                                        {/* Left Column */}
                                        <div>
                                            {/* Contact Info */}
                                            <div style={{ marginBottom: 16 }}>
                                                <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: colors.textSecondary, letterSpacing: 0.5, marginBottom: 6 }}>Contact</div>
                                                <div style={{ fontSize: 14, fontWeight: 600, color: colors.text }}>{lead.name}</div>
                                                <div style={{ fontSize: 13, color: colors.textSecondary }}>{lead.email}</div>
                                                {lead.phone && <div style={{ fontSize: 13, color: colors.textSecondary }}>{lead.phone}</div>}
                                                <div style={{ fontSize: 13, color: colors.textSecondary }}>{lead.city}, {lead.state}</div>
                                            </div>

                                            {/* Intent */}
                                            <div style={{ marginBottom: 16 }}>
                                                <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: colors.textSecondary, letterSpacing: 0.5, marginBottom: 6 }}>Intent Signal</div>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                                                    <span style={{
                                                        display: 'inline-block',
                                                        width: 10, height: 10,
                                                        borderRadius: '50%',
                                                        background: intentColors[lead.intentScore],
                                                    }} />
                                                    <span style={{ fontSize: 13, fontWeight: 600, color: colors.text, textTransform: 'capitalize' }}>
                                                        {lead.intentScore} — {lead.intentTopic}
                                                    </span>
                                                </div>
                                                <div style={{ fontSize: 12, color: colors.textSecondary, fontStyle: 'italic' }}>
                                                    {intentExplanation(lead)}
                                                </div>
                                            </div>

                                            {/* Source */}
                                            <div style={{ marginBottom: 16 }}>
                                                <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: colors.textSecondary, letterSpacing: 0.5, marginBottom: 6 }}>Source</div>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                                    <span style={{ width: 8, height: 8, borderRadius: '50%', background: sourceColors[lead.source] }} />
                                                    <span style={{ fontSize: 13, color: colors.text }}>{sourceLabels[lead.source]}</span>
                                                </div>
                                            </div>

                                            {/* Retreat Interest */}
                                            {retreat && (
                                                <div>
                                                    <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: colors.textSecondary, letterSpacing: 0.5, marginBottom: 6 }}>Retreat Interest</div>
                                                    <div style={{ fontSize: 13, fontWeight: 600, color: colors.primary }}>{retreat.title}</div>
                                                    <div style={{ fontSize: 12, color: colors.textSecondary }}>{retreat.location} &middot; {currency.format(retreat.price)}</div>
                                                </div>
                                            )}
                                        </div>

                                        {/* Right Column */}
                                        <div>
                                            {/* Timeline */}
                                            <div style={{ marginBottom: 20 }}>
                                                <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: colors.textSecondary, letterSpacing: 0.5, marginBottom: 10 }}>Pipeline Timeline</div>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 0 }}>
                                                    {TIMELINE_STAGES.map((stage, i) => {
                                                        const currentIdx = lead.stage === 'lost' ? -1 : TIMELINE_STAGES.indexOf(lead.stage)
                                                        const isActive = i <= currentIdx
                                                        const isCurrent = i === currentIdx
                                                        return (
                                                            <div key={stage} style={{ display: 'flex', alignItems: 'center' }}>
                                                                <div style={{
                                                                    display: 'flex',
                                                                    flexDirection: 'column',
                                                                    alignItems: 'center',
                                                                    gap: 4,
                                                                }}>
                                                                    <div style={{
                                                                        width: isCurrent ? 22 : 16,
                                                                        height: isCurrent ? 22 : 16,
                                                                        borderRadius: '50%',
                                                                        background: isActive ? stageColorMap[stage] : colors.border,
                                                                        border: isCurrent ? `3px solid ${stageColorMap[stage]}` : 'none',
                                                                        boxShadow: isCurrent ? `0 0 0 3px ${stageColorMap[stage]}33` : 'none',
                                                                        transition: 'all 0.2s',
                                                                    }} />
                                                                    <span style={{
                                                                        fontSize: 10,
                                                                        fontWeight: isCurrent ? 700 : 500,
                                                                        color: isActive ? stageColorMap[stage] : colors.textSecondary,
                                                                        textTransform: 'capitalize',
                                                                        whiteSpace: 'nowrap',
                                                                    }}>
                                                                        {stage}
                                                                    </span>
                                                                </div>
                                                                {i < TIMELINE_STAGES.length - 1 && (
                                                                    <div style={{
                                                                        width: 28,
                                                                        height: 2,
                                                                        background: i < currentIdx ? stageColorMap[TIMELINE_STAGES[i + 1]] : colors.border,
                                                                        marginBottom: 18,
                                                                        marginLeft: 2,
                                                                        marginRight: 2,
                                                                    }} />
                                                                )}
                                                            </div>
                                                        )
                                                    })}
                                                </div>
                                                {lead.stage === 'lost' && (
                                                    <div style={{ marginTop: 6, fontSize: 12, color: stageColorMap.lost, fontWeight: 600 }}>
                                                        Marked as Lost
                                                    </div>
                                                )}
                                            </div>

                                            {/* Activity */}
                                            <div style={{ marginBottom: 20 }}>
                                                <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: colors.textSecondary, letterSpacing: 0.5, marginBottom: 6 }}>Last Activity</div>
                                                <div style={{ fontSize: 13, color: colors.text }}>{formatDate(lead.lastActivity)}</div>
                                            </div>

                                            {/* Value */}
                                            <div style={{ marginBottom: 20 }}>
                                                <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: colors.textSecondary, letterSpacing: 0.5, marginBottom: 6 }}>Deal Value</div>
                                                <div style={{ fontSize: 20, fontWeight: 700, color: colors.text }}>{currency.format(lead.value)}</div>
                                            </div>

                                            {/* Quick Actions */}
                                            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                                                <a
                                                    href={`mailto:${lead.email}`}
                                                    onClick={e => e.stopPropagation()}
                                                    style={{
                                                        display: 'inline-flex',
                                                        alignItems: 'center',
                                                        gap: 6,
                                                        padding: '8px 16px',
                                                        borderRadius: 8,
                                                        background: colors.primary,
                                                        color: '#fff',
                                                        fontSize: 13,
                                                        fontWeight: 600,
                                                        textDecoration: 'none',
                                                        cursor: 'pointer',
                                                        border: 'none',
                                                    }}
                                                >
                                                    Send Email
                                                </a>
                                                {lead.stage !== 'booked' && lead.stage !== 'lost' && (
                                                    <button
                                                        onClick={(e) => { e.stopPropagation(); handleMoveNext(lead.id) }}
                                                        style={{
                                                            display: 'inline-flex',
                                                            alignItems: 'center',
                                                            gap: 6,
                                                            padding: '8px 16px',
                                                            borderRadius: 8,
                                                            background: colors.success,
                                                            color: '#fff',
                                                            fontSize: 13,
                                                            fontWeight: 600,
                                                            cursor: 'pointer',
                                                            border: 'none',
                                                        }}
                                                    >
                                                        Move to Next Stage
                                                    </button>
                                                )}
                                                {lead.stage !== 'lost' && (
                                                    <button
                                                        onClick={(e) => { e.stopPropagation(); handleMarkLost(lead.id) }}
                                                        style={{
                                                            display: 'inline-flex',
                                                            alignItems: 'center',
                                                            gap: 6,
                                                            padding: '8px 16px',
                                                            borderRadius: 8,
                                                            background: 'transparent',
                                                            color: colors.textSecondary,
                                                            fontSize: 13,
                                                            fontWeight: 600,
                                                            cursor: 'pointer',
                                                            border: `1px solid ${colors.border}`,
                                                        }}
                                                        onMouseEnter={e => { e.currentTarget.style.borderColor = '#dc2626'; e.currentTarget.style.color = '#dc2626' }}
                                                        onMouseLeave={e => { e.currentTarget.style.borderColor = colors.border; e.currentTarget.style.color = colors.textSecondary }}
                                                    >
                                                        Mark as Lost
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    )
                })}

                {filteredLeads.length === 0 && (
                    <div style={{ padding: '40px 20px', textAlign: 'center', color: colors.textSecondary, fontSize: 14 }}>
                        No leads matching this filter.
                    </div>
                )}
            </div>

            {/* Bulk Action Bar */}
            {selectedIds.size > 0 && (
                <div style={{
                    position: 'fixed',
                    bottom: 24,
                    left: '50%',
                    transform: 'translateX(-50%)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    padding: '12px 24px',
                    background: colors.text,
                    color: '#fff',
                    borderRadius: 12,
                    boxShadow: '0 8px 24px rgba(0,0,0,0.25)',
                    zIndex: 200,
                    fontSize: 13,
                    fontWeight: 600,
                }}>
                    <span>{selectedIds.size} selected</span>
                    <div style={{ width: 1, height: 20, background: 'rgba(255,255,255,0.2)' }} />
                    <button
                        onClick={handleBulkEmail}
                        style={{
                            background: colors.primary,
                            color: '#fff',
                            border: 'none',
                            padding: '6px 14px',
                            borderRadius: 8,
                            fontSize: 13,
                            fontWeight: 600,
                            cursor: 'pointer',
                        }}
                    >
                        Email Selected ({selectedIds.size})
                    </button>
                    {/* Bulk Stage change — simple dropdown approach */}
                    <div style={{ position: 'relative' }}>
                        <select
                            defaultValue=""
                            onChange={e => {
                                if (e.target.value) {
                                    handleBulkStage(e.target.value as Lead['stage'])
                                    e.target.value = ''
                                }
                            }}
                            style={{
                                background: 'rgba(255,255,255,0.15)',
                                color: '#fff',
                                border: '1px solid rgba(255,255,255,0.3)',
                                padding: '6px 14px',
                                borderRadius: 8,
                                fontSize: 13,
                                fontWeight: 600,
                                cursor: 'pointer',
                                appearance: 'none',
                                WebkitAppearance: 'none',
                                paddingRight: 28,
                            }}
                        >
                            <option value="" disabled style={{ color: '#222' }}>Change Stage</option>
                            {STAGES.map(s => (
                                <option key={s} value={s} style={{ color: '#222', textTransform: 'capitalize' }}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                            ))}
                        </select>
                        <span style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', fontSize: 10 }}>&#9662;</span>
                    </div>
                    <button
                        onClick={handleExportSelected}
                        style={{
                            background: 'rgba(255,255,255,0.15)',
                            color: '#fff',
                            border: '1px solid rgba(255,255,255,0.3)',
                            padding: '6px 14px',
                            borderRadius: 8,
                            fontSize: 13,
                            fontWeight: 600,
                            cursor: 'pointer',
                        }}
                    >
                        Export Selected
                    </button>
                    <button
                        onClick={() => setSelectedIds(new Set())}
                        style={{
                            background: 'none',
                            border: 'none',
                            color: 'rgba(255,255,255,0.6)',
                            cursor: 'pointer',
                            fontSize: 16,
                            padding: '2px 6px',
                        }}
                        onMouseEnter={e => e.currentTarget.style.color = '#fff'}
                        onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.6)'}
                    >
                        &#x2715;
                    </button>
                </div>
            )}
        </div>
    )
}
