import { useState, useMemo } from 'react'
import { MOCK_CAMPAIGNS, MOCK_AUDIENCE_COHORTS, MOCK_HOST_RETREATS } from '../data/hostMocks'
import type { Campaign, AudienceCohort } from '../data/hostMocks'

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const PRIMARY = '#E07A5F'
const PRIMARY_HOVER = '#c9674f'
const GOLD = '#F2CC8F'
const SUCCESS = '#81B29A'
const TEXT = '#222222'
const TEXT_SECONDARY = '#717171'
const BORDER = '#ebebeb'
const SURFACE = '#f7f7f7'

const TYPE_COLORS: Record<Campaign['type'], { bg: string; text: string }> = {
    email: { bg: '#dbeafe', text: '#1e40af' },
    display: { bg: '#ede9fe', text: '#6d28d9' },
    meta: { bg: '#dbeafe', text: '#1e40af' },
    retargeting: { bg: '#ffedd5', text: '#c2410c' },
}

const STATUS_COLORS: Record<Campaign['status'], { bg: string; text: string }> = {
    draft: { bg: '#f3f4f6', text: '#6b7280' },
    active: { bg: '#dcfce7', text: '#15803d' },
    paused: { bg: '#fef9c3', text: '#a16207' },
    completed: { bg: '#dbeafe', text: '#1e40af' },
}

const CHANNEL_OPTIONS: { value: Campaign['type']; label: string; icon: string; description: string }[] = [
    { value: 'email', label: 'Email', icon: '\u2709', description: 'Direct inbox outreach to your audience with personalized messaging' },
    { value: 'display', label: 'Display Ads', icon: '\uD83D\uDCFA', description: 'Programmatic banner ads across premium websites and apps' },
    { value: 'meta', label: 'Meta (FB/IG)', icon: '\uD83D\uDCF1', description: 'Targeted ads on Facebook and Instagram feeds and stories' },
    { value: 'retargeting', label: 'Retargeting', icon: '\uD83C\uDFAF', description: 'Re-engage visitors who already showed interest in your retreats' },
]

const STATUS_FILTERS: { label: string; value: Campaign['status'] | 'all' }[] = [
    { label: 'All', value: 'all' },
    { label: 'Active', value: 'active' },
    { label: 'Paused', value: 'paused' },
    { label: 'Draft', value: 'draft' },
    { label: 'Completed', value: 'completed' },
]

const BUDGET_RANGES: Record<Campaign['type'], { min: number; max: number; suggested: number }> = {
    email: { min: 50, max: 1000, suggested: 250 },
    display: { min: 500, max: 10000, suggested: 3000 },
    meta: { min: 300, max: 8000, suggested: 2000 },
    retargeting: { min: 200, max: 5000, suggested: 1500 },
}

// Mock sparkline data per campaign (7 data points each)
const SPARKLINE_DATA: Record<string, number[]> = {
    'camp-001': [120, 340, 580, 920, 1400, 1890, 2410],
    'camp-002': [80, 210, 440, 620, 850, 1050, 1240],
    'camp-003': [50, 180, 350, 480, 580, 660, 720],
    'camp-004': [0, 0, 0, 0, 0, 0, 0],
}

// ---------------------------------------------------------------------------
// Utility
// ---------------------------------------------------------------------------

function getAvgRetreatPrice(): number {
    const prices = MOCK_HOST_RETREATS.map(r => r.price)
    return prices.reduce((a, b) => a + b, 0) / prices.length
}

function calcROI(campaign: Campaign): number | null {
    if (!campaign.conversions || !campaign.spend || campaign.spend === 0) return null
    const avgPrice = getAvgRetreatPrice()
    return ((campaign.conversions * avgPrice - campaign.spend) / campaign.spend) * 100
}

function todayStr(): string {
    return new Date().toISOString().split('T')[0]
}

function futureStr(days: number): string {
    const d = new Date()
    d.setDate(d.getDate() + days)
    return d.toISOString().split('T')[0]
}

// ---------------------------------------------------------------------------
// Small components
// ---------------------------------------------------------------------------

function Badge({ label, colors }: { label: string; colors: { bg: string; text: string } }) {
    return (
        <span
            style={{
                display: 'inline-block',
                padding: '3px 10px',
                borderRadius: 12,
                fontSize: 12,
                fontWeight: 600,
                backgroundColor: colors.bg,
                color: colors.text,
                textTransform: 'capitalize' as const,
            }}
        >
            {label}
        </span>
    )
}

function FunnelMetric({ label, value, isLast, rate }: { label: string; value?: number; isLast?: boolean; rate?: string }) {
    return (
        <div style={{ display: 'flex', alignItems: 'center', gap: 0 }}>
            <div style={{ textAlign: 'center' as const }}>
                <div style={{ fontSize: 18, fontWeight: 700, color: TEXT }}>
                    {value != null ? value.toLocaleString() : '\u2014'}
                </div>
                <div style={{ fontSize: 11, color: TEXT_SECONDARY, textTransform: 'uppercase' as const, letterSpacing: 0.5 }}>
                    {label}
                </div>
            </div>
            {!isLast && (
                <div style={{ margin: '0 12px', display: 'flex', flexDirection: 'column' as const, alignItems: 'center' }}>
                    <div style={{ color: BORDER, fontSize: 18 }}>&#10132;</div>
                    {rate && <div style={{ fontSize: 10, color: SUCCESS, fontWeight: 600 }}>{rate}</div>}
                </div>
            )}
        </div>
    )
}

function Sparkline({ data, width = 120, height = 32 }: { data: number[]; width?: number; height?: number }) {
    if (!data.length || data.every(v => v === 0)) return null
    const max = Math.max(...data)
    const min = Math.min(...data)
    const range = max - min || 1
    const step = width / (data.length - 1)
    const points = data.map((v, i) => {
        const x = i * step
        const y = height - ((v - min) / range) * (height - 4) - 2
        return `${x},${y}`
    }).join(' ')
    return (
        <svg width={width} height={height} style={{ display: 'block' }}>
            <polyline
                points={points}
                fill="none"
                stroke={PRIMARY}
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    )
}

function StepIndicator({ current, total }: { current: number; total: number }) {
    const labels = ['Audience', 'Channel', 'Configure', 'Review']
    return (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 32 }}>
            {Array.from({ length: total }, (_, i) => {
                const step = i + 1
                const isActive = step === current
                const isDone = step < current
                return (
                    <div key={step} style={{ display: 'flex', alignItems: 'center' }}>
                        <div style={{ display: 'flex', flexDirection: 'column' as const, alignItems: 'center' }}>
                            <div
                                style={{
                                    width: 36,
                                    height: 36,
                                    borderRadius: '50%',
                                    backgroundColor: isActive ? PRIMARY : isDone ? SUCCESS : '#e0e0e0',
                                    color: isActive || isDone ? '#ffffff' : TEXT_SECONDARY,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: 14,
                                    fontWeight: 700,
                                    transition: 'all 0.2s',
                                }}
                            >
                                {isDone ? '\u2713' : step}
                            </div>
                            <div style={{ fontSize: 11, fontWeight: 600, color: isActive ? TEXT : TEXT_SECONDARY, marginTop: 4 }}>
                                {labels[i]}
                            </div>
                        </div>
                        {step < total && (
                            <div
                                style={{
                                    width: 48,
                                    height: 2,
                                    backgroundColor: isDone ? SUCCESS : BORDER,
                                    margin: '0 6px',
                                    marginBottom: 18,
                                    transition: 'background-color 0.2s',
                                }}
                            />
                        )}
                    </div>
                )
            })}
        </div>
    )
}

// ---------------------------------------------------------------------------
// Wizard Steps
// ---------------------------------------------------------------------------

function WizardStep1({ cohorts, selected, onSelect }: { cohorts: AudienceCohort[]; selected: string | null; onSelect: (id: string) => void }) {
    return (
        <div>
            <h3 style={{ fontSize: 20, fontWeight: 700, color: TEXT, margin: '0 0 8px 0' }}>Select Audience Cohort</h3>
            <p style={{ fontSize: 14, color: TEXT_SECONDARY, marginBottom: 24 }}>Choose the intent audience to target with this campaign.</p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16 }}>
                {cohorts.map(c => {
                    const isSelected = selected === c.id
                    const trendIcon = c.trend === 'up' ? '\u2191' : c.trend === 'down' ? '\u2193' : '\u2192'
                    const trendColor = c.trend === 'up' ? SUCCESS : c.trend === 'down' ? '#ef4444' : TEXT_SECONDARY
                    return (
                        <div
                            key={c.id}
                            onClick={() => onSelect(c.id)}
                            style={{
                                backgroundColor: '#ffffff',
                                border: isSelected ? `2px solid ${PRIMARY}` : `1px solid ${BORDER}`,
                                borderRadius: 12,
                                padding: 20,
                                cursor: 'pointer',
                                transition: 'all 0.15s',
                                boxShadow: isSelected ? `0 0 0 3px ${PRIMARY}22` : 'none',
                            }}
                        >
                            <div style={{ fontSize: 16, fontWeight: 700, color: TEXT, marginBottom: 8 }}>{c.topic}</div>
                            <div style={{ fontSize: 24, fontWeight: 800, color: TEXT, marginBottom: 4 }}>
                                {c.count.toLocaleString()}
                            </div>
                            <div style={{ fontSize: 13, color: trendColor, fontWeight: 600 }}>
                                {trendIcon} {Math.abs(c.trendPct)}% this week
                            </div>
                            <div style={{ fontSize: 12, color: TEXT_SECONDARY, marginTop: 8 }}>
                                Avg income: {c.avgIncome}
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}

function WizardStep2({ selected, onSelect }: { selected: Campaign['type'] | null; onSelect: (t: Campaign['type']) => void }) {
    return (
        <div>
            <h3 style={{ fontSize: 20, fontWeight: 700, color: TEXT, margin: '0 0 8px 0' }}>Choose Channel</h3>
            <p style={{ fontSize: 14, color: TEXT_SECONDARY, marginBottom: 24 }}>How do you want to reach this audience?</p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
                {CHANNEL_OPTIONS.map(ch => {
                    const isSelected = selected === ch.value
                    return (
                        <div
                            key={ch.value}
                            onClick={() => onSelect(ch.value)}
                            style={{
                                backgroundColor: '#ffffff',
                                border: isSelected ? `2px solid ${PRIMARY}` : `1px solid ${BORDER}`,
                                borderRadius: 12,
                                padding: 24,
                                cursor: 'pointer',
                                transition: 'all 0.15s',
                                boxShadow: isSelected ? `0 0 0 3px ${PRIMARY}22` : 'none',
                            }}
                        >
                            <div style={{ fontSize: 32, marginBottom: 8 }}>{ch.icon}</div>
                            <div style={{ fontSize: 17, fontWeight: 700, color: TEXT, marginBottom: 6 }}>{ch.label}</div>
                            <div style={{ fontSize: 13, color: TEXT_SECONDARY, lineHeight: 1.5 }}>{ch.description}</div>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}

type WizardConfig = {
    name: string
    budget: number
    startDate: string
    endDate: string
    subject?: string
    headline?: string
    description?: string
}

function WizardStep3({
    channel,
    cohortTopic,
    config,
    onChange,
}: {
    channel: Campaign['type']
    cohortTopic: string
    config: WizardConfig
    onChange: (updates: Partial<WizardConfig>) => void
}) {
    const budgetRange = BUDGET_RANGES[channel]
    const inputStyle: React.CSSProperties = {
        width: '100%',
        padding: '10px 14px',
        fontSize: 14,
        border: `1px solid ${BORDER}`,
        borderRadius: 8,
        outline: 'none',
        color: TEXT,
        boxSizing: 'border-box',
    }
    const labelStyle: React.CSSProperties = {
        fontSize: 13,
        fontWeight: 600,
        color: TEXT,
        marginBottom: 6,
        display: 'block',
    }
    return (
        <div>
            <h3 style={{ fontSize: 20, fontWeight: 700, color: TEXT, margin: '0 0 8px 0' }}>Configure Campaign</h3>
            <p style={{ fontSize: 14, color: TEXT_SECONDARY, marginBottom: 24 }}>Set the details for your {channel} campaign targeting {cohortTopic}.</p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                <div style={{ gridColumn: '1 / -1' }}>
                    <label style={labelStyle}>Campaign Name</label>
                    <input
                        type="text"
                        value={config.name}
                        onChange={e => onChange({ name: e.target.value })}
                        style={inputStyle}
                        placeholder="e.g. Spring Yoga Push"
                    />
                </div>
                <div>
                    <label style={labelStyle}>Budget ($)</label>
                    <input
                        type="number"
                        value={config.budget}
                        onChange={e => onChange({ budget: Number(e.target.value) })}
                        style={inputStyle}
                        min={budgetRange.min}
                        max={budgetRange.max}
                    />
                    <div style={{ fontSize: 11, color: TEXT_SECONDARY, marginTop: 4 }}>
                        Suggested: ${budgetRange.suggested.toLocaleString()} (${budgetRange.min.toLocaleString()}\u2013${budgetRange.max.toLocaleString()})
                    </div>
                </div>
                <div>
                    {/* spacer for grid alignment */}
                </div>
                <div>
                    <label style={labelStyle}>Start Date</label>
                    <input
                        type="date"
                        value={config.startDate}
                        onChange={e => onChange({ startDate: e.target.value })}
                        style={inputStyle}
                    />
                </div>
                <div>
                    <label style={labelStyle}>End Date</label>
                    <input
                        type="date"
                        value={config.endDate}
                        onChange={e => onChange({ endDate: e.target.value })}
                        style={inputStyle}
                    />
                </div>
                {channel === 'email' && (
                    <div style={{ gridColumn: '1 / -1' }}>
                        <label style={labelStyle}>Subject Line</label>
                        <input
                            type="text"
                            value={config.subject || ''}
                            onChange={e => onChange({ subject: e.target.value })}
                            style={inputStyle}
                            placeholder="e.g. Your retreat awaits..."
                        />
                    </div>
                )}
                {(channel === 'display' || channel === 'meta') && (
                    <>
                        <div style={{ gridColumn: '1 / -1' }}>
                            <label style={labelStyle}>Headline</label>
                            <input
                                type="text"
                                value={config.headline || ''}
                                onChange={e => onChange({ headline: e.target.value })}
                                style={inputStyle}
                                placeholder="e.g. Transform Your Life in 7 Days"
                            />
                        </div>
                        <div style={{ gridColumn: '1 / -1' }}>
                            <label style={labelStyle}>Description</label>
                            <input
                                type="text"
                                value={config.description || ''}
                                onChange={e => onChange({ description: e.target.value })}
                                style={inputStyle}
                                placeholder="e.g. Join our exclusive retreat in Tulum..."
                            />
                        </div>
                    </>
                )}
            </div>
        </div>
    )
}

function WizardStep4({
    cohort,
    channel,
    config,
}: {
    cohort: AudienceCohort
    channel: Campaign['type']
    config: WizardConfig
}) {
    const channelLabel = CHANNEL_OPTIONS.find(c => c.value === channel)?.label ?? channel
    const summaryRow = (label: string, value: string): React.ReactNode => (
        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: `1px solid ${BORDER}` }}>
            <span style={{ fontSize: 14, color: TEXT_SECONDARY }}>{label}</span>
            <span style={{ fontSize: 14, fontWeight: 600, color: TEXT }}>{value}</span>
        </div>
    )
    return (
        <div>
            <h3 style={{ fontSize: 20, fontWeight: 700, color: TEXT, margin: '0 0 8px 0' }}>Review & Launch</h3>
            <p style={{ fontSize: 14, color: TEXT_SECONDARY, marginBottom: 24 }}>Confirm the details below and launch your campaign.</p>
            <div style={{ backgroundColor: '#ffffff', border: `1px solid ${BORDER}`, borderRadius: 12, padding: 24 }}>
                {summaryRow('Campaign Name', config.name)}
                {summaryRow('Audience', `${cohort.topic} (${cohort.count.toLocaleString()} contacts)`)}
                {summaryRow('Channel', channelLabel)}
                {summaryRow('Budget', `$${config.budget.toLocaleString()}`)}
                {summaryRow('Start Date', config.startDate)}
                {summaryRow('End Date', config.endDate)}
                {config.subject && summaryRow('Subject Line', config.subject)}
                {config.headline && summaryRow('Headline', config.headline)}
                {config.description && summaryRow('Description', config.description)}
            </div>
        </div>
    )
}

// ---------------------------------------------------------------------------
// Create Campaign Modal
// ---------------------------------------------------------------------------

function CreateCampaignModal({ onClose, onLaunch, onDraft }: {
    onClose: () => void
    onLaunch: (campaign: Campaign) => void
    onDraft: (campaign: Campaign) => void
}) {
    const [step, setStep] = useState(1)
    const [selectedCohort, setSelectedCohort] = useState<string | null>(null)
    const [selectedChannel, setSelectedChannel] = useState<Campaign['type'] | null>(null)
    const [config, setConfig] = useState<WizardConfig>({
        name: '',
        budget: 0,
        startDate: todayStr(),
        endDate: futureStr(30),
    })

    const cohort = MOCK_AUDIENCE_COHORTS.find(c => c.id === selectedCohort)

    // Auto-suggest name when cohort + channel are both picked
    const updateConfig = (updates: Partial<WizardConfig>) => setConfig(prev => ({ ...prev, ...updates }))

    const handleSelectCohort = (id: string) => {
        setSelectedCohort(id)
        const c = MOCK_AUDIENCE_COHORTS.find(co => co.id === id)
        if (c && selectedChannel && !config.name) {
            const chLabel = CHANNEL_OPTIONS.find(ch => ch.value === selectedChannel)?.label ?? selectedChannel
            updateConfig({
                name: `${c.topic} \u2014 ${chLabel} Campaign`,
                budget: BUDGET_RANGES[selectedChannel].suggested,
            })
        }
    }

    const handleSelectChannel = (t: Campaign['type']) => {
        setSelectedChannel(t)
        if (cohort && !config.name) {
            const chLabel = CHANNEL_OPTIONS.find(ch => ch.value === t)?.label ?? t
            updateConfig({
                name: `${cohort.topic} \u2014 ${chLabel} Campaign`,
                budget: BUDGET_RANGES[t].suggested,
            })
        }
        if (!config.budget || config.budget === 0) {
            updateConfig({ budget: BUDGET_RANGES[t].suggested })
        }
    }

    const canNext = (): boolean => {
        if (step === 1) return selectedCohort !== null
        if (step === 2) return selectedChannel !== null
        if (step === 3) return config.name.trim().length > 0 && config.budget > 0
        return true
    }

    const buildCampaign = (status: Campaign['status']): Campaign => ({
        id: `camp-${Date.now()}`,
        name: config.name,
        type: selectedChannel!,
        status,
        audienceCohort: selectedCohort!,
        retreatId: MOCK_HOST_RETREATS[0].id,
        spend: config.budget,
        startDate: config.startDate,
        endDate: config.endDate,
        sent: status === 'active' ? 0 : undefined,
        opened: undefined,
        clicked: status === 'active' ? 0 : undefined,
        conversions: status === 'active' ? 0 : undefined,
    })

    return (
        <div
            style={{
                position: 'fixed',
                inset: 0,
                zIndex: 9999,
                backgroundColor: 'rgba(0,0,0,0.5)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
            }}
            onClick={e => { if (e.target === e.currentTarget) onClose() }}
        >
            <div
                style={{
                    backgroundColor: '#ffffff',
                    borderRadius: 16,
                    width: '90%',
                    maxWidth: 720,
                    maxHeight: '90vh',
                    overflow: 'auto',
                    padding: 40,
                    position: 'relative',
                }}
            >
                {/* Close button */}
                <button
                    onClick={onClose}
                    style={{
                        position: 'absolute',
                        top: 16,
                        right: 20,
                        background: 'none',
                        border: 'none',
                        fontSize: 22,
                        color: TEXT_SECONDARY,
                        cursor: 'pointer',
                    }}
                >
                    \u2715
                </button>

                <StepIndicator current={step} total={4} />

                {step === 1 && (
                    <WizardStep1
                        cohorts={MOCK_AUDIENCE_COHORTS}
                        selected={selectedCohort}
                        onSelect={handleSelectCohort}
                    />
                )}
                {step === 2 && (
                    <WizardStep2 selected={selectedChannel} onSelect={handleSelectChannel} />
                )}
                {step === 3 && selectedChannel && cohort && (
                    <WizardStep3
                        channel={selectedChannel}
                        cohortTopic={cohort.topic}
                        config={config}
                        onChange={updateConfig}
                    />
                )}
                {step === 4 && cohort && selectedChannel && (
                    <WizardStep4 cohort={cohort} channel={selectedChannel} config={config} />
                )}

                {/* Navigation */}
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 32 }}>
                    <button
                        onClick={() => step > 1 && setStep(step - 1)}
                        style={{
                            padding: '10px 24px',
                            fontSize: 14,
                            fontWeight: 600,
                            borderRadius: 8,
                            border: `1px solid ${BORDER}`,
                            backgroundColor: step > 1 ? '#ffffff' : SURFACE,
                            color: step > 1 ? TEXT : '#ccc',
                            cursor: step > 1 ? 'pointer' : 'default',
                        }}
                    >
                        Back
                    </button>
                    <div style={{ display: 'flex', gap: 10 }}>
                        {step === 4 && (
                            <button
                                onClick={() => { onDraft(buildCampaign('draft')); onClose() }}
                                style={{
                                    padding: '10px 24px',
                                    fontSize: 14,
                                    fontWeight: 600,
                                    borderRadius: 8,
                                    border: `1px solid ${BORDER}`,
                                    backgroundColor: '#ffffff',
                                    color: TEXT,
                                    cursor: 'pointer',
                                }}
                            >
                                Save as Draft
                            </button>
                        )}
                        {step < 4 ? (
                            <button
                                onClick={() => canNext() && setStep(step + 1)}
                                style={{
                                    padding: '10px 24px',
                                    fontSize: 14,
                                    fontWeight: 700,
                                    borderRadius: 8,
                                    border: 'none',
                                    backgroundColor: canNext() ? PRIMARY : '#e0e0e0',
                                    color: '#ffffff',
                                    cursor: canNext() ? 'pointer' : 'default',
                                }}
                            >
                                Next
                            </button>
                        ) : (
                            <button
                                onClick={() => { onLaunch(buildCampaign('active')); onClose() }}
                                style={{
                                    padding: '12px 32px',
                                    fontSize: 15,
                                    fontWeight: 700,
                                    borderRadius: 8,
                                    border: 'none',
                                    backgroundColor: PRIMARY,
                                    color: '#ffffff',
                                    cursor: 'pointer',
                                }}
                                onMouseEnter={e => ((e.currentTarget as HTMLButtonElement).style.backgroundColor = PRIMARY_HOVER)}
                                onMouseLeave={e => ((e.currentTarget as HTMLButtonElement).style.backgroundColor = PRIMARY)}
                            >
                                Launch Campaign
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}

// ---------------------------------------------------------------------------
// Campaign Card (interactive, expandable)
// ---------------------------------------------------------------------------

function CampaignCard({
    campaign,
    isExpanded,
    onToggle,
    onPauseResume,
    onDuplicate,
}: {
    campaign: Campaign
    isExpanded: boolean
    onToggle: () => void
    onPauseResume: () => void
    onDuplicate: () => void
}) {
    const roi = calcROI(campaign)
    const cohort = MOCK_AUDIENCE_COHORTS.find(c => c.id === campaign.audienceCohort)
    const retreat = MOCK_HOST_RETREATS.find(r => r.id === campaign.retreatId)
    const sparkData = SPARKLINE_DATA[campaign.id] ?? [0, 0, 0, 0, 0, 0, 0]

    // Compute conversion rates for expanded funnel
    const openRate = campaign.sent && campaign.opened ? ((campaign.opened / campaign.sent) * 100).toFixed(1) + '%' : undefined
    const clickRate = campaign.opened && campaign.clicked ? ((campaign.clicked / campaign.opened) * 100).toFixed(1) + '%' : campaign.sent && campaign.clicked ? ((campaign.clicked / campaign.sent) * 100).toFixed(1) + '%' : undefined
    const convRate = campaign.clicked && campaign.conversions ? ((campaign.conversions / campaign.clicked) * 100).toFixed(1) + '%' : undefined

    return (
        <div
            style={{
                backgroundColor: '#ffffff',
                border: `1px solid ${isExpanded ? PRIMARY : BORDER}`,
                borderRadius: 12,
                padding: 24,
                marginBottom: 16,
                transition: 'all 0.2s ease',
                cursor: 'pointer',
            }}
            onMouseEnter={e => {
                if (!isExpanded) (e.currentTarget as HTMLDivElement).style.boxShadow = '0 4px 16px rgba(0,0,0,0.06)'
            }}
            onMouseLeave={e => {
                if (!isExpanded) (e.currentTarget as HTMLDivElement).style.boxShadow = 'none'
            }}
            onClick={onToggle}
        >
            {/* Top row: Name + badges + ROI */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16, flexWrap: 'wrap' as const }}>
                <h3 style={{ fontSize: 18, fontWeight: 700, color: TEXT, margin: 0, marginRight: 'auto' }}>
                    {campaign.name}
                </h3>
                {roi !== null && (
                    <span style={{
                        fontSize: 13,
                        fontWeight: 700,
                        color: roi >= 0 ? SUCCESS : '#ef4444',
                        padding: '3px 10px',
                        borderRadius: 12,
                        backgroundColor: roi >= 0 ? '#dcfce7' : '#fef2f2',
                    }}>
                        {roi >= 0 ? '+' : ''}{roi.toFixed(0)}% ROI
                    </span>
                )}
                <Badge label={campaign.type} colors={TYPE_COLORS[campaign.type]} />
                <Badge label={campaign.status} colors={STATUS_COLORS[campaign.status]} />
            </div>

            {/* Funnel metrics */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 0, marginBottom: 16, flexWrap: 'wrap' as const }}>
                <FunnelMetric label="Sent" value={campaign.sent} rate={openRate} />
                <FunnelMetric label="Opened" value={campaign.opened} rate={clickRate} />
                <FunnelMetric label="Clicked" value={campaign.clicked} rate={convRate} />
                <FunnelMetric label="Conversions" value={campaign.conversions} isLast />
            </div>

            {/* Bottom row: Spend + dates + actions */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' as const }}>
                {campaign.spend != null && (
                    <div style={{ fontSize: 14, color: TEXT_SECONDARY }}>
                        <span style={{ fontWeight: 600, color: TEXT }}>${campaign.spend.toLocaleString()}</span> spend
                    </div>
                )}
                {campaign.startDate && (
                    <div style={{ fontSize: 13, color: '#999' }}>
                        {campaign.startDate}{campaign.endDate ? ` \u2014 ${campaign.endDate}` : ' \u2014 ongoing'}
                    </div>
                )}
                <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
                    {(campaign.status === 'active' || campaign.status === 'paused') && (
                        <button
                            onClick={e => { e.stopPropagation(); onPauseResume() }}
                            style={{
                                padding: '7px 14px',
                                fontSize: 13,
                                fontWeight: 600,
                                borderRadius: 6,
                                border: `1px solid ${BORDER}`,
                                backgroundColor: SURFACE,
                                color: TEXT,
                                cursor: 'pointer',
                            }}
                        >
                            {campaign.status === 'active' ? 'Pause' : 'Resume'}
                        </button>
                    )}
                    <button
                        onClick={e => { e.stopPropagation(); onDuplicate() }}
                        style={{
                            padding: '7px 14px',
                            fontSize: 13,
                            fontWeight: 600,
                            borderRadius: 6,
                            border: `1px solid ${BORDER}`,
                            backgroundColor: SURFACE,
                            color: TEXT,
                            cursor: 'pointer',
                        }}
                    >
                        Duplicate
                    </button>
                    <button
                        onClick={e => e.stopPropagation()}
                        style={{
                            padding: '7px 14px',
                            fontSize: 13,
                            fontWeight: 600,
                            borderRadius: 6,
                            border: 'none',
                            backgroundColor: PRIMARY,
                            color: '#ffffff',
                            cursor: 'pointer',
                        }}
                    >
                        View Report
                    </button>
                </div>
            </div>

            {/* Expanded detail section */}
            {isExpanded && (
                <div
                    style={{
                        marginTop: 20,
                        paddingTop: 20,
                        borderTop: `1px solid ${BORDER}`,
                    }}
                    onClick={e => e.stopPropagation()}
                >
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
                        {/* Performance sparkline */}
                        <div>
                            <div style={{ fontSize: 13, fontWeight: 600, color: TEXT_SECONDARY, textTransform: 'uppercase' as const, letterSpacing: 0.5, marginBottom: 8 }}>
                                Performance (7-day)
                            </div>
                            <Sparkline data={sparkData} width={200} height={48} />
                        </div>

                        {/* Audience cohort info */}
                        {cohort && (
                            <div>
                                <div style={{ fontSize: 13, fontWeight: 600, color: TEXT_SECONDARY, textTransform: 'uppercase' as const, letterSpacing: 0.5, marginBottom: 8 }}>
                                    Audience Cohort
                                </div>
                                <div style={{ fontSize: 15, fontWeight: 700, color: TEXT }}>{cohort.topic}</div>
                                <div style={{ fontSize: 13, color: TEXT_SECONDARY }}>
                                    {cohort.count.toLocaleString()} contacts &middot; Avg income: {cohort.avgIncome}
                                </div>
                            </div>
                        )}

                        {/* Linked retreat */}
                        {retreat && (
                            <div>
                                <div style={{ fontSize: 13, fontWeight: 600, color: TEXT_SECONDARY, textTransform: 'uppercase' as const, letterSpacing: 0.5, marginBottom: 8 }}>
                                    Linked Retreat
                                </div>
                                <div style={{ fontSize: 15, fontWeight: 700, color: TEXT }}>{retreat.title}</div>
                                <div style={{ fontSize: 13, color: TEXT_SECONDARY }}>
                                    {retreat.location} &middot; ${retreat.price.toLocaleString()} &middot; {retreat.booked}/{retreat.capacity} booked
                                </div>
                            </div>
                        )}

                        {/* Expanded funnel rates */}
                        <div>
                            <div style={{ fontSize: 13, fontWeight: 600, color: TEXT_SECONDARY, textTransform: 'uppercase' as const, letterSpacing: 0.5, marginBottom: 8 }}>
                                Conversion Rates
                            </div>
                            <div style={{ display: 'flex', gap: 16 }}>
                                {openRate && (
                                    <div>
                                        <div style={{ fontSize: 20, fontWeight: 700, color: SUCCESS }}>{openRate}</div>
                                        <div style={{ fontSize: 11, color: TEXT_SECONDARY }}>Open Rate</div>
                                    </div>
                                )}
                                {clickRate && (
                                    <div>
                                        <div style={{ fontSize: 20, fontWeight: 700, color: PRIMARY }}>{clickRate}</div>
                                        <div style={{ fontSize: 11, color: TEXT_SECONDARY }}>Click Rate</div>
                                    </div>
                                )}
                                {convRate && (
                                    <div>
                                        <div style={{ fontSize: 20, fontWeight: 700, color: GOLD }}>{convRate}</div>
                                        <div style={{ fontSize: 11, color: TEXT_SECONDARY }}>Conv. Rate</div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

// ---------------------------------------------------------------------------
// Workflow Visual (bottom section)
// ---------------------------------------------------------------------------

function StepItem({ number, label, isLast }: { number: number; label: string; isLast?: boolean }) {
    return (
        <div style={{ display: 'flex', alignItems: 'center', gap: 0 }}>
            <div style={{ textAlign: 'center' as const }}>
                <div
                    style={{
                        width: 40,
                        height: 40,
                        borderRadius: '50%',
                        backgroundColor: PRIMARY,
                        color: '#ffffff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 16,
                        fontWeight: 700,
                        margin: '0 auto 6px',
                    }}
                >
                    {number}
                </div>
                <div style={{ fontSize: 13, fontWeight: 600, color: TEXT }}>{label}</div>
            </div>
            {!isLast && (
                <div
                    style={{
                        width: 60,
                        height: 2,
                        backgroundColor: BORDER,
                        margin: '0 8px',
                        marginBottom: 24,
                    }}
                />
            )}
        </div>
    )
}

// ---------------------------------------------------------------------------
// Main Component
// ---------------------------------------------------------------------------

export default function HostCampaigns() {
    const [campaigns, setCampaigns] = useState<Campaign[]>([...MOCK_CAMPAIGNS])
    const [showWizard, setShowWizard] = useState(false)
    const [expandedId, setExpandedId] = useState<string | null>(null)
    const [statusFilter, setStatusFilter] = useState<Campaign['status'] | 'all'>('all')

    const filtered = useMemo(
        () => statusFilter === 'all' ? campaigns : campaigns.filter(c => c.status === statusFilter),
        [campaigns, statusFilter]
    )

    const activeCampaigns = campaigns.filter(c => c.status === 'active').length
    const totalReach = campaigns.reduce((sum, c) => sum + (c.sent ?? 0), 0)
    const totalConversions = campaigns.reduce((sum, c) => sum + (c.conversions ?? 0), 0)
    const totalSpend = campaigns.reduce((sum, c) => sum + (c.spend ?? 0), 0)
    const avgCostPerConversion = totalConversions > 0 ? totalSpend / totalConversions : 0

    // Trend indicators (mock: compare to "last period")
    const statCards = [
        { label: 'Active Campaigns', value: activeCampaigns.toString(), color: SUCCESS, trend: '+1', trendUp: true },
        { label: 'Total Reach', value: totalReach.toLocaleString(), color: PRIMARY, trend: '+12%', trendUp: true },
        { label: 'Total Conversions', value: totalConversions.toLocaleString(), color: GOLD, trend: '+3', trendUp: true },
        { label: 'Avg Cost / Conversion', value: avgCostPerConversion > 0 ? `$${avgCostPerConversion.toFixed(0)}` : '\u2014', color: '#6d28d9', trend: '-8%', trendUp: false },
    ]

    const handleAddCampaign = (campaign: Campaign) => {
        setCampaigns(prev => [campaign, ...prev])
    }

    const handlePauseResume = (id: string) => {
        setCampaigns(prev => prev.map(c => {
            if (c.id !== id) return c
            return { ...c, status: c.status === 'active' ? 'paused' as const : 'active' as const }
        }))
    }

    const handleDuplicate = (id: string) => {
        setCampaigns(prev => {
            const original = prev.find(c => c.id === id)
            if (!original) return prev
            const dup: Campaign = {
                ...original,
                id: `camp-dup-${Date.now()}`,
                name: `${original.name} (Copy)`,
                status: 'draft',
                sent: undefined,
                opened: undefined,
                clicked: undefined,
                conversions: undefined,
            }
            return [dup, ...prev]
        })
    }

    return (
        <div style={{ padding: '32px 40px', maxWidth: 1200, margin: '0 auto' }}>
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 32 }}>
                <h1 style={{ fontSize: 32, fontWeight: 800, color: TEXT, margin: 0 }}>Campaigns</h1>
                <button
                    onClick={() => setShowWizard(true)}
                    style={{
                        padding: '12px 24px',
                        backgroundColor: PRIMARY,
                        color: '#ffffff',
                        border: 'none',
                        borderRadius: 8,
                        fontSize: 15,
                        fontWeight: 700,
                        cursor: 'pointer',
                        transition: 'background-color 0.2s',
                    }}
                    onMouseEnter={e => ((e.currentTarget as HTMLButtonElement).style.backgroundColor = PRIMARY_HOVER)}
                    onMouseLeave={e => ((e.currentTarget as HTMLButtonElement).style.backgroundColor = PRIMARY)}
                >
                    + Create Campaign
                </button>
            </div>

            {/* Stat Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20, marginBottom: 32 }}>
                {statCards.map(card => (
                    <div
                        key={card.label}
                        style={{
                            backgroundColor: '#ffffff',
                            border: `1px solid ${BORDER}`,
                            borderRadius: 12,
                            padding: '24px 28px',
                            borderTop: `4px solid ${card.color}`,
                        }}
                    >
                        <div style={{ fontSize: 13, fontWeight: 600, textTransform: 'uppercase' as const, letterSpacing: 0.8, color: TEXT_SECONDARY, marginBottom: 8 }}>
                            {card.label}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
                            <div style={{ fontSize: 36, fontWeight: 800, color: TEXT }}>{card.value}</div>
                            <span style={{
                                fontSize: 13,
                                fontWeight: 600,
                                color: card.trendUp ? SUCCESS : '#ef4444',
                            }}>
                                {card.trendUp ? '\u2191' : '\u2193'} {card.trend}
                            </span>
                        </div>
                    </div>
                ))}
            </div>

            {/* Status Filter Tabs */}
            <div style={{ display: 'flex', gap: 4, marginBottom: 24, backgroundColor: SURFACE, borderRadius: 8, padding: 4, width: 'fit-content' }}>
                {STATUS_FILTERS.map(f => {
                    const isActive = statusFilter === f.value
                    const count = f.value === 'all' ? campaigns.length : campaigns.filter(c => c.status === f.value).length
                    return (
                        <button
                            key={f.value}
                            onClick={() => setStatusFilter(f.value)}
                            style={{
                                padding: '8px 16px',
                                fontSize: 13,
                                fontWeight: 600,
                                borderRadius: 6,
                                border: 'none',
                                backgroundColor: isActive ? '#ffffff' : 'transparent',
                                color: isActive ? TEXT : TEXT_SECONDARY,
                                cursor: 'pointer',
                                boxShadow: isActive ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
                                transition: 'all 0.15s',
                            }}
                        >
                            {f.label} ({count})
                        </button>
                    )
                })}
            </div>

            {/* Campaign List */}
            <div style={{ marginBottom: 48 }}>
                {filtered.length === 0 && (
                    <div style={{ textAlign: 'center' as const, padding: '40px 0', color: TEXT_SECONDARY, fontSize: 15 }}>
                        No campaigns match this filter.
                    </div>
                )}
                {filtered.map(campaign => (
                    <CampaignCard
                        key={campaign.id}
                        campaign={campaign}
                        isExpanded={expandedId === campaign.id}
                        onToggle={() => setExpandedId(prev => prev === campaign.id ? null : campaign.id)}
                        onPauseResume={() => handlePauseResume(campaign.id)}
                        onDuplicate={() => handleDuplicate(campaign.id)}
                    />
                ))}
            </div>

            {/* Create Campaign Flow */}
            <div
                style={{
                    backgroundColor: SURFACE,
                    borderRadius: 16,
                    padding: '40px 32px',
                    textAlign: 'center' as const,
                    border: `1px solid ${BORDER}`,
                }}
            >
                <div style={{ fontSize: 18, fontWeight: 700, color: TEXT, marginBottom: 6 }}>
                    Launch a Campaign in 4 Steps
                </div>
                <div style={{ fontSize: 14, color: TEXT_SECONDARY, marginBottom: 28 }}>
                    Turn your audience intelligence into booked retreats
                </div>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'center' }}>
                    <StepItem number={1} label="Select Audience" />
                    <StepItem number={2} label="Choose Channel" />
                    <StepItem number={3} label="Set Budget" />
                    <StepItem number={4} label="Launch" isLast />
                </div>
            </div>

            {/* Wizard Modal */}
            {showWizard && (
                <CreateCampaignModal
                    onClose={() => setShowWizard(false)}
                    onLaunch={handleAddCampaign}
                    onDraft={handleAddCampaign}
                />
            )}
        </div>
    )
}
