import { Link } from 'react-router-dom'
import { ArrowRight, Check } from 'lucide-react'
import { familyPieces, type TopicFamily } from './progressData'
import '@/styles/learner-states.css'

/** One topic family: name, status chip and a bar of up to 12 grouped coloured pieces. */
export const FamilyCard = ({ family, learnHref }: { family: TopicFamily; learnHref: string }) => {
  const pieces = familyPieces(family.items)
  const groups: { piece: (typeof pieces)[number]; key: number }[][] = []
  pieces.forEach((piece, key) => {
    const g = Math.floor(key / 4)
    if (!groups[g]) groups[g] = []
    groups[g].push({ piece, key })
  })

  const total = family.items.length
  const status = family.done ? 'is-done' : family.started ? 'is-learn' : 'is-new'

  return (
    <article className={`ls-fam ${family.done ? 'is-done' : ''} ${family.hasNext && !family.done ? 'is-next' : ''}`}>
      <div className="ls-fam-h">
        <h3>{family.name}</h3>
        <span className={`ls-chip ${status}`}>
          {family.done ? (
            <>
              <Check strokeWidth={3} aria-hidden /> Mastered
            </>
          ) : family.started ? (
            'Learning'
          ) : (
            'Not started'
          )}
        </span>
      </div>

      <div
        className="ls-segs"
        role="img"
        aria-label={`${family.mastered} of ${total} lessons mastered`}
      >
        {groups.map((group, gi) => (
          <div key={gi} className={`ls-sgp ls-g${gi % 3}`}>
            {group.map(({ piece, key }) => (
              <i key={key} className={piece === 'done' ? 'd' : piece === 'current' ? 'c' : undefined} />
            ))}
          </div>
        ))}
      </div>

      <div className="ls-fam-n">
        <b>{family.mastered}</b> of <b>{total}</b> mastered
      </div>

      {family.hasNext && !family.done && (
        <div className="ls-fam-f">
          <Link to={learnHref} className="ls-link">
            Up next <ArrowRight strokeWidth={2.25} aria-hidden />
          </Link>
        </div>
      )}
    </article>
  )
}
