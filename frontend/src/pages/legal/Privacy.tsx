import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import art3 from '@/pages/landing/gradia/art/p3.svg?raw'
import { PageMeta } from '@/components/seo/PageMeta'
import { SEO_ROUTES } from '@/lib/seoConfig'
import { buildBreadcrumbListSchema } from '@/lib/seoSchema'
import { CONTACT_EMAIL } from '@/pages/landing/gradia/nav'
import { SitePage } from '@/pages/landing/gradia/SitePage'

const PRIVACY_JSON_LD = buildBreadcrumbListSchema([
  { name: 'Home', path: '/' },
  { name: 'Privacy', path: '/privacy' },
])

const ANSWERS = [
  {
    id: 'keep',
    q: 'What do you keep?',
    a: 'A nickname, grade, birth month and year, and their maths progress. No photos, no school, no ID numbers.',
  },
  { id: 'who', q: 'Who can see it?', a: 'Your family, with their PINs. Our team, only to fix a technical problem.' },
  { id: 'delete', q: 'Can I delete it?', a: "Yes. A child's profile or the whole account, from Parent Settings." },
  { id: 'ask', q: 'Who do I ask?', a: CONTACT_EMAIL },
]

export function Privacy() {
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const svgs = root.current?.querySelectorAll('svg.art')
    if (!svgs) return
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('go')
            io.unobserve(e.target)
          }
        }),
      { threshold: 0.45 },
    )
    svgs.forEach((s) => io.observe(s))
    return () => io.disconnect()
  }, [])

  return (
    <SitePage>
      <PageMeta {...SEO_ROUTES.privacy} jsonLd={PRIVACY_JSON_LD} />
      <div ref={root}>
        <section className="pg-top">
          <h1>Privacy</h1>
          <p className="lead">What we keep about your family, who can see it and how to delete it.</p>
        </section>
        <ul className="posts">
          {ANSWERS.map((r) => (
            <li key={r.id}>
              <a href={`#${r.id}`}>
                <h2>{r.q}</h2>
                <p>{r.a}</p>
              </a>
            </li>
          ))}
        </ul>
        <article className="post legal">
          <div className="prose">
            <h2 id="keep">What we keep</h2>
            <p>
              <b>About you:</b> your name, email and phone number. We use your phone number for M-Pesa payments and,
              only if you opt in, WhatsApp learning updates, subscription reminders and important platform messages.
              Your password is stored scrambled, so nobody can read it.
            </p>
            <p>
              <b>About your child:</b> a nickname, their grade (7, 8 or 9), birth month and year, an avatar from our set,
              a Gradia ID and a 4-digit PIN, also stored scrambled. We also keep their maths answers and lesson
              progress.
            </p>
            <p>
              <b>What we don't ask for:</b> photos, a full date of birth, National ID, a phone number for your child,
              your home address or their school.
            </p>
            <p className="ref">Kenya Data Protection Act 2019, section 30: collect only what is needed.</p>

            <h2 id="why">Why we keep it</h2>
            <ul>
              <li>To match the questions to what your child already knows.</li>
              <li>To send you a weekly summary of how they are doing.</li>
              <li>To check your subscription or pilot access.</li>
              <li>To send optional WhatsApp notifications if you enable them in sign-up or Parent Settings.</li>
            </ul>
            <p>
              WhatsApp notifications contain a short message and a link to the signed-in parent area, not your child's
              detailed learning data. ReaWap, our WhatsApp messaging provider, processes the phone number, message and
              delivery status to send and track the notification. We redact message content and recipient numbers in our
              delivery records after 90 days. Turn messages off in Parent Settings or reply STOP.
            </p>

            <h2 id="pins">PINs</h2>
            <p>
              Every profile has a PIN, yours included. Your PIN keeps your child out of payments and settings. A
              child's PIN keeps a sibling out of their progress. You set your own PIN the first time you open the parent
              area.
            </p>
            <p>
              Three wrong guesses are free. After that you wait 30 seconds, and the wait doubles each time, up to 15
              minutes.
            </p>

            <h2 id="who">Who can see it</h2>
            <p>
              Your family, using their PINs. The Gradia Minds team can also look, only to fix a technical problem during
              the pilot.
            </p>
            <p>We don't sell or rent your data, and we don't share it with advertisers.</p>
            <div className="legal-pic" dangerouslySetInnerHTML={{ __html: art3 }} />

            <h2 id="delete">Deleting and withdrawing consent</h2>
            <p>
              <b>A child's profile:</b> in Parent Settings, enter your parent PIN. This deletes their profile, quiz
              answers, skill levels and lesson progress.
            </p>
            <p>
              <b>The whole family account:</b> in Parent Settings, enter your account password.
            </p>
            <p id="ask">
              To withdraw consent or ask us anything about your data, write to{' '}
              <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
            </p>
            <p className="ref">Kenya Data Protection Act 2019, Part IV: your rights over your data.</p>
            <p className="ref">Notice version 2026-12-18.</p>
          </div>
        </article>
        <section className="pg-end">
          <Link className="btn p" to="/signup">
            Create a parent account
          </Link>
        </section>
      </div>
    </SitePage>
  )
}
