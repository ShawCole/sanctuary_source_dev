
import { useMemo, useState } from 'react'
import { useImpersonation, type User } from '../auth/impersonation'

// Simple in-memory demo user directory; in production, fetch via API
const DEMO_USERS: User[] = [
  { id: 'u_admin', email: 'admin@sanctuary.source', name: 'Admin User', role: 'admin', region: 'US' },
  { id: 'u_host_1', email: 'host1@sanctuary.source', name: 'Host One', role: 'host', region: 'US' },
  { id: 'u_host_2', email: 'host2@sanctuary.source', name: 'Host Two', role: 'host', region: 'UK' },
  { id: 'u_seeker_1', email: 'maya@gmail.com', name: 'Maya', role: 'seeker', region: 'US' },
  { id: 'u_seeker_2', email: 'jorge@outlook.com', name: 'Jorge', role: 'seeker', region: 'EEA' },
  { id: 'u_retreat_1', email: 'oakgrove@retreat.space', name: 'Oak Grove Retreat', role: 'retreat', region: 'US' }
]

export function ImpersonationBadge() {
  const { effectiveUser, isImpersonating, stop } = useImpersonation()
  if (!isImpersonating) return null
  return (
    <div role="status" aria-live="polite" className="fixed bottom-4 right-4 bg-yellow-100 border border-yellow-300 text-yellow-900 px-3 py-2 rounded shadow z-50">
      <div className="text-sm font-medium">Impersonating: {effectiveUser.name} ({effectiveUser.role === 'host' ? 'Guide' : effectiveUser.role})</div>
      <button onClick={stop} className="mt-1 text-sm underline">Stop</button>
    </div>
  )
}

export function ImpersonationPanel({ allowedTargets }: { allowedTargets: ('seeker' | 'host' | 'admin' | 'retreat')[] }) {
  const { realUser, effectiveUser, isImpersonating, start, stop } = useImpersonation()
  const [q, setQ] = useState('')
  const [reason, setReason] = useState('Support / QA')
  const [error, setError] = useState<string | null>(null)

  const candidates = useMemo(() => {
    const t = q.toLowerCase().trim()
    return DEMO_USERS.filter(u => allowedTargets.includes(u.role)).filter(u =>
      u.email.toLowerCase().includes(t) || u.name.toLowerCase().includes(t) || u.id.toLowerCase().includes(t)
    )
  }, [q, allowedTargets])

  function doStart(target: User) {
    const res = start(target, reason)
    if (!res.ok) setError(res.error || 'Unable to impersonate')
    else setError(null)
  }

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4 space-y-3">
      <div className="text-lg font-semibold">Impersonation</div>
      <div className="text-sm text-gray-600">Signed in as <b>{realUser.name}</b> ({realUser.role === 'host' ? 'Guide' : realUser.role}). {isImpersonating && <>Effective user: <b>{effectiveUser.name}</b> ({effectiveUser.role === 'host' ? 'Guide' : effectiveUser.role}).</>}</div>
      <div className="grid grid-cols-2 gap-2">
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search by email, name, ID" className="rounded border border-gray-300 px-2 py-1" aria-label="Search users" />
        <input value={reason} onChange={e => setReason(e.target.value)} placeholder="Reason" className="rounded border border-gray-300 px-2 py-1" aria-label="Reason" />
      </div>
      {error && <div className="text-sm text-red-600">{error}</div>}
      <div className="max-h-64 overflow-auto border rounded">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50">
            <tr><th className="text-left p-2">User</th><th className="text-left p-2">Role</th><th className="text-right p-2">Action</th></tr>
          </thead>
          <tbody>
            {candidates.map(u => (
              <tr key={u.id} className="border-t">
                <td className="p-2">{u.name} <span className="text-gray-500">({u.email})</span></td>
                <td className="p-2">{u.role === 'host' ? 'Guide' : u.role}</td>
                <td className="p-2 text-right">
                  <button onClick={() => doStart(u)} className="text-brand underline">Impersonate</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {isImpersonating && <div className="flex justify-end"><button onClick={stop} className="px-3 py-1 border rounded">Stop impersonation</button></div>}
    </div>
  )
}
