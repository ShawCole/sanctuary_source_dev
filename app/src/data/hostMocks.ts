// Host Portal Mock Data — Sanctuary.Source
// Three-sided marketplace: Hosts manage retreats, track leads, view audience intent, run campaigns.

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type HostRetreat = {
  id: string
  title: string
  location: string
  dates: [string, string]
  duration: number
  theme: string[]
  venueType: string
  price: number
  capacity: number
  booked: number
  status: 'draft' | 'published' | 'filling' | 'full' | 'completed'
  revenue: number
  guide: string
  venue: string
  image: string
}

export type Lead = {
  id: string
  name: string
  email: string
  phone?: string
  city: string
  state: string
  intentScore: 'hot' | 'warm' | 'cold'
  intentTopic: string
  source: 'intent_data' | 'website' | 'referral' | 'campaign'
  stage: 'new' | 'contacted' | 'qualified' | 'proposal' | 'booked' | 'lost'
  lastActivity: string
  retreatInterest?: string
  value: number
}

export type AudienceCohort = {
  id: string
  topic: string
  count: number
  trend: 'up' | 'down' | 'flat'
  trendPct: number
  topStates: { state: string; count: number }[]
  topAgeRanges: { range: string; pct: number }[]
  avgIncome: string
  lastUpdated: string
}

export type Campaign = {
  id: string
  name: string
  type: 'email' | 'display' | 'meta' | 'retargeting'
  status: 'draft' | 'active' | 'paused' | 'completed'
  audienceCohort: string
  retreatId: string
  sent?: number
  opened?: number
  clicked?: number
  conversions?: number
  spend?: number
  startDate?: string
  endDate?: string
}

export type DashboardKPIs = {
  totalBookings: number
  totalRevenue: number
  activeLeads: number
  fillRate: number
  avgRating: number
  monthlyRevenue: { month: string; revenue: number }[]
  recentActivity: { id: string; type: string; description: string; time: string }[]
}

// ---------------------------------------------------------------------------
// Mock Host Retreats
// ---------------------------------------------------------------------------

export const MOCK_HOST_RETREATS: HostRetreat[] = [
  {
    id: 'hr-001',
    title: 'Tulum Vinyasa & Breathwork Immersion',
    location: 'Tulum, Mexico',
    dates: ['2026-04-12', '2026-04-18'],
    duration: 7,
    theme: ['Yoga', 'Breathwork', 'Meditation'],
    venueType: 'Beachfront Resort',
    price: 3200,
    capacity: 24,
    booked: 24,
    status: 'full',
    revenue: 76800,
    guide: 'Melissa Perlman',
    venue: 'Amansala Eco-Chic Resort',
    image: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=800&q=80',
  },
  {
    id: 'hr-002',
    title: 'Sedona Desert Renewal Retreat',
    location: 'Sedona, AZ',
    dates: ['2026-05-03', '2026-05-07'],
    duration: 5,
    theme: ['Yoga', 'Sound Healing', 'Nature'],
    venueType: 'Desert Lodge',
    price: 2800,
    capacity: 18,
    booked: 13,
    status: 'filling',
    revenue: 36400,
    guide: 'Melissa Perlman',
    venue: 'Red Rock Spirit Lodge',
    image: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?w=800&q=80',
  },
  {
    id: 'hr-003',
    title: 'Bali Sacred Waters Journey',
    location: 'Ubud, Bali',
    dates: ['2026-06-14', '2026-06-24'],
    duration: 10,
    theme: ['Yoga', 'Water Ceremony', 'Detox'],
    venueType: 'Jungle Villa',
    price: 4500,
    capacity: 16,
    booked: 4,
    status: 'published',
    revenue: 18000,
    guide: 'Melissa Perlman',
    venue: 'Sayan Terraces',
    image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800&q=80',
  },
  {
    id: 'hr-004',
    title: 'Costa Rica Pura Vida Reset',
    location: 'Nosara, Costa Rica',
    dates: ['2026-07-05', '2026-07-12'],
    duration: 7,
    theme: ['Yoga', 'Surfing', 'Wellness'],
    venueType: 'Eco Resort',
    price: 3600,
    capacity: 20,
    booked: 0,
    status: 'draft',
    revenue: 0,
    guide: 'Melissa Perlman',
    venue: 'Harmony Hotel',
    image: 'https://images.unsplash.com/photo-1499002238440-d264edd596ec?w=800&q=80',
  },
  {
    id: 'hr-005',
    title: 'Corporate Mindfulness Offsite',
    location: 'Asheville, NC',
    dates: ['2026-04-25', '2026-04-27'],
    duration: 3,
    theme: ['Corporate Wellness', 'Meditation', 'Team Building'],
    venueType: 'Mountain Lodge',
    price: 1800,
    capacity: 30,
    booked: 30,
    status: 'completed',
    revenue: 54000,
    guide: 'Melissa Perlman',
    venue: 'The Omni Grove Park Inn',
    image: 'https://images.unsplash.com/photo-1540497077202-7c8a3999166f?w=800&q=80',
  },
  {
    id: 'hr-006',
    title: 'Maui Sunrise Yoga & Ocean Cleanse',
    location: 'Maui, HI',
    dates: ['2026-08-09', '2026-08-16'],
    duration: 7,
    theme: ['Yoga', 'Ocean Therapy', 'Nutrition'],
    venueType: 'Beachfront Villa',
    price: 4200,
    capacity: 14,
    booked: 2,
    status: 'published',
    revenue: 8400,
    guide: 'Melissa Perlman',
    venue: 'Lumeria Maui',
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80',
  },
]

// ---------------------------------------------------------------------------
// Mock Leads
// ---------------------------------------------------------------------------

export const MOCK_LEADS: Lead[] = [
  {
    id: 'lead-001',
    name: 'Sarah Mitchell',
    email: 'sarah.mitchell@gmail.com',
    phone: '(512) 555-0147',
    city: 'Austin',
    state: 'TX',
    intentScore: 'hot',
    intentTopic: 'Yoga Retreat',
    source: 'intent_data',
    stage: 'proposal',
    lastActivity: '2026-03-08T14:22:00Z',
    retreatInterest: 'hr-002',
    value: 2800,
  },
  {
    id: 'lead-002',
    name: 'James Holcomb',
    email: 'j.holcomb@techventures.io',
    phone: '(404) 555-0382',
    city: 'Atlanta',
    state: 'GA',
    intentScore: 'hot',
    intentTopic: 'Corporate Retreat',
    source: 'website',
    stage: 'qualified',
    lastActivity: '2026-03-07T09:15:00Z',
    retreatInterest: 'hr-005',
    value: 54000,
  },
  {
    id: 'lead-003',
    name: 'Olivia Chen',
    email: 'olivia.chen@outlook.com',
    city: 'San Francisco',
    state: 'CA',
    intentScore: 'warm',
    intentTopic: 'Yoga Retreat',
    source: 'campaign',
    stage: 'contacted',
    lastActivity: '2026-03-06T18:40:00Z',
    retreatInterest: 'hr-003',
    value: 4500,
  },
  {
    id: 'lead-004',
    name: 'David Ramirez',
    email: 'dramirez@protonmail.com',
    phone: '(305) 555-0219',
    city: 'Miami',
    state: 'FL',
    intentScore: 'hot',
    intentTopic: 'Spa Retreat',
    source: 'intent_data',
    stage: 'new',
    lastActivity: '2026-03-09T07:30:00Z',
    retreatInterest: 'hr-001',
    value: 3200,
  },
  {
    id: 'lead-005',
    name: 'Rachel Whitford',
    email: 'rwhitford@gmail.com',
    city: 'Denver',
    state: 'CO',
    intentScore: 'cold',
    intentTopic: 'Mountain Retreat',
    source: 'website',
    stage: 'new',
    lastActivity: '2026-03-04T11:05:00Z',
    value: 2800,
  },
  {
    id: 'lead-006',
    name: 'Marcus Tate',
    email: 'marcus.tate@corporatewell.com',
    phone: '(212) 555-0764',
    city: 'New York',
    state: 'NY',
    intentScore: 'hot',
    intentTopic: 'Corporate Retreat',
    source: 'referral',
    stage: 'booked',
    lastActivity: '2026-03-05T16:00:00Z',
    retreatInterest: 'hr-005',
    value: 36000,
  },
  {
    id: 'lead-007',
    name: 'Priya Desai',
    email: 'priya.d@icloud.com',
    city: 'Seattle',
    state: 'WA',
    intentScore: 'warm',
    intentTopic: 'Yoga Retreat',
    source: 'intent_data',
    stage: 'contacted',
    lastActivity: '2026-03-07T13:20:00Z',
    retreatInterest: 'hr-006',
    value: 4200,
  },
  {
    id: 'lead-008',
    name: 'Ethan Brooks',
    email: 'ethan.brooks@yahoo.com',
    phone: '(773) 555-0891',
    city: 'Chicago',
    state: 'IL',
    intentScore: 'cold',
    intentTopic: 'Island Retreat',
    source: 'campaign',
    stage: 'lost',
    lastActivity: '2026-02-20T10:12:00Z',
    retreatInterest: 'hr-003',
    value: 4500,
  },
  {
    id: 'lead-009',
    name: 'Jessica Thornton',
    email: 'jthornton@live.com',
    city: 'Scottsdale',
    state: 'AZ',
    intentScore: 'hot',
    intentTopic: 'Yoga Retreat',
    source: 'intent_data',
    stage: 'qualified',
    lastActivity: '2026-03-08T20:45:00Z',
    retreatInterest: 'hr-002',
    value: 5600,
  },
  {
    id: 'lead-010',
    name: 'Carlos Vega',
    email: 'cvega@startupgrind.co',
    phone: '(415) 555-0533',
    city: 'San Jose',
    state: 'CA',
    intentScore: 'warm',
    intentTopic: 'Corporate Retreat',
    source: 'website',
    stage: 'new',
    lastActivity: '2026-03-08T08:00:00Z',
    value: 18000,
  },
  {
    id: 'lead-011',
    name: 'Amanda Lawson',
    email: 'amanda.lawson@gmail.com',
    city: 'Nashville',
    state: 'TN',
    intentScore: 'warm',
    intentTopic: 'Spa Retreat',
    source: 'referral',
    stage: 'contacted',
    lastActivity: '2026-03-06T15:30:00Z',
    retreatInterest: 'hr-001',
    value: 3200,
  },
  {
    id: 'lead-012',
    name: 'Tyler Okonkwo',
    email: 'tokonkwo@gmail.com',
    phone: '(503) 555-0412',
    city: 'Portland',
    state: 'OR',
    intentScore: 'cold',
    intentTopic: 'Mountain Retreat',
    source: 'campaign',
    stage: 'new',
    lastActivity: '2026-03-01T12:00:00Z',
    value: 2800,
  },
]

// ---------------------------------------------------------------------------
// Mock Audience Cohorts
// ---------------------------------------------------------------------------

export const MOCK_AUDIENCE_COHORTS: AudienceCohort[] = [
  {
    id: 'cohort-yoga',
    topic: 'Yoga Retreat',
    count: 14320,
    trend: 'up',
    trendPct: 18,
    topStates: [
      { state: 'CA', count: 3210 },
      { state: 'TX', count: 1870 },
      { state: 'NY', count: 1640 },
      { state: 'FL', count: 1380 },
      { state: 'CO', count: 920 },
    ],
    topAgeRanges: [
      { range: '25-34', pct: 32 },
      { range: '35-44', pct: 28 },
      { range: '45-54', pct: 22 },
      { range: '55-64', pct: 12 },
      { range: '18-24', pct: 6 },
    ],
    avgIncome: '$95,000',
    lastUpdated: '2026-03-09T06:00:00Z',
  },
  {
    id: 'cohort-spa',
    topic: 'Spa Retreat',
    count: 8740,
    trend: 'up',
    trendPct: 9,
    topStates: [
      { state: 'CA', count: 2100 },
      { state: 'FL', count: 1540 },
      { state: 'AZ', count: 980 },
      { state: 'NY', count: 870 },
      { state: 'TX', count: 760 },
    ],
    topAgeRanges: [
      { range: '35-44', pct: 30 },
      { range: '45-54', pct: 27 },
      { range: '25-34', pct: 24 },
      { range: '55-64', pct: 14 },
      { range: '65+', pct: 5 },
    ],
    avgIncome: '$112,000',
    lastUpdated: '2026-03-09T06:00:00Z',
  },
  {
    id: 'cohort-corporate',
    topic: 'Corporate Retreat',
    count: 5280,
    trend: 'up',
    trendPct: 24,
    topStates: [
      { state: 'NY', count: 1120 },
      { state: 'CA', count: 980 },
      { state: 'IL', count: 640 },
      { state: 'TX', count: 590 },
      { state: 'GA', count: 410 },
    ],
    topAgeRanges: [
      { range: '35-44', pct: 38 },
      { range: '45-54', pct: 32 },
      { range: '25-34', pct: 18 },
      { range: '55-64', pct: 10 },
      { range: '18-24', pct: 2 },
    ],
    avgIncome: '$145,000',
    lastUpdated: '2026-03-09T06:00:00Z',
  },
  {
    id: 'cohort-mountain',
    topic: 'Mountain Retreat',
    count: 6910,
    trend: 'down',
    trendPct: -5,
    topStates: [
      { state: 'CO', count: 1640 },
      { state: 'NC', count: 890 },
      { state: 'UT', count: 720 },
      { state: 'CA', count: 680 },
      { state: 'WA', count: 540 },
    ],
    topAgeRanges: [
      { range: '25-34', pct: 34 },
      { range: '35-44', pct: 26 },
      { range: '45-54', pct: 20 },
      { range: '18-24', pct: 12 },
      { range: '55-64', pct: 8 },
    ],
    avgIncome: '$88,000',
    lastUpdated: '2026-03-09T06:00:00Z',
  },
  {
    id: 'cohort-island',
    topic: 'Island Retreat',
    count: 10450,
    trend: 'flat',
    trendPct: 1,
    topStates: [
      { state: 'FL', count: 2240 },
      { state: 'CA', count: 1870 },
      { state: 'NY', count: 1310 },
      { state: 'TX', count: 1050 },
      { state: 'HI', count: 690 },
    ],
    topAgeRanges: [
      { range: '35-44', pct: 29 },
      { range: '45-54', pct: 26 },
      { range: '25-34', pct: 23 },
      { range: '55-64', pct: 15 },
      { range: '65+', pct: 7 },
    ],
    avgIncome: '$124,000',
    lastUpdated: '2026-03-09T06:00:00Z',
  },
]

// ---------------------------------------------------------------------------
// Mock Campaigns
// ---------------------------------------------------------------------------

export const MOCK_CAMPAIGNS: Campaign[] = [
  {
    id: 'camp-001',
    name: 'Spring Yoga Seekers — Sedona Push',
    type: 'email',
    status: 'active',
    audienceCohort: 'cohort-yoga',
    retreatId: 'hr-002',
    sent: 4800,
    opened: 2410,
    clicked: 386,
    conversions: 9,
    spend: 240,
    startDate: '2026-03-01',
    endDate: '2026-03-31',
  },
  {
    id: 'camp-002',
    name: 'Corporate Wellness Q2 Prospecting',
    type: 'display',
    status: 'active',
    audienceCohort: 'cohort-corporate',
    retreatId: 'hr-005',
    sent: 52000,
    opened: undefined,
    clicked: 1240,
    conversions: 3,
    spend: 3100,
    startDate: '2026-02-15',
    endDate: '2026-04-15',
  },
  {
    id: 'camp-003',
    name: 'Bali Early Bird — Island Audience',
    type: 'meta',
    status: 'paused',
    audienceCohort: 'cohort-island',
    retreatId: 'hr-003',
    sent: 18500,
    opened: undefined,
    clicked: 720,
    conversions: 2,
    spend: 1850,
    startDate: '2026-02-20',
    endDate: '2026-03-20',
  },
  {
    id: 'camp-004',
    name: 'Website Visitor Retarget — Maui',
    type: 'retargeting',
    status: 'draft',
    audienceCohort: 'cohort-spa',
    retreatId: 'hr-006',
  },
]

// ---------------------------------------------------------------------------
// Mock Dashboard KPIs
// ---------------------------------------------------------------------------

export const MOCK_DASHBOARD_KPIS: DashboardKPIs = {
  totalBookings: 73,
  totalRevenue: 193600,
  activeLeads: 9,
  fillRate: 72,
  avgRating: 4.8,
  monthlyRevenue: [
    { month: 'Oct 2025', revenue: 18400 },
    { month: 'Nov 2025', revenue: 24200 },
    { month: 'Dec 2025', revenue: 31800 },
    { month: 'Jan 2026', revenue: 28600 },
    { month: 'Feb 2026', revenue: 42100 },
    { month: 'Mar 2026', revenue: 48500 },
  ],
  recentActivity: [
    {
      id: 'act-001',
      type: 'lead',
      description: 'New lead from yoga retreat search — David Ramirez (Miami, FL)',
      time: '2026-03-09T07:30:00Z',
    },
    {
      id: 'act-002',
      type: 'campaign',
      description: "Campaign 'Spring Yoga Seekers' reached 2,410 opens",
      time: '2026-03-08T22:00:00Z',
    },
    {
      id: 'act-003',
      type: 'lead',
      description: 'Jessica Thornton moved to Qualified — Sedona retreat interest',
      time: '2026-03-08T20:45:00Z',
    },
    {
      id: 'act-004',
      type: 'booking',
      description: 'Booking confirmed: Tulum Vinyasa Immersion (capacity full)',
      time: '2026-03-07T15:10:00Z',
    },
    {
      id: 'act-005',
      type: 'intent',
      description: 'Corporate retreat intent cohort surged +24% this week',
      time: '2026-03-07T06:00:00Z',
    },
    {
      id: 'act-006',
      type: 'lead',
      description: 'Proposal sent to Sarah Mitchell — Sedona Desert Renewal ($2,800)',
      time: '2026-03-06T14:22:00Z',
    },
    {
      id: 'act-007',
      type: 'booking',
      description: 'Corporate Mindfulness Offsite completed — 30/30, $54,000 revenue',
      time: '2026-03-05T18:00:00Z',
    },
    {
      id: 'act-008',
      type: 'campaign',
      description: "Paused 'Bali Early Bird' campaign — adjusting audience targeting",
      time: '2026-03-04T10:30:00Z',
    },
  ],
}
