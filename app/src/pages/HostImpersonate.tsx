import { ImpersonationPanel, ImpersonationBadge } from '../components/ImpersonationControls'

export default function HostImpersonate() {
    return (
        <div style={{ padding: 16 }}>
            <ImpersonationPanel allowedTargets={['seeker']} />
            <ImpersonationBadge />
        </div>
    )
}


