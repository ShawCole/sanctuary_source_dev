
import React, { createContext, useContext, useMemo } from 'react'
import type { UIConfig } from './types'

const ConfigContext = createContext<UIConfig | null>(null)

export function ConfigProvider({ config, children }: { config: UIConfig; children: React.ReactNode }) {
  const value = useMemo(() => config, [config])
  return <ConfigContext.Provider value={value}>{children}</ConfigContext.Provider>
}

export function useUIConfig(): UIConfig {
  const ctx = useContext(ConfigContext)
  if (!ctx) throw new Error('useUIConfig must be used within ConfigProvider')
  return ctx
}
