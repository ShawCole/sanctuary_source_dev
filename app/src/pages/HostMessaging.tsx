import { useState, useRef, useEffect, useMemo, useCallback } from 'react'

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const colors = {
    primary: '#E07A5F',
    gold: '#F2CC8F',
    success: '#81B29A',
    text: '#222222',
    textSecondary: '#717171',
    border: '#ebebeb',
    surface: '#f7f7f7',
}

const intentColors: Record<string, { bg: string; text: string; label: string }> = {
    hot: { bg: '#fde8e2', text: '#dc2626', label: 'Hot' },
    warm: { bg: '#fef3c7', text: '#d97706', label: 'Warm' },
    cold: { bg: '#dbeafe', text: '#3b82f6', label: 'Cold' },
}

const tagStyles: Record<string, { bg: string; text: string }> = {
    Lead: { bg: '#fde8e2', text: colors.primary },
    Guest: { bg: '#d1fae5', text: '#059669' },
    VIP: { bg: '#fef3c7', text: '#b45309' },
}

type FilterTab = 'all' | 'leads' | 'guests' | 'archived'

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface Contact {
    id: string
    name: string
    email: string
    phone: string
    tags: string[]
    intentScore?: 'hot' | 'warm' | 'cold'
    retreatInterest: string
    currentBooking?: string
}

interface Message {
    id: string
    from: 'host' | 'contact' | 'system'
    text: string
    timestamp: string
}

interface Conversation {
    id: string
    contact: Contact
    messages: Message[]
    lastMessageTime: string
    lastMessagePreview: string
    unread: boolean
    category: 'lead' | 'guest' | 'archived'
    retreatTag: string
}

interface TimelineEvent {
    id: string
    label: string
    time: string
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function formatTime(iso: string): string {
    const now = new Date('2026-03-10T14:00:00Z')
    const d = new Date(iso)
    const diffMs = now.getTime() - d.getTime()
    const diffMin = Math.floor(diffMs / 60000)
    const diffHr = Math.floor(diffMs / 3600000)
    const diffDay = Math.floor(diffMs / 86400000)
    if (diffMin < 1) return 'just now'
    if (diffMin < 60) return `${diffMin}m ago`
    if (diffHr < 24) return `${diffHr}h ago`
    if (diffDay === 1) return 'yesterday'
    if (diffDay < 7) return `${diffDay}d ago`
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function formatMessageTime(iso: string): string {
    const d = new Date(iso)
    return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })
}

function formatDateDivider(iso: string): string {
    const d = new Date(iso)
    const now = new Date('2026-03-10T14:00:00Z')
    const diffDay = Math.floor((now.getTime() - d.getTime()) / 86400000)
    if (diffDay === 0) return 'Today'
    if (diffDay === 1) return 'Yesterday'
    return d.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })
}

function getInitials(name: string): string {
    return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
}

// ---------------------------------------------------------------------------
// Mock Data
// ---------------------------------------------------------------------------

const MOCK_CONVERSATIONS: Conversation[] = [
    {
        id: 'c1',
        contact: { id: 'u1', name: 'Sarah Mitchell', email: 'sarah.m@gmail.com', phone: '+1 (415) 555-0142', tags: ['Lead', 'VIP'], intentScore: 'hot', retreatInterest: 'Bali Sunrise Retreat', currentBooking: undefined },
        messages: [
            { id: 'm1a', from: 'contact', text: 'Hi! I saw your Bali retreat listing and I am very interested. Do you still have spots for the April dates?', timestamp: '2026-03-10T09:12:00Z' },
            { id: 'm1b', from: 'host', text: 'Hi Sarah! Yes, we have 3 spots left for the April 15-22 session. Would you like me to send you the full itinerary?', timestamp: '2026-03-10T09:18:00Z' },
            { id: 'm1c', from: 'contact', text: 'That would be amazing! Also, is there an option for a private room?', timestamp: '2026-03-10T09:25:00Z' },
            { id: 'm1d', from: 'host', text: 'Absolutely! We have two private room options: a garden-view suite at $3,200 and an ocean-view suite at $4,100. Both include all meals and daily yoga sessions.', timestamp: '2026-03-10T09:31:00Z' },
            { id: 'm1e', from: 'contact', text: 'The ocean-view sounds perfect. What is the deposit to hold my spot?', timestamp: '2026-03-10T09:45:00Z' },
            { id: 'm1f', from: 'host', text: 'A $500 deposit secures your spot, and the remainder is due 30 days before the retreat. I can send you the booking link right now if you are ready!', timestamp: '2026-03-10T09:52:00Z' },
            { id: 'm1g', from: 'contact', text: 'Yes please, send it over! I am so excited.', timestamp: '2026-03-10T10:01:00Z' },
        ],
        lastMessageTime: '2026-03-10T10:01:00Z',
        lastMessagePreview: 'Yes please, send it over! I am so excited.',
        unread: true,
        category: 'lead',
        retreatTag: 'Bali Sunrise',
    },
    {
        id: 'c2',
        contact: { id: 'u2', name: 'James Chen', email: 'james.chen@outlook.com', phone: '+1 (212) 555-0198', tags: ['Guest'], intentScore: undefined, retreatInterest: 'Sedona Mindfulness', currentBooking: 'Sedona Mindfulness - Mar 20' },
        messages: [
            { id: 'm2a', from: 'system', text: 'James Chen booked Sedona Mindfulness Retreat (Mar 20-27)', timestamp: '2026-03-05T14:00:00Z' },
            { id: 'm2b', from: 'host', text: 'Welcome aboard, James! We are thrilled to have you joining the Sedona retreat. I will send the pre-arrival guide this week.', timestamp: '2026-03-05T15:30:00Z' },
            { id: 'm2c', from: 'contact', text: 'Thank you! Quick question - should I bring my own yoga mat or are they provided?', timestamp: '2026-03-06T10:15:00Z' },
            { id: 'm2d', from: 'host', text: 'We provide premium mats, blocks, and straps. Just bring comfortable clothes and an open mind!', timestamp: '2026-03-06T11:00:00Z' },
            { id: 'm2e', from: 'contact', text: 'Perfect. Also, I have a mild nut allergy - will the kitchen be able to accommodate?', timestamp: '2026-03-07T09:20:00Z' },
            { id: 'm2f', from: 'host', text: 'Absolutely. Our chef prepares all meals on-site and we accommodate all dietary needs. I have noted the nut allergy on your profile.', timestamp: '2026-03-07T09:45:00Z' },
        ],
        lastMessageTime: '2026-03-07T09:45:00Z',
        lastMessagePreview: 'Absolutely. Our chef prepares all meals on-site and we accommodate all dietary needs.',
        unread: false,
        category: 'guest',
        retreatTag: 'Sedona Mindfulness',
    },
    {
        id: 'c3',
        contact: { id: 'u3', name: 'Priya Sharma', email: 'priya.s@yahoo.com', phone: '+1 (310) 555-0276', tags: ['Lead'], intentScore: 'warm', retreatInterest: 'Costa Rica Jungle Reset', currentBooking: undefined },
        messages: [
            { id: 'm3a', from: 'contact', text: 'I have been looking at your Costa Rica retreat. Can you tell me more about the plant medicine ceremony?', timestamp: '2026-03-09T16:30:00Z' },
            { id: 'm3b', from: 'host', text: 'Hi Priya! The ceremony is led by a local indigenous healer with over 20 years of experience. It is held on day 4 and is completely optional.', timestamp: '2026-03-09T17:00:00Z' },
            { id: 'm3c', from: 'contact', text: 'Is there a medical screening process?', timestamp: '2026-03-09T17:15:00Z' },
            { id: 'm3d', from: 'host', text: 'Yes, all participants complete a confidential health questionnaire. Our on-site nurse reviews each one and we have a 1-on-1 call before the retreat.', timestamp: '2026-03-09T17:30:00Z' },
            { id: 'm3e', from: 'contact', text: 'That sounds very thorough. I need to check my work schedule and will get back to you this week.', timestamp: '2026-03-09T18:00:00Z' },
            { id: 'm3f', from: 'host', text: 'Take your time! Just know we only have 6 spots left and they tend to fill quickly in spring.', timestamp: '2026-03-09T18:15:00Z' },
        ],
        lastMessageTime: '2026-03-09T18:15:00Z',
        lastMessagePreview: 'Take your time! Just know we only have 6 spots left.',
        unread: false,
        category: 'lead',
        retreatTag: 'Costa Rica Reset',
    },
    {
        id: 'c4',
        contact: { id: 'u4', name: 'David Brooks', email: 'david.b@protonmail.com', phone: '+1 (503) 555-0331', tags: ['Lead'], intentScore: 'cold', retreatInterest: 'Tulum Sound Healing', currentBooking: undefined },
        messages: [
            { id: 'm4a', from: 'contact', text: 'What is the price range for the Tulum retreat?', timestamp: '2026-03-08T11:00:00Z' },
            { id: 'm4b', from: 'host', text: 'The Tulum Sound Healing retreat starts at $2,400 for shared accommodations and $3,600 for a private palapa. That includes all ceremonies, meals, and excursions.', timestamp: '2026-03-08T12:30:00Z' },
            { id: 'm4c', from: 'contact', text: 'I will think about it.', timestamp: '2026-03-08T14:00:00Z' },
            { id: 'm4d', from: 'host', text: 'No rush at all! Feel free to reach out anytime with questions. We also offer a payment plan if that helps.', timestamp: '2026-03-08T14:15:00Z' },
            { id: 'm4e', from: 'contact', text: 'Good to know, thanks.', timestamp: '2026-03-08T15:00:00Z' },
            { id: 'm4f', from: 'host', text: 'You are welcome, David. Hope to see you in Tulum!', timestamp: '2026-03-08T15:10:00Z' },
        ],
        lastMessageTime: '2026-03-08T15:10:00Z',
        lastMessagePreview: 'You are welcome, David. Hope to see you in Tulum!',
        unread: false,
        category: 'lead',
        retreatTag: 'Tulum Sound Healing',
    },
    {
        id: 'c5',
        contact: { id: 'u5', name: 'Maria Gonzalez', email: 'maria.g@icloud.com', phone: '+1 (786) 555-0419', tags: ['Guest', 'VIP'], intentScore: undefined, retreatInterest: 'Bali Sunrise Retreat', currentBooking: 'Bali Sunrise - Apr 15' },
        messages: [
            { id: 'm5a', from: 'system', text: 'Maria Gonzalez booked Bali Sunrise Retreat (Apr 15-22)', timestamp: '2026-02-28T10:00:00Z' },
            { id: 'm5b', from: 'host', text: 'Maria! So glad you are joining us in Bali again this year. Your ocean-view suite is confirmed.', timestamp: '2026-02-28T11:00:00Z' },
            { id: 'm5c', from: 'contact', text: 'Cannot wait! This will be my third year. Quick request - can I arrive a day early?', timestamp: '2026-03-01T08:00:00Z' },
            { id: 'm5d', from: 'host', text: 'Of course! I will arrange early check-in for April 14th. Same room rate applies for the extra night.', timestamp: '2026-03-01T09:30:00Z' },
            { id: 'm5e', from: 'contact', text: 'Perfect, thank you so much!', timestamp: '2026-03-01T10:00:00Z' },
            { id: 'm5f', from: 'system', text: 'Lead converted to booking', timestamp: '2026-02-28T10:00:00Z' },
        ],
        lastMessageTime: '2026-03-01T10:00:00Z',
        lastMessagePreview: 'Perfect, thank you so much!',
        unread: false,
        category: 'guest',
        retreatTag: 'Bali Sunrise',
    },
    {
        id: 'c6',
        contact: { id: 'u6', name: 'Alex Rivera', email: 'alex.r@gmail.com', phone: '+1 (512) 555-0587', tags: ['Lead'], intentScore: 'hot', retreatInterest: 'Sedona Mindfulness', currentBooking: undefined },
        messages: [
            { id: 'm6a', from: 'contact', text: 'I just attended your free breathwork webinar and it was incredible. I want to book the full Sedona experience.', timestamp: '2026-03-10T11:00:00Z' },
            { id: 'm6b', from: 'host', text: 'Thank you Alex! The webinar was just a taste of what we offer. The March 20 session has 4 spots left. Want me to hold one for you?', timestamp: '2026-03-10T11:30:00Z' },
            { id: 'm6c', from: 'contact', text: 'Yes! Hold one for me. I am transferring my deposit today.', timestamp: '2026-03-10T11:45:00Z' },
            { id: 'm6d', from: 'host', text: 'Amazing! I will send the booking confirmation as soon as the deposit clears. Welcome to the Sedona tribe!', timestamp: '2026-03-10T12:00:00Z' },
            { id: 'm6e', from: 'contact', text: 'Sent! Check your Stripe.', timestamp: '2026-03-10T12:30:00Z' },
            { id: 'm6f', from: 'host', text: 'Received! Sending your confirmation and pre-arrival packet now.', timestamp: '2026-03-10T12:45:00Z' },
            { id: 'm6g', from: 'system', text: 'Payment received: $500 deposit', timestamp: '2026-03-10T12:30:00Z' },
        ],
        lastMessageTime: '2026-03-10T12:45:00Z',
        lastMessagePreview: 'Received! Sending your confirmation and pre-arrival packet now.',
        unread: true,
        category: 'lead',
        retreatTag: 'Sedona Mindfulness',
    },
    {
        id: 'c7',
        contact: { id: 'u7', name: 'Emily Watson', email: 'emily.w@hotmail.com', phone: '+1 (303) 555-0621', tags: ['Guest'], intentScore: undefined, retreatInterest: 'Costa Rica Jungle Reset', currentBooking: 'Costa Rica Reset - May 5' },
        messages: [
            { id: 'm7a', from: 'system', text: 'Emily Watson booked Costa Rica Jungle Reset (May 5-12)', timestamp: '2026-03-02T09:00:00Z' },
            { id: 'm7b', from: 'contact', text: 'Hi! Just booked! Do I need any vaccinations for Costa Rica?', timestamp: '2026-03-02T10:30:00Z' },
            { id: 'm7c', from: 'host', text: 'Hi Emily! No mandatory vaccinations, but we recommend checking the CDC website for the latest travel advisories. We also suggest bringing insect repellent.', timestamp: '2026-03-02T12:00:00Z' },
            { id: 'm7d', from: 'contact', text: 'Great, thanks for the tips!', timestamp: '2026-03-02T13:15:00Z' },
            { id: 'm7e', from: 'host', text: 'Anytime! The full packing list will be in your pre-arrival email next month.', timestamp: '2026-03-02T13:30:00Z' },
            { id: 'm7f', from: 'contact', text: 'Looking forward to it!', timestamp: '2026-03-02T14:00:00Z' },
        ],
        lastMessageTime: '2026-03-02T14:00:00Z',
        lastMessagePreview: 'Looking forward to it!',
        unread: false,
        category: 'guest',
        retreatTag: 'Costa Rica Reset',
    },
    {
        id: 'c8',
        contact: { id: 'u8', name: 'Tom Nakamura', email: 'tom.n@work.co', phone: '+1 (206) 555-0733', tags: ['Lead'], intentScore: 'warm', retreatInterest: 'Tulum Sound Healing', currentBooking: undefined },
        messages: [
            { id: 'm8a', from: 'contact', text: 'My partner and I are interested in the Tulum retreat. Is it couples-friendly?', timestamp: '2026-03-09T14:00:00Z' },
            { id: 'm8b', from: 'host', text: 'Hi Tom! Absolutely, we have several couples joining this session. We offer shared king suites and couples sound bath sessions.', timestamp: '2026-03-09T14:30:00Z' },
            { id: 'm8c', from: 'contact', text: 'That sounds ideal. What are the couple rate options?', timestamp: '2026-03-09T15:00:00Z' },
            { id: 'm8d', from: 'host', text: 'Couples get 15% off the per-person rate when booking a shared suite. That brings it to $4,080 total for both of you, all-inclusive.', timestamp: '2026-03-09T15:20:00Z' },
            { id: 'm8e', from: 'contact', text: 'We will discuss tonight and get back to you tomorrow.', timestamp: '2026-03-09T15:45:00Z' },
            { id: 'm8f', from: 'host', text: 'Sounds great! No pressure at all. Let me know if you have any other questions.', timestamp: '2026-03-09T16:00:00Z' },
        ],
        lastMessageTime: '2026-03-09T16:00:00Z',
        lastMessagePreview: 'Sounds great! No pressure at all.',
        unread: true,
        category: 'lead',
        retreatTag: 'Tulum Sound Healing',
    },
    {
        id: 'c9',
        contact: { id: 'u9', name: 'Lisa Park', email: 'lisa.park@gmail.com', phone: '+1 (404) 555-0855', tags: ['Lead'], intentScore: 'cold', retreatInterest: 'Bali Sunrise Retreat', currentBooking: undefined },
        messages: [
            { id: 'm9a', from: 'contact', text: 'Do you have any retreats in Europe?', timestamp: '2026-03-06T10:00:00Z' },
            { id: 'm9b', from: 'host', text: 'Hi Lisa! Not currently, but we are planning a Tuscany retreat for fall 2026. Would you like to be on the early access list?', timestamp: '2026-03-06T11:30:00Z' },
            { id: 'm9c', from: 'contact', text: 'Yes, add me please! I will keep an eye out.', timestamp: '2026-03-06T12:00:00Z' },
            { id: 'm9d', from: 'host', text: 'Done! You will be the first to know when we announce dates and pricing.', timestamp: '2026-03-06T12:15:00Z' },
            { id: 'm9e', from: 'contact', text: 'Thanks!', timestamp: '2026-03-06T12:30:00Z' },
            { id: 'm9f', from: 'host', text: 'In the meantime, our Bali retreat has a similar vibe if you are interested. Happy to share details!', timestamp: '2026-03-06T13:00:00Z' },
        ],
        lastMessageTime: '2026-03-06T13:00:00Z',
        lastMessagePreview: 'In the meantime, our Bali retreat has a similar vibe...',
        unread: false,
        category: 'lead',
        retreatTag: 'Bali Sunrise',
    },
    {
        id: 'c10',
        contact: { id: 'u10', name: 'Rachel Foster', email: 'rachel.f@aol.com', phone: '+1 (617) 555-0944', tags: ['Guest'], intentScore: undefined, retreatInterest: 'Sedona Mindfulness', currentBooking: 'Sedona Mindfulness - Jan 15 (completed)' },
        messages: [
            { id: 'm10a', from: 'contact', text: 'Just wanted to say thank you again for the most incredible week of my life. The sunrise meditation on day 3 changed something in me.', timestamp: '2026-02-01T08:00:00Z' },
            { id: 'm10b', from: 'host', text: 'Rachel, your message made my whole day. That sunrise session was special for all of us. You brought such beautiful energy to the group.', timestamp: '2026-02-01T10:00:00Z' },
            { id: 'm10c', from: 'contact', text: 'I am already thinking about my next retreat. Do you have anything in spring?', timestamp: '2026-02-15T09:00:00Z' },
            { id: 'm10d', from: 'host', text: 'We would love to have you back! The March Sedona session is filling up, or there is the Bali retreat in April. Alumni get a 10% loyalty discount.', timestamp: '2026-02-15T11:00:00Z' },
            { id: 'm10e', from: 'contact', text: 'Bali sounds dreamy. Send me the details when you can!', timestamp: '2026-02-15T12:00:00Z' },
            { id: 'm10f', from: 'host', text: 'Sending the Bali brochure to your email now. Check your inbox!', timestamp: '2026-02-15T12:30:00Z' },
        ],
        lastMessageTime: '2026-02-15T12:30:00Z',
        lastMessagePreview: 'Sending the Bali brochure to your email now.',
        unread: false,
        category: 'guest',
        retreatTag: 'Sedona Mindfulness',
    },
    {
        id: 'c11',
        contact: { id: 'u11', name: 'Kevin Wright', email: 'kevin.w@live.com', phone: '+1 (312) 555-1012', tags: ['Lead'], intentScore: 'warm', retreatInterest: 'Costa Rica Jungle Reset', currentBooking: undefined },
        messages: [
            { id: 'm11a', from: 'contact', text: 'Is Wi-Fi available at the Costa Rica retreat? I might need to check emails occasionally.', timestamp: '2026-03-10T08:00:00Z' },
            { id: 'm11b', from: 'host', text: 'Hi Kevin! There is Wi-Fi in the common areas, but we encourage a digital detox. Most guests find they do not miss it after day 2!', timestamp: '2026-03-10T08:30:00Z' },
            { id: 'm11c', from: 'contact', text: 'Ha, I bet. What about the food situation? I am vegan.', timestamp: '2026-03-10T09:00:00Z' },
            { id: 'm11d', from: 'host', text: 'Our kitchen is primarily plant-based! About 80% of our menu is vegan by default, and our chef creates incredible dishes with local produce.', timestamp: '2026-03-10T09:15:00Z' },
            { id: 'm11e', from: 'contact', text: 'That is exactly what I wanted to hear. Sending this to my friend who might want to join too.', timestamp: '2026-03-10T09:30:00Z' },
            { id: 'm11f', from: 'host', text: 'Wonderful! We offer a referral discount — $200 off each when you book together. Just mention it when you are ready.', timestamp: '2026-03-10T09:45:00Z' },
        ],
        lastMessageTime: '2026-03-10T09:45:00Z',
        lastMessagePreview: 'We offer a referral discount — $200 off each when you book together.',
        unread: true,
        category: 'lead',
        retreatTag: 'Costa Rica Reset',
    },
    {
        id: 'c12',
        contact: { id: 'u12', name: 'Nina Petrov', email: 'nina.p@yahoo.com', phone: '+1 (202) 555-1188', tags: ['Lead'], intentScore: undefined, retreatInterest: 'Tulum Sound Healing', currentBooking: undefined },
        messages: [
            { id: 'm12a', from: 'host', text: 'Hi Nina, following up on our call last week. Have you had a chance to review the Tulum itinerary?', timestamp: '2026-02-20T10:00:00Z' },
            { id: 'm12b', from: 'contact', text: 'I did! It looks great but I have decided to postpone until the fall. Life got busy.', timestamp: '2026-02-22T14:00:00Z' },
            { id: 'm12c', from: 'host', text: 'Totally understand. I will keep you on our list and reach out when we announce fall dates. Take care, Nina!', timestamp: '2026-02-22T15:00:00Z' },
            { id: 'm12d', from: 'contact', text: 'Thank you for being so understanding. I will definitely come back to this.', timestamp: '2026-02-22T15:30:00Z' },
            { id: 'm12e', from: 'host', text: 'We will be here whenever you are ready. Wishing you all the best!', timestamp: '2026-02-22T16:00:00Z' },
            { id: 'm12f', from: 'system', text: 'Conversation archived', timestamp: '2026-02-23T09:00:00Z' },
        ],
        lastMessageTime: '2026-02-23T09:00:00Z',
        lastMessagePreview: 'We will be here whenever you are ready.',
        unread: false,
        category: 'archived',
        retreatTag: 'Tulum Sound Healing',
    },
]

const MOCK_TIMELINES: Record<string, TimelineEvent[]> = {
    u1: [
        { id: 't1', label: 'Viewed Bali retreat listing', time: '2026-03-09T08:00:00Z' },
        { id: 't2', label: 'Submitted inquiry form', time: '2026-03-10T09:00:00Z' },
        { id: 't3', label: 'Opened pricing email', time: '2026-03-10T09:10:00Z' },
        { id: 't4', label: 'Started conversation', time: '2026-03-10T09:12:00Z' },
    ],
    u2: [
        { id: 't1', label: 'Booked Sedona retreat', time: '2026-03-05T14:00:00Z' },
        { id: 't2', label: 'Completed health form', time: '2026-03-06T10:00:00Z' },
        { id: 't3', label: 'Dietary note added', time: '2026-03-07T09:45:00Z' },
    ],
    u6: [
        { id: 't1', label: 'Attended breathwork webinar', time: '2026-03-10T10:00:00Z' },
        { id: 't2', label: 'Clicked booking link', time: '2026-03-10T11:00:00Z' },
        { id: 't3', label: 'Deposit received ($500)', time: '2026-03-10T12:30:00Z' },
    ],
}

// ---------------------------------------------------------------------------
// Avatar Gradients
// ---------------------------------------------------------------------------

const AVATAR_GRADIENTS = [
    'linear-gradient(135deg, #E07A5F, #F2CC8F)',
    'linear-gradient(135deg, #81B29A, #3D405B)',
    'linear-gradient(135deg, #F2CC8F, #E07A5F)',
    'linear-gradient(135deg, #3b82f6, #818cf8)',
    'linear-gradient(135deg, #E07A5F, #81B29A)',
    'linear-gradient(135deg, #d97706, #F2CC8F)',
]

function getAvatarGradient(name: string): string {
    let hash = 0
    for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash)
    return AVATAR_GRADIENTS[Math.abs(hash) % AVATAR_GRADIENTS.length]
}

// ---------------------------------------------------------------------------
// Sub-Components
// ---------------------------------------------------------------------------

function AvatarCircle({ name, size = 40 }: { name: string; size?: number }) {
    return (
        <div style={{
            width: size,
            height: size,
            minWidth: size,
            borderRadius: '50%',
            background: getAvatarGradient(name),
            display: 'grid',
            placeItems: 'center',
            fontSize: size * 0.35,
            fontWeight: 600,
            color: '#fff',
            flexShrink: 0,
        }}>
            {getInitials(name)}
        </div>
    )
}

function ConversationListItem({
    conversation,
    isActive,
    onClick,
}: {
    conversation: Conversation
    isActive: boolean
    onClick: () => void
}) {
    const [hovered, setHovered] = useState(false)
    return (
        <div
            onClick={onClick}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 12,
                padding: '14px 16px',
                cursor: 'pointer',
                background: isActive ? 'rgba(224, 122, 95, 0.08)' : hovered ? 'rgba(0,0,0,0.02)' : 'transparent',
                borderLeft: isActive ? `3px solid ${colors.primary}` : '3px solid transparent',
                borderBottom: `1px solid ${colors.border}`,
                transition: 'background 0.15s',
            }}
        >
            <div style={{ position: 'relative' }}>
                <AvatarCircle name={conversation.contact.name} size={42} />
                {conversation.unread && (
                    <div style={{
                        position: 'absolute',
                        top: 0,
                        right: 0,
                        width: 10,
                        height: 10,
                        borderRadius: '50%',
                        background: colors.primary,
                        border: '2px solid #fff',
                    }} />
                )}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 }}>
                    <span style={{
                        fontSize: 14,
                        fontWeight: conversation.unread ? 700 : 500,
                        color: colors.text,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                    }}>
                        {conversation.contact.name}
                    </span>
                    <span style={{ fontSize: 11, color: colors.textSecondary, whiteSpace: 'nowrap', marginLeft: 8 }}>
                        {formatTime(conversation.lastMessageTime)}
                    </span>
                </div>
                <div style={{
                    fontSize: 13,
                    color: conversation.unread ? colors.text : colors.textSecondary,
                    fontWeight: conversation.unread ? 500 : 400,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    marginBottom: 4,
                }}>
                    {conversation.lastMessagePreview}
                </div>
                <span style={{
                    fontSize: 10,
                    fontWeight: 600,
                    padding: '2px 7px',
                    borderRadius: 99,
                    background: 'rgba(224, 122, 95, 0.1)',
                    color: colors.primary,
                    textTransform: 'uppercase',
                    letterSpacing: '0.3px',
                }}>
                    {conversation.retreatTag}
                </span>
            </div>
        </div>
    )
}

function MessageBubble({ message }: { message: Message }) {
    if (message.from === 'system') {
        return (
            <div style={{
                textAlign: 'center',
                padding: '8px 0',
            }}>
                <span style={{
                    fontSize: 12,
                    color: colors.textSecondary,
                    background: colors.surface,
                    padding: '4px 14px',
                    borderRadius: 99,
                    fontStyle: 'italic',
                }}>
                    {message.text}
                </span>
            </div>
        )
    }

    const isHost = message.from === 'host'
    return (
        <div style={{
            display: 'flex',
            justifyContent: isHost ? 'flex-end' : 'flex-start',
            marginBottom: 4,
        }}>
            <div style={{
                maxWidth: '70%',
                padding: '10px 16px',
                borderRadius: isHost ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                background: isHost ? colors.primary : colors.surface,
                color: isHost ? '#fff' : colors.text,
                fontSize: 14,
                lineHeight: 1.5,
                border: isHost ? 'none' : `1px solid ${colors.border}`,
            }}>
                <div>{message.text}</div>
                <div style={{
                    fontSize: 11,
                    color: isHost ? 'rgba(255,255,255,0.7)' : colors.textSecondary,
                    marginTop: 4,
                    textAlign: 'right',
                }}>
                    {formatMessageTime(message.timestamp)}
                </div>
            </div>
        </div>
    )
}

function ContactTag({ label }: { label: string }) {
    const style = tagStyles[label] || { bg: colors.surface, text: colors.textSecondary }
    return (
        <span style={{
            fontSize: 11,
            fontWeight: 600,
            padding: '3px 10px',
            borderRadius: 99,
            background: style.bg,
            color: style.text,
        }}>
            {label}
        </span>
    )
}

// ---------------------------------------------------------------------------
// Main Component
// ---------------------------------------------------------------------------

export default function HostMessaging() {
    const [conversations, setConversations] = useState<Conversation[]>(MOCK_CONVERSATIONS)
    const [activeId, setActiveId] = useState<string>('c1')
    const [filterTab, setFilterTab] = useState<FilterTab>('all')
    const [searchQuery, setSearchQuery] = useState('')
    const [messageInput, setMessageInput] = useState('')
    const [rightPanelOpen, setRightPanelOpen] = useState(true)
    const [composeMode, setComposeMode] = useState(false)
    const messagesEndRef = useRef<HTMLDivElement>(null)

    const activeConversation = useMemo(
        () => conversations.find(c => c.id === activeId) || conversations[0],
        [conversations, activeId],
    )

    const filteredConversations = useMemo(() => {
        let list = conversations
        if (filterTab === 'leads') list = list.filter(c => c.category === 'lead')
        else if (filterTab === 'guests') list = list.filter(c => c.category === 'guest')
        else if (filterTab === 'archived') list = list.filter(c => c.category === 'archived')
        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase()
            list = list.filter(c =>
                c.contact.name.toLowerCase().includes(q) ||
                c.retreatTag.toLowerCase().includes(q) ||
                c.lastMessagePreview.toLowerCase().includes(q)
            )
        }
        return list.sort((a, b) => new Date(b.lastMessageTime).getTime() - new Date(a.lastMessageTime).getTime())
    }, [conversations, filterTab, searchQuery])

    const timeline = MOCK_TIMELINES[activeConversation.contact.id] || [
        { id: 'default1', label: 'Conversation started', time: activeConversation.messages[0]?.timestamp || '' },
        { id: 'default2', label: 'Last activity', time: activeConversation.lastMessageTime },
    ]

    const scrollToBottom = useCallback(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [])

    useEffect(() => {
        scrollToBottom()
    }, [activeId, scrollToBottom])

    const handleSendMessage = useCallback(() => {
        const text = messageInput.trim()
        if (!text) return
        const newMsg: Message = {
            id: `msg-${Date.now()}`,
            from: 'host',
            text,
            timestamp: new Date().toISOString(),
        }
        setConversations(prev => prev.map(c => {
            if (c.id !== activeId) return c
            return {
                ...c,
                messages: [...c.messages, newMsg],
                lastMessageTime: newMsg.timestamp,
                lastMessagePreview: text.length > 60 ? text.slice(0, 60) + '...' : text,
            }
        }))
        setMessageInput('')
        setTimeout(scrollToBottom, 50)
    }, [messageInput, activeId, scrollToBottom])

    const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            handleSendMessage()
        }
    }, [handleSendMessage])

    const handleSelectConversation = useCallback((id: string) => {
        setActiveId(id)
        setComposeMode(false)
        setConversations(prev => prev.map(c =>
            c.id === id ? { ...c, unread: false } : c
        ))
    }, [])

    const unreadCount = useMemo(() => conversations.filter(c => c.unread).length, [conversations])

    const filterTabs: { key: FilterTab; label: string }[] = [
        { key: 'all', label: 'All' },
        { key: 'leads', label: 'Leads' },
        { key: 'guests', label: 'Guests' },
        { key: 'archived', label: 'Archived' },
    ]

    // Group messages by date for dividers
    const groupedMessages = useMemo(() => {
        const msgs = activeConversation.messages
        const groups: { date: string; messages: Message[] }[] = []
        let currentDate = ''
        for (const msg of msgs) {
            const d = new Date(msg.timestamp).toDateString()
            if (d !== currentDate) {
                currentDate = d
                groups.push({ date: msg.timestamp, messages: [msg] })
            } else {
                groups[groups.length - 1].messages.push(msg)
            }
        }
        return groups
    }, [activeConversation])

    return (
        <div style={{
            display: 'flex',
            height: 'calc(100vh - 56px)',
            overflow: 'hidden',
            margin: -32,
            background: '#fff',
        }}>
            {/* ========== LEFT COLUMN — Conversation List ========== */}
            <div style={{
                width: 280,
                minWidth: 280,
                borderRight: `1px solid ${colors.border}`,
                display: 'flex',
                flexDirection: 'column',
                background: '#fff',
            }}>
                {/* Header */}
                <div style={{
                    padding: '16px 16px 12px',
                    borderBottom: `1px solid ${colors.border}`,
                }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                        <div style={{ fontSize: 18, fontWeight: 700, color: colors.text }}>
                            Messages
                            {unreadCount > 0 && (
                                <span style={{
                                    fontSize: 11,
                                    fontWeight: 600,
                                    background: colors.primary,
                                    color: '#fff',
                                    padding: '2px 7px',
                                    borderRadius: 99,
                                    marginLeft: 8,
                                    verticalAlign: 'middle',
                                }}>
                                    {unreadCount}
                                </span>
                            )}
                        </div>
                        <button
                            onClick={() => setComposeMode(true)}
                            style={{
                                background: colors.primary,
                                color: '#fff',
                                border: 'none',
                                borderRadius: 8,
                                padding: '6px 12px',
                                fontSize: 12,
                                fontWeight: 600,
                                cursor: 'pointer',
                                transition: 'all 0.2s ease',
                            }}
                        >
                            + Compose
                        </button>
                    </div>

                    {/* Search */}
                    <input
                        type="text"
                        placeholder="Search conversations..."
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        style={{
                            width: '100%',
                            padding: '8px 12px',
                            borderRadius: 8,
                            border: `1px solid ${colors.border}`,
                            fontSize: 13,
                            color: colors.text,
                            outline: 'none',
                            background: colors.surface,
                            boxSizing: 'border-box',
                        }}
                    />

                    {/* Filter Tabs */}
                    <div style={{ display: 'flex', gap: 4, marginTop: 10 }}>
                        {filterTabs.map(tab => {
                            const isActive = tab.key === filterTab
                            return (
                                <button
                                    key={tab.key}
                                    onClick={() => setFilterTab(tab.key)}
                                    style={{
                                        flex: 1,
                                        padding: '5px 0',
                                        borderRadius: 6,
                                        border: 'none',
                                        background: isActive ? colors.primary : 'transparent',
                                        color: isActive ? '#fff' : colors.textSecondary,
                                        fontSize: 12,
                                        fontWeight: isActive ? 600 : 400,
                                        cursor: 'pointer',
                                        transition: 'all 0.2s ease',
                                    }}
                                >
                                    {tab.label}
                                </button>
                            )
                        })}
                    </div>
                </div>

                {/* Conversation List */}
                <div style={{ flex: 1, overflowY: 'auto' }}>
                    {filteredConversations.length === 0 ? (
                        <div style={{ padding: 24, textAlign: 'center', color: colors.textSecondary, fontSize: 13 }}>
                            No conversations found
                        </div>
                    ) : (
                        filteredConversations.map(c => (
                            <ConversationListItem
                                key={c.id}
                                conversation={c}
                                isActive={c.id === activeId && !composeMode}
                                onClick={() => handleSelectConversation(c.id)}
                            />
                        ))
                    )}
                </div>
            </div>

            {/* ========== CENTER COLUMN — Message Thread ========== */}
            <div style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                minWidth: 0,
            }}>
                {composeMode ? (
                    /* Compose New Message */
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                        <div style={{
                            padding: '16px 24px',
                            borderBottom: `1px solid ${colors.border}`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                        }}>
                            <div style={{ fontSize: 16, fontWeight: 600, color: colors.text }}>New Message</div>
                            <button
                                onClick={() => setComposeMode(false)}
                                style={{
                                    background: 'transparent',
                                    border: `1px solid ${colors.border}`,
                                    borderRadius: 6,
                                    padding: '6px 14px',
                                    fontSize: 12,
                                    color: colors.textSecondary,
                                    cursor: 'pointer',
                                }}
                            >
                                Cancel
                            </button>
                        </div>
                        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <div style={{ textAlign: 'center', color: colors.textSecondary }}>
                                <div style={{ fontSize: 48, marginBottom: 12, opacity: 0.3 }}>&#9993;</div>
                                <div style={{ fontSize: 16, fontWeight: 500, marginBottom: 4 }}>Start a new conversation</div>
                                <div style={{ fontSize: 13 }}>Search for a lead or guest to begin messaging</div>
                                <input
                                    type="text"
                                    placeholder="Search contacts..."
                                    style={{
                                        marginTop: 16,
                                        padding: '10px 16px',
                                        borderRadius: 8,
                                        border: `1px solid ${colors.border}`,
                                        fontSize: 14,
                                        width: 280,
                                        outline: 'none',
                                        textAlign: 'center',
                                    }}
                                />
                            </div>
                        </div>
                    </div>
                ) : (
                    <>
                        {/* Thread Header */}
                        <div style={{
                            padding: '12px 24px',
                            borderBottom: `1px solid ${colors.border}`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            background: '#fff',
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                <AvatarCircle name={activeConversation.contact.name} size={36} />
                                <div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                        <span style={{ fontSize: 15, fontWeight: 600, color: colors.text }}>
                                            {activeConversation.contact.name}
                                        </span>
                                        <span style={{
                                            fontSize: 10,
                                            fontWeight: 600,
                                            padding: '2px 7px',
                                            borderRadius: 99,
                                            background: 'rgba(224, 122, 95, 0.1)',
                                            color: colors.primary,
                                            textTransform: 'uppercase',
                                        }}>
                                            {activeConversation.retreatTag}
                                        </span>
                                    </div>
                                    <div style={{ fontSize: 12, color: colors.textSecondary }}>
                                        {activeConversation.contact.email}
                                    </div>
                                </div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <button
                                    style={{
                                        background: 'transparent',
                                        border: `1px solid ${colors.border}`,
                                        borderRadius: 6,
                                        padding: '6px 14px',
                                        fontSize: 12,
                                        fontWeight: 500,
                                        color: colors.primary,
                                        cursor: 'pointer',
                                        transition: 'all 0.2s ease',
                                    }}
                                >
                                    View Profile
                                </button>
                                <button
                                    onClick={() => setRightPanelOpen(prev => !prev)}
                                    style={{
                                        background: rightPanelOpen ? colors.surface : 'transparent',
                                        border: `1px solid ${colors.border}`,
                                        borderRadius: 6,
                                        padding: '6px 10px',
                                        fontSize: 14,
                                        cursor: 'pointer',
                                        color: colors.textSecondary,
                                        transition: 'all 0.2s ease',
                                        lineHeight: 1,
                                    }}
                                    title={rightPanelOpen ? 'Hide contact details' : 'Show contact details'}
                                >
                                    &#9432;
                                </button>
                            </div>
                        </div>

                        {/* Message Area */}
                        <div style={{
                            flex: 1,
                            overflowY: 'auto',
                            padding: '20px 24px',
                            background: '#fafafa',
                        }}>
                            {groupedMessages.map((group, gi) => (
                                <div key={gi}>
                                    {/* Date divider */}
                                    <div style={{
                                        textAlign: 'center',
                                        padding: '12px 0',
                                    }}>
                                        <span style={{
                                            fontSize: 11,
                                            fontWeight: 600,
                                            color: colors.textSecondary,
                                            background: '#fff',
                                            padding: '4px 14px',
                                            borderRadius: 99,
                                            border: `1px solid ${colors.border}`,
                                        }}>
                                            {formatDateDivider(group.date)}
                                        </span>
                                    </div>
                                    {group.messages.map(msg => (
                                        <MessageBubble key={msg.id} message={msg} />
                                    ))}
                                </div>
                            ))}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input Area */}
                        <div style={{
                            padding: '12px 24px 16px',
                            borderTop: `1px solid ${colors.border}`,
                            background: '#fff',
                        }}>
                            <div style={{
                                display: 'flex',
                                alignItems: 'flex-end',
                                gap: 10,
                                background: colors.surface,
                                borderRadius: 12,
                                border: `1px solid ${colors.border}`,
                                padding: '4px 4px 4px 16px',
                            }}>
                                <textarea
                                    value={messageInput}
                                    onChange={e => setMessageInput(e.target.value)}
                                    onKeyDown={handleKeyDown}
                                    placeholder="Type a message..."
                                    rows={1}
                                    style={{
                                        flex: 1,
                                        border: 'none',
                                        outline: 'none',
                                        resize: 'none',
                                        fontSize: 14,
                                        color: colors.text,
                                        background: 'transparent',
                                        padding: '8px 0',
                                        lineHeight: 1.4,
                                        maxHeight: 120,
                                        fontFamily: 'inherit',
                                    }}
                                />
                                <button
                                    onClick={handleSendMessage}
                                    disabled={!messageInput.trim()}
                                    style={{
                                        background: messageInput.trim() ? colors.primary : colors.border,
                                        color: messageInput.trim() ? '#fff' : colors.textSecondary,
                                        border: 'none',
                                        borderRadius: 8,
                                        padding: '8px 18px',
                                        fontSize: 13,
                                        fontWeight: 600,
                                        cursor: messageInput.trim() ? 'pointer' : 'default',
                                        transition: 'all 0.2s ease',
                                        flexShrink: 0,
                                    }}
                                >
                                    Send
                                </button>
                            </div>
                            <div style={{
                                fontSize: 11,
                                color: colors.textSecondary,
                                marginTop: 6,
                                textAlign: 'center',
                            }}>
                                Press Enter to send, Shift+Enter for new line
                            </div>
                        </div>
                    </>
                )}
            </div>

            {/* ========== RIGHT COLUMN — Contact Details ========== */}
            {rightPanelOpen && !composeMode && (
                <div style={{
                    width: 260,
                    minWidth: 260,
                    borderLeft: `1px solid ${colors.border}`,
                    overflowY: 'auto',
                    background: '#fff',
                    display: 'flex',
                    flexDirection: 'column',
                }}>
                    {/* Profile Header */}
                    <div style={{
                        padding: '24px 20px',
                        textAlign: 'center',
                        borderBottom: `1px solid ${colors.border}`,
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 12 }}>
                            <AvatarCircle name={activeConversation.contact.name} size={56} />
                        </div>
                        <div style={{ fontSize: 16, fontWeight: 600, color: colors.text, marginBottom: 4 }}>
                            {activeConversation.contact.name}
                        </div>
                        <div style={{ fontSize: 12, color: colors.textSecondary, marginBottom: 4 }}>
                            {activeConversation.contact.email}
                        </div>
                        <div style={{ fontSize: 12, color: colors.textSecondary, marginBottom: 12 }}>
                            {activeConversation.contact.phone}
                        </div>

                        {/* Tags */}
                        <div style={{ display: 'flex', gap: 6, justifyContent: 'center', flexWrap: 'wrap' }}>
                            {activeConversation.contact.tags.map(tag => (
                                <ContactTag key={tag} label={tag} />
                            ))}
                        </div>
                    </div>

                    {/* Retreat Info */}
                    <div style={{
                        padding: '16px 20px',
                        borderBottom: `1px solid ${colors.border}`,
                    }}>
                        <div style={{ fontSize: 11, fontWeight: 600, color: colors.textSecondary, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 8 }}>
                            {activeConversation.contact.currentBooking ? 'Current Booking' : 'Retreat Interest'}
                        </div>
                        <div style={{ fontSize: 13, fontWeight: 500, color: colors.text, marginBottom: 4 }}>
                            {activeConversation.contact.currentBooking || activeConversation.contact.retreatInterest}
                        </div>

                        {/* Intent Score */}
                        {activeConversation.contact.intentScore && (
                            <div style={{ marginTop: 8 }}>
                                <div style={{ fontSize: 11, color: colors.textSecondary, marginBottom: 4 }}>Intent Score</div>
                                <span style={{
                                    fontSize: 11,
                                    fontWeight: 700,
                                    padding: '3px 10px',
                                    borderRadius: 99,
                                    background: intentColors[activeConversation.contact.intentScore].bg,
                                    color: intentColors[activeConversation.contact.intentScore].text,
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.5px',
                                }}>
                                    {intentColors[activeConversation.contact.intentScore].label}
                                </span>
                            </div>
                        )}
                    </div>

                    {/* Quick Actions */}
                    <div style={{
                        padding: '16px 20px',
                        borderBottom: `1px solid ${colors.border}`,
                    }}>
                        <div style={{ fontSize: 11, fontWeight: 600, color: colors.textSecondary, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 10 }}>
                            Quick Actions
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                            {!activeConversation.contact.currentBooking && (
                                <button style={{
                                    width: '100%',
                                    padding: '8px 14px',
                                    borderRadius: 8,
                                    border: 'none',
                                    background: colors.primary,
                                    color: '#fff',
                                    fontSize: 12,
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                    transition: 'all 0.2s ease',
                                }}>
                                    Convert to Booking
                                </button>
                            )}
                            <button style={{
                                width: '100%',
                                padding: '8px 14px',
                                borderRadius: 8,
                                border: `1px solid ${colors.border}`,
                                background: '#fff',
                                color: colors.text,
                                fontSize: 12,
                                fontWeight: 500,
                                cursor: 'pointer',
                                transition: 'all 0.2s ease',
                            }}>
                                Add to Campaign
                            </button>
                            <button style={{
                                width: '100%',
                                padding: '8px 14px',
                                borderRadius: 8,
                                border: `1px solid ${colors.border}`,
                                background: '#fff',
                                color: colors.textSecondary,
                                fontSize: 12,
                                fontWeight: 500,
                                cursor: 'pointer',
                                transition: 'all 0.2s ease',
                            }}>
                                Archive Conversation
                            </button>
                        </div>
                    </div>

                    {/* Activity Timeline */}
                    <div style={{
                        padding: '16px 20px',
                    }}>
                        <div style={{ fontSize: 11, fontWeight: 600, color: colors.textSecondary, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 12 }}>
                            Activity Timeline
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                            {timeline.map((event, i) => (
                                <div key={event.id} style={{
                                    display: 'flex',
                                    alignItems: 'flex-start',
                                    gap: 10,
                                    paddingBottom: i < timeline.length - 1 ? 12 : 0,
                                    position: 'relative',
                                }}>
                                    {/* Timeline line */}
                                    {i < timeline.length - 1 && (
                                        <div style={{
                                            position: 'absolute',
                                            left: 4,
                                            top: 12,
                                            bottom: 0,
                                            width: 1,
                                            background: colors.border,
                                        }} />
                                    )}
                                    {/* Dot */}
                                    <div style={{
                                        width: 9,
                                        height: 9,
                                        borderRadius: '50%',
                                        background: i === timeline.length - 1 ? colors.primary : colors.border,
                                        border: i === timeline.length - 1 ? `2px solid rgba(224, 122, 95, 0.3)` : 'none',
                                        marginTop: 3,
                                        flexShrink: 0,
                                        zIndex: 1,
                                    }} />
                                    <div>
                                        <div style={{ fontSize: 12, color: colors.text, lineHeight: 1.3 }}>
                                            {event.label}
                                        </div>
                                        <div style={{ fontSize: 11, color: colors.textSecondary, marginTop: 1 }}>
                                            {formatTime(event.time)}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
