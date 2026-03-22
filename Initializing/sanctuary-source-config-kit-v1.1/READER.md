
# UI Config Reader (How it works)

- **`src/config/types.ts`**: TypeScript types that mirror `schemas/ui-config-1.1.json`.
- **`src/config/reader.ts`**:
  - `readConfig(raw)` validates any JSON against the schema and returns typed config or errors.
  - `isFeatureOn(config, id)` checks a feature flag.
  - `getNav(config)` returns navigation items filtered by feature flags.
  - `getScreenByPath(config, path)` looks up a screen definition.
- **`src/config/binder.tsx`**:
  - React context provider + hook to make the config available across your app.

### Example: Enforcing feature flags in a component
```tsx
import { useUIConfig } from '@/config/binder'
import { isFeatureOn } from '@/config/reader'

export function FAQSection() {
  const cfg = useUIConfig()
  if (!isFeatureOn(cfg, 'faqs_v1')) return null
  return <div>FAQs go here.</div>
}
```
