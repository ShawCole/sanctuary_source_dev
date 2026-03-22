import { useState, useMemo, useCallback } from 'react'
import { MOCK_HOST_RETREATS } from '../data/hostMocks'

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

const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type GuestStatus = 'confirmed' | 'pending' | 'checked_in' | 'completed' | 'cancelled'
type PaymentStatus = 'paid' | 'partial' | 'pending'
type GuestTag = 'VIP' | 'First-timer' | 'Returning' | 'Early Bird' | 'Group Leader' | 'Scholarship'
type SortKey = 'name' | 'retreat' | 'checkIn' | 'status' | 'paymentStatus' | 'amount'
type SortDir = 'asc' | 'desc'

type StayRecord = {
    retreatTitle: string
    dates: string
    status: 'completed' | 'cancelled'
}

type Guest = {
    id: string
    name: string
    email: string
    phone: string
    avatar: string
    retreatId: string
    retreatTitle: string
    checkIn: string
    checkOut: string
    status: GuestStatus
    paymentStatus: PaymentStatus
    amount: number
    amountPaid: number
    roomTier: string
    tags: GuestTag[]
    dietaryPreferences: string
    emergencyContact: string
    emergencyPhone: string
    notes: string
    stayHistory: StayRecord[]
}

// ---------------------------------------------------------------------------
// Status colors
// ---------------------------------------------------------------------------

const statusColors: Record<GuestStatus, { bg: string; text: string }> = {
    confirmed: { bg: '#dbeafe', text: '#2563eb' },
    pending: { bg: '#fef3c7', text: '#d97706' },
    checked_in: { bg: '#d1fae5', text: '#059669' },
    completed: { bg: '#e5e7eb', text: '#6b7280' },
    cancelled: { bg: '#fee2e2', text: '#dc2626' },
}

const statusLabels: Record<GuestStatus, string> = {
    confirmed: 'Confirmed',
    pending: 'Pending',
    checked_in: 'Checked In',
    completed: 'Completed',
    cancelled: 'Cancelled',
}

const paymentColors: Record<PaymentStatus, { bg: string; text: string }> = {
    paid: { bg: '#d1fae5', text: '#059669' },
    partial: { bg: '#fef3c7', text: '#d97706' },
    pending: { bg: '#fee2e2', text: '#dc2626' },
}

const tagColors: Record<GuestTag, { bg: string; text: string }> = {
    VIP: { bg: '#fde8e2', text: '#E07A5F' },
    'First-timer': { bg: '#dbeafe', text: '#2563eb' },
    Returning: { bg: '#d1fae5', text: '#059669' },
    'Early Bird': { bg: '#fef3c7', text: '#d97706' },
    'Group Leader': { bg: '#ede9fe', text: '#7c3aed' },
    Scholarship: { bg: '#fce7f3', text: '#db2777' },
}

// ---------------------------------------------------------------------------
// Mock Guests (16 records)
// ---------------------------------------------------------------------------

const MOCK_GUESTS: Guest[] = [
    {
        id: 'g-001', name: 'Sarah Mitchell', email: 'sarah.mitchell@gmail.com', phone: '(512) 555-0147',
        avatar: 'SM', retreatId: 'hr-001', retreatTitle: 'Tulum Vinyasa & Breathwork Immersion',
        checkIn: '2026-04-12', checkOut: '2026-04-18', status: 'confirmed', paymentStatus: 'paid',
        amount: 3200, amountPaid: 3200, roomTier: 'Ocean View Suite',
        tags: ['VIP', 'Returning'], dietaryPreferences: 'Vegan, gluten-free',
        emergencyContact: 'Mark Mitchell', emergencyPhone: '(512) 555-0199',
        notes: 'Prefers morning sessions. Allergic to shellfish.',
        stayHistory: [{ retreatTitle: 'Corporate Mindfulness Offsite', dates: 'Apr 25-27, 2026', status: 'completed' }],
    },
    {
        id: 'g-002', name: 'James Holcomb', email: 'j.holcomb@techventures.io', phone: '(404) 555-0382',
        avatar: 'JH', retreatId: 'hr-001', retreatTitle: 'Tulum Vinyasa & Breathwork Immersion',
        checkIn: '2026-04-12', checkOut: '2026-04-18', status: 'confirmed', paymentStatus: 'paid',
        amount: 3200, amountPaid: 3200, roomTier: 'Garden View Room',
        tags: ['First-timer'], dietaryPreferences: 'No restrictions',
        emergencyContact: 'Linda Holcomb', emergencyPhone: '(404) 555-0390',
        notes: '', stayHistory: [],
    },
    {
        id: 'g-003', name: 'Olivia Chen', email: 'olivia.chen@outlook.com', phone: '(415) 555-0628',
        avatar: 'OC', retreatId: 'hr-001', retreatTitle: 'Tulum Vinyasa & Breathwork Immersion',
        checkIn: '2026-04-12', checkOut: '2026-04-18', status: 'pending', paymentStatus: 'partial',
        amount: 3200, amountPaid: 1600, roomTier: 'Shared Room',
        tags: ['Early Bird'], dietaryPreferences: 'Vegetarian',
        emergencyContact: 'Wei Chen', emergencyPhone: '(415) 555-0635',
        notes: 'Requested roommate matching. Deposit paid, balance due Apr 1.',
        stayHistory: [],
    },
    {
        id: 'g-004', name: 'David Ramirez', email: 'dramirez@protonmail.com', phone: '(305) 555-0219',
        avatar: 'DR', retreatId: 'hr-002', retreatTitle: 'Sedona Desert Renewal Retreat',
        checkIn: '2026-05-03', checkOut: '2026-05-07', status: 'confirmed', paymentStatus: 'paid',
        amount: 2800, amountPaid: 2800, roomTier: 'Private Casita',
        tags: ['VIP', 'Returning'], dietaryPreferences: 'Pescatarian',
        emergencyContact: 'Maria Ramirez', emergencyPhone: '(305) 555-0225',
        notes: 'Third retreat. Bringing a friend this time (see Rachel Whitford).',
        stayHistory: [
            { retreatTitle: 'Tulum Vinyasa & Breathwork Immersion', dates: 'Apr 12-18, 2025', status: 'completed' },
            { retreatTitle: 'Bali Sacred Waters Journey', dates: 'Jun 14-24, 2025', status: 'completed' },
        ],
    },
    {
        id: 'g-005', name: 'Rachel Whitford', email: 'rwhitford@gmail.com', phone: '(720) 555-0344',
        avatar: 'RW', retreatId: 'hr-002', retreatTitle: 'Sedona Desert Renewal Retreat',
        checkIn: '2026-05-03', checkOut: '2026-05-07', status: 'pending', paymentStatus: 'pending',
        amount: 2800, amountPaid: 0, roomTier: 'Shared Room',
        tags: ['First-timer'], dietaryPreferences: 'Keto',
        emergencyContact: 'Tom Whitford', emergencyPhone: '(720) 555-0350',
        notes: 'Referred by David Ramirez. Awaiting payment.',
        stayHistory: [],
    },
    {
        id: 'g-006', name: 'Priya Desai', email: 'priya.d@icloud.com', phone: '(206) 555-0417',
        avatar: 'PD', retreatId: 'hr-002', retreatTitle: 'Sedona Desert Renewal Retreat',
        checkIn: '2026-05-03', checkOut: '2026-05-07', status: 'confirmed', paymentStatus: 'paid',
        amount: 2800, amountPaid: 2800, roomTier: 'Private Casita',
        tags: ['Returning'], dietaryPreferences: 'Vegetarian, no dairy',
        emergencyContact: 'Anil Desai', emergencyPhone: '(206) 555-0425',
        notes: 'Loves sound healing. Requested front-row mat placement.',
        stayHistory: [{ retreatTitle: 'Maui Sunrise Yoga & Ocean Cleanse', dates: 'Aug 9-16, 2025', status: 'completed' }],
    },
    {
        id: 'g-007', name: 'Marcus Tate', email: 'marcus.tate@corporatewell.com', phone: '(212) 555-0764',
        avatar: 'MT', retreatId: 'hr-005', retreatTitle: 'Corporate Mindfulness Offsite',
        checkIn: '2026-04-25', checkOut: '2026-04-27', status: 'checked_in', paymentStatus: 'paid',
        amount: 1800, amountPaid: 1800, roomTier: 'Executive Suite',
        tags: ['VIP', 'Group Leader'], dietaryPreferences: 'No restrictions',
        emergencyContact: 'Claire Tate', emergencyPhone: '(212) 555-0770',
        notes: 'Booked 12 seats for his team. Group invoice handled separately.',
        stayHistory: [{ retreatTitle: 'Corporate Mindfulness Offsite', dates: 'Jan 15-17, 2026', status: 'completed' }],
    },
    {
        id: 'g-008', name: 'Amanda Lawson', email: 'amanda.lawson@gmail.com', phone: '(615) 555-0288',
        avatar: 'AL', retreatId: 'hr-001', retreatTitle: 'Tulum Vinyasa & Breathwork Immersion',
        checkIn: '2026-04-12', checkOut: '2026-04-18', status: 'confirmed', paymentStatus: 'paid',
        amount: 3200, amountPaid: 3200, roomTier: 'Ocean View Suite',
        tags: ['Early Bird', 'Returning'], dietaryPreferences: 'Raw vegan',
        emergencyContact: 'Beth Lawson', emergencyPhone: '(615) 555-0295',
        notes: 'Returning from last year. Wants same room (207).',
        stayHistory: [{ retreatTitle: 'Tulum Vinyasa & Breathwork Immersion', dates: 'Apr 12-18, 2025', status: 'completed' }],
    },
    {
        id: 'g-009', name: 'Tyler Okonkwo', email: 'tokonkwo@gmail.com', phone: '(503) 555-0412',
        avatar: 'TO', retreatId: 'hr-003', retreatTitle: 'Bali Sacred Waters Journey',
        checkIn: '2026-06-14', checkOut: '2026-06-24', status: 'confirmed', paymentStatus: 'partial',
        amount: 4500, amountPaid: 2250, roomTier: 'Jungle Villa',
        tags: ['First-timer'], dietaryPreferences: 'No pork, no shellfish',
        emergencyContact: 'Nkechi Okonkwo', emergencyPhone: '(503) 555-0420',
        notes: 'Payment plan: 50% now, 50% by May 15.',
        stayHistory: [],
    },
    {
        id: 'g-010', name: 'Jessica Thornton', email: 'jthornton@live.com', phone: '(480) 555-0531',
        avatar: 'JT', retreatId: 'hr-002', retreatTitle: 'Sedona Desert Renewal Retreat',
        checkIn: '2026-05-03', checkOut: '2026-05-07', status: 'confirmed', paymentStatus: 'paid',
        amount: 2800, amountPaid: 2800, roomTier: 'Private Casita',
        tags: ['VIP'], dietaryPreferences: 'Paleo',
        emergencyContact: 'Greg Thornton', emergencyPhone: '(480) 555-0540',
        notes: 'Local to Sedona. May arrive early for hiking.',
        stayHistory: [
            { retreatTitle: 'Sedona Desert Renewal Retreat', dates: 'May 3-7, 2025', status: 'completed' },
            { retreatTitle: 'Tulum Vinyasa & Breathwork Immersion', dates: 'Apr 12-18, 2025', status: 'completed' },
        ],
    },
    {
        id: 'g-011', name: 'Ethan Brooks', email: 'ethan.brooks@yahoo.com', phone: '(773) 555-0891',
        avatar: 'EB', retreatId: 'hr-003', retreatTitle: 'Bali Sacred Waters Journey',
        checkIn: '2026-06-14', checkOut: '2026-06-24', status: 'cancelled', paymentStatus: 'paid',
        amount: 4500, amountPaid: 4500, roomTier: 'Jungle Villa',
        tags: ['First-timer'], dietaryPreferences: 'No restrictions',
        emergencyContact: 'Karen Brooks', emergencyPhone: '(773) 555-0900',
        notes: 'Cancelled due to work conflict. Full refund processed Mar 2.',
        stayHistory: [],
    },
    {
        id: 'g-012', name: 'Natalie Russo', email: 'natalie.russo@gmail.com', phone: '(917) 555-0156',
        avatar: 'NR', retreatId: 'hr-005', retreatTitle: 'Corporate Mindfulness Offsite',
        checkIn: '2026-04-25', checkOut: '2026-04-27', status: 'checked_in', paymentStatus: 'paid',
        amount: 1800, amountPaid: 1800, roomTier: 'Standard Room',
        tags: ['Returning'], dietaryPreferences: 'Vegetarian',
        emergencyContact: 'Tony Russo', emergencyPhone: '(917) 555-0162',
        notes: 'Part of Marcus Tate group booking.',
        stayHistory: [{ retreatTitle: 'Corporate Mindfulness Offsite', dates: 'Jan 15-17, 2026', status: 'completed' }],
    },
    {
        id: 'g-013', name: 'Carlos Vega', email: 'cvega@startupgrind.co', phone: '(415) 555-0533',
        avatar: 'CV', retreatId: 'hr-006', retreatTitle: 'Maui Sunrise Yoga & Ocean Cleanse',
        checkIn: '2026-08-09', checkOut: '2026-08-16', status: 'pending', paymentStatus: 'pending',
        amount: 4200, amountPaid: 0, roomTier: 'Beachfront Suite',
        tags: ['First-timer'], dietaryPreferences: 'Gluten-free',
        emergencyContact: 'Sofia Vega', emergencyPhone: '(415) 555-0540',
        notes: 'Inquiry stage. Interested but hasn\'t committed.',
        stayHistory: [],
    },
    {
        id: 'g-014', name: 'Megan Park', email: 'megan.park@design.co', phone: '(310) 555-0672',
        avatar: 'MP', retreatId: 'hr-001', retreatTitle: 'Tulum Vinyasa & Breathwork Immersion',
        checkIn: '2026-04-12', checkOut: '2026-04-18', status: 'confirmed', paymentStatus: 'paid',
        amount: 3200, amountPaid: 3200, roomTier: 'Garden View Room',
        tags: ['Scholarship'], dietaryPreferences: 'Vegan',
        emergencyContact: 'Jim Park', emergencyPhone: '(310) 555-0680',
        notes: 'Scholarship recipient. Confirmed photographer for the retreat.',
        stayHistory: [],
    },
    {
        id: 'g-015', name: 'Derek Langley', email: 'derek.langley@outlook.com', phone: '(602) 555-0318',
        avatar: 'DL', retreatId: 'hr-002', retreatTitle: 'Sedona Desert Renewal Retreat',
        checkIn: '2026-05-03', checkOut: '2026-05-07', status: 'confirmed', paymentStatus: 'partial',
        amount: 2800, amountPaid: 1400, roomTier: 'Shared Room',
        tags: ['First-timer', 'Early Bird'], dietaryPreferences: 'No restrictions',
        emergencyContact: 'Paula Langley', emergencyPhone: '(602) 555-0325',
        notes: 'Early bird discount applied ($200 off). Balance due Apr 15.',
        stayHistory: [],
    },
    {
        id: 'g-016', name: 'Isabella Moreno', email: 'bella.moreno@gmail.com', phone: '(786) 555-0445',
        avatar: 'IM', retreatId: 'hr-006', retreatTitle: 'Maui Sunrise Yoga & Ocean Cleanse',
        checkIn: '2026-08-09', checkOut: '2026-08-16', status: 'confirmed', paymentStatus: 'paid',
        amount: 4200, amountPaid: 4200, roomTier: 'Beachfront Suite',
        tags: ['VIP', 'Returning'], dietaryPreferences: 'Pescatarian, no gluten',
        emergencyContact: 'Luis Moreno', emergencyPhone: '(786) 555-0452',
        notes: 'Fourth retreat. Always leaves a 5-star review. Upgrade to best room.',
        stayHistory: [
            { retreatTitle: 'Tulum Vinyasa & Breathwork Immersion', dates: 'Apr 12-18, 2025', status: 'completed' },
            { retreatTitle: 'Bali Sacred Waters Journey', dates: 'Jun 14-24, 2025', status: 'completed' },
            { retreatTitle: 'Corporate Mindfulness Offsite', dates: 'Apr 25-27, 2025', status: 'completed' },
        ],
    },
]

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const retreatMap = new Map(MOCK_HOST_RETREATS.map(r => [r.id, r]))

function formatDateRange(checkIn: string, checkOut: string): string {
    const a = new Date(checkIn)
    const b = new Date(checkOut)
    const mo = a.toLocaleDateString('en-US', { month: 'short' })
    return `${mo} ${a.getDate()}-${b.getDate()}, ${a.getFullYear()}`
}

function formatDateFull(dateStr: string): string {
    return new Date(dateStr).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
}

function guestsToCSV(guests: Guest[]): string {
    const headers = ['Name', 'Email', 'Phone', 'Retreat', 'Check In', 'Check Out', 'Status', 'Payment', 'Amount', 'Paid', 'Room', 'Tags', 'Dietary', 'Notes']
    const rows = guests.map(g => [
        g.name, g.email, g.phone, g.retreatTitle, g.checkIn, g.checkOut,
        statusLabels[g.status], g.paymentStatus, g.amount, g.amountPaid,
        g.roomTier, g.tags.join('; '), g.dietaryPreferences, g.notes.replace(/,/g, ';'),
    ])
    return [headers.join(','), ...rows.map(r => r.map(c => `"${c}"`).join(','))].join('\n')
}

function downloadCSV(csv: string, filename: string) {
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    URL.revokeObjectURL(url)
}

// ---------------------------------------------------------------------------
// Sub-Components
// ---------------------------------------------------------------------------

function KPICard({ label, value, sub, color }: { label: string; value: string | number; sub?: string; color: string }) {
    return (
        <div style={{
            flex: '1 1 0', minWidth: 180, background: '#fff', borderRadius: 12,
            border: `1px solid ${colors.border}`, padding: '20px 24px',
        }}>
            <div style={{ fontSize: 13, color: colors.textSecondary, marginBottom: 4 }}>{label}</div>
            <div style={{ fontSize: 28, fontWeight: 700, color }}>{value}</div>
            {sub && <div style={{ fontSize: 12, color: colors.textSecondary, marginTop: 4 }}>{sub}</div>}
        </div>
    )
}

function StatusBadge({ status }: { status: GuestStatus }) {
    const c = statusColors[status]
    return (
        <span style={{
            display: 'inline-block', padding: '3px 10px', borderRadius: 999,
            fontSize: 12, fontWeight: 600, background: c.bg, color: c.text,
        }}>
            {statusLabels[status]}
        </span>
    )
}

function PaymentBadge({ status }: { status: PaymentStatus }) {
    const c = paymentColors[status]
    return (
        <span style={{
            display: 'inline-block', padding: '3px 10px', borderRadius: 999,
            fontSize: 12, fontWeight: 600, background: c.bg, color: c.text, textTransform: 'capitalize',
        }}>
            {status}
        </span>
    )
}

function TagPill({ tag }: { tag: GuestTag }) {
    const c = tagColors[tag]
    return (
        <span style={{
            display: 'inline-block', padding: '2px 8px', borderRadius: 999,
            fontSize: 11, fontWeight: 600, background: c.bg, color: c.text, marginRight: 4, marginBottom: 4,
        }}>
            {tag}
        </span>
    )
}

// ---------------------------------------------------------------------------
// Detail Panel
// ---------------------------------------------------------------------------

function DetailPanel({ guest, onClose, onUpdateNotes }: {
    guest: Guest; onClose: () => void; onUpdateNotes: (id: string, notes: string) => void
}) {
    const [notes, setNotes] = useState(guest.notes)
    const [showConfirm, setShowConfirm] = useState<string | null>(null)

    const labelStyle: React.CSSProperties = { fontSize: 12, color: colors.textSecondary, marginBottom: 2, fontWeight: 600 }
    const valueStyle: React.CSSProperties = { fontSize: 14, color: colors.text, marginBottom: 14 }

    return (
        <div style={{
            position: 'fixed', top: 0, right: 0, bottom: 0, width: 440, background: '#fff',
            boxShadow: '-4px 0 24px rgba(0,0,0,0.12)', zIndex: 1000, display: 'flex', flexDirection: 'column',
            borderLeft: `1px solid ${colors.border}`,
        }}>
            {/* Overlay */}
            <div style={{
                position: 'fixed', top: 0, left: 0, bottom: 0, right: 440,
                background: 'rgba(0,0,0,0.2)', zIndex: -1,
            }} onClick={onClose} />

            {/* Header */}
            <div style={{
                padding: '24px 24px 16px', borderBottom: `1px solid ${colors.border}`,
                display: 'flex', alignItems: 'center', gap: 16,
            }}>
                <div style={{
                    width: 56, height: 56, borderRadius: '50%', background: colors.primary,
                    color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 20, fontWeight: 700, flexShrink: 0,
                }}>
                    {guest.avatar}
                </div>
                <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 18, fontWeight: 700, color: colors.text }}>{guest.name}</div>
                    <div style={{ fontSize: 13, color: colors.textSecondary }}>{guest.email}</div>
                    <div style={{ fontSize: 13, color: colors.textSecondary }}>{guest.phone}</div>
                </div>
                <button onClick={onClose} style={{
                    background: 'none', border: 'none', cursor: 'pointer', fontSize: 22, color: colors.textSecondary,
                    padding: 4, lineHeight: 1,
                }}>
                    &times;
                </button>
            </div>

            {/* Scrollable body */}
            <div style={{ flex: 1, overflowY: 'auto', padding: 24 }}>
                {/* Tags */}
                <div style={{ marginBottom: 16 }}>
                    {guest.tags.map(t => <TagPill key={t} tag={t} />)}
                </div>

                {/* Booking Details */}
                <div style={{ fontSize: 14, fontWeight: 700, color: colors.text, marginBottom: 12 }}>Booking Details</div>
                <div style={labelStyle}>Retreat</div>
                <div style={valueStyle}>{guest.retreatTitle}</div>
                <div style={{ display: 'flex', gap: 24 }}>
                    <div style={{ flex: 1 }}>
                        <div style={labelStyle}>Check-in</div>
                        <div style={valueStyle}>{formatDateFull(guest.checkIn)}</div>
                    </div>
                    <div style={{ flex: 1 }}>
                        <div style={labelStyle}>Check-out</div>
                        <div style={valueStyle}>{formatDateFull(guest.checkOut)}</div>
                    </div>
                </div>
                <div style={labelStyle}>Room / Tier</div>
                <div style={valueStyle}>{guest.roomTier}</div>
                <div style={labelStyle}>Status</div>
                <div style={{ ...valueStyle }}><StatusBadge status={guest.status} /></div>

                {/* Payment Breakdown */}
                <div style={labelStyle}>Payment</div>
                <div style={{
                    background: colors.surface, borderRadius: 8, padding: 12, marginBottom: 16,
                    border: `1px solid ${colors.border}`,
                }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                        <span style={{ fontSize: 13, color: colors.textSecondary }}>Total</span>
                        <span style={{ fontSize: 13, fontWeight: 600, color: colors.text }}>{currency.format(guest.amount)}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                        <span style={{ fontSize: 13, color: colors.textSecondary }}>Paid</span>
                        <span style={{ fontSize: 13, fontWeight: 600, color: colors.success }}>{currency.format(guest.amountPaid)}</span>
                    </div>
                    {guest.amount - guest.amountPaid > 0 && (
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <span style={{ fontSize: 13, color: colors.textSecondary }}>Balance Due</span>
                            <span style={{ fontSize: 13, fontWeight: 600, color: '#dc2626' }}>{currency.format(guest.amount - guest.amountPaid)}</span>
                        </div>
                    )}
                </div>

                {/* Dietary Preferences */}
                <div style={labelStyle}>Dietary Preferences</div>
                <div style={valueStyle}>{guest.dietaryPreferences || 'None specified'}</div>

                {/* Emergency Contact */}
                <div style={labelStyle}>Emergency Contact</div>
                <div style={valueStyle}>{guest.emergencyContact} - {guest.emergencyPhone}</div>

                {/* Stay History */}
                {guest.stayHistory.length > 0 && (
                    <>
                        <div style={{ fontSize: 14, fontWeight: 700, color: colors.text, marginBottom: 8, marginTop: 4 }}>Stay History</div>
                        {guest.stayHistory.map((s, i) => (
                            <div key={i} style={{
                                padding: '8px 12px', background: colors.surface, borderRadius: 8,
                                marginBottom: 6, border: `1px solid ${colors.border}`,
                            }}>
                                <div style={{ fontSize: 13, fontWeight: 600, color: colors.text }}>{s.retreatTitle}</div>
                                <div style={{ fontSize: 12, color: colors.textSecondary }}>{s.dates}</div>
                            </div>
                        ))}
                    </>
                )}

                {/* Notes */}
                <div style={{ fontSize: 14, fontWeight: 700, color: colors.text, marginBottom: 8, marginTop: 16 }}>Host Notes</div>
                <textarea
                    value={notes}
                    onChange={e => setNotes(e.target.value)}
                    onBlur={() => onUpdateNotes(guest.id, notes)}
                    rows={4}
                    style={{
                        width: '100%', borderRadius: 8, border: `1px solid ${colors.border}`,
                        padding: 12, fontSize: 13, color: colors.text, resize: 'vertical',
                        fontFamily: 'inherit', outline: 'none', boxSizing: 'border-box',
                    }}
                    placeholder="Add notes about this guest..."
                />
            </div>

            {/* Actions footer */}
            <div style={{
                padding: 16, borderTop: `1px solid ${colors.border}`,
                display: 'flex', flexDirection: 'column', gap: 8,
            }}>
                {showConfirm && (
                    <div style={{
                        background: '#fef3c7', border: '1px solid #fcd34d', borderRadius: 8,
                        padding: 12, marginBottom: 4, fontSize: 13,
                    }}>
                        <div style={{ fontWeight: 600, marginBottom: 4 }}>Confirm: {showConfirm}</div>
                        <div style={{ display: 'flex', gap: 8 }}>
                            <button onClick={() => setShowConfirm(null)} style={{
                                padding: '6px 14px', borderRadius: 6, border: `1px solid ${colors.border}`,
                                background: '#fff', cursor: 'pointer', fontSize: 12, fontWeight: 600,
                            }}>Cancel</button>
                            <button onClick={() => setShowConfirm(null)} style={{
                                padding: '6px 14px', borderRadius: 6, border: 'none',
                                background: '#dc2626', color: '#fff', cursor: 'pointer', fontSize: 12, fontWeight: 600,
                            }}>Confirm</button>
                        </div>
                    </div>
                )}
                <div style={{ display: 'flex', gap: 8 }}>
                    <button style={{
                        flex: 1, padding: '10px 0', borderRadius: 8, border: 'none',
                        background: colors.primary, color: '#fff', fontWeight: 600, fontSize: 13,
                        cursor: 'pointer',
                    }}>
                        Send Message
                    </button>
                    <button style={{
                        flex: 1, padding: '10px 0', borderRadius: 8, border: 'none',
                        background: colors.gold, color: colors.text, fontWeight: 600, fontSize: 13,
                        cursor: 'pointer',
                    }}>
                        Add to VIP
                    </button>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                    <button onClick={() => setShowConfirm('Process Refund')} style={{
                        flex: 1, padding: '10px 0', borderRadius: 8, border: `1px solid ${colors.border}`,
                        background: '#fff', color: colors.text, fontWeight: 600, fontSize: 13,
                        cursor: 'pointer',
                    }}>
                        Refund
                    </button>
                    <button onClick={() => setShowConfirm('Cancel Booking')} style={{
                        flex: 1, padding: '10px 0', borderRadius: 8, border: `1px solid #fca5a5`,
                        background: '#fff', color: '#dc2626', fontWeight: 600, fontSize: 13,
                        cursor: 'pointer',
                    }}>
                        Cancel Booking
                    </button>
                </div>
            </div>
        </div>
    )
}

// ---------------------------------------------------------------------------
// Main Component
// ---------------------------------------------------------------------------

const ALL_STATUSES: { key: GuestStatus | 'all'; label: string }[] = [
    { key: 'all', label: 'All' },
    { key: 'confirmed', label: 'Confirmed' },
    { key: 'pending', label: 'Pending' },
    { key: 'checked_in', label: 'Checked In' },
    { key: 'completed', label: 'Completed' },
    { key: 'cancelled', label: 'Cancelled' },
]

export default function HostGuests() {
    // State
    const [guests, setGuests] = useState<Guest[]>(MOCK_GUESTS)
    const [retreatFilter, setRetreatFilter] = useState<string>('all')
    const [statusFilter, setStatusFilter] = useState<GuestStatus | 'all'>('all')
    const [search, setSearch] = useState('')
    const [sortKey, setSortKey] = useState<SortKey>('name')
    const [sortDir, setSortDir] = useState<SortDir>('asc')
    const [selectedGuest, setSelectedGuest] = useState<Guest | null>(null)
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())

    // Sort handler
    const handleSort = useCallback((key: SortKey) => {
        setSortDir(prev => sortKey === key ? (prev === 'asc' ? 'desc' : 'asc') : 'asc')
        setSortKey(key)
    }, [sortKey])

    // Filtered + sorted guests
    const filteredGuests = useMemo(() => {
        let list = [...guests]

        // Retreat filter
        if (retreatFilter !== 'all') {
            list = list.filter(g => g.retreatId === retreatFilter)
        }

        // Status filter
        if (statusFilter !== 'all') {
            list = list.filter(g => g.status === statusFilter)
        }

        // Search
        if (search.trim()) {
            const q = search.toLowerCase()
            list = list.filter(g =>
                g.name.toLowerCase().includes(q) || g.email.toLowerCase().includes(q)
            )
        }

        // Sort
        list.sort((a, b) => {
            let cmp = 0
            switch (sortKey) {
                case 'name': cmp = a.name.localeCompare(b.name); break
                case 'retreat': cmp = a.retreatTitle.localeCompare(b.retreatTitle); break
                case 'checkIn': cmp = a.checkIn.localeCompare(b.checkIn); break
                case 'status': cmp = a.status.localeCompare(b.status); break
                case 'paymentStatus': cmp = a.paymentStatus.localeCompare(b.paymentStatus); break
                case 'amount': cmp = a.amount - b.amount; break
            }
            return sortDir === 'asc' ? cmp : -cmp
        })

        return list
    }, [guests, retreatFilter, statusFilter, search, sortKey, sortDir])

    // KPIs
    const kpis = useMemo(() => {
        const total = guests.length
        const active = guests.filter(g => g.status === 'confirmed' || g.status === 'pending').length
        const checkedIn = guests.filter(g => g.status === 'checked_in').length
        const returning = guests.filter(g => g.stayHistory.length > 0).length
        const repeatPct = total > 0 ? Math.round((returning / total) * 100) : 0
        return { total, active, checkedIn, repeatPct }
    }, [guests])

    // Bulk selection
    const allFilteredSelected = filteredGuests.length > 0 && filteredGuests.every(g => selectedIds.has(g.id))

    const toggleAll = useCallback(() => {
        if (allFilteredSelected) {
            setSelectedIds(new Set())
        } else {
            setSelectedIds(new Set(filteredGuests.map(g => g.id)))
        }
    }, [allFilteredSelected, filteredGuests])

    const toggleOne = useCallback((id: string) => {
        setSelectedIds(prev => {
            const next = new Set(prev)
            if (next.has(id)) next.delete(id)
            else next.add(id)
            return next
        })
    }, [])

    // Update guest notes
    const handleUpdateNotes = useCallback((id: string, notes: string) => {
        setGuests(prev => prev.map(g => g.id === id ? { ...g, notes } : g))
        if (selectedGuest && selectedGuest.id === id) {
            setSelectedGuest(prev => prev ? { ...prev, notes } : null)
        }
    }, [selectedGuest])

    // Export
    const handleExport = useCallback(() => {
        const csv = guestsToCSV(filteredGuests)
        downloadCSV(csv, `sanctuary-guests-${new Date().toISOString().split('T')[0]}.csv`)
    }, [filteredGuests])

    // Sort arrow
    const sortArrow = (key: SortKey) => sortKey === key ? (sortDir === 'asc' ? ' \u25B2' : ' \u25BC') : ''

    // Header cell style
    const thStyle: React.CSSProperties = {
        padding: '10px 12px', textAlign: 'left', fontSize: 12, fontWeight: 600,
        color: colors.textSecondary, borderBottom: `1px solid ${colors.border}`,
        cursor: 'pointer', userSelect: 'none', whiteSpace: 'nowrap',
    }

    const tdStyle: React.CSSProperties = {
        padding: '12px 12px', fontSize: 13, color: colors.text,
        borderBottom: `1px solid ${colors.border}`, verticalAlign: 'middle',
    }

    return (
        <div style={{ padding: '32px 40px', maxWidth: 1280, margin: '0 auto' }}>
            {/* Page Title */}
            <div style={{ marginBottom: 28 }}>
                <h1 style={{ fontSize: 24, fontWeight: 700, color: colors.text, margin: 0 }}>Guests</h1>
                <p style={{ fontSize: 14, color: colors.textSecondary, margin: '4px 0 0' }}>
                    Manage bookings, guest details, and stay history across all retreats.
                </p>
            </div>

            {/* KPI Cards */}
            <div style={{ display: 'flex', gap: 16, marginBottom: 28, flexWrap: 'wrap' }}>
                <KPICard label="Total Guests" value={kpis.total} sub="All time" color={colors.text} />
                <KPICard label="Active Bookings" value={kpis.active} sub="Confirmed + Pending" color={colors.primary} />
                <KPICard label="Checked In Now" value={kpis.checkedIn} sub="Currently on-site" color={colors.success} />
                <KPICard label="Repeat Guests" value={`${kpis.repeatPct}%`} sub={`${guests.filter(g => g.stayHistory.length > 0).length} returning`} color={colors.gold} />
            </div>

            {/* Filter Bar */}
            <div style={{
                display: 'flex', gap: 12, marginBottom: 20, alignItems: 'center', flexWrap: 'wrap',
            }}>
                {/* Retreat Selector */}
                <select
                    value={retreatFilter}
                    onChange={e => setRetreatFilter(e.target.value)}
                    style={{
                        padding: '8px 12px', borderRadius: 8, border: `1px solid ${colors.border}`,
                        fontSize: 13, color: colors.text, background: '#fff', cursor: 'pointer',
                        outline: 'none', minWidth: 220,
                    }}
                >
                    <option value="all">All Retreats</option>
                    {MOCK_HOST_RETREATS.map(r => (
                        <option key={r.id} value={r.id}>{r.title}</option>
                    ))}
                </select>

                {/* Search */}
                <input
                    type="text"
                    placeholder="Search by name or email..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    style={{
                        padding: '8px 12px', borderRadius: 8, border: `1px solid ${colors.border}`,
                        fontSize: 13, color: colors.text, outline: 'none', minWidth: 220, flex: '0 1 280px',
                    }}
                />

                {/* Export */}
                <button onClick={handleExport} style={{
                    padding: '8px 16px', borderRadius: 8, border: `1px solid ${colors.border}`,
                    background: '#fff', color: colors.text, fontWeight: 600, fontSize: 13,
                    cursor: 'pointer', marginLeft: 'auto', whiteSpace: 'nowrap',
                }}>
                    Export CSV
                </button>
            </div>

            {/* Status Pills */}
            <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
                {ALL_STATUSES.map(s => {
                    const isActive = statusFilter === s.key
                    return (
                        <button
                            key={s.key}
                            onClick={() => setStatusFilter(s.key)}
                            style={{
                                padding: '6px 16px', borderRadius: 999,
                                border: isActive ? 'none' : `1px solid ${colors.border}`,
                                background: isActive ? colors.primary : '#fff',
                                color: isActive ? '#fff' : colors.textSecondary,
                                fontWeight: 600, fontSize: 13, cursor: 'pointer',
                                transition: 'all 0.15s ease',
                            }}
                        >
                            {s.label}
                        </button>
                    )
                })}
            </div>

            {/* Results count */}
            <div style={{ fontSize: 13, color: colors.textSecondary, marginBottom: 12 }}>
                Showing {filteredGuests.length} of {guests.length} guests
                {selectedIds.size > 0 && <span style={{ fontWeight: 600 }}> &middot; {selectedIds.size} selected</span>}
            </div>

            {/* Guest Table */}
            <div style={{
                background: '#fff', borderRadius: 12, border: `1px solid ${colors.border}`,
                overflow: 'hidden', marginBottom: selectedIds.size > 0 ? 72 : 0,
            }}>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ background: colors.surface }}>
                                <th style={{ ...thStyle, width: 40, cursor: 'default' }}>
                                    <input
                                        type="checkbox"
                                        checked={allFilteredSelected}
                                        onChange={toggleAll}
                                        style={{ cursor: 'pointer', accentColor: colors.primary }}
                                    />
                                </th>
                                <th style={thStyle} onClick={() => handleSort('name')}>Guest{sortArrow('name')}</th>
                                <th style={thStyle} onClick={() => handleSort('retreat')}>Retreat{sortArrow('retreat')}</th>
                                <th style={thStyle} onClick={() => handleSort('checkIn')}>Dates{sortArrow('checkIn')}</th>
                                <th style={thStyle} onClick={() => handleSort('status')}>Status{sortArrow('status')}</th>
                                <th style={thStyle} onClick={() => handleSort('paymentStatus')}>Payment{sortArrow('paymentStatus')}</th>
                                <th style={thStyle} onClick={() => handleSort('amount')}>Amount{sortArrow('amount')}</th>
                                <th style={{ ...thStyle, cursor: 'default' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredGuests.map(g => (
                                <tr
                                    key={g.id}
                                    onClick={() => setSelectedGuest(g)}
                                    style={{
                                        cursor: 'pointer',
                                        background: selectedIds.has(g.id) ? '#fdf4f1' : undefined,
                                        transition: 'background 0.1s ease',
                                    }}
                                    onMouseEnter={e => {
                                        if (!selectedIds.has(g.id)) (e.currentTarget as HTMLTableRowElement).style.background = colors.surface
                                    }}
                                    onMouseLeave={e => {
                                        (e.currentTarget as HTMLTableRowElement).style.background = selectedIds.has(g.id) ? '#fdf4f1' : ''
                                    }}
                                >
                                    <td style={tdStyle} onClick={e => e.stopPropagation()}>
                                        <input
                                            type="checkbox"
                                            checked={selectedIds.has(g.id)}
                                            onChange={() => toggleOne(g.id)}
                                            style={{ cursor: 'pointer', accentColor: colors.primary }}
                                        />
                                    </td>
                                    <td style={tdStyle}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                            <div style={{
                                                width: 34, height: 34, borderRadius: '50%', background: colors.primary,
                                                color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                fontSize: 12, fontWeight: 700, flexShrink: 0,
                                            }}>
                                                {g.avatar}
                                            </div>
                                            <div>
                                                <div style={{ fontWeight: 600, fontSize: 13 }}>{g.name}</div>
                                                <div style={{ fontSize: 12, color: colors.textSecondary }}>{g.email}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td style={{ ...tdStyle, maxWidth: 200 }}>
                                        <div style={{ fontSize: 13, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                            {g.retreatTitle}
                                        </div>
                                    </td>
                                    <td style={{ ...tdStyle, whiteSpace: 'nowrap' }}>
                                        {formatDateRange(g.checkIn, g.checkOut)}
                                    </td>
                                    <td style={tdStyle}><StatusBadge status={g.status} /></td>
                                    <td style={tdStyle}><PaymentBadge status={g.paymentStatus} /></td>
                                    <td style={{ ...tdStyle, fontWeight: 600, whiteSpace: 'nowrap' }}>
                                        {currency.format(g.amount)}
                                    </td>
                                    <td style={tdStyle} onClick={e => e.stopPropagation()}>
                                        <button
                                            onClick={() => setSelectedGuest(g)}
                                            style={{
                                                padding: '5px 12px', borderRadius: 6,
                                                border: `1px solid ${colors.border}`, background: '#fff',
                                                color: colors.primary, fontWeight: 600, fontSize: 12,
                                                cursor: 'pointer',
                                            }}
                                        >
                                            View
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {filteredGuests.length === 0 && (
                                <tr>
                                    <td colSpan={8} style={{
                                        padding: 48, textAlign: 'center', color: colors.textSecondary, fontSize: 14,
                                    }}>
                                        No guests match the current filters.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Bulk Actions Floating Bar */}
            {selectedIds.size > 0 && (
                <div style={{
                    position: 'fixed', bottom: 24, left: '50%', transform: 'translateX(-50%)',
                    background: colors.text, color: '#fff', borderRadius: 12,
                    padding: '12px 24px', display: 'flex', alignItems: 'center', gap: 16,
                    boxShadow: '0 8px 32px rgba(0,0,0,0.2)', zIndex: 900,
                }}>
                    <span style={{ fontSize: 13, fontWeight: 600 }}>
                        {selectedIds.size} guest{selectedIds.size > 1 ? 's' : ''} selected
                    </span>
                    <div style={{ width: 1, height: 20, background: 'rgba(255,255,255,0.2)' }} />
                    <button style={{
                        padding: '6px 14px', borderRadius: 6, border: 'none',
                        background: colors.primary, color: '#fff', fontWeight: 600, fontSize: 12, cursor: 'pointer',
                    }}>
                        Email Selected
                    </button>
                    <button onClick={() => {
                        const selected = guests.filter(g => selectedIds.has(g.id))
                        const csv = guestsToCSV(selected)
                        downloadCSV(csv, `sanctuary-guests-selected-${new Date().toISOString().split('T')[0]}.csv`)
                    }} style={{
                        padding: '6px 14px', borderRadius: 6, border: 'none',
                        background: 'rgba(255,255,255,0.15)', color: '#fff', fontWeight: 600, fontSize: 12, cursor: 'pointer',
                    }}>
                        Export
                    </button>
                    <button style={{
                        padding: '6px 14px', borderRadius: 6, border: 'none',
                        background: 'rgba(255,255,255,0.15)', color: '#fff', fontWeight: 600, fontSize: 12, cursor: 'pointer',
                    }}>
                        Update Status
                    </button>
                    <button onClick={() => setSelectedIds(new Set())} style={{
                        padding: '6px 14px', borderRadius: 6, border: '1px solid rgba(255,255,255,0.3)',
                        background: 'transparent', color: '#fff', fontWeight: 600, fontSize: 12, cursor: 'pointer',
                    }}>
                        Clear
                    </button>
                </div>
            )}

            {/* Detail Slide-Out */}
            {selectedGuest && (
                <DetailPanel
                    guest={selectedGuest}
                    onClose={() => setSelectedGuest(null)}
                    onUpdateNotes={handleUpdateNotes}
                />
            )}
        </div>
    )
}
