import { Kai } from '../ui/Kai'

// Kai in her different outfits, grouped around the live Kai who waves.
// Outfit art: the locked Kai outfit set (frontend/public/kai/outfits).
const FIGS = [
  { id: 'grad', place: 'far-l' },
  { id: 'suit', place: 'far-r' },
  { id: 'lab', place: 'near-l' },
  { id: 'school', place: 'near-r' },
]

export const KaiCluster = () => (
  <div className="h-cl" aria-hidden="true">
    {FIGS.map((f) => (
      <img key={f.id} src={`/kai/outfits/${f.id}.webp`} alt="" draggable={false} className={`h-cl__fig h-cl__fig--${f.place}`} />
    ))}
    <Kai title="Kai" initial="greeting" delay={900} className="h-cl__live" />
  </div>
)
