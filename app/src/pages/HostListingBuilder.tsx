import { useState, useMemo, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

// ── Design System ───────────────────────────────────────────────────────────

const colors = {
    primary: '#E07A5F',
    gold: '#F2CC8F',
    success: '#81B29A',
    text: '#222222',
    textSecondary: '#717171',
    border: '#ebebeb',
    surface: '#f7f7f7',
    white: '#ffffff',
}

// ── Mock Location Database ──────────────────────────────────────────────────

const MOCK_LOCATIONS = [
    { id: 'loc-001', name: 'Amansala Eco-Chic Resort', city: 'Tulum', state: 'Quintana Roo', country: 'Mexico', venueType: 'Beachfront Resort', capacity: 60, amenities: ['Yoga Studio', 'Pool / Cenote', 'Spa & Massage', 'Organic Kitchen', 'Beachfront Access'], verified: true },
    { id: 'loc-002', name: 'Red Rock Spirit Lodge', city: 'Sedona', state: 'AZ', country: 'USA', venueType: 'Desert Lodge', capacity: 30, amenities: ['Yoga Studio', 'Meditation Garden', 'Wi-Fi', 'Private Rooms'], verified: true },
    { id: 'loc-003', name: 'Sayan Terraces', city: 'Ubud', state: 'Bali', country: 'Indonesia', venueType: 'Jungle Villa', capacity: 20, amenities: ['Yoga Studio', 'Pool / Cenote', 'Organic Kitchen', 'Meditation Garden'], verified: true },
    { id: 'loc-004', name: 'Harmony Hotel', city: 'Nosara', state: 'Guanacaste', country: 'Costa Rica', venueType: 'Eco Resort', capacity: 40, amenities: ['Yoga Studio', 'Pool / Cenote', 'Beachfront Access', 'Wi-Fi'], verified: true },
    { id: 'loc-005', name: 'The Omni Grove Park Inn', city: 'Asheville', state: 'NC', country: 'USA', venueType: 'Mountain Lodge', capacity: 200, amenities: ['Wi-Fi', 'Private Rooms', 'Spa & Massage'], verified: true },
    { id: 'loc-006', name: 'Lumeria Maui', city: 'Paia', state: 'HI', country: 'USA', venueType: 'Beachfront Villa', capacity: 24, amenities: ['Yoga Studio', 'Organic Kitchen', 'Meditation Garden', 'Wi-Fi'], verified: true },
    { id: 'loc-007', name: 'Kripalu Center', city: 'Stockbridge', state: 'MA', country: 'USA', venueType: 'Mountain Lodge', capacity: 300, amenities: ['Yoga Studio', 'Private Rooms', 'Organic Kitchen', 'Wi-Fi', 'Meditation Garden'], verified: true },
    { id: 'loc-008', name: 'Esalen Institute', city: 'Big Sur', state: 'CA', country: 'USA', venueType: 'Coastal Retreat', capacity: 120, amenities: ['Yoga Studio', 'Pool / Cenote', 'Organic Kitchen', 'Meditation Garden'], verified: true },
]

// ── Mock Audience Data ──────────────────────────────────────────────────────

const AUDIENCE_BY_TOPIC: Record<string, { count: number; topStates: { state: string; count: number }[]; ageRanges: { range: string; pct: number }[]; avgIncome: string }> = {
    'Yoga Retreat': { count: 14320, topStates: [{ state: 'CA', count: 3210 }, { state: 'TX', count: 1870 }, { state: 'NY', count: 1640 }, { state: 'FL', count: 1380 }, { state: 'CO', count: 920 }], ageRanges: [{ range: '25-34', pct: 32 }, { range: '35-44', pct: 28 }, { range: '45-54', pct: 22 }, { range: '55-64', pct: 12 }, { range: '18-24', pct: 6 }], avgIncome: '$95,000' },
    'Spa Retreat': { count: 8740, topStates: [{ state: 'CA', count: 2100 }, { state: 'FL', count: 1540 }, { state: 'AZ', count: 980 }, { state: 'NY', count: 870 }, { state: 'TX', count: 760 }], ageRanges: [{ range: '35-44', pct: 30 }, { range: '45-54', pct: 27 }, { range: '25-34', pct: 24 }, { range: '55-64', pct: 14 }, { range: '65+', pct: 5 }], avgIncome: '$112,000' },
    'Corporate Retreat': { count: 5280, topStates: [{ state: 'NY', count: 1120 }, { state: 'CA', count: 980 }, { state: 'IL', count: 640 }, { state: 'TX', count: 590 }, { state: 'GA', count: 410 }], ageRanges: [{ range: '35-44', pct: 38 }, { range: '45-54', pct: 32 }, { range: '25-34', pct: 18 }, { range: '55-64', pct: 10 }, { range: '18-24', pct: 2 }], avgIncome: '$145,000' },
    'Mountain Retreat': { count: 6910, topStates: [{ state: 'CO', count: 1640 }, { state: 'NC', count: 890 }, { state: 'UT', count: 720 }, { state: 'CA', count: 680 }, { state: 'WA', count: 540 }], ageRanges: [{ range: '25-34', pct: 34 }, { range: '35-44', pct: 26 }, { range: '45-54', pct: 20 }, { range: '18-24', pct: 12 }, { range: '55-64', pct: 8 }], avgIncome: '$88,000' },
    'Island Retreat': { count: 10450, topStates: [{ state: 'FL', count: 2240 }, { state: 'CA', count: 1870 }, { state: 'NY', count: 1310 }, { state: 'TX', count: 1050 }, { state: 'HI', count: 690 }], ageRanges: [{ range: '35-44', pct: 29 }, { range: '45-54', pct: 26 }, { range: '25-34', pct: 23 }, { range: '55-64', pct: 15 }, { range: '65+', pct: 7 }], avgIncome: '$124,000' },
    'Wellness Retreat': { count: 11200, topStates: [{ state: 'CA', count: 2800 }, { state: 'NY', count: 1680 }, { state: 'FL', count: 1400 }, { state: 'TX', count: 1120 }, { state: 'AZ', count: 840 }], ageRanges: [{ range: '35-44', pct: 31 }, { range: '25-34', pct: 27 }, { range: '45-54', pct: 24 }, { range: '55-64', pct: 13 }, { range: '18-24', pct: 5 }], avgIncome: '$105,000' },
    'Meditation Retreat': { count: 7650, topStates: [{ state: 'CA', count: 1910 }, { state: 'NY', count: 1150 }, { state: 'CO', count: 920 }, { state: 'OR', count: 690 }, { state: 'WA', count: 610 }], ageRanges: [{ range: '35-44', pct: 30 }, { range: '45-54', pct: 28 }, { range: '25-34', pct: 22 }, { range: '55-64', pct: 14 }, { range: '65+', pct: 6 }], avgIncome: '$98,000' },
    'Adventure Retreat': { count: 9380, topStates: [{ state: 'CO', count: 2350 }, { state: 'CA', count: 1870 }, { state: 'UT', count: 1130 }, { state: 'WA', count: 940 }, { state: 'OR', count: 750 }], ageRanges: [{ range: '25-34', pct: 36 }, { range: '18-24', pct: 22 }, { range: '35-44', pct: 24 }, { range: '45-54', pct: 12 }, { range: '55-64', pct: 6 }], avgIncome: '$82,000' },
}

// ── Constants ───────────────────────────────────────────────────────────────

const STEP_LABELS = ['Location', 'Details', 'Schedule', 'Media', 'Audience', 'Review']

const THEME_TAGS = [
    'Yoga', 'Meditation', 'Breathwork', 'Sound Healing', 'Wellness', 'Detox',
    'Corporate', 'Surf', 'Hiking', 'Cooking', 'Dance', 'Plant Medicine',
    'Silent', 'Nature', 'Team Building',
]

const VENUE_TYPES = ['Beachfront Resort', 'Mountain Lodge', 'Desert Lodge', 'Jungle Villa', 'Eco Resort', 'Coastal Retreat', 'Beachfront Villa', 'Urban Center', 'Farmstead', 'Other']

const AMENITIES = [
    'Yoga Studio', 'Pool / Cenote', 'Spa & Massage', 'Organic Kitchen',
    'Wi-Fi', 'Private Rooms', 'Beachfront Access', 'Meditation Garden',
]

const INTENT_TOPICS = [
    'Yoga Retreat', 'Spa Retreat', 'Corporate Retreat', 'Mountain Retreat',
    'Island Retreat', 'Wellness Retreat', 'Meditation Retreat', 'Adventure Retreat',
]

const CANCELLATION_POLICIES = [
    { value: 'flexible', label: 'Flexible: full refund 7 days before' },
    { value: 'moderate', label: 'Moderate: full refund 14 days before' },
    { value: 'strict', label: 'Strict: 50% refund 14 days before' },
    { value: 'non-refundable', label: 'Non-refundable' },
]

// ── Types ───────────────────────────────────────────────────────────────────

interface LocationData {
    selectedLocationId: string
    isAddingNew: boolean
    newLocation: {
        name: string
        address: string
        city: string
        state: string
        country: string
        venueType: string
        capacity: string
        amenities: string[]
    }
}

interface DetailsData {
    title: string
    description: string
    themeTags: string[]
    groupSize: 'intimate' | 'medium' | 'large'
    difficulty: 'all' | 'beginner' | 'intermediate' | 'advanced'
    included: string[]
    notIncluded: string[]
}

interface AccommodationRow {
    name: string
    type: string
    price: string
    capacity: string
}

interface ScheduleData {
    startDate: string
    endDate: string
    earlyBirdPrice: string
    earlyBirdUntil: string
    standardPrice: string
    premiumPrice: string
    premiumIncludes: string
    depositPercent: string
    cancellationPolicy: string
    accommodations: AccommodationRow[]
}

interface MediaData {
    videoUrl: string
    guideName: string
    guideBio: string
}

interface AudienceData {
    selectedTopics: string[]
}

// ── Shared Styles ───────────────────────────────────────────────────────────

const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '10px 12px',
    fontSize: 14,
    border: `1px solid ${colors.border}`,
    borderRadius: 8,
    outline: 'none',
    color: colors.text,
    boxSizing: 'border-box',
    transition: 'border-color 0.2s ease',
}

const inputErrorStyle: React.CSSProperties = {
    ...inputStyle,
    borderColor: colors.primary,
    boxShadow: '0 0 0 2px rgba(224,122,95,0.15)',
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

// ── Progress Bar ────────────────────────────────────────────────────────────

function ProgressBar({ step }: { step: number }) {
    return (
        <div style={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'center',
            padding: '32px 24px 24px',
            gap: 0,
        }}>
            {STEP_LABELS.map((label, i) => {
                const filled = i <= step
                const isLast = i === STEP_LABELS.length - 1
                return (
                    <div key={label} style={{ display: 'flex', alignItems: 'flex-start', flexShrink: 0 }}>
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: 80 }}>
                            <div style={{
                                width: 28,
                                height: 28,
                                borderRadius: '50%',
                                background: filled ? colors.primary : '#fff',
                                border: `2px solid ${filled ? colors.primary : colors.border}`,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: 13,
                                fontWeight: 700,
                                color: filled ? '#fff' : colors.textSecondary,
                                transition: 'all 0.3s ease',
                            }}>
                                {i < step ? '\u2713' : i + 1}
                            </div>
                            <div style={{
                                fontSize: 11,
                                fontWeight: filled ? 600 : 400,
                                color: filled ? colors.text : colors.textSecondary,
                                marginTop: 6,
                                textAlign: 'center',
                                transition: 'all 0.3s ease',
                            }}>
                                {label}
                            </div>
                        </div>
                        {!isLast && (
                            <div style={{
                                width: 48,
                                height: 2,
                                background: i < step ? colors.primary : colors.border,
                                marginTop: 14,
                                transition: 'background 0.3s ease',
                            }} />
                        )}
                    </div>
                )
            })}
        </div>
    )
}

// ── Photo Placeholder ───────────────────────────────────────────────────────

function PhotoPlaceholder({ width, height, label, borderRadius }: {
    width: number
    height: number
    label: string
    borderRadius?: number | string
}) {
    const [hovered, setHovered] = useState(false)
    return (
        <div
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            style={{
                width,
                height,
                borderRadius: borderRadius ?? 12,
                border: `2px dashed ${hovered ? colors.primary : colors.border}`,
                background: hovered ? 'rgba(224,122,95,0.04)' : colors.surface,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                gap: 6,
                flexShrink: 0,
            }}
        >
            <span style={{ fontSize: 24, color: colors.textSecondary }}>+</span>
            <span style={{ fontSize: 11, color: colors.textSecondary, fontWeight: 500 }}>{label}</span>
        </div>
    )
}

// ── Step 1: Location ────────────────────────────────────────────────────────

function StepLocation({ data, onChange, errors }: {
    data: LocationData
    onChange: (d: LocationData) => void
    errors: Set<string>
}) {
    const [searchQuery, setSearchQuery] = useState('')
    const [showDropdown, setShowDropdown] = useState(false)

    const filteredLocations = useMemo(() => {
        if (!searchQuery.trim()) return []
        const q = searchQuery.toLowerCase()
        return MOCK_LOCATIONS.filter(loc =>
            loc.name.toLowerCase().includes(q) ||
            loc.city.toLowerCase().includes(q) ||
            loc.country.toLowerCase().includes(q) ||
            loc.venueType.toLowerCase().includes(q)
        )
    }, [searchQuery])

    const selectedLocation = MOCK_LOCATIONS.find(l => l.id === data.selectedLocationId)

    const selectLocation = (id: string) => {
        onChange({ ...data, selectedLocationId: id, isAddingNew: false })
        setSearchQuery('')
        setShowDropdown(false)
    }

    const toggleAddNew = () => {
        onChange({ ...data, isAddingNew: !data.isAddingNew, selectedLocationId: '' })
    }

    const setNew = (key: keyof LocationData['newLocation'], val: string) => {
        onChange({ ...data, newLocation: { ...data.newLocation, [key]: val } })
    }

    const toggleAmenity = (a: string) => {
        const current = data.newLocation.amenities
        const next = current.includes(a) ? current.filter(x => x !== a) : [...current, a]
        onChange({ ...data, newLocation: { ...data.newLocation, amenities: next } })
    }

    return (
        <div style={{ maxWidth: 560, margin: '0 auto' }}>
            <h2 style={{ fontSize: 24, fontWeight: 700, color: colors.text, marginBottom: 4, marginTop: 0 }}>
                Where is your retreat?
            </h2>
            <p style={{ fontSize: 14, color: colors.textSecondary, marginBottom: 28 }}>
                Search for an existing venue or add a new location.
            </p>

            {/* Search */}
            <div style={{ position: 'relative', marginBottom: 16 }}>
                <label style={labelStyle}>Search Locations</label>
                <input
                    style={errors.has('location') && !selectedLocation && !data.isAddingNew ? inputErrorStyle : inputStyle}
                    value={searchQuery}
                    onChange={e => { setSearchQuery(e.target.value); setShowDropdown(true) }}
                    onFocus={() => { if (searchQuery.trim()) setShowDropdown(true) }}
                    placeholder="Search by name, city, or country..."
                />
                {errors.has('location') && !selectedLocation && !data.isAddingNew && (
                    <span style={{ fontSize: 11, color: colors.primary, marginTop: 2, display: 'block' }}>Please select or add a location</span>
                )}

                {/* Dropdown */}
                {showDropdown && filteredLocations.length > 0 && (
                    <div style={{
                        position: 'absolute',
                        top: '100%',
                        left: 0,
                        right: 0,
                        background: '#fff',
                        border: `1px solid ${colors.border}`,
                        borderRadius: 8,
                        boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
                        zIndex: 10,
                        maxHeight: 280,
                        overflowY: 'auto',
                        marginTop: 4,
                    }}>
                        {filteredLocations.map(loc => (
                            <div
                                key={loc.id}
                                onClick={() => selectLocation(loc.id)}
                                style={{
                                    padding: '12px 16px',
                                    cursor: 'pointer',
                                    borderBottom: `1px solid ${colors.surface}`,
                                    transition: 'background 0.15s ease',
                                }}
                                onMouseEnter={e => { e.currentTarget.style.background = colors.surface }}
                                onMouseLeave={e => { e.currentTarget.style.background = '#fff' }}
                            >
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                    <span style={{ fontSize: 14, fontWeight: 600, color: colors.text }}>{loc.name}</span>
                                    {loc.verified && (
                                        <span style={{
                                            fontSize: 10,
                                            fontWeight: 600,
                                            color: colors.success,
                                            background: 'rgba(129,178,154,0.12)',
                                            padding: '2px 6px',
                                            borderRadius: 4,
                                        }}>Verified</span>
                                    )}
                                </div>
                                <div style={{ fontSize: 12, color: colors.textSecondary, marginTop: 2 }}>
                                    {loc.city}, {loc.country} &middot; {loc.venueType} &middot; Up to {loc.capacity} guests
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Selected location card */}
            {selectedLocation && (
                <div style={{
                    background: '#fff',
                    border: `2px solid ${colors.primary}`,
                    borderRadius: 12,
                    padding: 20,
                    marginBottom: 20,
                }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <span style={{ fontSize: 16, fontWeight: 700, color: colors.text }}>
                                    {selectedLocation.name}
                                </span>
                                {selectedLocation.verified && (
                                    <span style={{
                                        fontSize: 10,
                                        fontWeight: 600,
                                        color: colors.success,
                                        background: 'rgba(129,178,154,0.12)',
                                        padding: '2px 6px',
                                        borderRadius: 4,
                                    }}>Verified</span>
                                )}
                            </div>
                            <div style={{ fontSize: 13, color: colors.textSecondary, marginTop: 4 }}>
                                {selectedLocation.city}, {selectedLocation.state}, {selectedLocation.country}
                            </div>
                            <div style={{ fontSize: 13, color: colors.textSecondary, marginTop: 2 }}>
                                {selectedLocation.venueType} &middot; Up to {selectedLocation.capacity} guests
                            </div>
                            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
                                {selectedLocation.amenities.map(a => (
                                    <span key={a} style={{
                                        padding: '3px 10px',
                                        fontSize: 11,
                                        borderRadius: 999,
                                        background: colors.surface,
                                        border: `1px solid ${colors.border}`,
                                        color: colors.textSecondary,
                                    }}>{a}</span>
                                ))}
                            </div>
                        </div>
                        <button
                            onClick={() => onChange({ ...data, selectedLocationId: '' })}
                            style={{
                                background: 'none',
                                border: 'none',
                                fontSize: 18,
                                color: colors.textSecondary,
                                cursor: 'pointer',
                                padding: 4,
                            }}
                        >
                            &times;
                        </button>
                    </div>
                </div>
            )}

            {/* OR divider */}
            {!selectedLocation && (
                <>
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 16,
                        margin: '24px 0',
                    }}>
                        <div style={{ flex: 1, height: 1, background: colors.border }} />
                        <span style={{ fontSize: 13, color: colors.textSecondary, fontWeight: 500 }}>or</span>
                        <div style={{ flex: 1, height: 1, background: colors.border }} />
                    </div>

                    {/* Add new toggle */}
                    <button
                        onClick={toggleAddNew}
                        style={{
                            width: '100%',
                            padding: '14px 16px',
                            fontSize: 14,
                            fontWeight: 600,
                            border: `1px solid ${data.isAddingNew ? colors.primary : colors.border}`,
                            borderRadius: 8,
                            background: data.isAddingNew ? 'rgba(224,122,95,0.04)' : '#fff',
                            color: data.isAddingNew ? colors.primary : colors.text,
                            cursor: 'pointer',
                            transition: 'all 0.2s ease',
                            textAlign: 'left',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                        }}
                    >
                        Add a New Location
                        <span style={{ fontSize: 18, transform: data.isAddingNew ? 'rotate(45deg)' : 'none', transition: 'transform 0.2s ease' }}>+</span>
                    </button>

                    {/* New location form */}
                    {data.isAddingNew && (
                        <div style={{
                            marginTop: 16,
                            padding: 20,
                            background: colors.surface,
                            borderRadius: 12,
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 14,
                        }}>
                            <div style={{
                                fontSize: 12,
                                color: colors.textSecondary,
                                background: 'rgba(242,204,143,0.2)',
                                padding: '8px 12px',
                                borderRadius: 6,
                                lineHeight: 1.4,
                            }}>
                                New locations will be reviewed and added to our database for other hosts.
                            </div>
                            <div>
                                <label style={labelStyle}>Location Name *</label>
                                <input
                                    style={errors.has('newName') ? inputErrorStyle : inputStyle}
                                    value={data.newLocation.name}
                                    onChange={e => setNew('name', e.target.value)}
                                    placeholder="e.g. Mountain Haven Retreat Center"
                                />
                                {errors.has('newName') && <span style={{ fontSize: 11, color: colors.primary, marginTop: 2, display: 'block' }}>Required</span>}
                            </div>
                            <div>
                                <label style={labelStyle}>Address</label>
                                <input style={inputStyle} value={data.newLocation.address} onChange={e => setNew('address', e.target.value)} placeholder="Street address" />
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                                <div>
                                    <label style={labelStyle}>City *</label>
                                    <input
                                        style={errors.has('newCity') ? inputErrorStyle : inputStyle}
                                        value={data.newLocation.city}
                                        onChange={e => setNew('city', e.target.value)}
                                        placeholder="City"
                                    />
                                    {errors.has('newCity') && <span style={{ fontSize: 11, color: colors.primary, marginTop: 2, display: 'block' }}>Required</span>}
                                </div>
                                <div>
                                    <label style={labelStyle}>State / Province</label>
                                    <input style={inputStyle} value={data.newLocation.state} onChange={e => setNew('state', e.target.value)} placeholder="State" />
                                </div>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                                <div>
                                    <label style={labelStyle}>Country *</label>
                                    <input
                                        style={errors.has('newCountry') ? inputErrorStyle : inputStyle}
                                        value={data.newLocation.country}
                                        onChange={e => setNew('country', e.target.value)}
                                        placeholder="Country"
                                    />
                                    {errors.has('newCountry') && <span style={{ fontSize: 11, color: colors.primary, marginTop: 2, display: 'block' }}>Required</span>}
                                </div>
                                <div>
                                    <label style={labelStyle}>Venue Type</label>
                                    <select
                                        style={{ ...inputStyle, background: '#fff' }}
                                        value={data.newLocation.venueType}
                                        onChange={e => setNew('venueType', e.target.value)}
                                    >
                                        {VENUE_TYPES.map(v => <option key={v} value={v}>{v}</option>)}
                                    </select>
                                </div>
                            </div>
                            <div>
                                <label style={labelStyle}>Max Capacity</label>
                                <input style={inputStyle} type="number" value={data.newLocation.capacity} onChange={e => setNew('capacity', e.target.value)} placeholder="e.g. 30" />
                            </div>
                            <div>
                                <label style={labelStyle}>Amenities</label>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 4 }}>
                                    {AMENITIES.map(a => {
                                        const checked = data.newLocation.amenities.includes(a)
                                        return (
                                            <label
                                                key={a}
                                                style={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: 8,
                                                    padding: '8px 12px',
                                                    borderRadius: 8,
                                                    border: `1px solid ${checked ? colors.primary : colors.border}`,
                                                    background: checked ? 'rgba(224,122,95,0.04)' : '#fff',
                                                    cursor: 'pointer',
                                                    transition: 'all 0.15s ease',
                                                    fontSize: 13,
                                                    color: checked ? colors.text : colors.textSecondary,
                                                    fontWeight: checked ? 600 : 400,
                                                }}
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={checked}
                                                    onChange={() => toggleAmenity(a)}
                                                    style={{ accentColor: colors.primary }}
                                                />
                                                {a}
                                            </label>
                                        )
                                    })}
                                </div>
                            </div>
                        </div>
                    )}
                </>
            )}
        </div>
    )
}

// ── Step 2: Details ─────────────────────────────────────────────────────────

function StepDetails({ data, onChange, errors }: {
    data: DetailsData
    onChange: (d: DetailsData) => void
    errors: Set<string>
}) {
    const set = <K extends keyof DetailsData>(key: K, val: DetailsData[K]) => onChange({ ...data, [key]: val })

    const toggleTag = (tag: string) => {
        const next = data.themeTags.includes(tag)
            ? data.themeTags.filter(t => t !== tag)
            : [...data.themeTags, tag]
        set('themeTags', next)
    }

    const updateListItem = (field: 'included' | 'notIncluded', index: number, value: string) => {
        const arr = [...data[field]]
        arr[index] = value
        set(field, arr)
    }

    const addListItem = (field: 'included' | 'notIncluded') => {
        set(field, [...data[field], ''])
    }

    const removeListItem = (field: 'included' | 'notIncluded', index: number) => {
        set(field, data[field].filter((_, i) => i !== index))
    }

    const groupSizes: { key: DetailsData['groupSize']; label: string; desc: string }[] = [
        { key: 'intimate', label: 'Intimate', desc: '1-8' },
        { key: 'medium', label: 'Medium', desc: '9-18' },
        { key: 'large', label: 'Large', desc: '19+' },
    ]

    const difficulties: { key: DetailsData['difficulty']; label: string }[] = [
        { key: 'all', label: 'All Levels' },
        { key: 'beginner', label: 'Beginner' },
        { key: 'intermediate', label: 'Intermediate' },
        { key: 'advanced', label: 'Advanced' },
    ]

    return (
        <div style={{ maxWidth: 560, margin: '0 auto' }}>
            <h2 style={{ fontSize: 24, fontWeight: 700, color: colors.text, marginBottom: 4, marginTop: 0 }}>
                Retreat Details
            </h2>
            <p style={{ fontSize: 14, color: colors.textSecondary, marginBottom: 28 }}>
                Describe your retreat so guests know what to expect.
            </p>

            {/* Title */}
            <div style={{ marginBottom: 20 }}>
                <label style={labelStyle}>Retreat Title *</label>
                <input
                    style={errors.has('title') ? inputErrorStyle : inputStyle}
                    value={data.title}
                    onChange={e => set('title', e.target.value)}
                    placeholder="e.g. 7-Day Tulum Vinyasa Immersion"
                />
                {errors.has('title') && <span style={{ fontSize: 11, color: colors.primary, marginTop: 2, display: 'block' }}>Required</span>}
            </div>

            {/* Description */}
            <div style={{ marginBottom: 20 }}>
                <label style={labelStyle}>Description *</label>
                <textarea
                    style={{
                        ...inputStyle,
                        ...(errors.has('description') ? { borderColor: colors.primary, boxShadow: '0 0 0 2px rgba(224,122,95,0.15)' } : {}),
                        minHeight: 100,
                        resize: 'vertical',
                        fontFamily: 'inherit',
                    }}
                    value={data.description}
                    onChange={e => { if (e.target.value.length <= 1000) set('description', e.target.value) }}
                    placeholder="Describe the experience, daily schedule, and what makes this retreat special..."
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
                    {errors.has('description') ? (
                        <span style={{ fontSize: 11, color: colors.primary }}>Required</span>
                    ) : <span />}
                    <span style={{ fontSize: 11, color: data.description.length > 900 ? colors.primary : colors.textSecondary }}>
                        {data.description.length}/1000
                    </span>
                </div>
            </div>

            {/* Theme Tags */}
            <div style={{ marginBottom: 20 }}>
                <label style={labelStyle}>Themes *</label>
                {errors.has('themes') && <span style={{ fontSize: 11, color: colors.primary, display: 'block', marginBottom: 4 }}>Select at least one theme</span>}
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 4 }}>
                    {THEME_TAGS.map(tag => {
                        const selected = data.themeTags.includes(tag)
                        return (
                            <button
                                key={tag}
                                onClick={() => toggleTag(tag)}
                                style={{
                                    padding: '6px 14px',
                                    fontSize: 13,
                                    fontWeight: selected ? 600 : 400,
                                    border: `1px solid ${selected ? colors.primary : colors.border}`,
                                    borderRadius: 999,
                                    background: selected ? 'rgba(224,122,95,0.08)' : '#fff',
                                    color: selected ? colors.primary : colors.textSecondary,
                                    cursor: 'pointer',
                                    transition: 'all 0.15s ease',
                                }}
                            >
                                {tag}
                            </button>
                        )
                    })}
                </div>
            </div>

            {/* Group Size */}
            <div style={{ marginBottom: 20 }}>
                <label style={labelStyle}>Group Size</label>
                <div style={{ display: 'flex', gap: 0, marginTop: 4 }}>
                    {groupSizes.map((gs, i) => {
                        const selected = data.groupSize === gs.key
                        return (
                            <button
                                key={gs.key}
                                onClick={() => set('groupSize', gs.key)}
                                style={{
                                    flex: 1,
                                    padding: '10px 12px',
                                    fontSize: 13,
                                    fontWeight: selected ? 600 : 400,
                                    border: `1px solid ${selected ? colors.primary : colors.border}`,
                                    borderLeft: i === 0 ? `1px solid ${selected ? colors.primary : colors.border}` : 'none',
                                    borderRadius: i === 0 ? '8px 0 0 8px' : i === groupSizes.length - 1 ? '0 8px 8px 0' : 0,
                                    background: selected ? 'rgba(224,122,95,0.08)' : '#fff',
                                    color: selected ? colors.primary : colors.text,
                                    cursor: 'pointer',
                                    transition: 'all 0.15s ease',
                                }}
                            >
                                {gs.label} <span style={{ color: colors.textSecondary, fontWeight: 400 }}>({gs.desc})</span>
                            </button>
                        )
                    })}
                </div>
            </div>

            {/* Difficulty */}
            <div style={{ marginBottom: 24 }}>
                <label style={labelStyle}>Difficulty Level</label>
                <div style={{ display: 'flex', gap: 0, marginTop: 4 }}>
                    {difficulties.map((d, i) => {
                        const selected = data.difficulty === d.key
                        return (
                            <button
                                key={d.key}
                                onClick={() => set('difficulty', d.key)}
                                style={{
                                    flex: 1,
                                    padding: '10px 12px',
                                    fontSize: 13,
                                    fontWeight: selected ? 600 : 400,
                                    border: `1px solid ${selected ? colors.primary : colors.border}`,
                                    borderLeft: i === 0 ? `1px solid ${selected ? colors.primary : colors.border}` : 'none',
                                    borderRadius: i === 0 ? '8px 0 0 8px' : i === difficulties.length - 1 ? '0 8px 8px 0' : 0,
                                    background: selected ? 'rgba(224,122,95,0.08)' : '#fff',
                                    color: selected ? colors.primary : colors.text,
                                    cursor: 'pointer',
                                    transition: 'all 0.15s ease',
                                }}
                            >
                                {d.label}
                            </button>
                        )
                    })}
                </div>
            </div>

            {/* What's Included */}
            <div style={{ marginBottom: 20 }}>
                <label style={labelStyle}>What's Included</label>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 4 }}>
                    {data.included.map((item, i) => (
                        <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                            <input
                                style={inputStyle}
                                value={item}
                                onChange={e => updateListItem('included', i, e.target.value)}
                                placeholder="e.g. Daily yoga classes, organic meals..."
                            />
                            <button
                                onClick={() => removeListItem('included', i)}
                                style={{
                                    background: 'none',
                                    border: 'none',
                                    fontSize: 18,
                                    color: colors.textSecondary,
                                    cursor: 'pointer',
                                    padding: '4px 8px',
                                    flexShrink: 0,
                                }}
                            >
                                &times;
                            </button>
                        </div>
                    ))}
                    <button
                        onClick={() => addListItem('included')}
                        style={{
                            padding: '8px 16px',
                            fontSize: 13,
                            fontWeight: 500,
                            border: `1px dashed ${colors.border}`,
                            borderRadius: 8,
                            background: 'transparent',
                            color: colors.textSecondary,
                            cursor: 'pointer',
                            transition: 'all 0.15s ease',
                        }}
                    >
                        + Add Item
                    </button>
                </div>
            </div>

            {/* What's Not Included */}
            <div>
                <label style={labelStyle}>What's Not Included</label>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 4 }}>
                    {data.notIncluded.map((item, i) => (
                        <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                            <input
                                style={inputStyle}
                                value={item}
                                onChange={e => updateListItem('notIncluded', i, e.target.value)}
                                placeholder="e.g. Flights, travel insurance..."
                            />
                            <button
                                onClick={() => removeListItem('notIncluded', i)}
                                style={{
                                    background: 'none',
                                    border: 'none',
                                    fontSize: 18,
                                    color: colors.textSecondary,
                                    cursor: 'pointer',
                                    padding: '4px 8px',
                                    flexShrink: 0,
                                }}
                            >
                                &times;
                            </button>
                        </div>
                    ))}
                    <button
                        onClick={() => addListItem('notIncluded')}
                        style={{
                            padding: '8px 16px',
                            fontSize: 13,
                            fontWeight: 500,
                            border: `1px dashed ${colors.border}`,
                            borderRadius: 8,
                            background: 'transparent',
                            color: colors.textSecondary,
                            cursor: 'pointer',
                            transition: 'all 0.15s ease',
                        }}
                    >
                        + Add Item
                    </button>
                </div>
            </div>
        </div>
    )
}

// ── Step 3: Schedule & Pricing ──────────────────────────────────────────────

function StepSchedule({ data, onChange, errors }: {
    data: ScheduleData
    onChange: (d: ScheduleData) => void
    errors: Set<string>
}) {
    const set = <K extends keyof ScheduleData>(key: K, val: ScheduleData[K]) => onChange({ ...data, [key]: val })

    const durationDays = useMemo(() => {
        if (!data.startDate || !data.endDate) return null
        const start = new Date(data.startDate + 'T12:00:00')
        const end = new Date(data.endDate + 'T12:00:00')
        const diff = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
        return diff > 0 ? diff : null
    }, [data.startDate, data.endDate])

    const updateAccommodation = (index: number, key: keyof AccommodationRow, value: string) => {
        const rows = [...data.accommodations]
        rows[index] = { ...rows[index], [key]: value }
        set('accommodations', rows)
    }

    const addAccommodation = () => {
        set('accommodations', [...data.accommodations, { name: '', type: 'Private', price: '', capacity: '' }])
    }

    const removeAccommodation = (index: number) => {
        set('accommodations', data.accommodations.filter((_, i) => i !== index))
    }

    return (
        <div style={{ maxWidth: 600, margin: '0 auto' }}>
            <h2 style={{ fontSize: 24, fontWeight: 700, color: colors.text, marginBottom: 4, marginTop: 0 }}>
                Schedule & Pricing
            </h2>
            <p style={{ fontSize: 14, color: colors.textSecondary, marginBottom: 28 }}>
                Set your dates, pricing tiers, and accommodation options.
            </p>

            {/* Dates */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 8 }}>
                <div>
                    <label style={labelStyle}>Start Date *</label>
                    <input
                        style={errors.has('startDate') ? inputErrorStyle : inputStyle}
                        type="date"
                        value={data.startDate}
                        onChange={e => set('startDate', e.target.value)}
                    />
                    {errors.has('startDate') && <span style={{ fontSize: 11, color: colors.primary, marginTop: 2, display: 'block' }}>Required</span>}
                </div>
                <div>
                    <label style={labelStyle}>End Date *</label>
                    <input
                        style={errors.has('endDate') ? inputErrorStyle : inputStyle}
                        type="date"
                        value={data.endDate}
                        onChange={e => set('endDate', e.target.value)}
                    />
                    {errors.has('endDate') && <span style={{ fontSize: 11, color: colors.primary, marginTop: 2, display: 'block' }}>Required</span>}
                </div>
            </div>
            {durationDays !== null && (
                <div style={{ fontSize: 13, color: colors.success, fontWeight: 600, marginBottom: 24 }}>
                    {durationDays} {durationDays === 1 ? 'day' : 'days'} / {durationDays - 1 > 0 ? durationDays - 1 : 0} {durationDays - 1 === 1 ? 'night' : 'nights'}
                </div>
            )}
            {durationDays === null && <div style={{ marginBottom: 24 }} />}

            {/* Pricing Tiers */}
            <div style={{
                background: '#fff',
                border: `1px solid ${colors.border}`,
                borderRadius: 12,
                padding: 20,
                marginBottom: 24,
            }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: colors.text, marginBottom: 16 }}>Pricing Tiers</div>

                {/* Early Bird */}
                <div style={{ marginBottom: 16, paddingBottom: 16, borderBottom: `1px solid ${colors.surface}` }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: colors.gold, marginBottom: 8 }}>Early Bird</div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                        <div>
                            <label style={labelStyle}>Price ($) *</label>
                            <input
                                style={errors.has('earlyBirdPrice') ? inputErrorStyle : inputStyle}
                                type="number"
                                value={data.earlyBirdPrice}
                                onChange={e => set('earlyBirdPrice', e.target.value)}
                                placeholder="1800"
                            />
                            {errors.has('earlyBirdPrice') && <span style={{ fontSize: 11, color: colors.primary, marginTop: 2, display: 'block' }}>Required</span>}
                        </div>
                        <div>
                            <label style={labelStyle}>Available Until</label>
                            <input
                                style={inputStyle}
                                type="date"
                                value={data.earlyBirdUntil}
                                onChange={e => set('earlyBirdUntil', e.target.value)}
                            />
                        </div>
                    </div>
                </div>

                {/* Standard */}
                <div style={{ marginBottom: 16, paddingBottom: 16, borderBottom: `1px solid ${colors.surface}` }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: colors.primary, marginBottom: 8 }}>Standard</div>
                    <div>
                        <label style={labelStyle}>Price ($) *</label>
                        <input
                            style={errors.has('standardPrice') ? inputErrorStyle : inputStyle}
                            type="number"
                            value={data.standardPrice}
                            onChange={e => set('standardPrice', e.target.value)}
                            placeholder="2400"
                        />
                        {errors.has('standardPrice') && <span style={{ fontSize: 11, color: colors.primary, marginTop: 2, display: 'block' }}>Required</span>}
                    </div>
                </div>

                {/* Premium */}
                <div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: colors.text, marginBottom: 8 }}>Premium</div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                        <div>
                            <label style={labelStyle}>Price ($)</label>
                            <input
                                style={inputStyle}
                                type="number"
                                value={data.premiumPrice}
                                onChange={e => set('premiumPrice', e.target.value)}
                                placeholder="3200"
                            />
                        </div>
                        <div>
                            <label style={labelStyle}>Includes</label>
                            <input
                                style={inputStyle}
                                value={data.premiumIncludes}
                                onChange={e => set('premiumIncludes', e.target.value)}
                                placeholder="Private room, spa credit..."
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Deposit & Cancellation */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
                <div>
                    <label style={labelStyle}>Deposit (%)</label>
                    <input
                        style={inputStyle}
                        type="number"
                        value={data.depositPercent}
                        onChange={e => set('depositPercent', e.target.value)}
                        placeholder="25"
                    />
                </div>
                <div>
                    <label style={labelStyle}>Cancellation Policy</label>
                    <select
                        style={{ ...inputStyle, background: '#fff' }}
                        value={data.cancellationPolicy}
                        onChange={e => set('cancellationPolicy', e.target.value)}
                    >
                        {CANCELLATION_POLICIES.map(p => (
                            <option key={p.value} value={p.value}>{p.label}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Accommodations */}
            <div>
                <label style={labelStyle}>Accommodations</label>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 8 }}>
                    {data.accommodations.map((row, i) => (
                        <div key={i} style={{
                            display: 'grid',
                            gridTemplateColumns: '2fr 1fr 1fr 0.8fr auto',
                            gap: 8,
                            alignItems: 'end',
                        }}>
                            <div>
                                {i === 0 && <label style={{ ...labelStyle, fontSize: 10 }}>Room Name</label>}
                                <input
                                    style={inputStyle}
                                    value={row.name}
                                    onChange={e => updateAccommodation(i, 'name', e.target.value)}
                                    placeholder="e.g. Ocean View Suite"
                                />
                            </div>
                            <div>
                                {i === 0 && <label style={{ ...labelStyle, fontSize: 10 }}>Type</label>}
                                <select
                                    style={{ ...inputStyle, background: '#fff' }}
                                    value={row.type}
                                    onChange={e => updateAccommodation(i, 'type', e.target.value)}
                                >
                                    <option value="Private">Private</option>
                                    <option value="Shared">Shared</option>
                                    <option value="Dorm">Dorm</option>
                                </select>
                            </div>
                            <div>
                                {i === 0 && <label style={{ ...labelStyle, fontSize: 10 }}>Price ($)</label>}
                                <input
                                    style={inputStyle}
                                    type="number"
                                    value={row.price}
                                    onChange={e => updateAccommodation(i, 'price', e.target.value)}
                                    placeholder="0"
                                />
                            </div>
                            <div>
                                {i === 0 && <label style={{ ...labelStyle, fontSize: 10 }}>Capacity</label>}
                                <input
                                    style={inputStyle}
                                    type="number"
                                    value={row.capacity}
                                    onChange={e => updateAccommodation(i, 'capacity', e.target.value)}
                                    placeholder="2"
                                />
                            </div>
                            <button
                                onClick={() => removeAccommodation(i)}
                                style={{
                                    background: 'none',
                                    border: 'none',
                                    fontSize: 18,
                                    color: colors.textSecondary,
                                    cursor: 'pointer',
                                    padding: '8px 4px',
                                    marginBottom: i === 0 ? 0 : 0,
                                }}
                            >
                                &times;
                            </button>
                        </div>
                    ))}
                    <button
                        onClick={addAccommodation}
                        style={{
                            padding: '10px 16px',
                            fontSize: 13,
                            fontWeight: 500,
                            border: `1px dashed ${colors.border}`,
                            borderRadius: 8,
                            background: 'transparent',
                            color: colors.textSecondary,
                            cursor: 'pointer',
                            transition: 'all 0.15s ease',
                        }}
                    >
                        + Add Room
                    </button>
                </div>
            </div>
        </div>
    )
}

// ── Step 4: Media ───────────────────────────────────────────────────────────

function StepMedia({ data, onChange }: {
    data: MediaData
    onChange: (d: MediaData) => void
}) {
    const set = (key: keyof MediaData, val: string) => onChange({ ...data, [key]: val })

    return (
        <div style={{ maxWidth: 560, margin: '0 auto' }}>
            <h2 style={{ fontSize: 24, fontWeight: 700, color: colors.text, marginBottom: 4, marginTop: 0 }}>
                Photos & Media
            </h2>
            <p style={{ fontSize: 14, color: colors.textSecondary, marginBottom: 28 }}>
                Showcase your retreat with beautiful photos and video.
            </p>

            {/* Cover Photo */}
            <div style={{ marginBottom: 24 }}>
                <label style={labelStyle}>Cover Photo</label>
                <div style={{ marginTop: 4 }}>
                    <PhotoPlaceholder width={560} height={180} label="Upload Cover Photo" borderRadius={12} />
                </div>
            </div>

            {/* Gallery */}
            <div style={{ marginBottom: 24 }}>
                <label style={labelStyle}>Gallery</label>
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(3, 1fr)',
                    gap: 12,
                    marginTop: 4,
                }}>
                    {[1, 2, 3, 4, 5, 6].map(n => (
                        <PhotoPlaceholder key={n} width={170} height={100} label={`Photo ${n}`} borderRadius={8} />
                    ))}
                </div>
            </div>

            {/* Video URL */}
            <div style={{ marginBottom: 32 }}>
                <label style={labelStyle}>Video URL (optional)</label>
                <input
                    style={inputStyle}
                    value={data.videoUrl}
                    onChange={e => set('videoUrl', e.target.value)}
                    placeholder="YouTube or Vimeo URL"
                />
                <div style={{ fontSize: 11, color: colors.textSecondary, marginTop: 4 }}>
                    Paste a YouTube or Vimeo link to embed a video on your listing.
                </div>
            </div>

            {/* Guide section */}
            <div style={{
                background: colors.surface,
                borderRadius: 12,
                padding: 20,
            }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: colors.text, marginBottom: 16 }}>
                    Lead Guide / Facilitator
                </div>
                <div style={{ display: 'flex', gap: 20 }}>
                    <PhotoPlaceholder width={100} height={100} label="Photo" borderRadius="50%" />
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 14 }}>
                        <div>
                            <label style={labelStyle}>Name</label>
                            <input
                                style={inputStyle}
                                value={data.guideName}
                                onChange={e => set('guideName', e.target.value)}
                                placeholder="Guide's full name"
                            />
                        </div>
                        <div>
                            <label style={labelStyle}>Bio</label>
                            <textarea
                                style={{ ...inputStyle, minHeight: 70, resize: 'vertical', fontFamily: 'inherit' }}
                                value={data.guideBio}
                                onChange={e => set('guideBio', e.target.value)}
                                placeholder="Brief bio about the guide's experience and teaching style..."
                            />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

// ── Step 5: Audience Targeting ──────────────────────────────────────────────

function StepAudience({ data, onChange }: {
    data: AudienceData
    onChange: (d: AudienceData) => void
}) {
    const toggleTopic = (topic: string) => {
        const next = data.selectedTopics.includes(topic)
            ? data.selectedTopics.filter(t => t !== topic)
            : [...data.selectedTopics, topic]
        onChange({ ...data, selectedTopics: next })
    }

    const aggregated = useMemo(() => {
        if (data.selectedTopics.length === 0) return null

        let totalCount = 0
        const stateMap: Record<string, number> = {}
        const ageMap: Record<string, number> = {}
        let incomeSum = 0
        let incomeCount = 0

        for (const topic of data.selectedTopics) {
            const d = AUDIENCE_BY_TOPIC[topic]
            if (!d) continue
            totalCount += d.count
            for (const s of d.topStates) {
                stateMap[s.state] = (stateMap[s.state] || 0) + s.count
            }
            for (const a of d.ageRanges) {
                ageMap[a.range] = (ageMap[a.range] || 0) + a.pct
            }
            const incomeNum = parseInt(d.avgIncome.replace(/[$,]/g, ''), 10)
            if (!isNaN(incomeNum)) {
                incomeSum += incomeNum
                incomeCount++
            }
        }

        const topStates = Object.entries(stateMap)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5)
            .map(([state, count]) => ({ state, count }))

        const topStatesMax = topStates.length > 0 ? topStates[0].count : 1

        // Normalize age ranges
        const ageRangeOrder = ['18-24', '25-34', '35-44', '45-54', '55-64', '65+']
        const totalAgePct = Object.values(ageMap).reduce((s, v) => s + v, 0)
        const ageRanges = ageRangeOrder
            .filter(r => ageMap[r])
            .map(r => ({ range: r, pct: Math.round((ageMap[r] / totalAgePct) * 100) }))

        const avgIncome = incomeCount > 0
            ? '$' + Math.round(incomeSum / incomeCount).toLocaleString()
            : '$0'

        return { totalCount, topStates, topStatesMax, ageRanges, avgIncome }
    }, [data.selectedTopics])

    // Animated counter
    const [displayCount, setDisplayCount] = useState(0)
    useEffect(() => {
        if (!aggregated) { setDisplayCount(0); return }
        const target = aggregated.totalCount
        const start = displayCount
        const diff = target - start
        if (diff === 0) return
        const duration = 600
        const startTime = Date.now()
        const frame = () => {
            const elapsed = Date.now() - startTime
            const progress = Math.min(elapsed / duration, 1)
            const eased = 1 - Math.pow(1 - progress, 3)
            setDisplayCount(Math.round(start + diff * eased))
            if (progress < 1) requestAnimationFrame(frame)
        }
        requestAnimationFrame(frame)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [aggregated?.totalCount])

    return (
        <div style={{ maxWidth: 720, margin: '0 auto' }}>
            <h2 style={{ fontSize: 24, fontWeight: 700, color: colors.text, marginBottom: 4, marginTop: 0 }}>
                Who will your retreat attract?
            </h2>
            <p style={{ fontSize: 14, color: colors.textSecondary, marginBottom: 28, lineHeight: 1.5 }}>
                Select the intent topics that match your retreat. We'll show you the real-time audience
                of people actively searching for these experiences — so you know exactly who you can reach.
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: aggregated ? '1fr 1fr' : '1fr', gap: 32 }}>
                {/* Topic Selector */}
                <div>
                    <label style={labelStyle}>Intent Topics</label>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 8 }}>
                        {INTENT_TOPICS.map(topic => {
                            const selected = data.selectedTopics.includes(topic)
                            const topicData = AUDIENCE_BY_TOPIC[topic]
                            return (
                                <div
                                    key={topic}
                                    onClick={() => toggleTopic(topic)}
                                    style={{
                                        padding: '14px 14px',
                                        borderRadius: 10,
                                        border: `2px solid ${selected ? colors.primary : colors.border}`,
                                        background: selected ? 'rgba(224,122,95,0.04)' : '#fff',
                                        cursor: 'pointer',
                                        transition: 'all 0.15s ease',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        gap: 4,
                                    }}
                                >
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                        <div style={{
                                            width: 18,
                                            height: 18,
                                            borderRadius: 4,
                                            border: `2px solid ${selected ? colors.primary : colors.border}`,
                                            background: selected ? colors.primary : '#fff',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            flexShrink: 0,
                                            transition: 'all 0.15s ease',
                                        }}>
                                            {selected && (
                                                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                                                    <path d="M2.5 6L5 8.5L9.5 3.5" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                                </svg>
                                            )}
                                        </div>
                                        <span style={{
                                            fontSize: 13,
                                            fontWeight: selected ? 600 : 400,
                                            color: selected ? colors.text : colors.textSecondary,
                                        }}>
                                            {topic}
                                        </span>
                                    </div>
                                    <div style={{ fontSize: 11, color: colors.textSecondary, marginLeft: 26 }}>
                                        {topicData.count.toLocaleString()} searching
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                </div>

                {/* Audience Panel */}
                {aggregated && (
                    <div style={{
                        background: '#fff',
                        border: `1px solid ${colors.border}`,
                        borderRadius: 12,
                        padding: 24,
                        boxShadow: '0 2px 16px rgba(0,0,0,0.06)',
                        alignSelf: 'start',
                    }}>
                        <div style={{ fontSize: 12, fontWeight: 600, color: colors.textSecondary, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 }}>
                            Your Audience
                        </div>

                        {/* Big number */}
                        <div style={{ fontSize: 42, fontWeight: 800, color: colors.text, lineHeight: 1, marginBottom: 4 }}>
                            {displayCount.toLocaleString()}
                        </div>
                        <div style={{ fontSize: 13, color: colors.textSecondary, marginBottom: 20 }}>
                            people actively searching
                        </div>

                        {/* Projected reach callout */}
                        <div style={{
                            borderLeft: `3px solid ${colors.primary}`,
                            background: 'rgba(224,122,95,0.04)',
                            padding: '12px 14px',
                            borderRadius: '0 8px 8px 0',
                            marginBottom: 24,
                        }}>
                            <div style={{ fontSize: 12, fontWeight: 600, color: colors.primary, marginBottom: 4 }}>
                                Projected Reach
                            </div>
                            <div style={{ fontSize: 13, color: colors.text, lineHeight: 1.4 }}>
                                Based on your themes and location, ~{aggregated.totalCount.toLocaleString()} people
                                are actively searching for retreats like yours.
                            </div>
                        </div>

                        {/* Top States */}
                        <div style={{ marginBottom: 20 }}>
                            <div style={{ fontSize: 12, fontWeight: 600, color: colors.textSecondary, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 10 }}>
                                Top States
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                                {aggregated.topStates.map(s => (
                                    <div key={s.state} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                        <span style={{ fontSize: 12, fontWeight: 600, color: colors.text, width: 24 }}>{s.state}</span>
                                        <div style={{ flex: 1, height: 16, background: colors.surface, borderRadius: 4, overflow: 'hidden' }}>
                                            <div style={{
                                                width: `${(s.count / aggregated.topStatesMax) * 100}%`,
                                                height: '100%',
                                                background: colors.primary,
                                                borderRadius: 4,
                                                transition: 'width 0.4s ease',
                                            }} />
                                        </div>
                                        <span style={{ fontSize: 11, color: colors.textSecondary, width: 40, textAlign: 'right' }}>
                                            {s.count.toLocaleString()}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Age Distribution */}
                        <div style={{ marginBottom: 20 }}>
                            <div style={{ fontSize: 12, fontWeight: 600, color: colors.textSecondary, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 10 }}>
                                Age Distribution
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                                {aggregated.ageRanges.map(a => (
                                    <div key={a.range} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                        <span style={{ fontSize: 12, fontWeight: 600, color: colors.text, width: 36 }}>{a.range}</span>
                                        <div style={{ flex: 1, height: 16, background: colors.surface, borderRadius: 4, overflow: 'hidden' }}>
                                            <div style={{
                                                width: `${a.pct}%`,
                                                height: '100%',
                                                background: colors.success,
                                                borderRadius: 4,
                                                transition: 'width 0.4s ease',
                                            }} />
                                        </div>
                                        <span style={{ fontSize: 11, color: colors.textSecondary, width: 32, textAlign: 'right' }}>
                                            {a.pct}%
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Average Income */}
                        <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            padding: '12px 0',
                            borderTop: `1px solid ${colors.surface}`,
                            marginBottom: 16,
                        }}>
                            <span style={{ fontSize: 12, fontWeight: 600, color: colors.textSecondary, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                                Avg. Income
                            </span>
                            <span style={{ fontSize: 18, fontWeight: 700, color: colors.text }}>
                                {aggregated.avgIncome}
                            </span>
                        </div>

                        {/* Powered by */}
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 6,
                            justifyContent: 'center',
                            padding: '10px 0 0',
                            borderTop: `1px solid ${colors.surface}`,
                        }}>
                            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                                <rect x="3" y="5" width="6" height="6" rx="1" stroke={colors.textSecondary} strokeWidth="1.2" fill="none" />
                                <path d="M4 5V3.5C4 2.12 5.12 1 6.5 1v0C7.88 1 9 2.12 9 3.5V5" stroke={colors.textSecondary} strokeWidth="1.2" strokeLinecap="round" fill="none" />
                            </svg>
                            <span style={{ fontSize: 11, color: colors.textSecondary, fontWeight: 500 }}>
                                Powered by Sanctuary Intent Data
                            </span>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}

// ── Step 6: Review & Publish ────────────────────────────────────────────────

function StepReview({ location, details, schedule, media, audience, navigate }: {
    location: LocationData
    details: DetailsData
    schedule: ScheduleData
    media: MediaData
    audience: AudienceData
    navigate: ReturnType<typeof useNavigate>
}) {
    const selectedLocation = MOCK_LOCATIONS.find(l => l.id === location.selectedLocationId)

    const locationName = selectedLocation
        ? selectedLocation.name
        : location.isAddingNew
            ? location.newLocation.name
            : ''

    const locationCity = selectedLocation
        ? `${selectedLocation.city}, ${selectedLocation.country}`
        : location.isAddingNew
            ? [location.newLocation.city, location.newLocation.country].filter(Boolean).join(', ')
            : ''

    const formatDate = (d: string) => {
        if (!d) return '---'
        return new Date(d + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    }

    const totalAudience = audience.selectedTopics.reduce((sum, t) => {
        const d = AUDIENCE_BY_TOPIC[t]
        return sum + (d ? d.count : 0)
    }, 0)

    // Completeness checks
    const checks: { label: string; passed: boolean }[] = [
        { label: 'Location selected', passed: !!selectedLocation || (location.isAddingNew && !!location.newLocation.name.trim()) },
        { label: 'Title provided', passed: !!details.title.trim() },
        { label: 'Description provided', passed: !!details.description.trim() },
        { label: 'At least one theme', passed: details.themeTags.length > 0 },
        { label: 'Dates set', passed: !!schedule.startDate && !!schedule.endDate },
        { label: 'Pricing set', passed: !!schedule.earlyBirdPrice && !!schedule.standardPrice },
        { label: 'Cover photo uploaded', passed: false },
        { label: 'At least one audience topic', passed: audience.selectedTopics.length > 0 },
    ]

    const completedCount = checks.filter(c => c.passed).length
    const allComplete = completedCount === checks.length

    const handleSave = (publish: boolean) => {
        // In a real app this would POST to the API
        const _action = publish ? 'publish' : 'draft'
        void _action
        navigate('/host/retreats')
    }

    return (
        <div style={{ maxWidth: 640, margin: '0 auto' }}>
            <h2 style={{ fontSize: 24, fontWeight: 700, color: colors.text, marginBottom: 4, marginTop: 0 }}>
                Review Your Listing
            </h2>
            <p style={{ fontSize: 14, color: colors.textSecondary, marginBottom: 28 }}>
                Review everything before publishing. You can always edit later.
            </p>

            {/* Preview Card */}
            <div style={{
                background: '#fff',
                border: `1px solid ${colors.border}`,
                borderRadius: 12,
                overflow: 'hidden',
                boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
                marginBottom: 24,
            }}>
                <div style={{
                    height: 140,
                    background: `linear-gradient(135deg, ${colors.gold}44, ${colors.primary}44)`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                }}>
                    <span style={{ fontSize: 40, opacity: 0.4 }}>{'\u{1F3D6}'}</span>
                </div>
                <div style={{ padding: 20 }}>
                    <div style={{ fontSize: 18, fontWeight: 700, color: colors.text, marginBottom: 4 }}>
                        {details.title || 'Untitled Retreat'}
                    </div>
                    <div style={{ fontSize: 13, color: colors.textSecondary, marginBottom: 8 }}>
                        {locationName}{locationCity ? ` \u2022 ${locationCity}` : ''}
                    </div>
                    {details.themeTags.length > 0 && (
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
                            {details.themeTags.map(t => (
                                <span key={t} style={{
                                    padding: '3px 10px',
                                    fontSize: 11,
                                    borderRadius: 999,
                                    background: colors.surface,
                                    border: `1px solid ${colors.border}`,
                                    color: colors.textSecondary,
                                }}>{t}</span>
                            ))}
                        </div>
                    )}
                    {details.description && (
                        <div style={{ fontSize: 13, color: colors.textSecondary, lineHeight: 1.5, marginBottom: 12 }}>
                            {details.description.length > 200 ? details.description.slice(0, 200) + '...' : details.description}
                        </div>
                    )}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: 13, color: colors.textSecondary }}>
                            {formatDate(schedule.startDate)} &mdash; {formatDate(schedule.endDate)}
                        </span>
                        <span style={{ fontSize: 16, fontWeight: 700, color: colors.text }}>
                            {schedule.standardPrice ? `$${Number(schedule.standardPrice).toLocaleString()}` : '$---'}
                        </span>
                    </div>
                </div>
            </div>

            {/* Summary Sections */}
            <div style={{
                background: colors.surface,
                borderRadius: 12,
                padding: '20px 24px',
                marginBottom: 24,
            }}>
                {/* Location */}
                <div style={{ marginBottom: 16, paddingBottom: 16, borderBottom: `1px solid ${colors.border}` }}>
                    <div style={{ fontSize: 12, fontWeight: 600, color: colors.textSecondary, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 }}>Location</div>
                    <div style={{ fontSize: 14, fontWeight: 600, color: colors.text }}>{locationName || 'Not set'}</div>
                    {locationCity && <div style={{ fontSize: 13, color: colors.textSecondary }}>{locationCity}</div>}
                </div>

                {/* Details */}
                <div style={{ marginBottom: 16, paddingBottom: 16, borderBottom: `1px solid ${colors.border}` }}>
                    <div style={{ fontSize: 12, fontWeight: 600, color: colors.textSecondary, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 }}>Details</div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                        <div>
                            <span style={{ fontSize: 12, color: colors.textSecondary }}>Group Size: </span>
                            <span style={{ fontSize: 13, fontWeight: 600, color: colors.text }}>
                                {details.groupSize === 'intimate' ? 'Intimate (1-8)' : details.groupSize === 'medium' ? 'Medium (9-18)' : 'Large (19+)'}
                            </span>
                        </div>
                        <div>
                            <span style={{ fontSize: 12, color: colors.textSecondary }}>Difficulty: </span>
                            <span style={{ fontSize: 13, fontWeight: 600, color: colors.text }}>
                                {details.difficulty === 'all' ? 'All Levels' : details.difficulty.charAt(0).toUpperCase() + details.difficulty.slice(1)}
                            </span>
                        </div>
                    </div>
                    {details.included.filter(Boolean).length > 0 && (
                        <div style={{ marginTop: 8 }}>
                            <span style={{ fontSize: 12, color: colors.textSecondary }}>Included: </span>
                            <span style={{ fontSize: 13, color: colors.text }}>{details.included.filter(Boolean).join(', ')}</span>
                        </div>
                    )}
                </div>

                {/* Schedule & Pricing */}
                <div style={{ marginBottom: 16, paddingBottom: 16, borderBottom: `1px solid ${colors.border}` }}>
                    <div style={{ fontSize: 12, fontWeight: 600, color: colors.textSecondary, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 }}>Schedule & Pricing</div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
                        <div style={{ textAlign: 'center', padding: '8px 0' }}>
                            <div style={{ fontSize: 11, color: colors.gold, fontWeight: 600, marginBottom: 4 }}>Early Bird</div>
                            <div style={{ fontSize: 16, fontWeight: 700, color: colors.text }}>
                                {schedule.earlyBirdPrice ? `$${Number(schedule.earlyBirdPrice).toLocaleString()}` : '---'}
                            </div>
                        </div>
                        <div style={{ textAlign: 'center', padding: '8px 0' }}>
                            <div style={{ fontSize: 11, color: colors.primary, fontWeight: 600, marginBottom: 4 }}>Standard</div>
                            <div style={{ fontSize: 16, fontWeight: 700, color: colors.text }}>
                                {schedule.standardPrice ? `$${Number(schedule.standardPrice).toLocaleString()}` : '---'}
                            </div>
                        </div>
                        <div style={{ textAlign: 'center', padding: '8px 0' }}>
                            <div style={{ fontSize: 11, color: colors.textSecondary, fontWeight: 600, marginBottom: 4 }}>Premium</div>
                            <div style={{ fontSize: 16, fontWeight: 700, color: colors.text }}>
                                {schedule.premiumPrice ? `$${Number(schedule.premiumPrice).toLocaleString()}` : '---'}
                            </div>
                        </div>
                    </div>
                    <div style={{ fontSize: 12, color: colors.textSecondary, marginTop: 8 }}>
                        Deposit: {schedule.depositPercent || '25'}% &middot; {CANCELLATION_POLICIES.find(p => p.value === schedule.cancellationPolicy)?.label || 'Flexible'}
                    </div>
                    {schedule.accommodations.filter(r => r.name).length > 0 && (
                        <div style={{ marginTop: 8, fontSize: 12, color: colors.textSecondary }}>
                            {schedule.accommodations.filter(r => r.name).length} accommodation option{schedule.accommodations.filter(r => r.name).length !== 1 ? 's' : ''} configured
                        </div>
                    )}
                </div>

                {/* Media */}
                <div style={{ marginBottom: 16, paddingBottom: 16, borderBottom: `1px solid ${colors.border}` }}>
                    <div style={{ fontSize: 12, fontWeight: 600, color: colors.textSecondary, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 }}>Media</div>
                    <div style={{ fontSize: 13, color: colors.textSecondary }}>
                        0 photos uploaded{media.videoUrl ? ' \u2022 Video link added' : ''}{media.guideName ? ` \u2022 Guide: ${media.guideName}` : ''}
                    </div>
                </div>

                {/* Audience */}
                <div>
                    <div style={{ fontSize: 12, fontWeight: 600, color: colors.textSecondary, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 }}>Audience Reach</div>
                    {audience.selectedTopics.length > 0 ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                            <span style={{ fontSize: 24, fontWeight: 800, color: colors.primary }}>
                                {totalAudience.toLocaleString()}
                            </span>
                            <span style={{ fontSize: 13, color: colors.textSecondary }}>
                                people across {audience.selectedTopics.length} topic{audience.selectedTopics.length !== 1 ? 's' : ''}
                            </span>
                        </div>
                    ) : (
                        <div style={{ fontSize: 13, color: colors.textSecondary }}>No audience topics selected</div>
                    )}
                </div>
            </div>

            {/* Completeness Checklist */}
            <div style={{
                background: '#fff',
                border: `1px solid ${colors.border}`,
                borderRadius: 12,
                padding: '20px 24px',
                marginBottom: 32,
            }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                    <div style={{ fontSize: 14, fontWeight: 700, color: colors.text }}>
                        Completeness
                    </div>
                    <div style={{
                        fontSize: 12,
                        fontWeight: 600,
                        color: allComplete ? colors.success : colors.primary,
                    }}>
                        {completedCount}/{checks.length}
                    </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {checks.map(c => (
                        <div key={c.label} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <div style={{
                                width: 20,
                                height: 20,
                                borderRadius: '50%',
                                background: c.passed ? colors.success : 'rgba(224,122,95,0.1)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0,
                            }}>
                                {c.passed ? (
                                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                                        <path d="M2.5 6L5 8.5L9.5 3.5" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                ) : (
                                    <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                                        <path d="M2.5 2.5L7.5 7.5M7.5 2.5L2.5 7.5" stroke={colors.primary} strokeWidth="1.5" strokeLinecap="round" />
                                    </svg>
                                )}
                            </div>
                            <span style={{
                                fontSize: 13,
                                color: c.passed ? colors.text : colors.textSecondary,
                                fontWeight: c.passed ? 500 : 400,
                            }}>
                                {c.label}
                            </span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Action Buttons */}
            <div style={{
                display: 'flex',
                gap: 16,
                justifyContent: 'center',
            }}>
                <button
                    onClick={() => handleSave(false)}
                    style={{
                        padding: '14px 36px',
                        fontSize: 15,
                        fontWeight: 600,
                        border: `2px solid ${colors.border}`,
                        borderRadius: 8,
                        background: '#fff',
                        color: colors.text,
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                    }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor = colors.primary }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor = colors.border }}
                >
                    Save as Draft
                </button>
                <button
                    onClick={() => handleSave(true)}
                    style={{
                        padding: '14px 36px',
                        fontSize: 15,
                        fontWeight: 600,
                        border: 'none',
                        borderRadius: 8,
                        background: colors.primary,
                        color: '#fff',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        opacity: allComplete ? 1 : 0.6,
                    }}
                >
                    Publish Listing
                </button>
            </div>
        </div>
    )
}

// ── Navigation Buttons ──────────────────────────────────────────────────────

function NavButtons({ step, onBack, onNext, nextLabel }: {
    step: number
    onBack: () => void
    onNext: () => void
    nextLabel?: string
}) {
    // Step 5 (review) has its own buttons
    if (step === 5) return null

    return (
        <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            maxWidth: 600,
            margin: '40px auto 0',
        }}>
            <button
                onClick={onBack}
                style={{
                    padding: '12px 32px',
                    fontSize: 14,
                    fontWeight: 600,
                    border: `2px solid ${colors.border}`,
                    borderRadius: 8,
                    background: '#fff',
                    color: colors.textSecondary,
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                }}
            >
                Back
            </button>
            <button
                onClick={onNext}
                style={{
                    padding: '12px 32px',
                    fontSize: 14,
                    fontWeight: 600,
                    border: 'none',
                    borderRadius: 8,
                    background: colors.primary,
                    color: '#fff',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                }}
            >
                {nextLabel || 'Next'}
            </button>
        </div>
    )
}

// ── Main Component ──────────────────────────────────────────────────────────

export default function HostListingBuilder() {
    const navigate = useNavigate()
    const [step, setStep] = useState(0)
    const [errors, setErrors] = useState<Set<string>>(new Set())
    const [direction, setDirection] = useState<'forward' | 'back'>('forward')
    const [animating, setAnimating] = useState(false)

    const [location, setLocation] = useState<LocationData>({
        selectedLocationId: '',
        isAddingNew: false,
        newLocation: {
            name: '',
            address: '',
            city: '',
            state: '',
            country: '',
            venueType: VENUE_TYPES[0],
            capacity: '',
            amenities: [],
        },
    })

    const [details, setDetails] = useState<DetailsData>({
        title: '',
        description: '',
        themeTags: [],
        groupSize: 'medium',
        difficulty: 'all',
        included: ['', '', ''],
        notIncluded: ['', '', ''],
    })

    const [schedule, setSchedule] = useState<ScheduleData>({
        startDate: '',
        endDate: '',
        earlyBirdPrice: '',
        earlyBirdUntil: '',
        standardPrice: '',
        premiumPrice: '',
        premiumIncludes: '',
        depositPercent: '25',
        cancellationPolicy: 'flexible',
        accommodations: [],
    })

    const [media, setMedia] = useState<MediaData>({
        videoUrl: '',
        guideName: '',
        guideBio: '',
    })

    const [audience, setAudience] = useState<AudienceData>({
        selectedTopics: [],
    })

    const validate = (): boolean => {
        const errs = new Set<string>()

        if (step === 0) {
            const hasSelected = !!location.selectedLocationId
            const hasNew = location.isAddingNew && !!location.newLocation.name.trim()
            if (!hasSelected && !hasNew) {
                errs.add('location')
            }
            if (location.isAddingNew) {
                if (!location.newLocation.name.trim()) errs.add('newName')
                if (!location.newLocation.city.trim()) errs.add('newCity')
                if (!location.newLocation.country.trim()) errs.add('newCountry')
            }
        }

        if (step === 1) {
            if (!details.title.trim()) errs.add('title')
            if (!details.description.trim()) errs.add('description')
            if (details.themeTags.length === 0) errs.add('themes')
        }

        if (step === 2) {
            if (!schedule.startDate) errs.add('startDate')
            if (!schedule.endDate) errs.add('endDate')
            if (!schedule.earlyBirdPrice) errs.add('earlyBirdPrice')
            if (!schedule.standardPrice) errs.add('standardPrice')
        }

        // Steps 3, 4 have no required fields (media is optional, audience is optional but encouraged)

        setErrors(errs)
        return errs.size === 0
    }

    const goNext = () => {
        if (step < 5 && !validate()) return
        if (step < 5) {
            setDirection('forward')
            setAnimating(true)
            setTimeout(() => {
                setStep(s => s + 1)
                setErrors(new Set())
                setAnimating(false)
            }, 200)
        }
    }

    const goBack = () => {
        if (step > 0) {
            setDirection('back')
            setAnimating(true)
            setTimeout(() => {
                setStep(s => s - 1)
                setErrors(new Set())
                setAnimating(false)
            }, 200)
        }
    }

    const contentStyle: React.CSSProperties = {
        opacity: animating ? 0 : 1,
        transform: animating
            ? `translateX(${direction === 'forward' ? '20px' : '-20px'})`
            : 'translateX(0)',
        transition: 'opacity 0.2s ease, transform 0.2s ease',
    }

    return (
        <div style={{
            minHeight: '100vh',
            background: '#fff',
            display: 'flex',
            flexDirection: 'column',
        }}>
            {/* Header */}
            <div style={{
                padding: '16px 32px',
                borderBottom: `1px solid ${colors.border}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 20, color: colors.primary }}>{'\u2B21'}</span>
                    <span style={{ fontSize: 18, fontWeight: 700, color: colors.text }}>sanctuary</span>
                </div>
                <span style={{ fontSize: 13, color: colors.textSecondary }}>
                    Step {step + 1} of 6
                </span>
            </div>

            {/* Progress */}
            <ProgressBar step={step} />

            {/* Step Content */}
            <div style={{
                flex: 1,
                padding: '8px 24px 48px',
                ...contentStyle,
            }}>
                {step === 0 && <StepLocation data={location} onChange={setLocation} errors={errors} />}
                {step === 1 && <StepDetails data={details} onChange={setDetails} errors={errors} />}
                {step === 2 && <StepSchedule data={schedule} onChange={setSchedule} errors={errors} />}
                {step === 3 && <StepMedia data={media} onChange={setMedia} />}
                {step === 4 && <StepAudience data={audience} onChange={setAudience} />}
                {step === 5 && (
                    <StepReview
                        location={location}
                        details={details}
                        schedule={schedule}
                        media={media}
                        audience={audience}
                        navigate={navigate}
                    />
                )}

                {/* Nav Buttons */}
                <NavButtons
                    step={step}
                    onBack={goBack}
                    onNext={goNext}
                    nextLabel={step === 4 ? 'Review Listing' : 'Next'}
                />
            </div>
        </div>
    )
}
