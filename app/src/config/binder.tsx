
import React, { createContext, useContext, useMemo, useState } from 'react'
import type { UIConfig } from './types'

const ConfigContext = createContext<UIConfig | null>(null)

export function ConfigProvider({ config, children }: { config: UIConfig; children: React.ReactNode }) {
  const [current, setCurrent] = useState<UIConfig>(config)
    ; (window as any).__setUIConfig = setCurrent
  const value = useMemo(() => current, [current])
  return <ConfigContext.Provider value={value}>{children}</ConfigContext.Provider>
}

export function useUIConfig(): UIConfig {
  const ctx = useContext(ConfigContext)
  if (!ctx) throw new Error('useUIConfig must be used within ConfigProvider')
  return ctx
}
