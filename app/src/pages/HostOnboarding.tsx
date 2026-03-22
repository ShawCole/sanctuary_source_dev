import { useState, useEffect } from 'react'

const colors = {
    primary: '#E07A5F',
    gold: '#F2CC8F',
    success: '#81B29A',
    text: '#222222',
    textSecondary: '#717171',
    border: '#ebebeb',
    surface: '#f7f7f7',
}

const VENUE_TYPES = ['Beachfront', 'Mountain', 'Desert', 'Jungle', 'Urban', 'Eco-Lodge']

const AMENITIES = [
    'Yoga Studio', 'Pool / Cenote', 'Spa & Massage', 'Organic Kitchen',
    'Wi-Fi', 'Private Rooms', 'Beachfront Access', 'Meditation Garden',
]

const STEP_LABELS = ['Welcome', 'Profile', 'Retreat Center', 'First Retreat', 'All Set']

// ── Shared styles ────────────────────────────────────────────────────────────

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
    boxShadow: `0 0 0 2px rgba(224,122,95,0.15)`,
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

// ── Types ────────────────────────────────────────────────────────────────────

interface ProfileData {
    name: string
    email: string
    phone: string
    bio: string
    timezone: string
}

interface CenterData {
    centerName: string
    address: string
    city: string
    state: string
    country: string
    venueType: string
    amenities: string[]
    description: string
}

interface RetreatData {
    title: string
    startDate: string
    endDate: string
    price: string
    capacity: string
    themeTags: string
}

// ── Progress Bar ─────────────────────────────────────────────────────────────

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

// ── Photo Placeholder ────────────────────────────────────────────────────────

function PhotoPlaceholder({ size, label }: { size: number; label: string }) {
    const [hovered, setHovered] = useState(false)
    return (
        <div
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            style={{
                width: size,
                height: size,
                borderRadius: size > 140 ? 12 : '50%',
                border: `2px dashed ${hovered ? colors.primary : colors.border}`,
                background: hovered ? 'rgba(224,122,95,0.04)' : colors.surface,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                gap: 6,
            }}
        >
            <span style={{ fontSize: size > 140 ? 32 : 24, color: colors.textSecondary }}>+</span>
            <span style={{ fontSize: 12, color: colors.textSecondary, fontWeight: 500 }}>{label}</span>
        </div>
    )
}

// ── Step 1: Welcome ──────────────────────────────────────────────────────────

function StepWelcome({ onNext }: { onNext: () => void }) {
    const valueProps = [
        {
            icon: '\u{1F50D}',
            title: 'Find Your Guests',
            desc: 'Leverage intent data to discover people actively searching for experiences like yours.',
        },
        {
            icon: '\u{1F4C8}',
            title: 'Fill Every Retreat',
            desc: 'Launch targeted campaigns that reach the right audience at the right time.',
        },
        {
            icon: '\u{1F680}',
            title: 'Grow Your Business',
            desc: 'Track performance, understand your audience, and scale with confidence.',
        },
    ]

    return (
        <div style={{ textAlign: 'center', maxWidth: 640, margin: '0 auto' }}>
            <h1 style={{
                fontSize: 36,
                fontWeight: 700,
                color: colors.text,
                marginBottom: 12,
                marginTop: 0,
            }}>
                Welcome to Sanctuary
            </h1>
            <p style={{
                fontSize: 16,
                color: colors.textSecondary,
                lineHeight: 1.6,
                marginBottom: 40,
                maxWidth: 480,
                marginLeft: 'auto',
                marginRight: 'auto',
            }}>
                Your host portal gives you everything you need to attract ideal guests,
                fill every seat, and grow a thriving retreat business — powered by
                audience intelligence, campaign tools, and real-time lead management.
            </p>

            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: 20,
                marginBottom: 48,
            }}>
                {valueProps.map(vp => (
                    <div key={vp.title} style={{
                        background: '#fff',
                        border: `1px solid ${colors.border}`,
                        borderRadius: 12,
                        padding: '28px 20px',
                        textAlign: 'center',
                        transition: 'box-shadow 0.2s ease',
                    }}>
                        <div style={{ fontSize: 32, marginBottom: 12 }}>{vp.icon}</div>
                        <div style={{ fontSize: 16, fontWeight: 600, color: colors.text, marginBottom: 8 }}>
                            {vp.title}
                        </div>
                        <div style={{ fontSize: 13, color: colors.textSecondary, lineHeight: 1.5 }}>
                            {vp.desc}
                        </div>
                    </div>
                ))}
            </div>

            <button
                onClick={onNext}
                style={{
                    padding: '14px 48px',
                    fontSize: 16,
                    fontWeight: 600,
                    border: 'none',
                    borderRadius: 8,
                    background: colors.primary,
                    color: '#fff',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                }}
            >
                Get Started
            </button>
        </div>
    )
}

// ── Step 2: Your Profile ─────────────────────────────────────────────────────

function StepProfile({ data, onChange, errors }: {
    data: ProfileData
    onChange: (d: ProfileData) => void
    errors: Set<string>
}) {
    const set = (key: keyof ProfileData, val: string) => onChange({ ...data, [key]: val })

    return (
        <div style={{ maxWidth: 520, margin: '0 auto' }}>
            <h2 style={{ fontSize: 24, fontWeight: 700, color: colors.text, marginBottom: 4, marginTop: 0 }}>
                Your Profile
            </h2>
            <p style={{ fontSize: 14, color: colors.textSecondary, marginBottom: 28 }}>
                Tell us about yourself so guests know who is hosting their experience.
            </p>

            <div style={{ display: 'flex', gap: 24, marginBottom: 24 }}>
                <PhotoPlaceholder size={100} label="Add Photo" />
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 16 }}>
                    <div>
                        <label style={labelStyle}>Full Name *</label>
                        <input
                            style={errors.has('name') ? inputErrorStyle : inputStyle}
                            value={data.name}
                            onChange={e => set('name', e.target.value)}
                            placeholder="Your full name"
                        />
                        {errors.has('name') && <span style={{ fontSize: 11, color: colors.primary, marginTop: 2 }}>Required</span>}
                    </div>
                    <div>
                        <label style={labelStyle}>Email *</label>
                        <input
                            style={errors.has('email') ? inputErrorStyle : inputStyle}
                            type="email"
                            value={data.email}
                            onChange={e => set('email', e.target.value)}
                            placeholder="you@example.com"
                        />
                        {errors.has('email') && <span style={{ fontSize: 11, color: colors.primary, marginTop: 2 }}>Required</span>}
                    </div>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
                <div>
                    <label style={labelStyle}>Phone</label>
                    <input style={inputStyle} value={data.phone} onChange={e => set('phone', e.target.value)} placeholder="+1 (555) 000-0000" />
                </div>
                <div>
                    <label style={labelStyle}>Timezone</label>
                    <select
                        style={{ ...inputStyle, background: '#fff' }}
                        value={data.timezone}
                        onChange={e => set('timezone', e.target.value)}
                    >
                        <option value="America/New_York">Eastern (ET)</option>
                        <option value="America/Chicago">Central (CT)</option>
                        <option value="America/Denver">Mountain (MT)</option>
                        <option value="America/Los_Angeles">Pacific (PT)</option>
                        <option value="America/Cancun">Central Mexico</option>
                        <option value="Asia/Bali">Bali (WITA)</option>
                        <option value="Europe/Lisbon">Lisbon (WET)</option>
                        <option value="Asia/Kolkata">India (IST)</option>
                    </select>
                </div>
            </div>

            <div>
                <label style={labelStyle}>Bio</label>
                <textarea
                    style={{ ...inputStyle, minHeight: 90, resize: 'vertical', fontFamily: 'inherit' }}
                    value={data.bio}
                    onChange={e => set('bio', e.target.value)}
                    placeholder="Share a bit about your journey and what drives you as a host..."
                />
            </div>
        </div>
    )
}

// ── Step 3: Your Retreat Center ──────────────────────────────────────────────

function StepCenter({ data, onChange, errors }: {
    data: CenterData
    onChange: (d: CenterData) => void
    errors: Set<string>
}) {
    const set = (key: keyof CenterData, val: string) => onChange({ ...data, [key]: val })
    const toggleAmenity = (a: string) => {
        const next = data.amenities.includes(a)
            ? data.amenities.filter(x => x !== a)
            : [...data.amenities, a]
        onChange({ ...data, amenities: next })
    }

    return (
        <div style={{ maxWidth: 560, margin: '0 auto' }}>
            <h2 style={{ fontSize: 24, fontWeight: 700, color: colors.text, marginBottom: 4, marginTop: 0 }}>
                Your Retreat Center
            </h2>
            <p style={{ fontSize: 14, color: colors.textSecondary, marginBottom: 28 }}>
                Describe your venue so we can match you with the right audience.
            </p>

            <div style={{ display: 'flex', gap: 24, marginBottom: 24 }}>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 16 }}>
                    <div>
                        <label style={labelStyle}>Center Name *</label>
                        <input
                            style={errors.has('centerName') ? inputErrorStyle : inputStyle}
                            value={data.centerName}
                            onChange={e => set('centerName', e.target.value)}
                            placeholder="e.g. Amansala Tulum"
                        />
                        {errors.has('centerName') && <span style={{ fontSize: 11, color: colors.primary, marginTop: 2 }}>Required</span>}
                    </div>
                    <div>
                        <label style={labelStyle}>Address</label>
                        <input style={inputStyle} value={data.address} onChange={e => set('address', e.target.value)} placeholder="Street address" />
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                        <div>
                            <label style={labelStyle}>City *</label>
                            <input
                                style={errors.has('city') ? inputErrorStyle : inputStyle}
                                value={data.city}
                                onChange={e => set('city', e.target.value)}
                                placeholder="City"
                            />
                            {errors.has('city') && <span style={{ fontSize: 11, color: colors.primary, marginTop: 2 }}>Required</span>}
                        </div>
                        <div>
                            <label style={labelStyle}>State / Province</label>
                            <input style={inputStyle} value={data.state} onChange={e => set('state', e.target.value)} placeholder="State" />
                        </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                        <div>
                            <label style={labelStyle}>Country *</label>
                            <input
                                style={errors.has('country') ? inputErrorStyle : inputStyle}
                                value={data.country}
                                onChange={e => set('country', e.target.value)}
                                placeholder="Country"
                            />
                            {errors.has('country') && <span style={{ fontSize: 11, color: colors.primary, marginTop: 2 }}>Required</span>}
                        </div>
                        <div>
                            <label style={labelStyle}>Venue Type</label>
                            <select
                                style={{ ...inputStyle, background: '#fff' }}
                                value={data.venueType}
                                onChange={e => set('venueType', e.target.value)}
                            >
                                {VENUE_TYPES.map(v => <option key={v} value={v}>{v}</option>)}
                            </select>
                        </div>
                    </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 16, flexShrink: 0 }}>
                    <PhotoPlaceholder size={160} label="Cover Photo" />
                </div>
            </div>

            <div style={{ marginBottom: 16 }}>
                <label style={labelStyle}>Amenities</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 4 }}>
                    {AMENITIES.map(a => {
                        const checked = data.amenities.includes(a)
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

            <div>
                <label style={labelStyle}>Description</label>
                <textarea
                    style={{ ...inputStyle, minHeight: 80, resize: 'vertical', fontFamily: 'inherit' }}
                    value={data.description}
                    onChange={e => set('description', e.target.value)}
                    placeholder="Describe what makes your venue special..."
                />
            </div>
        </div>
    )
}

// ── Step 4: Your First Retreat ───────────────────────────────────────────────

function StepRetreat({ data, onChange, errors, centerName }: {
    data: RetreatData
    onChange: (d: RetreatData) => void
    errors: Set<string>
    centerName: string
}) {
    const set = (key: keyof RetreatData, val: string) => onChange({ ...data, [key]: val })

    const formatDate = (d: string) => {
        if (!d) return '---'
        return new Date(d + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    }

    const tags = data.themeTags.split(',').map(t => t.trim()).filter(Boolean)

    return (
        <div style={{ maxWidth: 600, margin: '0 auto' }}>
            <h2 style={{ fontSize: 24, fontWeight: 700, color: colors.text, marginBottom: 4, marginTop: 0 }}>
                Your First Retreat
            </h2>
            <p style={{ fontSize: 14, color: colors.textSecondary, marginBottom: 28 }}>
                Set up your first listing. You can always edit or add more later.
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
                {/* Form column */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    <div>
                        <label style={labelStyle}>Retreat Title *</label>
                        <input
                            style={errors.has('title') ? inputErrorStyle : inputStyle}
                            value={data.title}
                            onChange={e => set('title', e.target.value)}
                            placeholder="e.g. Tulum Vinyasa Immersion"
                        />
                        {errors.has('title') && <span style={{ fontSize: 11, color: colors.primary, marginTop: 2 }}>Required</span>}
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                        <div>
                            <label style={labelStyle}>Start Date *</label>
                            <input
                                style={errors.has('startDate') ? inputErrorStyle : inputStyle}
                                type="date"
                                value={data.startDate}
                                onChange={e => set('startDate', e.target.value)}
                            />
                            {errors.has('startDate') && <span style={{ fontSize: 11, color: colors.primary, marginTop: 2 }}>Required</span>}
                        </div>
                        <div>
                            <label style={labelStyle}>End Date *</label>
                            <input
                                style={errors.has('endDate') ? inputErrorStyle : inputStyle}
                                type="date"
                                value={data.endDate}
                                onChange={e => set('endDate', e.target.value)}
                            />
                            {errors.has('endDate') && <span style={{ fontSize: 11, color: colors.primary, marginTop: 2 }}>Required</span>}
                        </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                        <div>
                            <label style={labelStyle}>Price ($) *</label>
                            <input
                                style={errors.has('price') ? inputErrorStyle : inputStyle}
                                type="number"
                                value={data.price}
                                onChange={e => set('price', e.target.value)}
                                placeholder="2400"
                            />
                            {errors.has('price') && <span style={{ fontSize: 11, color: colors.primary, marginTop: 2 }}>Required</span>}
                        </div>
                        <div>
                            <label style={labelStyle}>Capacity *</label>
                            <input
                                style={errors.has('capacity') ? inputErrorStyle : inputStyle}
                                type="number"
                                value={data.capacity}
                                onChange={e => set('capacity', e.target.value)}
                                placeholder="24"
                            />
                            {errors.has('capacity') && <span style={{ fontSize: 11, color: colors.primary, marginTop: 2 }}>Required</span>}
                        </div>
                    </div>
                    <div>
                        <label style={labelStyle}>Theme Tags (comma-separated)</label>
                        <input
                            style={inputStyle}
                            value={data.themeTags}
                            onChange={e => set('themeTags', e.target.value)}
                            placeholder="Yoga, Breathwork, Meditation"
                        />
                    </div>
                </div>

                {/* Preview card */}
                <div>
                    <label style={{ ...labelStyle, marginBottom: 8 }}>Preview</label>
                    <div style={{
                        background: '#fff',
                        border: `1px solid ${colors.border}`,
                        borderRadius: 12,
                        overflow: 'hidden',
                        boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
                    }}>
                        <div style={{
                            height: 120,
                            background: `linear-gradient(135deg, ${colors.gold}44, ${colors.primary}44)`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                        }}>
                            <span style={{ fontSize: 36, opacity: 0.5 }}>{'\u{1F3D6}'}</span>
                        </div>
                        <div style={{ padding: 16 }}>
                            <div style={{
                                fontSize: 15,
                                fontWeight: 600,
                                color: colors.text,
                                marginBottom: 4,
                                minHeight: 20,
                            }}>
                                {data.title || 'Retreat Title'}
                            </div>
                            <div style={{ fontSize: 12, color: colors.textSecondary, marginBottom: 8 }}>
                                {centerName || 'Your Retreat Center'}
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                                <span style={{ fontSize: 12, color: colors.textSecondary }}>
                                    {formatDate(data.startDate)} &mdash; {formatDate(data.endDate)}
                                </span>
                                <span style={{ fontSize: 14, fontWeight: 700, color: colors.text }}>
                                    {data.price ? `$${Number(data.price).toLocaleString()}` : '$---'}
                                </span>
                            </div>
                            <div style={{ fontSize: 12, color: colors.textSecondary, marginBottom: 10 }}>
                                {data.capacity ? `${data.capacity} spots` : '--- spots'}
                            </div>
                            {tags.length > 0 && (
                                <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                                    {tags.map(t => (
                                        <span key={t} style={{
                                            padding: '2px 8px',
                                            fontSize: 11,
                                            borderRadius: 999,
                                            background: colors.surface,
                                            border: `1px solid ${colors.border}`,
                                            color: colors.textSecondary,
                                        }}>{t}</span>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

// ── Step 5: All Set ──────────────────────────────────────────────────────────

function StepComplete({ profile, center, retreat }: {
    profile: ProfileData
    center: CenterData
    retreat: RetreatData
}) {
    const [showCheck, setShowCheck] = useState(false)

    useEffect(() => {
        const timer = setTimeout(() => setShowCheck(true), 100)
        return () => clearTimeout(timer)
    }, [])

    const nextSteps = [
        {
            icon: '\u{1F50D}',
            title: 'Explore Your Audience',
            desc: 'See who is searching for retreats like yours right now.',
            to: '/host/audience',
        },
        {
            icon: '\u{1F4E3}',
            title: 'Create a Campaign',
            desc: 'Launch your first targeted campaign to fill seats.',
            to: '/host/campaigns',
        },
        {
            icon: '\u{2699}\u{FE0F}',
            title: 'Customize Settings',
            desc: 'Fine-tune notifications, branding, and integrations.',
            to: '/host/dashboard',
        },
    ]

    return (
        <div style={{ textAlign: 'center', maxWidth: 600, margin: '0 auto' }}>
            {/* Animated checkmark */}
            <div style={{
                width: 80,
                height: 80,
                borderRadius: '50%',
                background: colors.success,
                margin: '0 auto 24px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transform: showCheck ? 'scale(1)' : 'scale(0)',
                transition: 'transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)',
            }}>
                <svg width="40" height="40" viewBox="0 0 40 40" fill="none" style={{
                    opacity: showCheck ? 1 : 0,
                    transition: 'opacity 0.3s ease 0.3s',
                }}>
                    <path
                        d="M10 20L17 27L30 13"
                        stroke="#fff"
                        strokeWidth="3.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        style={{
                            strokeDasharray: 40,
                            strokeDashoffset: showCheck ? 0 : 40,
                            transition: 'stroke-dashoffset 0.4s ease 0.4s',
                        }}
                    />
                </svg>
            </div>

            <h2 style={{ fontSize: 28, fontWeight: 700, color: colors.text, marginBottom: 8, marginTop: 0 }}>
                You're All Set!
            </h2>
            <p style={{ fontSize: 15, color: colors.textSecondary, marginBottom: 32, lineHeight: 1.5 }}>
                Your host portal is ready. Here is what we set up for you:
            </p>

            {/* Summary */}
            <div style={{
                background: colors.surface,
                borderRadius: 12,
                padding: '20px 24px',
                marginBottom: 32,
                textAlign: 'left',
            }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ fontSize: 13, color: colors.textSecondary }}>Host</span>
                        <span style={{ fontSize: 14, fontWeight: 600, color: colors.text }}>{profile.name}</span>
                    </div>
                    <div style={{ height: 1, background: colors.border }} />
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ fontSize: 13, color: colors.textSecondary }}>Retreat Center</span>
                        <span style={{ fontSize: 14, fontWeight: 600, color: colors.text }}>{center.centerName}</span>
                    </div>
                    <div style={{ height: 1, background: colors.border }} />
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ fontSize: 13, color: colors.textSecondary }}>Location</span>
                        <span style={{ fontSize: 14, fontWeight: 600, color: colors.text }}>
                            {[center.city, center.country].filter(Boolean).join(', ')}
                        </span>
                    </div>
                    <div style={{ height: 1, background: colors.border }} />
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ fontSize: 13, color: colors.textSecondary }}>First Retreat</span>
                        <span style={{ fontSize: 14, fontWeight: 600, color: colors.text }}>{retreat.title}</span>
                    </div>
                    <div style={{ height: 1, background: colors.border }} />
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ fontSize: 13, color: colors.textSecondary }}>Amenities</span>
                        <span style={{ fontSize: 14, fontWeight: 600, color: colors.text }}>
                            {center.amenities.length} selected
                        </span>
                    </div>
                </div>
            </div>

            {/* Next step cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 36 }}>
                {nextSteps.map(ns => (
                    <div key={ns.title} style={{
                        background: '#fff',
                        border: `1px solid ${colors.border}`,
                        borderRadius: 12,
                        padding: '20px 16px',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        textAlign: 'center',
                    }}
                        onMouseEnter={e => {
                            e.currentTarget.style.borderColor = colors.primary
                            e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.08)'
                        }}
                        onMouseLeave={e => {
                            e.currentTarget.style.borderColor = colors.border
                            e.currentTarget.style.boxShadow = 'none'
                        }}
                        onClick={() => { window.location.href = ns.to }}
                    >
                        <div style={{ fontSize: 28, marginBottom: 8 }}>{ns.icon}</div>
                        <div style={{ fontSize: 14, fontWeight: 600, color: colors.text, marginBottom: 6 }}>{ns.title}</div>
                        <div style={{ fontSize: 12, color: colors.textSecondary, lineHeight: 1.4 }}>{ns.desc}</div>
                    </div>
                ))}
            </div>

            <button
                onClick={() => { window.location.href = '/host/dashboard' }}
                style={{
                    padding: '14px 48px',
                    fontSize: 16,
                    fontWeight: 600,
                    border: 'none',
                    borderRadius: 8,
                    background: colors.primary,
                    color: '#fff',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                }}
            >
                Go to Dashboard
            </button>
        </div>
    )
}

// ── Navigation Buttons ───────────────────────────────────────────────────────

function NavButtons({ step, onBack, onNext, nextLabel }: {
    step: number
    onBack: () => void
    onNext: () => void
    nextLabel?: string
}) {
    if (step === 0 || step === 4) return null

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

// ── Main Component ───────────────────────────────────────────────────────────

export default function HostOnboarding() {
    const [step, setStep] = useState(0)
    const [errors, setErrors] = useState<Set<string>>(new Set())
    const [direction, setDirection] = useState<'forward' | 'back'>('forward')
    const [animating, setAnimating] = useState(false)

    const [profile, setProfile] = useState<ProfileData>({
        name: 'Melissa Perlman',
        email: 'melissa@amansala.com',
        phone: '+52 1 984 157 1234',
        bio: 'Yoga teacher and wellness entrepreneur with 25+ years creating transformative retreat experiences in Tulum.',
        timezone: 'America/Cancun',
    })

    const [center, setCenter] = useState<CenterData>({
        centerName: 'Amansala Eco-Chic Resort',
        address: 'Carr. Tulum-Boca Paila Km 5.5',
        city: 'Tulum',
        state: 'Quintana Roo',
        country: 'Mexico',
        venueType: 'Beachfront',
        amenities: ['Yoga Studio', 'Beachfront Access', 'Organic Kitchen', 'Spa & Massage'],
        description: '',
    })

    const [retreat, setRetreat] = useState<RetreatData>({
        title: '',
        startDate: '',
        endDate: '',
        price: '',
        capacity: '',
        themeTags: '',
    })

    const validate = (): boolean => {
        const errs = new Set<string>()

        if (step === 1) {
            if (!profile.name.trim()) errs.add('name')
            if (!profile.email.trim()) errs.add('email')
        }
        if (step === 2) {
            if (!center.centerName.trim()) errs.add('centerName')
            if (!center.city.trim()) errs.add('city')
            if (!center.country.trim()) errs.add('country')
        }
        if (step === 3) {
            if (!retreat.title.trim()) errs.add('title')
            if (!retreat.startDate) errs.add('startDate')
            if (!retreat.endDate) errs.add('endDate')
            if (!retreat.price) errs.add('price')
            if (!retreat.capacity) errs.add('capacity')
        }

        setErrors(errs)
        return errs.size === 0
    }

    const goNext = () => {
        if (step > 0 && step < 4 && !validate()) return
        if (step < 4) {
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
                {step > 0 && step < 4 && (
                    <span style={{ fontSize: 13, color: colors.textSecondary }}>
                        Step {step} of 4
                    </span>
                )}
            </div>

            {/* Progress */}
            <ProgressBar step={step} />

            {/* Step content */}
            <div style={{
                flex: 1,
                padding: '8px 24px 48px',
                ...contentStyle,
            }}>
                {step === 0 && <StepWelcome onNext={goNext} />}
                {step === 1 && <StepProfile data={profile} onChange={setProfile} errors={errors} />}
                {step === 2 && <StepCenter data={center} onChange={setCenter} errors={errors} />}
                {step === 3 && <StepRetreat data={retreat} onChange={setRetreat} errors={errors} centerName={center.centerName} />}
                {step === 4 && <StepComplete profile={profile} center={center} retreat={retreat} />}

                {/* Nav buttons */}
                <NavButtons
                    step={step}
                    onBack={goBack}
                    onNext={goNext}
                    nextLabel={step === 3 ? 'Complete Setup' : 'Next'}
                />
            </div>
        </div>
    )
}
