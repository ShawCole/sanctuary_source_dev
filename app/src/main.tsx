import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { ImpersonationProvider } from './auth/impersonation'
import { ConfigProvider } from './config/binder'
import { readConfig } from './config/reader'
import seeker from '../configs/seeker.ui.json'

const res = readConfig(seeker)
if (!res.valid) { throw new Error('Invalid UI config: ' + res.errors.join('\n')) }
const cfg = res.config

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ImpersonationProvider>
      <ConfigProvider config={cfg}>
        <App />
      </ConfigProvider>
    </ImpersonationProvider>
  </StrictMode>,
)
