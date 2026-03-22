import { useState, useEffect, useCallback } from 'react'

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

type TabKey = 'profile' | 'center' | 'payout' | 'notifications' | 'integrations' | 'danger'

const tabs: { key: TabKey; label: string }[] = [
    { key: 'profile', label: 'Profile' },
    { key: 'center', label: 'Retreat Center' },
    { key: 'payout', label: 'Payout' },
    { key: 'notifications', label: 'Notifications' },
    { key: 'integrations', label: 'Integrations' },
    { key: 'danger', label: 'Danger Zone' },
]

const timezones = [
    'America/New_York',
    'America/Chicago',
    'America/Denver',
    'America/Los_Angeles',
    'America/Anchorage',
    'Pacific/Honolulu',
    'America/Phoenix',
    'America/Mexico_City',
    'America/Costa_Rica',
    'Asia/Bali',
    'Europe/London',
    'Europe/Paris',
]

const amenitiesList = [
    'WiFi', 'Pool', 'Spa', 'Yoga Studio', 'Kitchen', 'Garden', 'Parking', 'AC',
]

const venueTypes = [
    'Beachfront Resort', 'Desert Lodge', 'Jungle Villa', 'Eco Resort',
    'Mountain Lodge', 'Beachfront Villa', 'Urban Studio', 'Farmhouse',
]

// ---------------------------------------------------------------------------
// Toast Hook
// ---------------------------------------------------------------------------

function useToast() {
    const [visible, setVisible] = useState(false)

    const show = useCallback(() => {
        setVisible(true)
    }, [])

    useEffect(() => {
        if (!visible) return
        const timer = setTimeout(() => setVisible(false), 1800)
        return () => clearTimeout(timer)
    }, [visible])

    return { visible, show }
}

// ---------------------------------------------------------------------------
// Shared Inputs
// ---------------------------------------------------------------------------

function Label({ children }: { children: React.ReactNode }) {
    return (
        <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: colors.text, marginBottom: 6 }}>
            {children}
        </label>
    )
}

function Input({ value, onChange, type = 'text', placeholder }: {
    value: string; onChange: (v: string) => void; type?: string; placeholder?: string
}) {
    return (
        <input
            type={type}
            value={value}
            onChange={e => onChange(e.target.value)}
            placeholder={placeholder}
            style={{
                width: '100%',
                padding: '10px 14px',
                borderRadius: 8,
                border: `1px solid ${colors.border}`,
                fontSize: 14,
                color: colors.text,
                background: '#fff',
                outline: 'none',
                boxSizing: 'border-box',
                transition: 'border-color 0.2s ease',
            }}
            onFocus={e => { e.currentTarget.style.borderColor = colors.primary }}
            onBlur={e => { e.currentTarget.style.borderColor = colors.border }}
        />
    )
}

function TextArea({ value, onChange, rows = 4, placeholder }: {
    value: string; onChange: (v: string) => void; rows?: number; placeholder?: string
}) {
    return (
        <textarea
            value={value}
            onChange={e => onChange(e.target.value)}
            rows={rows}
            placeholder={placeholder}
            style={{
                width: '100%',
                padding: '10px 14px',
                borderRadius: 8,
                border: `1px solid ${colors.border}`,
                fontSize: 14,
                color: colors.text,
                background: '#fff',
                outline: 'none',
                resize: 'vertical',
                fontFamily: 'inherit',
                boxSizing: 'border-box',
                transition: 'border-color 0.2s ease',
            }}
            onFocus={e => { e.currentTarget.style.borderColor = colors.primary }}
            onBlur={e => { e.currentTarget.style.borderColor = colors.border }}
        />
    )
}

function Select({ value, onChange, options }: {
    value: string; onChange: (v: string) => void; options: string[]
}) {
    return (
        <select
            value={value}
            onChange={e => onChange(e.target.value)}
            style={{
                width: '100%',
                padding: '10px 14px',
                borderRadius: 8,
                border: `1px solid ${colors.border}`,
                fontSize: 14,
                color: colors.text,
                background: '#fff',
                outline: 'none',
                boxSizing: 'border-box',
                cursor: 'pointer',
            }}
        >
            {options.map(o => <option key={o} value={o}>{o}</option>)}
        </select>
    )
}

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
    return (
        <button
            onClick={() => onChange(!checked)}
            style={{
                width: 44,
                height: 24,
                borderRadius: 12,
                border: 'none',
                background: checked ? colors.primary : colors.border,
                position: 'relative',
                cursor: 'pointer',
                transition: 'background 0.2s ease',
                flexShrink: 0,
            }}
        >
            <div style={{
                width: 18,
                height: 18,
                borderRadius: 9,
                background: '#fff',
                position: 'absolute',
                top: 3,
                left: checked ? 23 : 3,
                transition: 'left 0.2s ease',
                boxShadow: '0 1px 3px rgba(0,0,0,0.15)',
            }} />
        </button>
    )
}

function SaveButton({ onClick }: { onClick: () => void }) {
    const [hovered, setHovered] = useState(false)
    return (
        <button
            onClick={onClick}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            style={{
                padding: '10px 28px',
                borderRadius: 8,
                border: 'none',
                background: hovered ? '#c75d43' : colors.primary,
                color: '#fff',
                fontSize: 14,
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                marginTop: 24,
            }}
        >
            Save Changes
        </button>
    )
}

function SectionCard({ children }: { children: React.ReactNode }) {
    return (
        <div style={{
            background: '#fff',
            border: `1px solid ${colors.border}`,
            borderRadius: 12,
            padding: 28,
        }}>
            {children}
        </div>
    )
}

function FieldRow({ children }: { children: React.ReactNode }) {
    return (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
            {children}
        </div>
    )
}

function FieldBlock({ children }: { children: React.ReactNode }) {
    return <div style={{ marginBottom: 16 }}>{children}</div>
}

// ---------------------------------------------------------------------------
// Profile Section
// ---------------------------------------------------------------------------

function ProfileSection({ onSave }: { onSave: () => void }) {
    const [name, setName] = useState('Melissa Perlman')
    const [email, setEmail] = useState('melissa@amansala.com')
    const [phone, setPhone] = useState('(512) 555-0199')
    const [bio, setBio] = useState(
        'Yoga teacher and retreat facilitator with 25+ years experience. Founder of Amansala Eco-Chic Resort in Tulum, Mexico. Passionate about creating transformative wellness experiences that blend ancient practices with modern self-care.'
    )
    const [timezone, setTimezone] = useState('America/Mexico_City')

    return (
        <SectionCard>
            <h3 style={{ fontSize: 18, fontWeight: 700, color: colors.text, marginTop: 0, marginBottom: 20 }}>Profile</h3>

            {/* Photo placeholder */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
                <div style={{
                    width: 72,
                    height: 72,
                    borderRadius: '50%',
                    background: colors.surface,
                    border: `2px dashed ${colors.border}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 24,
                    color: colors.textSecondary,
                    flexShrink: 0,
                }}>
                    MP
                </div>
                <div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: colors.text }}>Profile Photo</div>
                    <div style={{ fontSize: 12, color: colors.textSecondary, marginTop: 2 }}>JPG or PNG, max 2 MB</div>
                    <button style={{
                        marginTop: 6,
                        padding: '5px 14px',
                        borderRadius: 6,
                        border: `1.5px solid ${colors.border}`,
                        background: '#fff',
                        fontSize: 12,
                        fontWeight: 600,
                        color: colors.text,
                        cursor: 'pointer',
                    }}>
                        Upload Photo
                    </button>
                </div>
            </div>

            <FieldRow>
                <FieldBlock>
                    <Label>Full Name</Label>
                    <Input value={name} onChange={setName} />
                </FieldBlock>
                <FieldBlock>
                    <Label>Email</Label>
                    <Input value={email} onChange={setEmail} type="email" />
                </FieldBlock>
            </FieldRow>

            <FieldRow>
                <FieldBlock>
                    <Label>Phone</Label>
                    <Input value={phone} onChange={setPhone} type="tel" />
                </FieldBlock>
                <FieldBlock>
                    <Label>Timezone</Label>
                    <Select value={timezone} onChange={setTimezone} options={timezones} />
                </FieldBlock>
            </FieldRow>

            <FieldBlock>
                <Label>Bio</Label>
                <TextArea value={bio} onChange={setBio} rows={4} placeholder="Tell seekers about yourself..." />
            </FieldBlock>

            <SaveButton onClick={onSave} />
        </SectionCard>
    )
}

// ---------------------------------------------------------------------------
// Retreat Center Section
// ---------------------------------------------------------------------------

function RetreatCenterSection({ onSave }: { onSave: () => void }) {
    const [centerName, setCenterName] = useState('Amansala Eco-Chic Resort')
    const [description, setDescription] = useState(
        'A beachfront eco-resort nestled on the white sand beaches of Tulum. Amansala offers a transformative wellness experience with daily yoga, organic cuisine, and holistic spa treatments. Accommodates up to 24 guests across ocean-view cabanas.'
    )
    const [address, setAddress] = useState('Carretera Tulum-Boca Paila Km 5.5')
    const [city, setCity] = useState('Tulum')
    const [state, setState] = useState('Quintana Roo')
    const [country, setCountry] = useState('Mexico')
    const [venue, setVenue] = useState('Beachfront Resort')
    const [amenities, setAmenities] = useState<Record<string, boolean>>({
        WiFi: true, Pool: true, Spa: true, 'Yoga Studio': true,
        Kitchen: true, Garden: true, Parking: false, AC: false,
    })

    const toggleAmenity = (key: string) => {
        setAmenities(prev => ({ ...prev, [key]: !prev[key] }))
    }

    return (
        <SectionCard>
            <h3 style={{ fontSize: 18, fontWeight: 700, color: colors.text, marginTop: 0, marginBottom: 20 }}>Retreat Center</h3>

            {/* Cover photo placeholder */}
            <div style={{
                width: '100%',
                height: 140,
                borderRadius: 10,
                background: colors.surface,
                border: `2px dashed ${colors.border}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 24,
                cursor: 'pointer',
            }}>
                <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: 14, fontWeight: 600, color: colors.textSecondary }}>Cover Photo</div>
                    <div style={{ fontSize: 12, color: colors.textSecondary, marginTop: 4 }}>1200 x 400 recommended. Click to upload.</div>
                </div>
            </div>

            <FieldBlock>
                <Label>Center Name</Label>
                <Input value={centerName} onChange={setCenterName} />
            </FieldBlock>

            <FieldBlock>
                <Label>Description</Label>
                <TextArea value={description} onChange={setDescription} rows={3} />
            </FieldBlock>

            <FieldBlock>
                <Label>Street Address</Label>
                <Input value={address} onChange={setAddress} />
            </FieldBlock>

            <FieldRow>
                <FieldBlock>
                    <Label>City</Label>
                    <Input value={city} onChange={setCity} />
                </FieldBlock>
                <FieldBlock>
                    <Label>State / Region</Label>
                    <Input value={state} onChange={setState} />
                </FieldBlock>
            </FieldRow>

            <FieldRow>
                <FieldBlock>
                    <Label>Country</Label>
                    <Input value={country} onChange={setCountry} />
                </FieldBlock>
                <FieldBlock>
                    <Label>Venue Type</Label>
                    <Select value={venue} onChange={setVenue} options={venueTypes} />
                </FieldBlock>
            </FieldRow>

            <FieldBlock>
                <Label>Amenities</Label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 4 }}>
                    {amenitiesList.map(a => (
                        <label
                            key={a}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 6,
                                fontSize: 13,
                                color: colors.text,
                                cursor: 'pointer',
                                padding: '6px 12px',
                                borderRadius: 6,
                                border: `1px solid ${amenities[a] ? colors.primary : colors.border}`,
                                background: amenities[a] ? '#fde8e2' : '#fff',
                                transition: 'all 0.2s ease',
                            }}
                        >
                            <input
                                type="checkbox"
                                checked={amenities[a] || false}
                                onChange={() => toggleAmenity(a)}
                                style={{ display: 'none' }}
                            />
                            <div style={{
                                width: 16,
                                height: 16,
                                borderRadius: 4,
                                border: `1.5px solid ${amenities[a] ? colors.primary : colors.border}`,
                                background: amenities[a] ? colors.primary : '#fff',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: 10,
                                color: '#fff',
                                transition: 'all 0.2s ease',
                            }}>
                                {amenities[a] && '\u2713'}
                            </div>
                            {a}
                        </label>
                    ))}
                </div>
            </FieldBlock>

            <SaveButton onClick={onSave} />
        </SectionCard>
    )
}

// ---------------------------------------------------------------------------
// Payout Section
// ---------------------------------------------------------------------------

function PayoutSection({ onSave }: { onSave: () => void }) {
    const [bankName, setBankName] = useState('Chase Bank')
    const [accountHolder, setAccountHolder] = useState('Melissa Perlman')
    const [routing, setRouting] = useState('021000021')
    const [accountLast4] = useState('7842')
    const [schedule, setSchedule] = useState<'weekly' | 'biweekly' | 'monthly'>('biweekly')
    const [minPayout, setMinPayout] = useState('500')
    const [taxId, setTaxId] = useState('***-**-4821')

    const scheduleOptions: { key: typeof schedule; label: string }[] = [
        { key: 'weekly', label: 'Weekly' },
        { key: 'biweekly', label: 'Bi-weekly' },
        { key: 'monthly', label: 'Monthly' },
    ]

    return (
        <SectionCard>
            <h3 style={{ fontSize: 18, fontWeight: 700, color: colors.text, marginTop: 0, marginBottom: 20 }}>Payout Settings</h3>

            <FieldRow>
                <FieldBlock>
                    <Label>Bank Name</Label>
                    <Input value={bankName} onChange={setBankName} />
                </FieldBlock>
                <FieldBlock>
                    <Label>Account Holder</Label>
                    <Input value={accountHolder} onChange={setAccountHolder} />
                </FieldBlock>
            </FieldRow>

            <FieldRow>
                <FieldBlock>
                    <Label>Routing Number</Label>
                    <Input value={routing} onChange={setRouting} />
                </FieldBlock>
                <FieldBlock>
                    <Label>Account Number</Label>
                    <div style={{
                        padding: '10px 14px',
                        borderRadius: 8,
                        border: `1px solid ${colors.border}`,
                        fontSize: 14,
                        color: colors.textSecondary,
                        background: colors.surface,
                        letterSpacing: 2,
                    }}>
                        ****&ensp;****&ensp;****&ensp;{accountLast4}
                    </div>
                </FieldBlock>
            </FieldRow>

            <FieldBlock>
                <Label>Payout Schedule</Label>
                <div style={{ display: 'flex', gap: 12, marginTop: 4 }}>
                    {scheduleOptions.map(opt => (
                        <label
                            key={opt.key}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 8,
                                fontSize: 14,
                                color: colors.text,
                                cursor: 'pointer',
                            }}
                        >
                            <div style={{
                                width: 18,
                                height: 18,
                                borderRadius: '50%',
                                border: `2px solid ${schedule === opt.key ? colors.primary : colors.border}`,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                transition: 'border-color 0.2s ease',
                            }}>
                                {schedule === opt.key && (
                                    <div style={{
                                        width: 10,
                                        height: 10,
                                        borderRadius: '50%',
                                        background: colors.primary,
                                    }} />
                                )}
                            </div>
                            <input
                                type="radio"
                                name="schedule"
                                checked={schedule === opt.key}
                                onChange={() => setSchedule(opt.key)}
                                style={{ display: 'none' }}
                            />
                            {opt.label}
                        </label>
                    ))}
                </div>
            </FieldBlock>

            <FieldRow>
                <FieldBlock>
                    <Label>Minimum Payout ($)</Label>
                    <Input value={minPayout} onChange={setMinPayout} type="number" placeholder="500" />
                </FieldBlock>
                <FieldBlock>
                    <Label>Tax ID (SSN / EIN)</Label>
                    <Input value={taxId} onChange={setTaxId} placeholder="xxx-xx-xxxx" />
                </FieldBlock>
            </FieldRow>

            <SaveButton onClick={onSave} />
        </SectionCard>
    )
}

// ---------------------------------------------------------------------------
// Notifications Section
// ---------------------------------------------------------------------------

type NotifState = {
    emailNewLead: boolean
    emailBookingConfirmed: boolean
    emailBookingCancelled: boolean
    emailCampaignCompleted: boolean
    emailWeeklyDigest: boolean
    smsNewBooking: boolean
    smsCancellation: boolean
    pushEnabled: boolean
}

function ToggleRow({ label, description, checked, onChange }: {
    label: string; description?: string; checked: boolean; onChange: (v: boolean) => void
}) {
    return (
        <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '14px 0',
            borderBottom: `1px solid ${colors.border}`,
        }}>
            <div>
                <div style={{ fontSize: 14, fontWeight: 500, color: colors.text }}>{label}</div>
                {description && (
                    <div style={{ fontSize: 12, color: colors.textSecondary, marginTop: 2 }}>{description}</div>
                )}
            </div>
            <Toggle checked={checked} onChange={onChange} />
        </div>
    )
}

function NotificationsSection({ onSave }: { onSave: () => void }) {
    const [notifs, setNotifs] = useState<NotifState>({
        emailNewLead: true,
        emailBookingConfirmed: true,
        emailBookingCancelled: true,
        emailCampaignCompleted: false,
        emailWeeklyDigest: true,
        smsNewBooking: true,
        smsCancellation: true,
        pushEnabled: false,
    })

    const toggle = (key: keyof NotifState) => {
        setNotifs(prev => ({ ...prev, [key]: !prev[key] }))
    }

    return (
        <SectionCard>
            <h3 style={{ fontSize: 18, fontWeight: 700, color: colors.text, marginTop: 0, marginBottom: 8 }}>Notifications</h3>

            <div style={{ fontSize: 14, fontWeight: 600, color: colors.text, marginTop: 20, marginBottom: 4 }}>Email Notifications</div>
            <ToggleRow label="New Lead" description="When a new lead enters your pipeline" checked={notifs.emailNewLead} onChange={() => toggle('emailNewLead')} />
            <ToggleRow label="Booking Confirmed" description="When a seeker completes a booking" checked={notifs.emailBookingConfirmed} onChange={() => toggle('emailBookingConfirmed')} />
            <ToggleRow label="Booking Cancelled" description="When a booking is cancelled or refunded" checked={notifs.emailBookingCancelled} onChange={() => toggle('emailBookingCancelled')} />
            <ToggleRow label="Campaign Completed" description="When a campaign finishes its run" checked={notifs.emailCampaignCompleted} onChange={() => toggle('emailCampaignCompleted')} />
            <ToggleRow label="Weekly Digest" description="Summary of leads, bookings, and revenue every Monday" checked={notifs.emailWeeklyDigest} onChange={() => toggle('emailWeeklyDigest')} />

            <div style={{ fontSize: 14, fontWeight: 600, color: colors.text, marginTop: 28, marginBottom: 4 }}>SMS Notifications</div>
            <ToggleRow label="New Booking" description="Text alert when a booking is confirmed" checked={notifs.smsNewBooking} onChange={() => toggle('smsNewBooking')} />
            <ToggleRow label="Cancellation" description="Text alert when a booking is cancelled" checked={notifs.smsCancellation} onChange={() => toggle('smsCancellation')} />

            <div style={{ fontSize: 14, fontWeight: 600, color: colors.text, marginTop: 28, marginBottom: 4 }}>Push Notifications</div>
            <ToggleRow label="Browser Push" description="Receive real-time push notifications in your browser" checked={notifs.pushEnabled} onChange={() => toggle('pushEnabled')} />

            <SaveButton onClick={onSave} />
        </SectionCard>
    )
}

// ---------------------------------------------------------------------------
// Integrations Section
// ---------------------------------------------------------------------------

type Integration = {
    id: string
    name: string
    description: string
    connected: boolean
    accountLabel?: string
}

function IntegrationsSection({ onSave }: { onSave: () => void }) {
    const [integrations, setIntegrations] = useState<Integration[]>([
        { id: 'google-calendar', name: 'Google Calendar', description: 'Sync retreat dates and availability with your Google Calendar.', connected: true, accountLabel: 'melissa@amansala.com' },
        { id: 'stripe', name: 'Stripe', description: 'Accept payments and manage payouts through Stripe.', connected: true, accountLabel: 'acct_1N7x...amansala' },
        { id: 'mailchimp', name: 'Mailchimp', description: 'Sync leads and audience segments to your Mailchimp lists.', connected: false },
        { id: 'meta-ads', name: 'Meta Ads', description: 'Run campaigns on Facebook and Instagram using your audience data.', connected: false },
    ])

    const toggleConnection = (id: string) => {
        setIntegrations(prev =>
            prev.map(i => i.id === id ? { ...i, connected: !i.connected, accountLabel: !i.connected ? undefined : i.accountLabel } : i)
        )
    }

    return (
        <SectionCard>
            <h3 style={{ fontSize: 18, fontWeight: 700, color: colors.text, marginTop: 0, marginBottom: 20 }}>Integrations</h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {integrations.map(integ => (
                    <IntegrationCard key={integ.id} integration={integ} onToggle={() => toggleConnection(integ.id)} />
                ))}
            </div>

            <SaveButton onClick={onSave} />
        </SectionCard>
    )
}

function IntegrationCard({ integration, onToggle }: { integration: Integration; onToggle: () => void }) {
    const [hovered, setHovered] = useState(false)
    const connected = integration.connected

    return (
        <div
            style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '16px 20px',
                borderRadius: 10,
                border: `1px solid ${connected ? colors.success : colors.border}`,
                background: connected ? '#f0faf4' : '#fff',
                transition: 'all 0.2s ease',
            }}
        >
            <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ fontSize: 15, fontWeight: 600, color: colors.text }}>{integration.name}</div>
                    <span style={{
                        fontSize: 11,
                        fontWeight: 600,
                        padding: '2px 8px',
                        borderRadius: 99,
                        background: connected ? '#d1fae5' : '#e5e7eb',
                        color: connected ? '#059669' : '#6b7280',
                    }}>
                        {connected ? 'Connected' : 'Disconnected'}
                    </span>
                </div>
                <div style={{ fontSize: 13, color: colors.textSecondary, marginTop: 4 }}>{integration.description}</div>
                {connected && integration.accountLabel && (
                    <div style={{ fontSize: 12, color: colors.textSecondary, marginTop: 4, fontFamily: 'monospace' }}>
                        {integration.accountLabel}
                    </div>
                )}
            </div>
            <button
                onClick={onToggle}
                onMouseEnter={() => setHovered(true)}
                onMouseLeave={() => setHovered(false)}
                style={{
                    padding: '8px 18px',
                    borderRadius: 6,
                    border: connected ? `1.5px solid ${hovered ? '#dc2626' : colors.border}` : 'none',
                    background: connected ? (hovered ? '#fef2f2' : '#fff') : (hovered ? '#c75d43' : colors.primary),
                    color: connected ? (hovered ? '#dc2626' : colors.text) : '#fff',
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    whiteSpace: 'nowrap',
                    marginLeft: 16,
                }}
            >
                {connected ? 'Disconnect' : 'Connect'}
            </button>
        </div>
    )
}

// ---------------------------------------------------------------------------
// Danger Zone Section
// ---------------------------------------------------------------------------

function DangerZoneSection() {
    const [showDeactivateModal, setShowDeactivateModal] = useState(false)
    const [showDeleteModal, setShowDeleteModal] = useState(false)
    const [deleteConfirm, setDeleteConfirm] = useState('')

    return (
        <>
            <SectionCard>
                <h3 style={{ fontSize: 18, fontWeight: 700, color: '#dc2626', marginTop: 0, marginBottom: 20 }}>Danger Zone</h3>

                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '16px 20px',
                    borderRadius: 10,
                    border: '1px solid #fecaca',
                    background: '#fef2f2',
                    marginBottom: 16,
                }}>
                    <div>
                        <div style={{ fontSize: 14, fontWeight: 600, color: colors.text }}>Deactivate Account</div>
                        <div style={{ fontSize: 13, color: colors.textSecondary, marginTop: 2 }}>
                            Your retreats will be hidden and leads paused. You can reactivate anytime.
                        </div>
                    </div>
                    <button
                        onClick={() => setShowDeactivateModal(true)}
                        style={{
                            padding: '8px 18px',
                            borderRadius: 6,
                            border: '1.5px solid #dc2626',
                            background: '#fff',
                            color: '#dc2626',
                            fontSize: 13,
                            fontWeight: 600,
                            cursor: 'pointer',
                            whiteSpace: 'nowrap',
                            marginLeft: 16,
                            transition: 'all 0.2s ease',
                        }}
                    >
                        Deactivate
                    </button>
                </div>

                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '16px 20px',
                    borderRadius: 10,
                    border: '1px solid #fecaca',
                    background: '#fef2f2',
                }}>
                    <div>
                        <div style={{ fontSize: 14, fontWeight: 600, color: colors.text }}>Delete All Data</div>
                        <div style={{ fontSize: 13, color: colors.textSecondary, marginTop: 2 }}>
                            Permanently delete your account, retreats, leads, and campaign history. This cannot be undone.
                        </div>
                    </div>
                    <button
                        onClick={() => setShowDeleteModal(true)}
                        style={{
                            padding: '8px 18px',
                            borderRadius: 6,
                            border: 'none',
                            background: '#dc2626',
                            color: '#fff',
                            fontSize: 13,
                            fontWeight: 600,
                            cursor: 'pointer',
                            whiteSpace: 'nowrap',
                            marginLeft: 16,
                            transition: 'all 0.2s ease',
                        }}
                    >
                        Delete Everything
                    </button>
                </div>
            </SectionCard>

            {/* Deactivate Modal */}
            {showDeactivateModal && (
                <ConfirmModal
                    title="Deactivate Account"
                    message="Are you sure you want to deactivate your account? Your retreats will be hidden from seekers and all active campaigns will be paused. You can reactivate at any time from this settings page."
                    confirmLabel="Yes, Deactivate"
                    onConfirm={() => setShowDeactivateModal(false)}
                    onCancel={() => setShowDeactivateModal(false)}
                />
            )}

            {/* Delete Modal */}
            {showDeleteModal && (
                <div
                    style={{
                        position: 'fixed',
                        inset: 0,
                        background: 'rgba(0,0,0,0.5)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        zIndex: 1000,
                    }}
                    onClick={() => setShowDeleteModal(false)}
                >
                    <div
                        onClick={e => e.stopPropagation()}
                        style={{
                            background: '#fff',
                            borderRadius: 12,
                            padding: 28,
                            maxWidth: 440,
                            width: '90%',
                            boxShadow: '0 20px 60px rgba(0,0,0,0.2)',
                        }}
                    >
                        <h3 style={{ fontSize: 18, fontWeight: 700, color: '#dc2626', marginTop: 0, marginBottom: 12 }}>
                            Delete All Data
                        </h3>
                        <p style={{ fontSize: 14, color: colors.text, lineHeight: 1.6, marginBottom: 16 }}>
                            This will permanently delete your account and all associated data including retreats, leads, campaigns, audience data, and payout history. This action cannot be undone.
                        </p>
                        <div style={{ marginBottom: 20 }}>
                            <Label>Type "DELETE" to confirm</Label>
                            <Input value={deleteConfirm} onChange={setDeleteConfirm} placeholder="DELETE" />
                        </div>
                        <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                            <button
                                onClick={() => { setShowDeleteModal(false); setDeleteConfirm('') }}
                                style={{
                                    padding: '8px 20px',
                                    borderRadius: 6,
                                    border: `1.5px solid ${colors.border}`,
                                    background: '#fff',
                                    color: colors.text,
                                    fontSize: 13,
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                }}
                            >
                                Cancel
                            </button>
                            <button
                                onClick={() => { setShowDeleteModal(false); setDeleteConfirm('') }}
                                disabled={deleteConfirm !== 'DELETE'}
                                style={{
                                    padding: '8px 20px',
                                    borderRadius: 6,
                                    border: 'none',
                                    background: deleteConfirm === 'DELETE' ? '#dc2626' : '#e5e7eb',
                                    color: deleteConfirm === 'DELETE' ? '#fff' : '#9ca3af',
                                    fontSize: 13,
                                    fontWeight: 600,
                                    cursor: deleteConfirm === 'DELETE' ? 'pointer' : 'not-allowed',
                                    transition: 'all 0.2s ease',
                                }}
                            >
                                Delete Everything
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    )
}

function ConfirmModal({ title, message, confirmLabel, onConfirm, onCancel }: {
    title: string; message: string; confirmLabel: string; onConfirm: () => void; onCancel: () => void
}) {
    return (
        <div
            style={{
                position: 'fixed',
                inset: 0,
                background: 'rgba(0,0,0,0.5)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 1000,
            }}
            onClick={onCancel}
        >
            <div
                onClick={e => e.stopPropagation()}
                style={{
                    background: '#fff',
                    borderRadius: 12,
                    padding: 28,
                    maxWidth: 420,
                    width: '90%',
                    boxShadow: '0 20px 60px rgba(0,0,0,0.2)',
                }}
            >
                <h3 style={{ fontSize: 18, fontWeight: 700, color: '#dc2626', marginTop: 0, marginBottom: 12 }}>{title}</h3>
                <p style={{ fontSize: 14, color: colors.text, lineHeight: 1.6, marginBottom: 24 }}>{message}</p>
                <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                    <button
                        onClick={onCancel}
                        style={{
                            padding: '8px 20px',
                            borderRadius: 6,
                            border: `1.5px solid ${colors.border}`,
                            background: '#fff',
                            color: colors.text,
                            fontSize: 13,
                            fontWeight: 600,
                            cursor: 'pointer',
                        }}
                    >
                        Cancel
                    </button>
                    <button
                        onClick={onConfirm}
                        style={{
                            padding: '8px 20px',
                            borderRadius: 6,
                            border: 'none',
                            background: '#dc2626',
                            color: '#fff',
                            fontSize: 13,
                            fontWeight: 600,
                            cursor: 'pointer',
                        }}
                    >
                        {confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    )
}

// ---------------------------------------------------------------------------
// Main Component
// ---------------------------------------------------------------------------

export default function HostSettings() {
    const [activeTab, setActiveTab] = useState<TabKey>('profile')
    const toast = useToast()

    const handleSave = () => {
        toast.show()
    }

    return (
        <main style={{ maxWidth: 1120, margin: '0 auto', padding: '32px 24px' }}>
            <h2 style={{ fontSize: 28, fontWeight: 700, color: colors.text, marginBottom: 4 }}>Settings</h2>
            <p style={{ fontSize: 14, color: colors.textSecondary, marginBottom: 28 }}>
                Manage your profile, retreat center, payouts, and preferences.
            </p>

            <div style={{ display: 'flex', gap: 28, alignItems: 'flex-start' }}>
                {/* Left sidebar tabs */}
                <nav style={{
                    width: 200,
                    flexShrink: 0,
                    background: '#fff',
                    border: `1px solid ${colors.border}`,
                    borderRadius: 12,
                    overflow: 'hidden',
                    position: 'sticky',
                    top: 24,
                }}>
                    {tabs.map(tab => {
                        const isActive = tab.key === activeTab
                        const isDanger = tab.key === 'danger'
                        return (
                            <button
                                key={tab.key}
                                onClick={() => setActiveTab(tab.key)}
                                style={{
                                    display: 'block',
                                    width: '100%',
                                    padding: '12px 20px',
                                    border: 'none',
                                    borderLeft: `3px solid ${isActive ? (isDanger ? '#dc2626' : colors.primary) : 'transparent'}`,
                                    background: isActive ? colors.surface : '#fff',
                                    color: isDanger ? '#dc2626' : (isActive ? colors.text : colors.textSecondary),
                                    fontSize: 14,
                                    fontWeight: isActive ? 600 : 400,
                                    textAlign: 'left',
                                    cursor: 'pointer',
                                    transition: 'all 0.15s ease',
                                }}
                            >
                                {tab.label}
                            </button>
                        )
                    })}
                </nav>

                {/* Content area */}
                <div style={{ flex: 1, minWidth: 0 }}>
                    {activeTab === 'profile' && <ProfileSection onSave={handleSave} />}
                    {activeTab === 'center' && <RetreatCenterSection onSave={handleSave} />}
                    {activeTab === 'payout' && <PayoutSection onSave={handleSave} />}
                    {activeTab === 'notifications' && <NotificationsSection onSave={handleSave} />}
                    {activeTab === 'integrations' && <IntegrationsSection onSave={handleSave} />}
                    {activeTab === 'danger' && <DangerZoneSection />}
                </div>
            </div>

            {/* Toast */}
            {toast.visible && (
                <div style={{
                    position: 'fixed',
                    bottom: 32,
                    right: 32,
                    background: colors.success,
                    color: '#fff',
                    padding: '12px 24px',
                    borderRadius: 8,
                    fontSize: 14,
                    fontWeight: 600,
                    boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
                    zIndex: 999,
                    animation: 'fadeInUp 0.25s ease',
                }}>
                    Saved!
                </div>
            )}
        </main>
    )
}
