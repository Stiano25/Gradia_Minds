import { useEffect, useRef, useState } from 'react'

export const FAQ_QUESTIONS = [
  {
    q: 'Which classes can use Gradia?',
    a: 'Grades 7, 8 and 9. Maths is open now. Other subjects will be added once their lessons are ready.',
  },
  {
    q: 'Does it teach what my child learns at school?',
    a: 'Yes. The lessons follow the school curriculum topics in the same order the school teaches them, so they sit beside what your child does in class.',
  },
  {
    q: 'What if my child has missed some topics?',
    a: 'That is fine. Each idea is explained from the beginning, and your child starts at the first topic they have not learned yet.',
  },
  {
    q: 'Who does the teaching?',
    a: 'Gradia does. The lessons explain each idea step by step, so you do not need to know the topic or sit through the lesson.',
  },
  {
    q: 'What will I be able to see as a parent?',
    a: 'A weekly report, Monday to Sunday. It shows the topics your child worked on, where they are doing well, where they need more time, and one thing you can do next.',
  },
]

export function Faq() {
  const [open, setOpen] = useState<number | null>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const itemRefs = useRef<(HTMLLIElement | null)[]>([])
  const timer = useRef(0)

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (!(e.target as Element).closest('.ql')) setOpen(null)
    }
    document.addEventListener('click', onDoc)
    return () => {
      document.removeEventListener('click', onDoc)
      window.clearTimeout(timer.current)
    }
  }, [])

  const toggle = (i: number) => {
    window.clearTimeout(timer.current)
    if (open === i) {
      setOpen(null)
      return
    }
    setOpen(i)
    timer.current = window.setTimeout(
      () => itemRefs.current[i]?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }),
      350,
    )
  }

  return (
    <section className="fb" id="faq">
      <h2>Questions parents ask</h2>
      <ul className={`ql${open !== null ? ' has-open' : ''}`} ref={listRef}>
        {FAQ_QUESTIONS.map((item, i) => (
          <li
            key={item.q}
            className={open === i ? 'open' : undefined}
            ref={(el) => {
              itemRefs.current[i] = el
            }}
          >
            <button
              className="qb"
              type="button"
              aria-expanded={open === i}
              aria-controls={`gm-an${i}`}
              onClick={() => toggle(i)}
            >
              {item.q}
            </button>
            <div className="ans" id={`gm-an${i}`} role="region" aria-label={item.q}>
              <div>
                <p>{item.a}</p>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
