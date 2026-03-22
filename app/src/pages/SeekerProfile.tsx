import { useEffect, useMemo, useState } from 'react'
import { useImpersonation } from '../auth/impersonation'

type Profile = {
    name: string
    email: string
    phone?: string
    location?: string
    preferences?: string
    dietary?: string
    accessibility?: string
    consentMarketing: boolean
    consentData: boolean
}

const STORAGE_PREFIX = 'ss.profile.'

function loadProfile(userId: string, seed: Profile): Profile {
    try {
        const raw = localStorage.getItem(STORAGE_PREFIX + userId)
        return raw ? { ...seed, ...JSON.parse(raw) } as Profile : seed
    } catch {
        return seed
    }
}

function saveProfile(userId: string, profile: Profile) {
    try { localStorage.setItem(STORAGE_PREFIX + userId, JSON.stringify(profile)) } catch { }
}

export default function SeekerProfile() {
    const { effectiveUser } = useImpersonation()
    const seed = useMemo<Profile>(() => ({
        name: effectiveUser.name || '',
        email: effectiveUser.email || '',
        phone: '',
        location: '',
        preferences: '',
        dietary: '',
        accessibility: '',
        consentMarketing: false,
        consentData: true
    }), [effectiveUser.id])

    const [profile, setProfile] = useState<Profile>(() => loadProfile(effectiveUser.id, seed))
    const [savedMsg, setSavedMsg] = useState<string | null>(null)

    useEffect(() => {
        setProfile(loadProfile(effectiveUser.id, seed))
    }, [effectiveUser.id])

    function onChange<K extends keyof Profile>(key: K, value: Profile[K]) {
        setProfile(prev => ({ ...prev, [key]: value }))
    }

    function onSave() {
        saveProfile(effectiveUser.id, profile)
        setSavedMsg('Profile saved.')
        setTimeout(() => setSavedMsg(null), 2500)
    }

    function onReset() {
        setProfile(seed)
        setSavedMsg(null)
    }

    return (
        <main className="container">
            <h2 style={{ fontSize: 32, marginBottom: 4 }}>profile</h2>
            <p className="subtitle">Manage profile and consent.</p>

            <div className="card" role="form" aria-labelledby="profile-heading">
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                    <div>
                        <label className="subtitle" htmlFor="name">Name</label>
                        <input id="name" value={profile.name} onChange={e => onChange('name', e.target.value)} className="rounded" style={{ width: '100%', border: '1px solid #e5e7eb', padding: 8 }} />
                    </div>
                    <div>
                        <label className="subtitle" htmlFor="email">Email</label>
                        <input id="email" type="email" value={profile.email} onChange={e => onChange('email', e.target.value)} className="rounded" style={{ width: '100%', border: '1px solid #e5e7eb', padding: 8 }} />
                    </div>
                    <div>
                        <label className="subtitle" htmlFor="phone">Phone</label>
                        <input id="phone" value={profile.phone} onChange={e => onChange('phone', e.target.value)} className="rounded" style={{ width: '100%', border: '1px solid #e5e7eb', padding: 8 }} />
                    </div>
                    <div>
                        <label className="subtitle" htmlFor="location">Location</label>
                        <input id="location" value={profile.location} onChange={e => onChange('location', e.target.value)} className="rounded" style={{ width: '100%', border: '1px solid #e5e7eb', padding: 8 }} />
                    </div>
                    <div style={{ gridColumn: '1 / span 2' }}>
                        <label className="subtitle" htmlFor="preferences">Preferences</label>
                        <textarea id="preferences" value={profile.preferences} onChange={e => onChange('preferences', e.target.value)} rows={3} className="rounded" style={{ width: '100%', border: '1px solid #e5e7eb', padding: 8 }} />
                    </div>
                    <div>
                        <label className="subtitle" htmlFor="dietary">Dietary</label>
                        <input id="dietary" value={profile.dietary} onChange={e => onChange('dietary', e.target.value)} className="rounded" style={{ width: '100%', border: '1px solid #e5e7eb', padding: 8 }} />
                    </div>
                    <div>
                        <label className="subtitle" htmlFor="accessibility">Accessibility</label>
                        <input id="accessibility" value={profile.accessibility} onChange={e => onChange('accessibility', e.target.value)} className="rounded" style={{ width: '100%', border: '1px solid #e5e7eb', padding: 8 }} />
                    </div>
                </div>

                <div style={{ borderTop: '1px solid #e5e7eb', marginTop: 16, paddingTop: 16, display: 'grid', gap: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <input id="consentMarketing" type="checkbox" checked={profile.consentMarketing} onChange={e => onChange('consentMarketing', e.target.checked)} />
                        <label htmlFor="consentMarketing">Receive updates and tips</label>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <input id="consentData" type="checkbox" checked={profile.consentData} onChange={e => onChange('consentData', e.target.checked)} />
                        <label htmlFor="consentData">I consent to data processing for bookings</label>
                    </div>
                </div>

                <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 16 }}>
                    <button onClick={onReset}>Reset</button>
                    <button onClick={onSave}>Save</button>
                </div>

                {savedMsg && <div className="subtitle" style={{ marginTop: 8, color: '#065f46' }}>{savedMsg}</div>}
            </div>
        </main>
    )
}


