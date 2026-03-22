# Sanctuary.Source — Comprehensive Build Plan & Runbook

**Created:** 2026-03-22
**Repo:** `ShawCole/sanctuary_source`
**Current state:** 15,000+ LOC React app, no git commits, no backend, all mock data

---

## Table of Contents

1. [Current State Audit](#current-state-audit)
2. [Architecture Decisions](#architecture-decisions)
3. [Phase 0 — Foundation & Git Hygiene](#phase-0--foundation--git-hygiene)
4. [Phase 1 — Design System & Seeker Landing](#phase-1--design-system--seeker-landing)
5. [Phase 2 — Seeker Experience Completion](#phase-2--seeker-experience-completion)
6. [Phase 3 — Backend API Layer](#phase-3--backend-api-layer)
7. [Phase 4 — Authentication & Multi-Tenancy](#phase-4--authentication--multi-tenancy)
8. [Phase 5 — Host Portal Wiring](#phase-5--host-portal-wiring)
9. [Phase 6 — Data Engine Integration](#phase-6--data-engine-integration)
10. [Phase 7 — Location Portal](#phase-7--location-portal)
11. [Phase 8 — Admin Portal](#phase-8--admin-portal)
12. [Phase 9 — Payments & Checkout](#phase-9--payments--checkout)
13. [Phase 10 — Production Launch](#phase-10--production-launch)
14. [Cross-Cutting Concerns](#cross-cutting-concerns)
15. [Runbook: Common Operations](#runbook-common-operations)

---

## Current State Audit

### What's Built (production-quality UI)

| Area | Pages | LOC | Status |
|------|-------|-----|--------|
| **Host Dashboard** | HostDashboard | 492 | KPIs, revenue chart, activity feed, time periods |
| **Host Retreats** | HostRetreats | 951 | Sortable table, status cycling, fill bars |
| **Host Leads** | HostLeads | 980 | Intent scores, stage pipeline, source badges |
| **Host Audience** | HostAudience | 1,762 | Intent topics, demographics, geo heatmap, export |
| **Host Campaigns** | HostCampaigns | 1,119 | Campaign form, ROI calculator, sparklines |
| **Host Listing Builder** | HostListingBuilder | 2,066 | Full 6-step wizard |
| **Host Onboarding** | HostOnboarding | 1,002 | Multi-step form |
| **Host Calendar** | HostCalendar | 956 | Day/week/month views |
| **Host Messaging** | HostMessaging | 1,178 | Thread-based messaging |
| **Host Guests** | HostGuests | 936 | Guest list + detail modal |
| **Host Analytics** | HostAnalytics | 592 | Charts, cohort analysis |
| **Host Settings** | HostSettings | 1,093 | Profile, preferences, billing |
| **Host Pixel** | HostPixel | 970 | Pixel installation + tracking code |
| **Seeker Explore** | SeekerExplore | 1,033 | Full search, multi-filter, sort, responsive |
| **Seeker Profile** | SeekerProfile | 126 | Profile form, localStorage, consent |
| **Config System** | reader + binder + types | ~400 | JSON Schema validated, 3 role configs |
| **Impersonation** | impersonation + controls | ~350 | Multi-role, audit log, analytics |
| **Host Layout** | HostLayout | 172 | Sidebar + topbar portal shell |
| **Retreat Card** | RetreatCard | 81 | Image, info, heart toggle |

**Total built:** ~15,000+ LOC across 18 pages + components + config system

### What's Stubbed (route exists, minimal code)

| Route | Current State | What's Needed |
|-------|--------------|---------------|
| `/` (SeekerOverview) | 12 lines, just maps cards | Full landing page: hero, search, categories, featured, social proof |
| `/retreat/:id` | ScreenRenderer (JSON dump) | Full detail page: gallery, dates, guide bio, reviews, booking CTA |
| `/checkout` | ScreenRenderer | Multi-step checkout: dates, guests, payment, confirmation |
| `/saved` | ScreenRenderer | Saved retreats grid with heart toggle sync |
| `/admin/moderation` | ScreenRenderer | Content moderation queue |
| `/admin/dataops` | ScreenRenderer | Data pipeline monitoring |
| `/admin/pricing` | ScreenRenderer | Commission/pricing management |
| `/admin/consent` | ScreenRenderer | GDPR/consent management |

### What's Missing Entirely

- **Backend API** — no server, no database, no tRPC/REST layer
- **Authentication** — no login/signup, no JWT/session, no OAuth
- **Database** — no PostgreSQL schema, no migrations, no ORM
- **Payments** — no Stripe, no commission handling
- **Real data** — everything is mock (16 retreats, fake KPIs, fake leads)
- **Image handling** — no upload, no CDN, no optimization
- **Email** — no transactional emails (booking confirmation, etc.)
- **Search** — no full-text search engine (just client-side filter)
- **Analytics** — config supports it but `window.analytics` never called
- **SEO** — no SSR/SSG, no meta tags, no sitemap
- **Location Portal** — venue owners have no UI at all
- **Error handling** — no error boundaries, no 404 page, no retry logic
- **Testing** — zero tests

### Structural Issues

1. **No git history** — repo has `.git` but zero commits
2. **Nested directory** — `sanctuary_source/sanctuary_source/app/` is 2 levels deep
3. **Hardcoded seeker config** — `main.tsx` imports only seeker config; role switching requires code change
4. **No env vars** — no `.env`, no `import.meta.env` usage
5. **Vite config minimal** — no aliases, no code splitting, no compression
6. **Tailwind underutilized** — custom CSS in App.css handles most layout; Tailwind config has only `brand` color

---

## Architecture Decisions

These decisions should be made before writing code. Each has tradeoffs.

### AD-1: Monorepo vs Separate Repos

**Decision: Monorepo (Turborepo or pnpm workspaces)**

```
sanctuary_source/
├── apps/
│   ├── web/          ← Current React app (guest + host + admin)
│   └── api/          ← tRPC server
├── packages/
│   ├── db/           ← Drizzle schema + migrations
│   ├── config/       ← UI config system (extracted from app/)
│   ├── types/        ← Shared TypeScript types
│   └── ui/           ← Shared component library
├── turbo.json
└── package.json
```

**Why:** You already have `Initializing/` as a "config kit" — this wants to be a shared package. The API and web app share types. One repo = one PR = one deploy.

### AD-2: Backend Framework

**Decision: tRPC + Hono (or Express) on Node**

**Why:**
- tRPC gives end-to-end type safety with your existing TypeScript frontend
- Already mentioned in Obsidian notes as planned tech
- Hono is lightweight, runs anywhere (Cloudflare Workers, Node, Bun)
- Can deploy to Cloud Run alongside your existing ArkData infra

**Alternative considered:** Next.js API routes — rejected because the app is already a Vite SPA and rewriting to Next.js is unnecessary churn.

### AD-3: Database

**Decision: PostgreSQL via Drizzle ORM**

**Why:**
- You already have Cloud SQL (PostgreSQL) for ArkData
- Drizzle is type-safe, lightweight, generates clean SQL
- Migrations are just TypeScript files
- Can share the same Cloud SQL instance (different database) or spin up a new one

### AD-4: Auth

**Decision: Better Auth (or Lucia) + Google/Email OAuth**

**Why:**
- Self-hosted auth (not Auth0/Clerk) keeps costs at $0
- Better Auth is the modern standard for TypeScript apps (2025+)
- Supports email/password + Google + magic link
- Session-based (not JWT) — simpler, more secure
- Role-based access (seeker/host/admin) maps directly to your config system

### AD-5: Payments

**Decision: Stripe Connect (Express accounts)**

**Why:**
- Three-sided marketplace needs split payments (platform commission + host payout + venue payout)
- Stripe Connect handles KYC, payouts, and tax reporting
- Express accounts = hosts onboard themselves via Stripe's hosted flow
- Your 8-12% commission is handled automatically via `application_fee_amount`

### AD-6: Image Handling

**Decision: Cloudflare R2 + Images (or Cloudinary free tier)**

**Why:**
- R2 is S3-compatible with zero egress fees
- Cloudflare Images handles resizing/optimization on the edge
- Retreat listings are image-heavy — need CDN + responsive variants
- Free tier covers early stage

### AD-7: Deployment

**Decision: Vercel (frontend) + Cloud Run (API) + Cloud SQL (DB)**

**Why:**
- Vercel handles the React SPA with edge CDN, preview deploys, analytics
- Cloud Run already hosts ArkData — keep infra consistent
- Cloud SQL already exists — add a database

**Alternative:** All on Cloud Run (SPA served as static from a bucket). Cheaper but no preview deploys.

### AD-8: Search

**Decision: PostgreSQL full-text search → Meilisearch later**

**Why:**
- Start with `tsvector` in PostgreSQL (zero additional infra)
- 16 retreats → 1,000 retreats doesn't need Elasticsearch
- Meilisearch is the upgrade path when search latency matters (typo tolerance, faceted filters)

---

## Phase 0 — Foundation & Git Hygiene

**Goal:** Clean repo structure, first commit, CI, dev environment working.

**Duration:** 1 session (~2-3 hours)

### Tasks

#### 0.1 — Flatten Directory Structure
The current nesting is `sanctuary_source/sanctuary_source/app/`. Flatten to:

```
sanctuary_source/          ← git root
├── app/                   ← React app (rename from sanctuary_source/app/)
├── docs/                  ← Move Initializing/ content here
├── .gitignore
├── package.json           ← root workspace config
├── turbo.json
└── README.md
```

**Steps:**
```bash
cd /Users/ShawCole/sanctuary_source/sanctuary_source
# Move app/ up one level
mv app/ /Users/ShawCole/sanctuary_source/app
mv Initializing/ /Users/ShawCole/sanctuary_source/docs
mv .git/ /Users/ShawCole/sanctuary_source/.git
cd /Users/ShawCole/sanctuary_source
rm -rf sanctuary_source/  # remove empty nested dir
```

#### 0.2 — Create .gitignore
```
node_modules/
dist/
.env
.env.local
.DS_Store
*.log
.turbo/
```

#### 0.3 — Verify Build
```bash
cd app/
npm install
npm run build   # should succeed — tsc + vite build
npm run dev     # should serve on localhost:5173
```

#### 0.4 — Initial Commit
```bash
git add -A
git commit -m "Initial commit: React marketplace with config system, 18 pages, impersonation framework"
git remote set-url origin https://github.com/ShawCole/sanctuary_source.git
git push -u origin main
```

#### 0.5 — Add CLAUDE.md
Create `CLAUDE.md` at repo root with:
- Project description
- Dev setup commands
- Directory structure
- Key architectural decisions
- Config system overview

#### 0.6 — Environment Setup
Create `.env.example`:
```env
VITE_API_URL=http://localhost:3001
VITE_STRIPE_PUBLISHABLE_KEY=
VITE_MAPBOX_TOKEN=
VITE_GA_ID=
```

### Acceptance Criteria
- [ ] Repo is flat (no nested `sanctuary_source/` dir)
- [ ] `npm run dev` serves the app
- [ ] `npm run build` succeeds
- [ ] First commit pushed to GitHub
- [ ] `.gitignore` prevents `node_modules/`, `.env`, `dist/`

---

## Phase 1 — Design System & Seeker Landing

**Goal:** Implement the Airbnb-grade design system from the Obsidian spec. Build the landing page that converts guests.

**Duration:** 2-3 sessions

### 1.1 — Design Tokens & Tailwind Config

Update `tailwind.config.js` with the full color system from the competitive analysis:

```js
export default {
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: '#E07A5F', hover: '#c9674f', light: '#f0b8a8' },
        gold: { DEFAULT: '#F2CC8F', light: '#f7e2bf' },
        charcoal: '#3D405B',
        cream: '#F4F1DE',
        sage: '#81B29A',
        muted: '#717171',
        border: '#EBEBEB',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', '"DM Sans"', 'system-ui', 'sans-serif'],
      },
    },
  },
}
```

**Also:**
- Add `@fontsource/plus-jakarta-sans` to dependencies
- Replace hardcoded hex values in all pages with Tailwind tokens
- Remove duplicate color definitions from `App.css`

### 1.2 — Shared Component Library

Extract reusable components that are currently inlined across pages:

| Component | Currently In | Extract To |
|-----------|-------------|-----------|
| `StatusBadge` | HostRetreats, HostDashboard | `components/ui/StatusBadge.tsx` |
| `FillBar` | HostRetreats, HostDashboard | `components/ui/FillBar.tsx` |
| `TimePeriodSelector` | HostDashboard | `components/ui/TimePeriodSelector.tsx` |
| `DualRangeSlider` | SeekerExplore | `components/ui/DualRangeSlider.tsx` |
| `FilterPill` | SeekerExplore | `components/ui/FilterPill.tsx` |
| `Sparkline` | HostAudience, HostCampaigns | `components/ui/Sparkline.tsx` |
| `KPICard` | HostDashboard | `components/ui/KPICard.tsx` |
| `IntentBadge` | HostLeads, HostAudience | `components/ui/IntentBadge.tsx` |
| `EmptyState` | (new) | `components/ui/EmptyState.tsx` |
| `Modal` | (new) | `components/ui/Modal.tsx` |
| `Button` | (new, consistent) | `components/ui/Button.tsx` |

### 1.3 — SeekerOverview (Landing Page)

Currently 12 lines. Needs to be the primary conversion page.

**Sections (top to bottom):**

1. **Hero** — Full-width image + search bar (location, dates, type) + "Find Your Retreat" CTA
2. **Category Row** — Horizontal scroll icons (Yoga, Meditation, Breathwork, Surf, Hiking, Corporate, Silent, Ayahuasca, Detox, Cooking)
3. **Featured Retreats** — 4-8 cards from mock data, "Show All" link to `/explore`
4. **How It Works** — 3-step visual (Search → Book → Transform)
5. **Host CTA** — "List your retreat" banner → `/host/onboarding`
6. **Social Proof** — Trust badges, testimonial quotes, stats (X retreats, Y countries, Z guests)
7. **Footer** — Links, newsletter signup, social icons

**Design reference:** Airbnb homepage structure with warm terracotta palette.

### 1.4 — RetreatCard Upgrade

Current card is basic (81 lines). Upgrade to match Airbnb spec:

- **Image carousel** (dots, swipe on mobile, arrow buttons on hover)
- **4:3 aspect ratio** (currently no enforced ratio)
- **No border** (card = image + text stack)
- **Hover zoom** (scale 1.02, 300ms ease — already partially there)
- **Heart button** with localStorage persistence
- **Info hierarchy:** Location + rating → Guide → Dates → Title → Price → Theme tags
- **Lazy loading** images with blur placeholder

### 1.5 — GuestShell Polish

The guest navigation shell needs:
- Airbnb-style header: Logo left, search pill center, user menu right
- Category icon bar below header (horizontal scroll)
- Sticky header on scroll
- Mobile hamburger menu
- Footer component

### Acceptance Criteria
- [ ] Tailwind config has full design token set
- [ ] Plus Jakarta Sans loaded and applied
- [ ] No hardcoded hex colors remain in components
- [ ] SeekerOverview is a full landing page with hero, categories, featured, social proof
- [ ] RetreatCard has image carousel and Airbnb-grade polish
- [ ] GuestShell has sticky header + category bar + footer
- [ ] All shared components extracted to `components/ui/`

---

## Phase 2 — Seeker Experience Completion

**Goal:** A guest can browse, view details, save retreats, and reach checkout (UI only, no real payments yet).

**Duration:** 2 sessions

### 2.1 — Retreat Detail Page (`/retreat/:id`)

Replace ScreenRenderer with a full detail page:

**Sections:**
1. **Image gallery** — Grid layout (1 large + 4 small), click to full-screen lightbox
2. **Title + location + rating + reviews count**
3. **Guide card** — Photo, name, bio, "Message" button
4. **Description** — Rich text with "Show more" truncation
5. **What's Included** — Icon list (meals, accommodation, transport, etc.)
6. **Schedule/Itinerary** — Day-by-day accordion
7. **Venue info** — Map (Mapbox), address, photos, amenities
8. **Reviews** — Star breakdown + individual review cards
9. **Booking sidebar** (sticky on desktop) — Date selection, guest count, price breakdown, "Reserve" CTA
10. **Similar retreats** — 4 cards at bottom

**Data needs:** Extend `Retreat` type with:
```ts
description: string
itinerary: { day: number; title: string; activities: string[] }[]
included: string[]
venue: { name: string; address: string; amenities: string[]; images: string[] }
guide: { name: string; bio: string; image: string; retreatsHosted: number }
reviews: { author: string; rating: number; text: string; date: string }[]
```

### 2.2 — Saved Retreats (`/saved`)

- Grid of saved retreat cards
- Heart toggle syncs across all views (localStorage → later API)
- Empty state: "No saved retreats yet" with CTA to explore
- Sort by: date saved, price, date

### 2.3 — Checkout Flow (`/checkout`)

UI-only (no real payments yet), but build the full flow:

1. **Select dates** — Calendar picker, show availability
2. **Guest details** — Name, email, phone, dietary/accessibility needs
3. **Add-ons** — Upsell options (airport transfer, extra massage, etc.)
4. **Price breakdown** — Base price + add-ons + processing fee + total
5. **Payment** (placeholder) — "Payment integration coming soon" with Stripe Elements placeholder
6. **Confirmation** — Booking summary, next steps, "Add to Calendar" button

### 2.4 — Search Improvements

Current SeekerExplore works but needs:
- **URL-synced filters** — Filter state in query params (shareable URLs)
- **Map toggle** — Switch between grid and map view (Mapbox GL with retreat pins)
- **Date range picker** — Calendar-based date filter
- **Location autocomplete** — Google Places or Mapbox geocoding

### Acceptance Criteria
- [ ] Retreat detail page renders all sections with mock data
- [ ] Image gallery with lightbox works
- [ ] Booking sidebar is sticky and calculates price
- [ ] Saved retreats persist in localStorage
- [ ] Checkout flow is navigable end-to-end (UI only)
- [ ] Explore filters sync to URL query params

---

## Phase 3 — Backend API Layer

**Goal:** tRPC API server connected to PostgreSQL. Mock data migrated to database.

**Duration:** 3-4 sessions

### 3.1 — Monorepo Setup

```bash
# From repo root
npm init -w packages/db
npm init -w packages/types
npm init -w apps/api
# Add turbo
npm install turbo -D
```

Create `turbo.json`:
```json
{
  "$schema": "https://turbo.build/schema.json",
  "tasks": {
    "dev": { "persistent": true },
    "build": { "dependsOn": ["^build"] },
    "lint": {}
  }
}
```

### 3.2 — Database Schema (Drizzle + PostgreSQL)

**`packages/db/schema/`:**

```
users.ts          — id, email, name, role, region, avatar_url, created_at
retreats.ts       — id, host_id, venue_id, title, description, location, dates, duration,
                     themes[], price, capacity, status, images[], itinerary jsonb,
                     included[], lat, lng, created_at
venues.ts         — id, owner_id, name, address, lat, lng, amenities[], images[],
                     capacity, pricing jsonb, availability jsonb
bookings.ts       — id, retreat_id, guest_id, dates, guests_count, total_price,
                     status (pending/confirmed/cancelled), stripe_payment_id, created_at
reviews.ts        — id, retreat_id, author_id, rating, text, created_at
leads.ts          — id, host_id, email, name, intent_score, stage, source,
                     last_activity, estimated_value, created_at
campaigns.ts      — id, host_id, type, channel, audience_cohort_id, budget,
                     dates, status, metrics jsonb, created_at
audience_cohorts.ts — id, topic, count, trend, demographics jsonb,
                      geo jsonb, created_at, updated_at
messages.ts       — id, thread_id, sender_id, receiver_id, body, read, created_at
saved_retreats.ts — id, user_id, retreat_id, created_at
```

**Key relations:**
- `retreats.host_id` → `users.id`
- `retreats.venue_id` → `venues.id`
- `bookings.retreat_id` → `retreats.id`
- `bookings.guest_id` → `users.id`
- `reviews.retreat_id` → `retreats.id`

### 3.3 — tRPC Router

**`apps/api/src/routers/`:**

```typescript
// retreat.ts
retreat.list      — paginated, filterable (maps to ExploreQuery)
retreat.get       — by ID, includes guide + venue + reviews
retreat.create    — host creates retreat (from HostListingBuilder data)
retreat.update    — host edits retreat
retreat.delete    — soft delete (status → 'archived')

// booking.ts
booking.create    — guest books retreat (creates Stripe PaymentIntent)
booking.list      — guest's bookings / host's bookings
booking.cancel    — cancellation with refund logic

// user.ts
user.me           — current user profile
user.update       — update profile
user.savedRetreats — list/add/remove saved retreats

// host.ts
host.dashboard    — aggregated KPIs (replaces mock DashboardKPIs)
host.leads        — paginated leads with intent filtering
host.audience     — audience cohorts with demographics
host.campaigns    — CRUD campaigns

// venue.ts
venue.list        — search venues (for hosts)
venue.get         — venue detail
venue.create      — venue owner lists space
venue.availability — calendar data

// admin.ts
admin.moderation  — pending retreats, flagged content
admin.users       — user management
admin.metrics     — platform-wide analytics

// message.ts
message.threads   — list threads
message.send      — send message
message.read      — mark as read
```

### 3.4 — Seed Database

Migrate the 16 mock retreats + host mocks into seed files:

```bash
npx drizzle-kit generate  # generate migration SQL
npx drizzle-kit migrate   # apply to PostgreSQL
npm run seed              # insert mock data
```

### 3.5 — Wire Frontend to API

Replace all mock data imports with tRPC hooks:

```typescript
// Before (mock)
import { MOCK_RETREATS } from '../data/retreats'

// After (real)
const { data: retreats } = trpc.retreat.list.useQuery({ page: 1, pageSize: 20 })
```

**Priority order for wiring:**
1. `retreat.list` → SeekerExplore, SeekerOverview
2. `retreat.get` → Retreat detail page
3. `user.me` → SeekerProfile, navigation
4. `host.dashboard` → HostDashboard
5. `host.leads` → HostLeads
6. Everything else

### Acceptance Criteria
- [ ] `npm run dev` starts both web app and API server
- [ ] PostgreSQL schema applied with Drizzle migrations
- [ ] Seed data matches current mock data
- [ ] SeekerExplore fetches retreats from API
- [ ] HostDashboard fetches KPIs from API
- [ ] tRPC types flow end-to-end (change schema → frontend type error)

---

## Phase 4 — Authentication & Multi-Tenancy

**Goal:** Real login/signup, role-based access, config switching per role.

**Duration:** 2 sessions

### 4.1 — Auth Setup (Better Auth)

```bash
cd apps/api
npm install better-auth
```

**Providers:**
- Email/password (primary)
- Google OAuth (convenience)
- Magic link (for guest checkout)

**User roles:** `seeker` | `host` | `admin` (stored in users table)

### 4.2 — Role-Based Config Loading

Currently `main.tsx` hardcodes seeker config. Change to:

```typescript
// After auth, load config based on user role
const role = session?.user?.role ?? 'seeker'
const config = configs[role]  // seeker.ui.json | host.ui.json | admin.ui.json
```

### 4.3 — Protected Routes

```typescript
// Middleware
function RequireAuth({ children, roles }) {
  const { session } = useAuth()
  if (!session) return <Navigate to="/login" />
  if (roles && !roles.includes(session.user.role)) return <Navigate to="/" />
  return children
}

// Usage
<Route path="/host/*" element={<RequireAuth roles={['host', 'admin']}><HostLayout /></RequireAuth>} />
```

### 4.4 — Auth Pages

- `/login` — Email + password, Google OAuth button, magic link option
- `/signup` — Role selection (seeker vs host), onboarding flow
- `/forgot-password` — Email reset flow

### 4.5 — Replace Impersonation Demo Users

Current `data/users.json` has 5 hardcoded demo users. Replace with:
- Admin impersonation pulls real users from the database
- Impersonation audit log writes to database (not localStorage)

### Acceptance Criteria
- [ ] Users can sign up as seeker or host
- [ ] Login/logout works with session persistence
- [ ] Host routes require host/admin role
- [ ] Admin routes require admin role
- [ ] Config switches based on authenticated role
- [ ] Impersonation uses real user data

---

## Phase 5 — Host Portal Wiring

**Goal:** All host pages use real API data instead of mocks. Host can create, manage, and monitor retreats.

**Duration:** 3-4 sessions

### 5.1 — Retreat Management (CRUD)

Wire HostRetreats + HostListingBuilder:
- Create retreat → `retreat.create` mutation
- Edit retreat → `retreat.update` mutation
- Status changes → `retreat.update` mutation
- Delete → `retreat.delete` mutation (soft delete)
- Image upload → R2/Cloudinary → store URLs in retreat record

### 5.2 — Dashboard KPIs (Real Aggregation)

Wire HostDashboard:
- Total bookings → `SELECT COUNT(*) FROM bookings WHERE retreat.host_id = ?`
- Revenue → `SELECT SUM(total_price) FROM bookings WHERE status = 'confirmed'`
- Fill rate → `SUM(booked) / SUM(capacity) * 100`
- Monthly chart → `GROUP BY date_trunc('month', created_at)`
- Activity feed → recent bookings + messages + lead activities

### 5.3 — Lead Pipeline

Wire HostLeads:
- Leads come from two sources:
  1. **Intent data** (ArkData pixel + AudienceLab — Phase 6)
  2. **Website activity** (page views, saved retreats, started checkouts)
- Stage management → `UPDATE leads SET stage = ? WHERE id = ?`
- Filtering by intent score, stage, source

### 5.4 — Messaging

Wire HostMessaging:
- Real-time would use WebSockets (later)
- Start with polling (tRPC subscription or 30s refetch)
- Guest → Host, Host → Guest, Admin → anyone
- Unread badge count in sidebar

### 5.5 — Calendar

Wire HostCalendar:
- Show booked dates from `bookings` table
- Show retreat date ranges from `retreats` table
- Block dates (host availability management)

### 5.6 — Guest Management

Wire HostGuests:
- Pull from `bookings` + `users` join
- Guest detail: booking history, messages, dietary/accessibility notes
- Export guest list (CSV)

### 5.7 — Analytics

Wire HostAnalytics:
- Booking trends (time series)
- Revenue by retreat
- Guest demographics (from ArkData enrichment — Phase 6)
- Conversion funnel: views → saved → checkout started → booked

### 5.8 — Settings & Pixel

Wire HostSettings:
- Profile update → `user.update`
- Notification preferences → new column in users table
- Billing → Stripe Customer Portal link

Wire HostPixel:
- Generate unique pixel ID per host
- Show embed code (copy to clipboard)
- Track pixel installations via API ping

### Acceptance Criteria
- [ ] Host can create a retreat end-to-end (listing builder → published)
- [ ] Dashboard KPIs reflect real booking data
- [ ] Messages between host and guest flow correctly
- [ ] Calendar shows real bookings and blocked dates
- [ ] Guest list pulls from bookings table
- [ ] Analytics charts use real data

---

## Phase 6 — Data Engine Integration

**Goal:** Connect ArkData pixel + AudienceLab intent data to host dashboards. This is THE moat.

**Duration:** 3-4 sessions

### 6.1 — ArkData Pixel Integration

The pixel already exists (ArkData repo). For Sanctuary.Source:
- Every guest page includes the ArkData pixel
- Pixel resolves anonymous visitors → known identities (74-col enrichment)
- Resolved visitors become leads in the host dashboard

**Implementation:**
- Add pixel script tag to `index.html` (or dynamic injection via HostPixel config)
- Pixel fires on: page view, retreat view, save, checkout start, booking
- Events flow to ArkData Cloud Functions → enrich → store

### 6.2 — Intent Data Pipeline

Connect VacuumEngine (SimpleAudienceMobile repo) to Sanctuary.Source:

**Topics to track:**
- Spa Retreat, Corporate Retreat, Island Retreat, Coastal Retreat, Mountain Retreat
- Yoga Retreat, Meditation Retreat, Breathwork, Surf Retreat, Wellness Travel

**Flow:**
1. VacuumEngine generates audience by topic (existing calibration data)
2. Audience data syncs to Sanctuary.Source PostgreSQL
3. HostAudience page shows real intent cohorts
4. Leads auto-generated from high-intent matches

### 6.3 — Host Audience Dashboard (Real Data)

Replace mock data in HostAudience:
- Intent topic cards → real counts from AudienceLab
- Demographics → real enrichment data (age, income, NW, education)
- Geo heatmap → real state-level distribution
- Sparkline trends → weekly count changes
- Export buttons → real audience push to Meta, Google, CRM

### 6.4 — Lead Scoring

Implement real intent scoring:
- **Hot:** Searched for retreat type + viewed host's specific retreat + in target geography
- **Warm:** Searched for retreat type + in target geography (no specific retreat view)
- **Cold:** General wellness search, no specific interest signal

### 6.5 — Campaign Activation

Wire HostCampaigns to real channels:
- **Email:** Audience → Resend/SendGrid campaign
- **Display:** Audience → ArkData DSP activation
- **Meta:** Audience → Facebook Custom Audience API
- **Retargeting:** Pixel data → retargeting segment

### Acceptance Criteria
- [ ] ArkData pixel fires on all guest pages
- [ ] Intent data from VacuumEngine flows to host dashboard
- [ ] HostAudience shows real demographic breakdowns
- [ ] Leads auto-created from intent signals
- [ ] At least one campaign channel (email) sends real messages

---

## Phase 7 — Location Portal

**Goal:** Venue owners can list spaces, manage availability, and accept bookings from hosts.

**Duration:** 2-3 sessions

### 7.1 — Location Config & Shell

- Create `location.ui.json` config (new role)
- Create `LocationLayout.tsx` (sidebar similar to HostLayout)
- Add routes: `/location/spaces`, `/location/calendar`, `/location/bookings`, `/location/pricing`, `/location/analytics`, `/location/settings`

### 7.2 — Pages

| Page | Purpose |
|------|---------|
| LocationSpaces | List/manage venue spaces (rooms, yoga shalas, event areas) |
| LocationCalendar | Availability management (block dates, seasonal pricing) |
| LocationBookings | Incoming booking requests from hosts |
| LocationPricing | Base rates, seasonal multipliers, group discounts |
| LocationAnalytics | Occupancy rates, revenue, popular periods |
| LocationSettings | Venue profile, photos, amenities, policies |

### 7.3 — Host ↔ Location Booking Flow

1. Host searches venues (filtered by location, capacity, dates, price, amenities)
2. Host sends booking request to venue
3. Location owner approves/declines
4. If approved, venue dates blocked → host retreat dates confirmed
5. Payment split: guest pays host → host pays venue (via Stripe Connect transfer)

### Acceptance Criteria
- [ ] Venue owner can sign up and list a space
- [ ] Calendar shows availability with seasonal pricing
- [ ] Host can search and request a venue
- [ ] Booking approval flow works end-to-end
- [ ] Location analytics show real data

---

## Phase 8 — Admin Portal

**Goal:** Platform admins can moderate content, manage users, monitor data ops, and configure pricing.

**Duration:** 2 sessions

### 8.1 — Moderation Queue (`/admin/moderation`)

- List retreats pending approval (new listings, edited listings)
- Flag/unflag retreats (spam, misleading, policy violation)
- Approve/reject with notes
- User reports queue

### 8.2 — DataOps (`/admin/dataops`)

- Intent data pipeline health (last sync, record counts, error rates)
- Pixel installation status across hosts
- AudienceLab connection status
- Manual data refresh trigger

### 8.3 — Pricing Management (`/admin/pricing`)

- Set platform commission rate (global default + per-host overrides)
- Set processing fee structure
- Promotional pricing (waived commission for early hosts)
- Revenue dashboard (platform's take)

### 8.4 — Consent & Compliance (`/admin/consent`)

- GDPR consent log
- Data deletion requests
- Privacy policy version management
- Region-based compliance rules (US, EEA, UK, CA)

### Acceptance Criteria
- [ ] Admin can approve/reject retreat listings
- [ ] Data pipeline health is visible
- [ ] Commission rates are configurable
- [ ] Consent/deletion requests can be processed

---

## Phase 9 — Payments & Checkout

**Goal:** Real money flows. Guests can book and pay. Hosts get paid. Platform takes commission.

**Duration:** 2-3 sessions

### 9.1 — Stripe Setup

```bash
npm install stripe @stripe/stripe-js @stripe/react-stripe-js
```

- Stripe Connect account for platform
- Express accounts for hosts (onboard via Stripe hosted flow)
- Express accounts for venue owners

### 9.2 — Checkout Flow (Real)

1. Guest selects dates + guests → frontend calculates total
2. Frontend calls `booking.create` → API creates Stripe PaymentIntent with:
   - `amount`: total price
   - `application_fee_amount`: platform commission (8-12%)
   - `transfer_data.destination`: host's Stripe account
3. Frontend renders Stripe Elements (card input)
4. Guest confirms → Stripe processes → webhook confirms
5. Booking status → `confirmed`
6. Confirmation email sent to guest + host

### 9.3 — Refund & Cancellation

- Cancellation policy per retreat (flexible, moderate, strict)
- Auto-calculate refund amount based on policy + days until start
- Process refund via Stripe
- Update booking status → `cancelled`

### 9.4 — Host Payouts

- Automatic via Stripe Connect (Stripe handles payout schedule)
- Host dashboard shows: pending payouts, completed payouts, commission breakdown
- Host Settings → billing → link to Stripe Express dashboard

### 9.5 — Venue Payment Split

When a host books a venue:
- Guest pays host (via Stripe Connect)
- Host pays venue (separate transfer, or manual invoice)
- Platform commission deducted from host's share

### Acceptance Criteria
- [ ] Guest can pay with a real credit card (Stripe test mode)
- [ ] Host receives payout (minus commission)
- [ ] Cancellation + refund flow works
- [ ] Booking confirmation emails sent
- [ ] Host can see payment history in dashboard

---

## Phase 10 — Production Launch

**Goal:** Deployed, monitored, SEO-ready, and accepting real users.

**Duration:** 2-3 sessions

### 10.1 — Deployment

- **Frontend:** Deploy to Vercel (or Netlify)
  - Custom domain: `sanctuary.source` (or `sanctuarysource.com`)
  - Preview deploys for PRs
  - Edge CDN for images
- **API:** Deploy to Cloud Run
  - Auto-scaling, min 0 instances (cold start OK for now)
  - Secret Manager for env vars
- **Database:** Cloud SQL PostgreSQL (already exists for ArkData)
  - New database `sanctuary_source`
  - Connection via Cloud SQL proxy

### 10.2 — CI/CD

GitHub Actions:
```yaml
# On push to main
- Lint + type check
- Build web + API
- Run tests
- Deploy to staging (Vercel preview + Cloud Run staging)

# On release tag
- Deploy to production
```

### 10.3 — SEO & Performance

- Add `react-helmet-async` for meta tags per page
- Generate sitemap.xml from retreat slugs
- OpenGraph + Twitter cards for retreat detail pages
- Lighthouse audit: target 90+ on all metrics
- Image optimization: WebP conversion, responsive srcset, lazy loading

### 10.4 — Monitoring & Alerts

- **Error tracking:** Sentry
- **Analytics:** Vercel Analytics + GA4
- **Uptime:** Better Uptime or similar
- **API monitoring:** Cloud Run metrics + custom health endpoint

### 10.5 — Email System

- **Transactional:** Resend (or SendGrid)
  - Booking confirmation
  - Cancellation confirmation
  - New message notification
  - Lead alert (for hosts)
  - Password reset
- **Templates:** React Email for consistent branding

### 10.6 — Pre-Launch Checklist

- [ ] `robots.txt` allows crawling
- [ ] `sitemap.xml` generated
- [ ] Favicon + Apple touch icon + manifest.json
- [ ] Error boundary on all routes
- [ ] 404 page
- [ ] Rate limiting on API
- [ ] CORS configured (only allow frontend origin)
- [ ] CSP headers
- [ ] HTTPS enforced
- [ ] Stripe live mode keys (when ready for real payments)
- [ ] Legal: Terms of Service, Privacy Policy, Cookie Policy
- [ ] Accessibility audit (WCAG 2.1 AA)

### Acceptance Criteria
- [ ] App live at custom domain
- [ ] CI/CD deploys on push to main
- [ ] Sentry captures errors
- [ ] Sitemap indexed by Google
- [ ] All transactional emails send correctly
- [ ] Lighthouse scores 90+

---

## Cross-Cutting Concerns

### Testing Strategy

| Layer | Tool | When |
|-------|------|------|
| Unit (utils, hooks) | Vitest | Phase 3+ |
| Component (UI) | Vitest + Testing Library | Phase 1+ |
| API (tRPC routes) | Vitest + supertest | Phase 3+ |
| E2E (full flows) | Playwright | Phase 9+ |
| Visual regression | Chromatic (optional) | Phase 1+ |

**Minimum before launch:** E2E tests for booking flow, auth flow, host listing creation.

### Error Handling

- React Error Boundary at route level (catches render errors)
- tRPC error formatting (standardized error codes)
- Toast notifications for user-facing errors
- Retry logic for failed API calls (React Query built-in)
- 404 page for unknown routes

### Performance

- Code splitting per route (React.lazy + Suspense)
- Image lazy loading (native `loading="lazy"`)
- API response caching (React Query stale-while-revalidate)
- Database query optimization (indexes on foreign keys, pagination)
- Bundle analysis (vite-plugin-visualizer)

### Accessibility

- Semantic HTML (nav, main, section, article, aside)
- ARIA labels on interactive elements
- Keyboard navigation (focus management, tab order)
- Color contrast (WCAG AA on all text)
- Screen reader testing

### Internationalization (Future)

The config system already has `copy.languages: ["en"]` and `copy.strings`. When ready:
- Add language switcher
- Load locale-specific strings from config
- Date/currency formatting per locale
- RTL support (if needed)

---

## Runbook: Common Operations

### Dev Setup (First Time)

```bash
git clone https://github.com/ShawCole/sanctuary_source.git
cd sanctuary_source

# Install dependencies
npm install

# Set up environment
cp .env.example .env
# Edit .env with your credentials

# Start PostgreSQL (if local)
docker compose up -d postgres

# Run migrations
cd packages/db && npx drizzle-kit migrate && cd ../..

# Seed database
npm run seed

# Start dev servers
npm run dev  # starts web (5173) + API (3001)
```

### Adding a New Page

1. Create page component in `app/src/pages/NewPage.tsx`
2. Add route in `app/src/App.tsx` under the appropriate shell
3. Add navigation item in the relevant config (`seeker.ui.json`, `host.ui.json`, or `admin.ui.json`)
4. Run `npm run validate` to ensure config is still valid
5. If the page needs API data, add tRPC route in `apps/api/src/routers/`

### Adding a New API Route

1. Create/edit router in `apps/api/src/routers/`
2. Add procedure (query or mutation)
3. Register in `apps/api/src/root.ts`
4. Types auto-propagate to frontend via tRPC
5. Use in frontend: `trpc.routerName.procedureName.useQuery()`

### Database Migration

```bash
cd packages/db

# Edit schema files in schema/
# Generate migration
npx drizzle-kit generate

# Review generated SQL in drizzle/
# Apply migration
npx drizzle-kit migrate

# If something goes wrong
npx drizzle-kit rollback
```

### Adding a New Config Screen

1. Edit the role config JSON (e.g., `host.ui.json`)
2. Add screen object with `id`, `path`, `purpose`, `layout`
3. Add navigation entry pointing to the path
4. Run `npm run validate`
5. Create the corresponding React page component
6. Add route in `App.tsx`

### Deploying

```bash
# Staging (automatic on push to main)
git push origin main

# Production (manual release)
git tag v1.0.0
git push origin v1.0.0
# GitHub Actions handles the rest
```

### Impersonation (Dev/QA)

1. Log in as admin
2. Navigate to `/admin/impersonate`
3. Search for user by email or name
4. Enter reason (required for audit trail)
5. Click "Start Impersonation"
6. Yellow badge appears bottom-right — click "Stop" to revert
7. All actions logged to `impersonation_audit` table

### Monitoring

- **Errors:** Sentry dashboard → filter by `sanctuary-source`
- **API health:** Cloud Run → Logs Explorer → filter by service
- **Database:** Cloud SQL → Monitoring → connections, query latency
- **Frontend:** Vercel → Analytics → Web Vitals
- **Uptime:** Better Uptime dashboard

---

## Priority & Sequencing

```
Phase 0 ──→ Phase 1 ──→ Phase 2 ──→ Phase 3 ──→ Phase 4
(Git)       (Design)    (Seeker)    (Backend)   (Auth)
                                        │
                                        ├──→ Phase 5 (Host Wiring)
                                        │        │
                                        │        ├──→ Phase 6 (Data Engine) ★ THE MOAT
                                        │        │
                                        ├──→ Phase 7 (Location Portal)
                                        │
                                        ├──→ Phase 8 (Admin Portal)
                                        │
                                        └──→ Phase 9 (Payments)
                                                 │
                                                 └──→ Phase 10 (Launch)
```

**Phases 5-8 can be parallelized** after Phase 4 (auth). Phase 9 (payments) requires Phase 5 (host wiring). Phase 10 requires everything.

**Critical path:** 0 → 1 → 3 → 4 → 5 → 6 → 9 → 10

**Phase 6 (Data Engine) is the moat.** It's what makes this "Airbnb meets HubSpot" instead of "another listing site." Prioritize it.

---

## Pierre-Olivier Opportunity

Based on the WhatsApp conversation (2026-03-18):
- Pierre hosts immersive experiences (Paris, Mexico City)
- April 25 event in Paris — could be first external host on platform
- **Action:** Get Phase 0-2 done before your France trip (Mar 22 - Apr 2) so you can demo the guest experience to Pierre in person
- **Timeline pressure:** ~10 days to have a presentable guest-facing site

---

*Last updated: 2026-03-22*
