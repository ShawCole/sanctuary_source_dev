
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'

export type Role = 'seeker' | 'host' | 'admin'

export type User = {
  id: string
  email: string
  name: string
  role: Role
  orgId?: string
  region?: 'US' | 'EEA' | 'UK' | 'CA' | 'OTHER'
}

export type ImpersonationAudit = {
  id: string
  actorId: string
  actorRole: Role
  targetId: string
  targetRole: Role
  reason?: string
  startedAt: number
  endedAt?: number
}

type ImpersonationState = {
  realUser: User
  effectiveUser: User
  auditLog: ImpersonationAudit[]
  isImpersonating: boolean
  start: (target: User, reason?: string) => { ok: boolean; error?: string }
  stop: () => void
}

const LS_USER = 'ss.user.real'
const LS_EFFECTIVE = 'ss.user.effective'
const LS_AUDIT = 'ss.impersonation.audit'

const ImpersonationContext = createContext<ImpersonationState | null>(null)

function loadLS<T>(key: string, fallback: T): T {
  try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback } catch { return fallback }
}
function saveLS<T>(key: string, value: T) { try { localStorage.setItem(key, JSON.stringify(value)) } catch {} }

export function ImpersonationProvider({ seedUser, children }: { seedUser?: Partial<User>; children: React.ReactNode }) {
  const defaultUser: User = {
    id: 'u_admin',
    email: 'admin@sanctuary.source',
    name: 'Admin User',
    role: 'admin',
    region: 'US',
    ...seedUser
  } as User

  const [realUser, setRealUser] = useState<User>(() => loadLS<User>(LS_USER, defaultUser))
  const [effectiveUser, setEffectiveUser] = useState<User>(() => loadLS<User>(LS_EFFECTIVE, realUser))
  const [auditLog, setAuditLog] = useState<ImpersonationAudit[]>(() => loadLS<ImpersonationAudit[]>(LS_AUDIT, []))

  useEffect(() => { saveLS(LS_USER, realUser) }, [realUser])
  useEffect(() => { saveLS(LS_EFFECTIVE, effectiveUser) }, [effectiveUser])
  useEffect(() => { saveLS(LS_AUDIT, auditLog) }, [auditLog])

  const isImpersonating = realUser.id !== effectiveUser.id

  function canImpersonate(actor: User, target: User): string | null {
    if (actor.id === target.id) return 'Cannot impersonate yourself.'
    if (actor.role === 'admin') return null
    if (actor.role === 'host' && target.role === 'seeker') return null
    return 'Insufficient permissions to impersonate this role.'
  }

  function start(target: User, reason?: string) {
    const err = canImpersonate(realUser, target)
    if (err) return { ok: false, error: err }
    setEffectiveUser(target)
    const entry: ImpersonationAudit = {
      id: 'imp_' + Math.random().toString(36).slice(2,8),
      actorId: realUser.id,
      actorRole: realUser.role,
      targetId: target.id,
      targetRole: target.role,
      reason,
      startedAt: Date.now()
    }
    setAuditLog(prev => [entry, ...prev])
    // Emit lightweight analytics event if available
    try { (window as any).analytics?.track?.('impersonation_started', { actor_role: realUser.role, target_role: target.role, target_user_id: target.id }) } catch {}
    return { ok: true }
  }

  function stop() {
    if (!isImpersonating) return
    const lastOpenIndex = auditLog.findIndex(a => !a.endedAt && a.actorId === realUser.id && a.targetId === effectiveUser.id)
    if (lastOpenIndex >= 0) {
      const copy = [...auditLog]
      copy[lastOpenIndex] = { ...copy[lastOpenIndex], endedAt: Date.now() }
      setAuditLog(copy)
      try {
        const dur = (copy[lastOpenIndex].endedAt! - copy[lastOpenIndex].startedAt)
        ;(window as any).analytics?.track?.('impersonation_ended', { actor_role: realUser.role, duration_ms: dur })
      } catch {}
    }
    setEffectiveUser(realUser)
  }

  const value: ImpersonationState = useMemo(() => ({ realUser, effectiveUser, auditLog, isImpersonating, start, stop }), [realUser, effectiveUser, auditLog, isImpersonating])

  return <ImpersonationContext.Provider value={value}>{children}</ImpersonationContext.Provider>
}

export function useImpersonation(): ImpersonationState {
  const ctx = useContext(ImpersonationContext)
  if (!ctx) throw new Error('useImpersonation must be used within ImpersonationProvider')
  return ctx
}
