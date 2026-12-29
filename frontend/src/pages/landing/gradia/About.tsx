import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import art2 from './art/p2.svg?raw'
import art3 from './art/p3.svg?raw'
import { PageMeta } from '@/components/seo/PageMeta'
import { SEO_ROUTES } from '@/lib/seoConfig'
import { buildBreadcrumbListSchema } from '@/lib/seoSchema'
import { CONTACT_EMAIL } from './nav'
import { SitePage } from './SitePage'

const ABOUT_JSON_LD = buildBreadcrumbListSchema([
  { name: 'Home', path: '/' },
  { name: 'About', path: '/about' },
])

const BLOCKS = [
  {
    art: art2,
    title: 'How a lesson works',
    body: 'Each screen teaches one idea, then asks a quick question about it before the next one. The learner moves on once the idea makes sense.',
    cls: '',
  },
  {
    art: art3,
    title: 'What the family sees',
    body: 'A weekly report, Monday to Sunday: the topics worked on, what is going well, what needs more time and one thing to do next.',
    cls: ' rev',
  },
]

export function About() {
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const svgs = root.current?.querySelectorAll('svg.art')
    if (!svgs) return
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('go')
            io.unobserve(e.target)
          }
        })
      },
      { threshold: 0.45 },
    )
    svgs.forEach((s) => io.observe(s))
    return () => io.disconnect()
  }, [])

  return (
    <SitePage>
      <PageMeta {...SEO_ROUTES.about} jsonLd={ABOUT_JSON_LD} />
      <div ref={root}>
        <section className="pg-top">
          <h1>About Gradia</h1>
          <p className="lead">
            Gradia is a learning platform for learners in Kenya. It teaches the lessons, checks understanding as it
            goes and shows the family how it is going.
          </p>
        </section>
        <section className="pg-open">
          <h2>What is open today</h2>
          <p className="b">
            Maths for Grades 7, 8 and 9. Other subjects will be added once their lessons are ready. Read our{' '}
            <Link to="/blog/grade-7-cbc-maths-topics-kenya">Grade 7 CBC Maths topics guide</Link> or{' '}
            <Link to="/blog/grade-8-and-9-cbc-maths-common-gaps">Grade 8 &amp; 9 common gaps guide</Link>.
          </p>
        </section>
        {BLOCKS.map((s) => (
          <article key={s.title} className={`step${s.cls}`}>
            <div className="pic" dangerouslySetInnerHTML={{ __html: s.art }} />
            <div className="tx">
              <h2>{s.title}</h2>
              <p className="b">{s.body}</p>
            </div>
          </article>
        ))}
        <section className="pg-open">
          <h2>Useful guides for parents</h2>
          <p className="b">
            <Link to="/blog/how-a-gradia-lesson-works">How a Gradia lesson works</Link> ·{' '}
            <Link to="/blog/what-is-in-the-weekly-report">What is in the weekly report</Link> ·{' '}
            <Link to="/blog/paying-for-online-learning-with-mpesa">How M-Pesa plans work</Link> ·{' '}
            <Link to="/privacy">Privacy notice (KDPA 2019)</Link>
          </p>
        </section>
        <section className="pg-end">
          <p className="b">
            Questions? Write to <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          </p>
          <Link className="btn p" to="/signup">
            Create a parent account
          </Link>
        </section>
      </div>
    </SitePage>
  )
}
