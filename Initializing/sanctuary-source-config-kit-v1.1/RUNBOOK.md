
# Sanctuary.Source Config Kit — Runbook (v1.1)

This kit gives you:
- **JSON Schema** for UI config (`schemas/ui-config-1.1.json`)
- **Three JSON UI prompts** (`configs/*`) for Seeker, Host, and Admin
- **Reader/Provider** (`src/config/*`) for validating and consuming configs
- **Impersonation framework** (`src/auth/impersonation.tsx` + UI `src/components/ImpersonationControls.tsx`)
- **Validation script** (`scripts/validate-ui-config.mjs`)

## Quick Start
```bash
npm i
npm run validate
```

## Integrate with your React app (Cursor-ready)
1. **Copy folders** into your app repo:
   - `schemas/`, `configs/`, `src/config/`, `src/auth/`, `src/components/ImpersonationControls.tsx`, `data/users.json`
2. **Install deps** in your app:
   ```bash
   npm i ajv ajv-formats
   ```
3. **Load a role config** (example in `src/main.tsx` or `App.tsx`):
   ```tsx
   import seeker from '../configs/seeker.ui.json'
   import { readConfig } from './config/reader'
   import { ConfigProvider } from './config/binder'
   import { ImpersonationProvider } from './auth/impersonation'

   const res = readConfig(seeker)
   if (!res.valid) { throw new Error('Invalid UI config: ' + res.errors.join('\n')) }
   const config = res.config

   // Wrap your app
   <ImpersonationProvider>
     <ConfigProvider config={config}>
       <App />
     </ConfigProvider>
   </ImpersonationProvider>
   ```

4. **Use config in NavBar**:
   ```tsx
   import { useUIConfig } from '@/config/binder'
   import { getNav } from '@/config/reader'

   function NavBar() {
     const cfg = useUIConfig()
     const items = getNav(cfg)
     return <nav>{items.map(i => <a key={i.path} href={i.path}>{i.label}</a>)}</nav>
   }
   ```

5. **Show impersonation controls**
   - **Admin** page: `<ImpersonationPanel allowedTargets={['seeker','host','admin']} />`
   - **Host** page: `<ImpersonationPanel allowedTargets={['seeker']} />`
   - Global badge: `<ImpersonationBadge />` (place near root)

6. **Analytics**
   - Config provides an allowlist of events. Emitting beyond the list can be linted in your codebase.
   - Example: `window.analytics?.track('search_performed', { q, theme, results_count })`

## Guardrails (Security / Compliance)
- **Admin** may impersonate **any** user; **Host** may impersonate **Seeker** only.
- All impersonation is **audited** to `localStorage` (replace with backend audit in prod).
- A clear **ImpersonationBadge** appears when active, with a **Stop** action.
- Never perform destructive actions in impersonation without double-confirmation.

## Evolving the Configs
- Edit `configs/*.ui.json` and re-run `npm run validate`.
- Add feature flags in `featureFlags` and reference them in `navigation` or `screens[].featureFlags`.
- Keep schema immutable per version; bump to `1.2` for breaking changes.

## Recommended Next
- Generate TS types from JSON Schema (optional here; we ship hand-written types).
- Build forms from config for highly-structured screens (retreat edit, checkout).
- Bind region-aware consent toggles to config (EEA/UK strict defaults).
