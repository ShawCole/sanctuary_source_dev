# Sanctuary.Source — Retreat Operations Hub Plan

**Created:** 2026-03-22
**Inspiration:** Melissa Perlman's `amansala_ops/room-schedule.html`
**First client:** Amansala Yoga & Wellness Resort, Tulum
**Goal:** Templatized operations platform for any retreat location — the "Location Portal" layer of Sanctuary.Source

---

## Table of Contents

1. [Problem Statement](#problem-statement)
2. [What Melissa Already Built](#what-melissa-already-built)
3. [What's Missing](#whats-missing)
4. [Architecture: Ops Hub as Location Portal](#architecture-ops-hub-as-location-portal)
5. [Data Model](#data-model)
6. [Phase 1 — Core Scheduling Engine](#phase-1--core-scheduling-engine)
7. [Phase 2 — Multi-Group Coordination](#phase-2--multi-group-coordination)
8. [Phase 3 — Transport & Logistics](#phase-3--transport--logistics)
9. [Phase 4 — Meal & Dietary Management](#phase-4--meal--dietary-management)
10. [Phase 5 — Guest Pipeline & CRM](#phase-5--guest-pipeline--crm)
11. [Phase 6 — Teacher/Leader Self-Service Portal](#phase-6--teacherleader-self-service-portal)
12. [Phase 7 — Financial Governance & Reporting](#phase-7--financial-governance--reporting)
13. [Phase 8 — Template System & Multi-Property](#phase-8--template-system--multi-property)
14. [Phase 9 — Integrations](#phase-9--integrations)
15. [Phase 10 — Agent Automation Layer](#phase-10--agent-automation-layer)
16. [Runbook: Onboarding a New Property](#runbook-onboarding-a-new-property)
17. [Amansala-Specific Deployment Plan](#amansala-specific-deployment-plan)

---

## Problem Statement

Every retreat property runs on the same broken stack:

| Tool | What It Does | Why It Breaks |
|------|-------------|---------------|
| PMS (Clock, Cloudbeds, etc.) | Room reservations | No scheduling for retreat activities |
| Scheduling tool (Sketta, Acuity) | Activity calendar | No multi-group conflict detection, manual entry, terrible UX |
| CRM (17 Hats, GHL, HubSpot) | Lead capture/nurture | Not connected to availability or scheduling |
| Google Sheets | Schedule templates | Source of truth but disconnected from everything |
| WhatsApp/email | Last-minute changes | No audit trail, no conflict check, chaos |
| Website (Squarespace, Wix) | Booking | No integration with ops systems |

**The result at Amansala:**
- Darlene spends **17 hours/week** manually managing Sketta
- Last-minute room changes cost **~8,000 pesos** in wasted contractor time
- Teachers feel the property is "flaky" because rooms change day-of
- Double-entry across 7+ disconnected tools
- No conflict detection until it's too late
- No financial visibility into per-retreat costs

**What Shaw's dashboard demo proved (Mar 12):**
- Same output as Sketta, generated in **15 minutes** instead of 17 hours
- Automatic conflict detection caught issues Darlene missed
- Melissa: *"This just brought admin down to 15 minutes. We've been struggling with our brains."*

---

## What Melissa Already Built

`amansala_ops/room-schedule.html` is a **single-file JavaScript application** (~3,000+ lines) that handles:

### Features (Production-Quality)

| Feature | Quality | Notes |
|---------|---------|-------|
| **Multi-view calendar** | Excellent | Day view, Room view, Teacher view, Day-Grid, Transport, Retreat Overview |
| **7 concurrent groups** | Excellent | TWW (42 pax), Meghan (26), I Am Woman (12), Samantha (12), Gudrun+Alyssa (31), Lilian (28) |
| **5 rooms + dining spaces** | Excellent | Heaven, Chica, BF, Grande, Sky + Restaurant variants |
| **Conflict detection** | Good | Real-time room double-booking alerts with visual badges |
| **Category system** | Good | Classes, Meals, Tours, Soul Services — each filterable |
| **Booking cards** | Good | Time, title, teacher, room badge, pax, notes, status |
| **Status tracking** | Good | Confirmed / Requested / Conflict states |
| **Edit modal** | Good | Full form for all booking properties |
| **Google Docs import** | Good | Paste schedule text → AI parses → preview → commit |
| **Tour management** | Good | Signup tracking, guide assignment, transport, cost pills |
| **Dietary tracking** | Good | Per-group restrictions (vegan, GF, allergies) as badges |
| **Transport tab** | Good | Driver assignments, flights, rates |
| **Cloud sync** | Basic | Google Apps Script POST/GET — works but fragile |
| **Auto-archive** | Basic | Groups hidden after departure date |
| **Drag-and-drop** | Partial | Events draggable in day-grid only |
| **User tracking** | Basic | localStorage name prompt |

### Design System

```
Background:  #f5f3ef (cream)
Card:        #ffffff
Border:      #e8e4df
Text:        #1a1a1a
Heaven:      #bde0f5 (light blue)
Chica:       #f5b8c8 (pink)
BF:          #f5c842 (gold)
Grande:      #a8d8a8 (green)
Sky:         #c5b8d4 (purple)
Conflict:    #e8703a (orange-red)
Requested:   #d4a017 (gold)
```

### Data: ~350+ bookings for Mar 15-27

Each booking:
```javascript
{
  id, group, day, start, end, title, subtitle,
  teacher, room, pax, notes, status, category,
  price, optional
}
```

---

## What's Missing

Melissa built an excellent **single-property, single-week view**. To make this a platform, we need:

### Operational Gaps

| Gap | Why It Matters |
|-----|---------------|
| **No multi-week/month view** | Properties book months in advance; can only see one week |
| **No recurring events** | "Bikini Bootcamp runs every other week" — must be re-entered |
| **No schedule templates** | Every new group starts from scratch |
| **No freeze-date enforcement** | Melissa's rule: schedule locked 3 weeks before retreat. No system enforces this. |
| **No change history/audit trail** | "Who moved this class?" — no way to know |
| **No teacher self-service** | Teachers email/WhatsApp preferences → Darlene manually enters. Should be a form. |
| **No guest-facing schedule** | Guests get PDF or WhatsApp messages. No live view. |
| **No notification system** | Room change → no auto-notify to affected teachers |
| **No capacity utilization metrics** | "Is Heaven underbooked this month?" — no data |
| **No financial tracking** | Per-group costs, per-meal costs, per-tour revenue — all manual |
| **Single-file architecture** | Can't scale, can't test, can't deploy independently |

### Platform Gaps (for templatization)

| Gap | Why It Matters |
|-----|---------------|
| **Hardcoded rooms** | Every property has different spaces |
| **Hardcoded groups** | Group structure varies by property |
| **No property config** | Rooms, rules, pricing, policies should be data, not code |
| **No multi-property** | A network (Amansala + Chica + 7 Gotas + Casa Grande) needs unified view |
| **No role-based access** | Darlene, teachers, guests, and Melissa need different views |
| **No API** | Cloud sync via Apps Script → need real backend |
| **No mobile app** | Darlene checks schedule on phone constantly |

---

## Architecture: Ops Hub as Location Portal

This is the **Location Portal** from the Sanctuary.Source three-sided marketplace.

```
┌─────────────────────────────────────────────────────────┐
│                  SANCTUARY.SOURCE                         │
│                                                           │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐   │
│  │ Guest Site    │  │ Host Portal  │  │ Location     │   │
│  │ (Seekers)     │  │ (Retreat     │  │ Portal       │   │
│  │               │  │  Leaders)    │  │ (Properties) │   │
│  │ Browse        │  │ Audience     │  │ ★ OPS HUB ★  │   │
│  │ Book          │  │ Leads        │  │ Scheduling   │   │
│  │ Pay           │  │ Campaigns    │  │ Logistics    │   │
│  │ Review        │  │ Analytics    │  │ Transport    │   │
│  └──────┬───────┘  └──────┬───────┘  │ Dietary      │   │
│         │                  │          │ Financial    │   │
│         │    ┌─────────────┘          │ CRM          │   │
│         │    │                        └──────┬───────┘   │
│         └────┴───────────────────────────────┘           │
│                         │                                 │
│              ┌──────────┴──────────┐                     │
│              │   Shared Backend     │                     │
│              │   tRPC + PostgreSQL  │                     │
│              │   + ArkData Pixel    │                     │
│              └─────────────────────┘                     │
└─────────────────────────────────────────────────────────┘
```

**The key insight:** The Ops Hub IS the Location Portal. When a venue owner uses Sanctuary.Source, they get the scheduling/logistics platform for free. This is the stickiness layer — once a property runs their ops on our system, they'll never leave.

### Tech Stack (extends Sanctuary.Source)

- **Frontend:** React 19 + TypeScript (shared with main app)
- **Backend:** tRPC (shared API layer)
- **Database:** PostgreSQL (shared Cloud SQL)
- **Real-time:** WebSockets via Hono (for live schedule updates)
- **Mobile:** PWA (responsive + add-to-homescreen + push notifications)
- **Offline:** Service worker + IndexedDB cache (critical for Tulum where internet drops)

---

## Data Model

### Property Configuration (Templatizable)

```typescript
// Every property defines this once during onboarding
type PropertyConfig = {
  id: string
  name: string                    // "Amansala Yoga & Wellness Resort"
  timezone: string                // "America/Cancun"
  currency: string                // "MXN"

  // Physical spaces
  spaces: Space[]
  diningAreas: DiningArea[]

  // Rules
  bufferMinutes: number           // 15 (min gap between bookings)
  freezeDaysBeforeRetreat: number // 21 (schedule locks 3 weeks out)
  maxConcurrentGroups: number     // 7
  operatingHours: { start: string; end: string }  // "06:00" - "22:00"

  // Categories (customizable per property)
  categories: Category[]          // Classes, Meals, Tours, Soul Services, etc.

  // Staff
  staff: StaffMember[]
  drivers: Driver[]

  // Integrations
  pmsType?: 'clock' | 'cloudbeds' | 'opera' | 'manual'
  crmType?: '17hats' | 'ghl' | 'hubspot' | 'manual'
  calendarSync?: 'google' | 'outlook' | 'ical'
}

type Space = {
  id: string
  name: string                    // "Heaven"
  maxCapacity: number             // 30
  type: 'yoga' | 'event' | 'dining' | 'outdoor' | 'meeting' | 'ceremony'
  color: string                   // "#bde0f5"
  amenities: string[]             // ["walls", "wood_floor", "sound_system", "AC"]
  notes: string                   // "Upstairs, open air studio"
  restrictions: string[]          // ["no_jumping", "no_amplified_music"]
  allowConcurrent: boolean        // false for yoga rooms, true for dining areas
}

type DiningArea = Space & {
  allowConcurrent: true           // Always true — multiple groups can eat simultaneously
  seatingCapacity: number
  mealTypes: ('breakfast' | 'lunch' | 'dinner' | 'snack')[]
}
```

### Booking / Event

```typescript
type Booking = {
  id: string
  propertyId: string
  retreatId: string               // Links to Sanctuary.Source retreat
  groupId: string

  // Scheduling
  date: string                    // "2026-03-24"
  startTime: string               // "09:00"
  endTime: string                 // "10:30"
  recurrenceRule?: string         // "RRULE:FREQ=DAILY;COUNT=7" (iCal format)

  // What
  title: string                   // "Vinyasa Flow"
  subtitle?: string               // "with live music"
  category: string                // "classes"
  description?: string

  // Where
  spaceId: string                 // "heaven"
  spacePreference: 'required' | 'preferred' | 'flexible'

  // Who
  teacherId?: string
  pax: number
  guestIds?: string[]             // Specific guests (for optional activities)

  // Status
  status: 'draft' | 'confirmed' | 'requested' | 'conflict' | 'cancelled'
  isOptional: boolean

  // Metadata
  notes?: string                  // "Setup notes: need extra mats"
  price?: number                  // For optional paid activities
  createdBy: string
  createdAt: string
  updatedAt: string
}
```

### Group / Retreat Instance

```typescript
type RetreatInstance = {
  id: string
  propertyId: string
  retreatId?: string              // Link to Sanctuary.Source marketplace listing
  name: string                    // "The Wonder Women"
  leaderName: string              // "Meghan Kinsey"
  leaderEmail: string
  pax: number                     // 42
  arrivalDate: string             // "2026-03-15"
  departureDate: string           // "2026-03-21"
  status: 'upcoming' | 'active' | 'departing-today' | 'departed' | 'archived'

  // Schedule
  scheduleStatus: 'draft' | 'review' | 'frozen' | 'locked'
  freezeDate: string              // Computed: arrivalDate - freezeDaysBeforeRetreat
  templateId?: string             // If created from a template

  // Dietary
  dietaryRestrictions: DietaryRestriction[]

  // Financial
  totalRevenue: number
  totalCosts: number
  commission: number

  // Contact
  emergencyContact?: string
  specialRequests?: string
}

type DietaryRestriction = {
  guestName: string
  type: 'vegan' | 'vegetarian' | 'gluten_free' | 'dairy_free' | 'nut_allergy' | 'shellfish_allergy' | 'halal' | 'kosher' | 'other'
  details?: string                // "Roxana Mercado-Ryan: Celiac"
  severity: 'preference' | 'allergy' | 'medical'
}
```

### Transport

```typescript
type TransportBooking = {
  id: string
  propertyId: string
  retreatInstanceId: string
  guestName: string
  type: 'arrival' | 'departure' | 'tour' | 'airport_transfer'
  date: string
  time: string
  origin: string                  // "Cancun Airport (CUN)"
  destination: string             // "Amansala"
  driverId?: string
  vehicleType?: string
  pax: number
  costMXN: number
  status: 'scheduled' | 'dispatched' | 'completed' | 'cancelled'
  flightNumber?: string
  notes?: string
}

type Driver = {
  id: string
  name: string                    // "Salomon"
  phone: string
  vehicleType: string             // "van_12pax"
  vehicleCapacity: number
  rate: { base: number; perKm?: number }
  available: boolean
}
```

### Change Log (Audit Trail)

```typescript
type ChangeLog = {
  id: string
  propertyId: string
  entityType: 'booking' | 'retreat_instance' | 'transport' | 'space'
  entityId: string
  action: 'create' | 'update' | 'delete' | 'status_change'
  field?: string                  // "spaceId"
  oldValue?: string               // "chica"
  newValue?: string               // "heaven"
  changedBy: string               // User ID
  changedByName: string           // "Darlene"
  reason?: string                 // "Construction conflict"
  timestamp: string
}
```

### Schedule Template

```typescript
type ScheduleTemplate = {
  id: string
  propertyId: string
  name: string                    // "Bikini Bootcamp 7-Day"
  description: string
  duration: number                // 7 (days)
  category: string                // "fitness"

  // Template bookings (relative to day 1)
  events: TemplateEvent[]

  // Default dietary accommodations
  defaultMealPlan: MealPlan

  createdBy: string
  usageCount: number              // How many times instantiated
}

type TemplateEvent = {
  dayOffset: number               // 0 = arrival day, 1 = day 2, etc.
  startTime: string               // "09:00"
  endTime: string                 // "10:30"
  title: string                   // "Vinyasa Flow"
  category: string
  spacePreference: string         // Space ID or "any_yoga"
  teacherRole?: string            // "lead_yoga" (assigned at instantiation)
  pax?: number                    // Override or inherit from group
  isOptional: boolean
  notes?: string
}
```

---

## Phase 1 — Core Scheduling Engine

**Goal:** Replace Melissa's single-file app with a React component that connects to the Sanctuary.Source backend. Must be at least as good as what she built, plus multi-week views.

**Duration:** 3-4 sessions

### 1.1 — Property Configuration UI

First-time setup for a new property:

1. **Property basics** — Name, timezone, currency, operating hours
2. **Space builder** — Add rooms/spaces with capacity, type, color, amenities, restrictions
3. **Category setup** — Default categories (Classes, Meals, Tours, Soul) + custom
4. **Staff roster** — Add staff with roles (manager, coordinator, teacher)
5. **Rules** — Buffer minutes, freeze days, max concurrent groups

**Stored in:** `property_configs` table. One row per property. JSON columns for spaces, categories, rules.

### 1.2 — Calendar Views (Port from Melissa's System)

Port all 6 views, enhanced:

| View | Melissa's Version | Enhanced Version |
|------|-------------------|-----------------|
| **Day View** | Single day, card list | Same + drag-to-reschedule + inline quick-add |
| **Room View** | By-room card list | Same + availability heatmap (green=open, red=booked) |
| **Teacher View** | By-teacher card list | Same + teacher availability overlay |
| **Day-Grid** | Time×Room matrix, basic drag | Full drag-and-drop (create, move, resize) + snap to 15min |
| **Transport** | Driver/flight table | + route optimization + cost totals |
| **Retreat Overview** | Timeline blocks per group | + Gantt chart with group swim lanes |

**New views:**
| View | Purpose |
|------|---------|
| **Week View** | 7-day Day-Grid across all rooms |
| **Month View** | Mini-calendar with group bars (like Google Calendar month) |
| **Availability View** | Heatmap showing space utilization % per day across a month |

### 1.3 — Conflict Detection Engine

Port and enhance Melissa's conflict detection:

```typescript
type Conflict = {
  type: 'room_double_book' | 'teacher_double_book' | 'capacity_exceeded' |
        'no_buffer' | 'outside_hours' | 'restricted_activity' | 'frozen_schedule'
  severity: 'error' | 'warning'
  bookingIds: string[]
  message: string
  suggestion?: string             // "Move Vinyasa Flow to Heaven (available 09:00-10:30)"
}

function detectConflicts(bookings: Booking[], config: PropertyConfig): Conflict[] {
  // 1. Room double-booking (same space, overlapping times, same day)
  // 2. Teacher double-booking (same teacher, overlapping times, same day)
  // 3. Capacity exceeded (pax > space.maxCapacity)
  // 4. Buffer violation (gap < config.bufferMinutes)
  // 5. Outside operating hours
  // 6. Restriction violation (e.g., jumping activity in no-jumping room)
  // 7. Frozen schedule modification (date < freezeDate)
}
```

**Visual indicators (match Melissa's system):**
- Orange `⚠ 3 conflicts` badge in header
- Red border on conflicting bookings
- Inline suggestion: "Heaven is available — move there?"
- Conflict count updates in real-time as bookings change

### 1.4 — Booking CRUD

Port Melissa's edit modal, enhanced:

- **Quick-add:** Click empty slot in Day-Grid → pre-filled with time/room
- **Edit modal:** Same fields as Melissa's + teacher autocomplete + space availability indicator
- **Batch edit:** "Apply to all days" checkbox (Melissa has this)
- **Duplicate:** Copy a booking to another day/room
- **Delete:** Soft delete with undo (30-second toast)
- **Status flow:** Draft → Requested → Confirmed (or → Conflict if detected)

### 1.5 — Real-Time Updates

Multiple staff editing simultaneously (Darlene + Dani + Melissa):

- WebSocket connection per active user
- Optimistic UI updates (instant local, confirm from server)
- Conflict on concurrent edit → last-write-wins with notification
- "Darlene is editing this booking" indicator (like Google Docs)
- Cursor presence (optional) — show who's viewing which day

### Acceptance Criteria
- [ ] Property can be configured with custom spaces, rules, categories
- [ ] All 6 of Melissa's views ported + 3 new views
- [ ] Conflict detection catches room/teacher/capacity/buffer violations
- [ ] Booking CRUD with drag-and-drop in Day-Grid
- [ ] Real-time updates between multiple users
- [ ] Works offline (IndexedDB cache, sync when back online)
- [ ] Mobile-responsive (critical — Darlene checks on phone)

---

## Phase 2 — Multi-Group Coordination

**Goal:** Handle 7+ concurrent groups without confusion. This is the core complexity at Amansala.

**Duration:** 2 sessions

### 2.1 — Group Management

- **Group registry** — Name, leader, pax, dates, status, color
- **Group color coding** — Each group gets a unique color (consistent across all views)
- **Group filtering** — Toggle groups on/off in any view (Melissa has this)
- **Group timeline** — Gantt-style view showing all groups' date ranges
- **Overlap visualization** — "Mar 15-21: TWW (42) + Meghan (26) + Gudrun (31) = 99 guests"

### 2.2 — Schedule Freeze & Approval Workflow

Melissa's rule: schedule locked 3 weeks before retreat. Enforce it:

```
Timeline:
  [Teacher submits schedule] ───→ [Ops reviews] ───→ [Schedule frozen]
       ↑                              ↑                    ↑
    Any time                    21+ days before        Freeze date
                                retreat start           (auto-lock)

After freeze:
  [Change request] ───→ [Ops approves/denies] ───→ [Notification to all affected]
```

- **Before freeze:** Teacher can edit freely via self-service portal
- **After freeze:** Changes require approval from ops (Darlene/Dani)
- **Emergency override:** Admin can bypass freeze with mandatory reason field
- **Notification:** Room change → email + push to affected teacher

### 2.3 — Shared Resources View

Some resources are shared across groups:

- **Restaurant bookings** — Multiple groups eat at same time (different tables)
- **Pool/beach** — Open access, no booking needed
- **Ceremony spaces** — Firepit, beach ceremony area — first-come or scheduled

Show shared resources separately from exclusive-booking rooms.

### 2.4 — Group Handoff

When a group departs and a new one arrives same-day:

- **Turnover checklist** — Auto-generated (clean rooms, reset spaces, dietary update)
- **Gap detection** — "Gudrun departs 12pm, I Am Woman arrives 2pm — 2-hour turnover"
- **Alert if too tight** — "Only 30 minutes between groups in Chica — flag for review"

### Acceptance Criteria
- [ ] 7+ groups displayed simultaneously with distinct colors
- [ ] Schedule freeze enforced at configurable days-before-retreat
- [ ] Change requests after freeze require approval
- [ ] Notifications sent on room/time changes
- [ ] Shared resources (dining) handled separately from exclusive spaces
- [ ] Turnover gaps detected and flagged

---

## Phase 3 — Transport & Logistics

**Goal:** Replace the transport Google Sheet. Driver dispatch, flight tracking, cost management.

**Duration:** 1-2 sessions

### 3.1 — Transport Dashboard

Port Melissa's transport tab, enhanced:

- **Arrival board** — Today's incoming guests: name, flight, ETA, driver, vehicle
- **Departure board** — Today's outgoing guests: name, flight, pickup time, driver
- **Tour dispatch** — Today's tours: group, destination, driver, pax, cost
- **Driver schedule** — Per-driver view: all assignments for the day/week
- **Vehicle utilization** — "Van 1 has 3 trips today, Van 2 has 0 — rebalance?"

### 3.2 — Cost Tracking

Port Melissa's cost pills (Red/Orange/Green/Gray):

```
> 400 MXN → Red pill
200-400 MXN → Orange pill
< 200 MXN → Green pill
Free → Gray pill
```

- Per-trip cost logging
- Per-group transport total
- Monthly transport spend report
- Driver rate management

### 3.3 — Flight Integration (Future)

- Parse flight numbers → auto-lookup arrival/departure times
- Delay alerts (if flight API available)
- Auto-suggest pickup time based on flight + drive time

### Acceptance Criteria
- [ ] Arrival/departure boards for daily ops
- [ ] Driver assignment with schedule conflict detection
- [ ] Cost tracking with visual pills matching Melissa's system
- [ ] Per-group and monthly transport cost reports

---

## Phase 4 — Meal & Dietary Management

**Goal:** Track dietary restrictions, plan menus, manage kitchen costs.

**Duration:** 1-2 sessions

### 4.1 — Dietary Registry

Port Melissa's dietary badges, enhanced:

- **Per-guest dietary profile** — Stored at booking time, persists across visits
- **Restriction types:** Vegan (🟢), Vegetarian (🟡), Gluten-Free (GF), Dairy-Free, Nut Allergy (🔴), Shellfish, Halal, Kosher, Other
- **Severity levels:** Preference (flexible) vs Allergy (strict) vs Medical (critical)
- **Kitchen summary** — "Today: 42 standard, 8 vegan, 3 GF, 2 nut allergy"
- **Per-meal breakdown** — "Dinner tonight: TWW (28 standard + 6 vegan + 2 GF), Meghan (all standard)"

### 4.2 — Menu Planning

This is Melissa's next priority after scheduling:

- **Menu templates** — Weekly rotation (Mon=fish tacos, Tue=buddha bowls, etc.)
- **Dietary variants** — Each menu item has standard + vegan + GF versions
- **Ingredient lists** — Per-menu-item ingredients with quantities scaled to pax
- **Cost per plate** — Ingredient cost ÷ portions
- **Weekly food budget** — Projected vs actual, auto-calculated

### 4.3 — Kitchen View

Dedicated screen for kitchen staff:

- **Today's meals** — Breakfast, Lunch, Dinner with pax counts
- **Dietary alerts** — Highlighted restrictions for today's guests
- **Prep checklist** — Auto-generated from menu + pax + dietary
- **Inventory tracker** (future) — Stock levels, reorder alerts

### Acceptance Criteria
- [ ] Every guest has a dietary profile
- [ ] Kitchen sees daily meal summary with restriction breakdown
- [ ] Menu planning with cost-per-plate calculation
- [ ] Weekly food budget projected vs actual

---

## Phase 5 — Guest Pipeline & CRM

**Goal:** Replace 17 Hats / GHL with built-in lead management connected to the ops system.

**Duration:** 2-3 sessions

### 5.1 — Lead Capture

Mirror Darlene's existing flow but automated:

```
Meta Ad / Instagram
  → ManyChat auto-DM (short, no landing page)
  → Link to intake form (qualifying questions)
  → Lead captured in Sanctuary.Source CRM
  → Auto-categorize: Book a Room | Join a Retreat | Host a Group
  → Auto-assign pipeline stage
  → Notification to ops team
```

### 5.2 — Pipeline Stages

Match Amansala's existing pipeline (from 17 Hats):

```
Inquiry → Qualified → Response Sent → Nurturing → Booking → Confirmed → Completed
```

- **Kanban board** — Drag leads between stages
- **Auto-stage:** Form submitted → Inquiry. Response sent → Response Sent.
- **Canned responses** — Template library (like Help Scout's) with variable replacement
- **Activity log** — Every email, call, form submission tracked per lead

### 5.3 — Canned Response System

Port Help Scout's template system:

- **Categories:** Solo, Mother-Daughter, Couples, Fitness, Weight Loss, Divorce Recovery, Bachelorette, Corporate, Wedding, etc.
- **Template builder:** Rich text with merge fields (`{{guest_name}}`, `{{retreat_dates}}`, `{{property_name}}`)
- **One-click send:** Pick template → personalize → send (email or WhatsApp)
- **AI assist:** "Rephrase this for a warmer tone" (Gemini integration)

### 5.4 — Guest Profiles

Every guest gets a unified profile:

- Contact info
- Booking history (past retreats, properties visited)
- Dietary restrictions (persists across visits!)
- Special requests
- Payment history
- Communication log
- Intent data (from ArkData pixel — if they visited the guest site first)

### Acceptance Criteria
- [ ] Leads captured from forms and auto-categorized
- [ ] Pipeline kanban with drag-and-drop
- [ ] Canned response library with template variables
- [ ] Guest profiles persist across bookings and properties
- [ ] Activity log for all guest interactions

---

## Phase 6 — Teacher/Leader Self-Service Portal

**Goal:** Teachers submit their own schedules. No more "email Darlene and wait."

**Duration:** 2 sessions

### 6.1 — Teacher Intake Form

When a retreat leader is booked:

1. System sends **unique link** to teacher
2. Teacher fills out:
   - Schedule (day-by-day: time, activity, room preference)
   - Dietary restrictions for their group
   - Equipment needs (mats, blocks, speakers, etc.)
   - Special requests (room with walls, outdoor only, etc.)
   - Transport details (arrival flight, departure flight, group size)
3. Submission goes to **review queue** (not live until ops approves)
4. Ops sees preview, checks conflicts, approves/requests changes
5. Approved schedule appears in main calendar

### 6.2 — Teacher Schedule View (Read-Only)

After approval, teachers get a **unique URL** showing their schedule:

- Only their group's bookings
- No edit capability (view-only)
- Room assignments, times, dietary summary
- Printable / PDF export
- "Request Change" button (creates ops ticket after freeze date)

### 6.3 — Teacher Hub

For repeat teachers (like Meghan Kinsey who comes to Amansala regularly):

- Past schedules (copy for new retreat)
- Preferred rooms saved
- Equipment list saved
- Guest feedback from past retreats
- Communication thread with ops

### Acceptance Criteria
- [ ] Teacher receives unique intake form link
- [ ] Form captures schedule, dietary, equipment, transport
- [ ] Ops reviews and approves before it goes live
- [ ] Teacher gets read-only schedule view with unique URL
- [ ] "Request Change" flow for post-freeze modifications

---

## Phase 7 — Financial Governance & Reporting

**Goal:** Per-retreat P&L, food cost tracking, commission management. Melissa's future priority.

**Duration:** 2 sessions

### 7.1 — Per-Retreat P&L

```
Revenue:
  Guest payments (room + retreat fee)        $76,800
  Optional activities (tours, ceremonies)     $4,200
  Add-ons (airport transfers, spa)            $2,100
  ─────────────────────────────────────────
  Total Revenue                              $83,100

Costs:
  Teacher fees                               ($8,000)
  Food & beverage (pax × days × cost/plate)  ($12,600)
  Transport (arrivals + departures + tours)   ($3,400)
  Space rental (if external venue)            ($0)
  Equipment/supplies                          ($800)
  Marketing (if platform-sourced leads)       ($2,000)
  Platform commission (8-12%)                 ($6,648)
  ─────────────────────────────────────────
  Total Costs                                ($33,448)

  NET PROFIT                                  $49,652
  Margin                                      59.7%
```

### 7.2 — Food Cost Tracking

Connect to Phase 4 (Meal & Dietary Management):

- **Cost per plate** × **pax** × **days** = food cost per group
- **Weekly actual** vs **projected** (manual input from kitchen)
- **Waste tracking** (optional) — what was prepared vs consumed
- **Monthly food P&L** — all groups combined

### 7.3 — Reports Dashboard

- **Monthly overview** — Total revenue, costs, margin, occupancy %
- **Per-group comparison** — Which retreats are most profitable?
- **Space utilization** — Hours booked vs available per room per month
- **Teacher performance** — Fill rate, guest ratings, return rate
- **Trend charts** — Revenue/occupancy over time

### 7.4 — Export to Accountant

- CSV/PDF export of monthly financials
- QuickBooks/Xero integration (future)
- Tax-relevant categorization (MXN for Mexico, USD for international)

### Acceptance Criteria
- [ ] Per-retreat P&L auto-calculated from bookings + costs
- [ ] Food cost tracking connected to menu/dietary system
- [ ] Monthly financial dashboard with key metrics
- [ ] CSV export for accountant

---

## Phase 8 — Template System & Multi-Property

**Goal:** Make everything templatizable. One property's setup should be reusable for any similar property.

**Duration:** 2-3 sessions

### 8.1 — Schedule Templates

```
"Bikini Bootcamp 7-Day" template:
  Day 1: Arrival, Welcome Snack (3pm, Chica), Welcome Circle (5pm, BF)
  Day 2: Morning Yoga (7am, Heaven), Breakfast, Beach Bootcamp (10am, BF), ...
  Day 3: ...
  ...
  Day 7: Closing Ceremony (10am, BF), Checkout

Instantiate: Pick dates + group → all 50+ events created automatically
Customize: Move/add/remove events after instantiation
```

### 8.2 — Property Templates

```
"Beachfront Wellness Resort" template:
  Spaces: 3 yoga rooms + 1 event hall + 2 dining areas + beach
  Categories: Classes, Meals, Tours, Ceremonies, Spa
  Rules: 15min buffer, 21-day freeze, 6am-10pm hours
  Staff roles: Ops Manager, Schedule Coordinator, Kitchen Manager, Transport
```

New property → pick template → customize → done.

### 8.3 — Multi-Property Support

Amansala alone has 7 properties:
1. Amansala (main resort)
2. Chica (sister property)
3. 7 Gotas (Akumal villa)
4. Casa Grande
5. Casa Shanti
6. Mojave
7. Akumal Beachfront

**Multi-property features:**
- **Unified calendar** — See all properties' schedules in one view
- **Cross-property booking** — "Grande is full at Amansala, but Chica has availability"
- **Shared staff** — Teachers work across properties
- **Shared transport** — Same drivers serve all properties
- **Consolidated reporting** — Network-level P&L

### 8.4 — White-Label / Custom Branding

Each property gets their own branded view:

- Custom logo
- Custom color scheme (Amansala's cream/tan/espresso palette)
- Custom domain (ops.amansala.com)
- Custom categories and terminology

### Acceptance Criteria
- [ ] Schedule templates can be created, saved, and instantiated
- [ ] Property templates speed up onboarding
- [ ] Multi-property view shows all locations
- [ ] Cross-property resource sharing (staff, transport)
- [ ] White-label branding per property

---

## Phase 9 — Integrations

**Goal:** Connect to the tools properties already use, so adoption is gradual not rip-and-replace.

**Duration:** 2-3 sessions (can be parallelized)

### 9.1 — Calendar Sync

| Direction | What |
|-----------|------|
| Export → Google Calendar | Bookings appear as events in ops team's Google Calendar |
| Export → iCal | Universal calendar feed (works with Apple Calendar, Outlook) |
| Import ← Google Docs | Port Melissa's "paste schedule text" parser |

### 9.2 — PMS Integration

| PMS | Integration Level |
|-----|-------------------|
| Clock PMS | API sync: guest arrivals/departures → transport board |
| Cloudbeds | API sync: room inventory → space availability |
| Manual | CSV import/export |

### 9.3 — Communication

| Channel | Integration |
|---------|-------------|
| Email (Resend/SendGrid) | Booking confirmations, schedule notifications, change alerts |
| WhatsApp (Business API) | Last-minute changes, driver dispatch, guest communication |
| Push notifications (PWA) | Real-time alerts for ops team (new booking, conflict, change request) |

### 9.4 — Payments

| Gateway | Use Case |
|---------|----------|
| Stripe Connect | Guest payments, teacher payouts, commission |
| Wise | International payouts (MXN → USD) |
| Manual/invoice | Properties that prefer traditional billing |

### 9.5 — Import from Existing Systems

One-time migration tools:

- **17 Hats → CRM:** Import leads, contacts, pipeline
- **Sketta → Calendar:** Import existing schedule
- **Google Sheets → Everything:** Parse schedule docs, transport sheets, dietary lists
- **Help Scout → Templates:** Import canned response library

### Acceptance Criteria
- [ ] Google Calendar sync (bidirectional)
- [ ] At least one PMS integration (Clock or Cloudbeds)
- [ ] Email notifications for schedule changes
- [ ] WhatsApp integration for ops team
- [ ] One-time import tools for 17 Hats, Sketta, Google Sheets

---

## Phase 10 — Agent Automation Layer

**Goal:** AI agents handle the repetitive ops work that Darlene currently does manually.

**Duration:** 2-3 sessions

### 10.1 — Schedule Optimization Agent

```
Input:  Teacher's schedule preferences + room constraints + other groups' bookings
Output: Optimal room assignment with zero conflicts

Example:
  "Meghan wants beachfront for morning yoga, but TWW already has it 7-8:30am.
   Suggest: Move Meghan to Heaven (available 7-9am, 30 capacity fits her 26 pax).
   Or: Move TWW's class 30 min earlier (6:30-8am) to free BF for Meghan at 8:15."
```

### 10.2 — Intake Processing Agent

When a teacher submits their Google Doc schedule:

1. Agent parses the document (NLP extraction of times, activities, preferences)
2. Creates draft bookings from parsed data
3. Runs conflict detection
4. Presents clean preview to ops: "I found 23 events across 7 days. 2 conflicts detected."
5. Ops approves → bookings committed

This replaces Darlene's manual Google Doc → Sketta transcription.

### 10.3 — Change Request Agent

After schedule freeze:

1. Teacher requests room change via form or WhatsApp
2. Agent checks: Is the requested room available?
3. If yes → auto-approves, notifies ops
4. If conflict → suggests alternatives, routes to ops for decision
5. All affected parties notified automatically

### 10.4 — Daily Briefing Agent

Every morning at 6am:

```
Good morning, Darlene. Here's today at Amansala:

ARRIVALS (3 guests)
  • Maya Chen — Flight AA 847, lands 2:15pm, Salomon picking up
  • Jorge Rivera — Flight UA 112, lands 4:30pm, Irving picking up
  • Kim Lee — Self-transport

SCHEDULE (18 events across 5 rooms)
  • ⚠ 1 conflict: Meghan + TWW both booked Chica 2-3pm (TWW has priority)
  • Heaven free all day — consider for overflow

DIETARY ALERT
  • 2 new nut allergies in Gudrun's group (arrived yesterday, not in kitchen system yet)

DEPARTURES TOMORROW (Gudrun group, 31 pax)
  • 12 need airport transport — 2 vans needed
  • Turnover: Chica needs reset for I Am Woman (arriving 2pm)
```

### 10.5 — WhatsApp Bot for Ops

Ops team can query the system via WhatsApp:

```
Darlene: "Is Heaven available tomorrow 9-11?"
Bot: "Yes, Heaven is open 9-11am tomorrow. Closest booking: TWW yoga 11:30-12:30.
      Want me to hold it?"

Darlene: "Move Meghan's Tuesday morning yoga to Heaven"
Bot: "Done. Meghan's 'Vinyasa Flow' moved from Chica to Heaven (Tue 9-10:30am).
      Meghan and your team have been notified."
```

### Acceptance Criteria
- [ ] Schedule optimization suggests room assignments with zero conflicts
- [ ] Google Doc parser creates draft bookings automatically
- [ ] Change requests auto-processed when possible
- [ ] Daily briefing delivered to ops team every morning
- [ ] WhatsApp bot answers availability queries and processes simple changes

---

## Runbook: Onboarding a New Property

### Step 1: Property Setup (30 min)

```
1. Create property account (name, timezone, currency)
2. Add spaces:
   - For each room/studio: name, capacity, type, color, amenities, restrictions
   - For each dining area: name, capacity, concurrent=true
   - For outdoor spaces: name, weather-dependent flag
3. Configure rules:
   - Buffer minutes between bookings (default: 15)
   - Freeze days before retreat (default: 21)
   - Operating hours (default: 6am-10pm)
4. Add staff:
   - Ops team (full access)
   - Kitchen (meal views only)
   - Transport (transport tab only)
   - Front desk (guest info only)
5. Set up branding:
   - Logo upload
   - Color scheme
   - Custom domain (optional)
```

### Step 2: Data Migration (1-2 hours)

```
1. Import existing schedule data:
   - From Sketta: CSV export → import tool
   - From Google Sheets: Paste → parser → review → commit
   - Manual: Enter current week's bookings
2. Import guest/lead data:
   - From 17 Hats / GHL: CSV export → CRM import
   - From spreadsheets: Map columns → import
3. Import canned responses:
   - From Help Scout: Export → template library import
4. Set up transport:
   - Add drivers (name, phone, vehicle, rates)
   - Import upcoming arrivals/departures
```

### Step 3: Team Training (1 hour)

```
1. Ops manager: Full system walkthrough (all views, booking CRUD, conflicts)
2. Kitchen staff: Meal view + dietary dashboard
3. Transport: Driver dispatch + arrival/departure boards
4. Teachers: Self-service portal + read-only schedule view
5. Give everyone PWA install instructions (add to homescreen)
```

### Step 4: Parallel Run (1 week)

```
1. Run new system alongside existing tools (Sketta, Google Sheets)
2. Verify: Same schedule in both systems
3. Train team to make changes in new system first
4. After 1 week confidence: sunset old tools
```

### Step 5: Ongoing

```
1. Weekly: Review space utilization report
2. Monthly: Financial report export to accountant
3. Per-retreat: Create from template → teacher intake → ops review → freeze → execute
4. Quarterly: Review templates, update if offerings changed
```

---

## Amansala-Specific Deployment Plan

### Immediate (This Week)

1. **Clone Melissa's `amansala_ops` repo** and study the full codebase
2. **Port the 350+ bookings** as seed data for the new system
3. **Map Amansala's 5 rooms** + dining areas to PropertyConfig schema
4. **Build Phase 1.1-1.4** (config, calendar views, conflicts, CRUD) using Melissa's data
5. **Deploy** to `ops.amansala.com` (or Netlify subdomain initially)

### First Month

6. **Phase 2** — Multi-group coordination (7 groups, freeze dates)
7. **Phase 3** — Transport (Salomon, Irving, OT drivers)
8. **Phase 4.1** — Dietary tracking (port existing restrictions)
9. **Phase 6.1** — Teacher intake form (replace Google Doc workflow)
10. **Connect to Jorge's form** — His Google Sheet → auto-import

### Second Month

11. **Phase 5** — Guest pipeline (replace 17 Hats for retreat leads)
12. **Phase 7** — Financial tracking (per-retreat P&L)
13. **Phase 9.3** — WhatsApp notifications for ops team
14. **Phase 10.2** — Intake processing agent (parse Google Docs automatically)

### Third Month

15. **Phase 8** — Templates (Bikini Bootcamp, Restore & Renew, Soulful Singles)
16. **Phase 10.4** — Daily briefing agent
17. **Phase 9.1** — Google Calendar sync
18. **Multi-property** — Add Chica, 7 Gotas, Casa Grande

### Success Metrics

| Metric | Before | Target |
|--------|--------|--------|
| Darlene's weekly scheduling hours | 17 | < 2 |
| Room conflicts discovered day-of | ~2/week | 0 |
| Time from teacher schedule to live calendar | 2-3 days | < 1 hour |
| Financial visibility per retreat | None (manual) | Real-time P&L |
| Teacher satisfaction with room assignments | Mixed | Measurable (form feedback) |

---

## How This Connects to Sanctuary.Source

The Ops Hub is the **Location Portal** — one of three sides of the marketplace.

```
Guest books retreat on Sanctuary.Source
  → Booking data flows to Ops Hub
  → Property ops team sees new guest in transport board
  → Dietary restrictions auto-populate kitchen view
  → Teacher's schedule already in system (from intake form)
  → Financial tracking auto-updates retreat P&L
  → Guest gets read-only schedule view

Host lists retreat on Sanctuary.Source
  → Selects venue from Location Portal
  → Venue availability pulled from Ops Hub calendar
  → Host's schedule template pre-fills Ops Hub
  → Ops team reviews and approves
  → Everyone in sync before first guest arrives
```

**This is the flywheel:** Properties that use the Ops Hub get their scheduling problem solved for free. In exchange, they list on the Sanctuary.Source marketplace and get access to intent-data-powered guest acquisition. The more properties that join, the more retreats are listed, the more guests book, the more data flows, the better the targeting. Everyone wins.

---

*Last updated: 2026-03-22*
