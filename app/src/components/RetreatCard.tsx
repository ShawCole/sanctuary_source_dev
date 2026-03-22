import type { Retreat } from '../data/retreats'

function formatDateRange(dates: [string, string]) {
    const start = new Date(dates[0] + 'T00:00:00')
    const end = new Date(dates[1] + 'T00:00:00')
    const mo = start.toLocaleString('en-US', { month: 'short' })
    return `${mo} ${start.getDate()}–${end.getDate()}`
}

export default function RetreatCard({ r, saved, onSave }: { r: Retreat; saved?: boolean; onSave?: (id: string) => void }) {
    return (
        <div className="group cursor-pointer">
            {/* Image */}
            <div style={{ position: 'relative', aspectRatio: '1 / 0.95', overflow: 'hidden', borderRadius: 12 }}>
                <img
                    src={r.image}
                    alt={r.title}
                    loading="lazy"
                    style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.3s' }}
                    onMouseOver={e => (e.currentTarget.style.transform = 'scale(1.03)')}
                    onMouseOut={e => (e.currentTarget.style.transform = 'scale(1)')}
                />
                <button
                    onClick={(e) => { e.stopPropagation(); onSave?.(r.id) }}
                    aria-label="Save"
                    style={{
                        position: 'absolute', top: 12, right: 12,
                        width: 32, height: 32, borderRadius: '50%',
                        background: 'rgba(255,255,255,0.85)', border: 'none',
                        display: 'grid', placeItems: 'center',
                        fontSize: 18, cursor: 'pointer', padding: 0,
                        transition: 'transform 0.15s',
                    }}
                    onMouseOver={e => (e.currentTarget.style.transform = 'scale(1.1)')}
                    onMouseOut={e => (e.currentTarget.style.transform = 'scale(1)')}
                >
                    {saved ? '♥' : '♡'}
                </button>
            </div>

            {/* Info */}
            <div style={{ paddingTop: 10 }}>
                {/* Row 1: Location + Rating */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontWeight: 600, fontSize: 15, color: '#222222' }}>{r.location}</span>
                    <span style={{ fontSize: 14, color: '#222222', display: 'flex', alignItems: 'center', gap: 3 }}>
                        ★ {r.rating}
                    </span>
                </div>

                {/* Row 2: Guide */}
                <div style={{ fontSize: 14, color: '#717171', marginTop: 2 }}>with {r.guide}</div>

                {/* Row 3: Dates */}
                <div style={{ fontSize: 14, color: '#717171', marginTop: 1 }}>{formatDateRange(r.dates)}</div>

                {/* Row 4: Title */}
                <div style={{ fontSize: 14, color: '#717171', marginTop: 1 }}>{r.title}</div>

                {/* Row 5: Price */}
                <div style={{ marginTop: 6 }}>
                    <span style={{ fontWeight: 600, fontSize: 15, color: '#222222' }}>${r.price.toLocaleString()}</span>
                    <span style={{ fontSize: 14, color: '#717171' }}> total</span>
                </div>

                {/* Tags */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginTop: 8 }}>
                    {r.theme.slice(0, 3).map(t => (
                        <span key={t} style={{
                            fontSize: 12, fontWeight: 500,
                            background: '#f7f7f7', border: '1px solid #ebebeb',
                            borderRadius: 16, padding: '3px 10px',
                            color: '#222222',
                        }}>{t}</span>
                    ))}
                </div>
            </div>
        </div>
    )
}
