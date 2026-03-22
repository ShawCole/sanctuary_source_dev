export type Retreat = {
    id: string
    title: string
    location: string
    dates: [string, string]
    duration: number
    theme: string[]
    venueType: string
    price: number
    groupSize: 'small' | 'medium' | 'large'
    guide: string
    venue: string
    rating: number
    image: string
    lat: number
    lng: number
}

export const MOCK_RETREATS: Retreat[] = [
    {
        id: 'r1',
        title: '7-Day Yoga & Meditation in Tulum',
        location: 'Tulum, Mexico',
        dates: ['2025-11-03', '2025-11-10'],
        duration: 7,
        theme: ['Yoga', 'Meditation'],
        venueType: 'Beachfront',
        price: 1400,
        groupSize: 'medium',
        guide: 'Aisha Delgado',
        venue: 'Zen Valley Lodge',
        rating: 4.8,
        image: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?q=80&w=1600&auto=format&fit=crop',
        lat: 20.211,
        lng: -87.465
    },
    {
        id: 'r2',
        title: 'Weekend Silent Retreat in the Catskills',
        location: 'Catskills, NY, USA',
        dates: ['2025-09-19', '2025-09-21'],
        duration: 3,
        theme: ['Silent', 'Mindfulness'],
        venueType: 'Eco-Lodge',
        price: 600,
        groupSize: 'small',
        guide: 'Brother Thomas',
        venue: 'Stillwater Cabins',
        rating: 4.6,
        image: 'https://images.unsplash.com/photo-1510797215324-95aa89f43c33?q=80&w=1600&auto=format&fit=crop',
        lat: 42.214,
        lng: -74.951
    },
    {
        id: 'r3',
        title: 'Ayahuasca Healing Journey',
        location: 'Iquitos, Peru',
        dates: ['2025-10-12', '2025-10-19'],
        duration: 8,
        theme: ['Plant Medicine', 'Healing'],
        venueType: 'Jungle',
        price: 2200,
        groupSize: 'medium',
        guide: 'Don Miguel',
        venue: 'Sacred River Retreat Center',
        rating: 4.9,
        image: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?q=80&w=1600&auto=format&fit=crop',
        lat: -3.749,
        lng: -73.253
    },
    {
        id: 'r4',
        title: 'Corporate Leadership & Breathwork',
        location: 'Lisbon, Portugal',
        dates: ['2025-11-05', '2025-11-08'],
        duration: 4,
        theme: ['Corporate', 'Breathwork'],
        venueType: 'Urban',
        price: 1800,
        groupSize: 'large',
        guide: 'Sofia Mendes',
        venue: 'Lisbon Center Loft',
        rating: 4.7,
        image: 'https://images.unsplash.com/photo-1528909514045-2fa4ac7a08ba?q=80&w=1600&auto=format&fit=crop',
        lat: 38.722,
        lng: -9.139
    },
    { id: 'r5', title: 'Surf & Breath in Ericeira', location: 'Ericeira, Portugal', dates: ['2025-08-10', '2025-08-17'], duration: 7, theme: ['Surf', 'Breathwork'], venueType: 'Beachfront', price: 1500, groupSize: 'medium', guide: 'Tiago Silva', venue: 'Atlantic House', rating: 4.6, image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=1600&auto=format&fit=crop', lat: 38.966, lng: -9.418 },
    { id: 'r6', title: 'Mindful Hiking in the Alps', location: 'Zermatt, Switzerland', dates: ['2025-07-06', '2025-07-12'], duration: 6, theme: ['Mindfulness', 'Hiking'], venueType: 'Mountain', price: 1700, groupSize: 'small', guide: 'Lena Müller', venue: 'Alpine Lodge', rating: 4.8, image: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?q=80&w=1600&auto=format&fit=crop', lat: 46.02, lng: 7.749 },
    { id: 'r7', title: 'Meditation & Tea Ceremony', location: 'Kyoto, Japan', dates: ['2025-10-01', '2025-10-07'], duration: 6, theme: ['Meditation', 'Culture'], venueType: 'Urban', price: 2000, groupSize: 'small', guide: 'Haruka Ito', venue: 'Zen Garden Ryokan', rating: 4.9, image: 'https://images.unsplash.com/photo-1549692520-acc6669e2f0c?q=80&w=1600&auto=format&fit=crop', lat: 35.011, lng: 135.768 },
    { id: 'r8', title: 'Desert Breath & Sound', location: 'Joshua Tree, CA, USA', dates: ['2025-05-15', '2025-05-18'], duration: 3, theme: ['Breathwork', 'Sound'], venueType: 'Desert', price: 750, groupSize: 'small', guide: 'Mara Collins', venue: 'Coyote Rock Ranch', rating: 4.5, image: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?q=80&w=1600&auto=format&fit=crop', lat: 34.134, lng: -116.313 },
    { id: 'r9', title: 'Island Yoga & Detox', location: 'Bali, Indonesia', dates: ['2025-09-02', '2025-09-09'], duration: 7, theme: ['Yoga', 'Detox'], venueType: 'Beachfront', price: 1300, groupSize: 'large', guide: 'Putri Wayan', venue: 'Uluwatu Cliff Villas', rating: 4.7, image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?q=80&w=1600&auto=format&fit=crop', lat: -8.828, lng: 115.084 },
    { id: 'r10', title: 'Forest Bathing & Silence', location: 'Black Forest, Germany', dates: ['2025-06-12', '2025-06-16'], duration: 4, theme: ['Silent', 'Nature'], venueType: 'Eco-Lodge', price: 820, groupSize: 'medium', guide: 'Anika Roth', venue: 'Schwarzwald Hütte', rating: 4.4, image: 'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?q=80&w=1600&auto=format&fit=crop', lat: 48.062, lng: 8.241 },
    { id: 'r11', title: 'Wellness & Cold Plunge', location: 'Reykjavík, Iceland', dates: ['2025-11-20', '2025-11-24'], duration: 4, theme: ['Wellness'], venueType: 'Urban', price: 2100, groupSize: 'small', guide: 'Einar Jón', venue: 'Blue Bay Center', rating: 4.6, image: 'https://images.unsplash.com/photo-1504829857797-ddff29c27927?q=80&w=1600&auto=format&fit=crop', lat: 64.146, lng: -21.942 },
    { id: 'r12', title: 'Cacao Ceremony & Dance', location: 'Tulum, Mexico', dates: ['2025-12-01', '2025-12-05'], duration: 4, theme: ['Healing', 'Dance'], venueType: 'Beachfront', price: 980, groupSize: 'medium', guide: 'Luz García', venue: 'Selva Mar', rating: 4.5, image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=1600&auto=format&fit=crop', lat: 20.211, lng: -87.465 },
    { id: 'r13', title: 'Mindful Coding Retreat', location: 'Portland, OR, USA', dates: ['2025-07-19', '2025-07-26'], duration: 7, theme: ['Mindfulness', 'Creative'], venueType: 'Urban', price: 1200, groupSize: 'large', guide: 'Sam Lee', venue: 'Maker House', rating: 4.2, image: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=1600&auto=format&fit=crop', lat: 45.515, lng: -122.679 },
    { id: 'r14', title: 'Vegan Cooking & Yoga', location: 'Chiang Mai, Thailand', dates: ['2025-10-10', '2025-10-16'], duration: 6, theme: ['Yoga', 'Cooking'], venueType: 'Urban', price: 1100, groupSize: 'medium', guide: 'Nok Supaporn', venue: 'Lotus House', rating: 4.7, image: 'https://images.unsplash.com/photo-1498654200943-1088dd4438ae?q=80&w=1600&auto=format&fit=crop', lat: 18.788, lng: 98.985 },
    { id: 'r15', title: 'Ski & Breathwork Reset', location: 'Aspen, CO, USA', dates: ['2026-01-05', '2026-01-10'], duration: 5, theme: ['Breathwork', 'Ski'], venueType: 'Mountain', price: 2600, groupSize: 'small', guide: 'Chris Nolan', venue: 'Snowlight Lodge', rating: 4.9, image: 'https://images.unsplash.com/photo-1482192505345-5655af888cc4?q=80&w=1600&auto=format&fit=crop', lat: 39.191, lng: -106.817 },
    { id: 'r16', title: 'Meditation by the Sea', location: 'Amalfi Coast, Italy', dates: ['2025-09-07', '2025-09-14'], duration: 7, theme: ['Meditation'], venueType: 'Beachfront', price: 1900, groupSize: 'medium', guide: 'Chiara Romano', venue: 'Casa Mare', rating: 4.8, image: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?q=80&w=1600&auto=format&fit=crop', lat: 40.634, lng: 14.602 }
]

export type ExploreQuery = {
    q?: string
    startDate?: string
    endDate?: string
    duration?: number
    theme?: string[]
    location?: { country?: string; city?: string; radiusKm?: number }
    priceMin?: number
    priceMax?: number
    guideId?: string
    venueType?: string[]
    groupSize?: 'small' | 'medium' | 'large'
    accessibility?: string[]
    sortBy?: 'relevance' | 'price_asc' | 'price_desc' | 'soonest' | 'popular' | 'rating'
    page?: number
    pageSize?: number
}


