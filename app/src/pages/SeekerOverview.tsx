import { MOCK_RETREATS } from '../data/retreats'
import RetreatCard from '../components/RetreatCard'

export default function SeekerOverview() {
    return (
        <div className="retreat-grid">
            {MOCK_RETREATS.map(r => (
                <RetreatCard key={r.id} r={r} />
            ))}
        </div>
    )
}
