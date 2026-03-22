import { ImpersonationPanel, ImpersonationBadge } from '../components/ImpersonationControls'

export default function AdminImpersonate() {
    return (
        <div style={{ padding: 16 }}>
            <ImpersonationPanel allowedTargets={['seeker', 'host', 'retreat', 'admin']} />
            <ImpersonationBadge />
        </div>
    )
}


