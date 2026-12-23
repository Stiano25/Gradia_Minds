import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { api, type SubscriptionStatus } from '@/lib/api'
import { avatarLayers, hasLegacyArt, resolveAvatarId } from '@/components/avatars'
import { GhostButton, MainButton } from '@/components/ui/MainButton'
import type { FamilyProfile } from '@/types'
import { Stage } from './home/parentParts'
import '@/styles/plan-confirmed.css'

// Payment confirmed / free trial started (design A, "The child"): the child's own picture fills the screen.

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

/** "today, 3:05 pm", "tomorrow, 10:00 am" or "Friday 22 January, 10:00 am", on the phone's own clock. */
const openUntil = (iso: string) => {
  const end = new Date(iso)
  const now = new Date()
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
  const day = end.toDateString() === now.toDateString()
    ? 'today'
    : end.toDateString() === tomorrow.toDateString()
      ? 'tomorrow'
      : `${WEEKDAYS[end.getDay()]} ${end.getDate()} ${MONTHS[end.getMonth()]}`
  const time = `${end.getHours() % 12 || 12}:${String(end.getMinutes()).padStart(2, '0')}\u00a0${end.getHours() < 12 ? 'am' : 'pm'}`
  return `${day}, ${time}`
}

const firstName = (name: string) => name.trim().split(/\s+/)[0]

/** Pictures dark enough to need a white name. */
const DARK = /^(astronaut|musician|owl|star)/

const useSvgPrefix = () => `plc${useId().replace(/[^a-zA-Z0-9]/g, '')}_`

/** Closed lids over the career characters' eyes; the CSS blinks them. */
const lids = (skin: string) =>
  [94, 130]
    .map((x) => `<rect class="plc-lid" x="${x - 12.5}" y="125" width="25" height="25" rx="12.5" fill="${skin}"/><path class="plc-lid" d="M${x - 10} 141q10 7 20 0" stroke="#2a1712" stroke-width="3" fill="none" stroke-linecap="round"/>`)
    .join('')

const withLids = (character: string, skin: string | null) =>
  skin ? character.replace(/<\/g>\s*$/, `${lids(skin)}</g>`) : character

/** For a child with no drawn picture: green rings and their initial, standing where the character would. */
const letterLayers = (name: string, p: string) => {
  // Accents are dropped so no mark pokes out of the letter's box.
  const letter = (Array.from(name.trim().normalize('NFD'))[0] ?? '?').toUpperCase().replace(/[<>&"]/g, '?')
  const rings = [150, 115, 80].map((r) => `<circle cx="126" cy="128" r="${r}" fill="#fff" opacity=".1"/>`).join('')
  // J and Q hang below the line (22 units against a 92 cap height), so they are made smaller and lifted
  // until their lowest point stands on the floor shadow like every other letter.
  const tail = /[JQ]/.test(letter) ? 22 : 0
  const scale = 92 / (92 + tail)
  const base = 138 - tail * scale
  const size = `style="font-size:${124 * scale}px"`
  // Its own box (see LETTER_BOX): the whole letter, its thickness and floor shadow are always inside it.
  const depth = Array.from({ length: 12 }, (_, i) => `<text x="100" y="${base + 12 - i}" ${size} fill="#026B34">${letter}</text>`).join('')
  return {
    background: `<defs><linearGradient id="${p}b" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#3BE38A"/><stop offset="1" stop-color="#038A43"/></linearGradient></defs><rect x="-200" y="-200" width="600" height="600" fill="url(#${p}b)"/>${rings}`,
    character: `<defs><linearGradient id="${p}f" x1="0" y1="0" x2=".3" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#D5F3E2"/></linearGradient></defs><ellipse cx="100" cy="151" rx="58" ry="9" fill="#14111F" opacity=".22"/><g class="plc-letter" text-anchor="middle">${depth}<text x="100" y="${base}" ${size} fill="url(#${p}f)">${letter}</text></g>`,
  }
}

/** Wide enough for a W with room on both sides. */
const LETTER_BOX = '15 32 170 130'

const BG_PROPS = { className: 'plc-bg', viewBox: '26 0 200 200', preserveAspectRatio: 'xMidYMax slice', 'aria-hidden': true } as const

/** The name behind the head: as large as fits across the picture. */
const BigName = ({ name, className }: { name: string; className: string }) => {
  const ref = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => {
    const el = ref.current
    const box = el?.parentElement
    if (!el || !box) return
    let active = true
    const fit = () => {
      if (!active) return
      el.style.fontSize = '100px'
      const range = document.createRange()
      range.selectNodeContents(el)
      const width = range.getBoundingClientRect().width
      if (width) el.style.fontSize = `${Math.min(box.clientHeight * 0.3, (100 * box.clientWidth * 0.88) / width)}px`
    }
    fit()
    void document.fonts.ready.then(fit)
    const observer = new ResizeObserver(fit)
    observer.observe(box)
    return () => {
      active = false
      observer.disconnect()
    }
  }, [name])
  return <span ref={ref} className={className}>{name}</span>
}

/** Leftmost painted point on screen. A bounding box leaves out strokes, and the star's points are a thick stroke. */
const paintedLeft = (art: SVGGElement) => {
  const scale = art.ownerSVGElement?.getScreenCTM()?.a ?? 1
  let left = art.getBoundingClientRect().left
  art.querySelectorAll<SVGElement>('[stroke-width]').forEach((shape) => {
    if (!shape.getAttribute('stroke')) return
    left = Math.min(left, shape.getBoundingClientRect().left - (Number(shape.getAttribute('stroke-width')) / 2) * scale)
  })
  return left
}

/**
 * A band's name stops short of the picture: it is measured against the leftmost thing actually drawn
 * (mane, star point, hat brim), and shrinks, or breaks at a hyphen, to leave a clear gap.
 */
const BandName = ({ name, className }: { name: string; className: string }) => {
  const ref = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => {
    const el = ref.current
    const band = el?.parentElement
    if (!el || !band) return
    let active = true
    const fit = () => {
      if (!active) return
      el.style.cssText = ''
      // Four or more children: the name is on its own strip under the picture, nothing to avoid.
      const art = band.querySelector('.plc-art')
      if (!art || band.closest('.is-k4')) return
      const room = paintedLeft(art as SVGGElement) - el.getBoundingClientRect().left - 16
      el.style.maxWidth = 'none'
      el.style.overflow = 'visible'
      const max = parseFloat(getComputedStyle(el).fontSize)
      const sizeFor = () => Math.min(max, (max * room) / el.getBoundingClientRect().width)
      let size = sizeFor()
      // A long double name reads better on two lines than very small on one.
      if (size < max * 0.65 && name.includes('-')) {
        el.style.whiteSpace = 'normal'
        el.style.width = 'min-content'
        size = sizeFor()
      }
      el.style.fontSize = `${size}px`
    }
    fit()
    void document.fonts.ready.then(fit)
    const observer = new ResizeObserver(fit)
    observer.observe(band)
    return () => {
      active = false
      observer.disconnect()
    }
  }, [name])
  return <span ref={ref} className={className}>{name}</span>
}

/** One child's picture: background, name, character, soft shade. `big` is the single-child screen. */
const World = ({ child, big }: { child: FamilyProfile; big?: boolean }) => {
  const prefix = useSvgPrefix()
  const name = firstName(child.name)
  const id = resolveAvatarId(child.avatar)
  const art = avatarLayers(id, prefix)
  const layers = art
    ? { background: art.defs + art.background, character: withLids(art.character, art.skin) }
    : letterLayers(name, prefix)
  const nameClass = `plc-nm${big ? ' is-big' : ''}${art && DARK.test(id) ? ' is-white' : ''}`
  const background = (
    <svg
      {...BG_PROPS}
      className={hasLegacyArt(id) ? 'plc-bg is-animal' : 'plc-bg'}
      dangerouslySetInnerHTML={{ __html: layers.background }}
    />
  )
  const nameTag = big ? <BigName name={name} className={nameClass} /> : <BandName name={name} className={nameClass} />
  const character = (
    <svg
      className={art ? `plc-kid ${big ? 'is-one' : 'is-col'}` : `plc-initial ${big ? 'is-one' : 'is-col'}`}
      viewBox={art ? (big ? '26 44 200 156' : '52 58 148 142') : LETTER_BOX}
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: `<g class="plc-art">${layers.character}</g>` }}
    />
  )
  return (
    <>
      {background}
      {/* One child with no picture: name and initial are stacked so they read as one scene. */}
      {big && !art ? <span className="plc-stack">{nameTag}{character}</span> : <>{nameTag}{character}</>}
      <span className="plc-shade" />
    </>
  )
}

// No child yet: the app's own avatars, standing together, waiting to be picked. [id, left %, bottom %, width %]
const CROWD: [string, number, number, number][] = [
  ['doctor-m', -7, 40, 46], ['musician-m', 61, 40, 46], ['astronaut-f', 25, 47, 50],
  ['pilot-f', -12, 1, 56], ['artist-f', 55, 1, 56], ['scientist-m', 25, -9, 50],
]

const Mate = ({ id }: { id: string }) => {
  const art = avatarLayers(id, useSvgPrefix())
  if (!art) return null
  return (
    <svg viewBox="52 58 148 142" dangerouslySetInnerHTML={{ __html: art.defs + withLids(art.character, art.skin) }} />
  )
}

const Crowd = () => (
  <>
    <svg
      {...BG_PROPS}
      dangerouslySetInnerHTML={{ __html: '<defs><linearGradient id="plc-crowd-bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#FFE47E"/><stop offset="1" stop-color="#FFBE0B"/></linearGradient></defs><rect x="-200" y="-200" width="600" height="600" fill="url(#plc-crowd-bg)"/><circle cx="126" cy="150" r="118" fill="#fff" opacity=".22"/><circle cx="126" cy="150" r="88" fill="#fff" opacity=".22"/>' }}
    />
    <span className="plc-crowd">
      {CROWD.map(([id, left, bottom, width], i) => (
        <span key={id} style={{ left: `${left}%`, bottom: `${bottom}%`, width: `${width}%`, '--i': i } as CSSProperties}>
          <Mate id={id} />
        </span>
      ))}
    </span>
    <span className="plc-shade" />
  </>
)

/**
 * After an M-Pesa payment the page still holds the subscription from before paying (it could be a trial),
 * so this screen reads it again itself. null until the answer arrives.
 */
const useCurrentSubscription = (loaded: SubscriptionStatus | null, justPaid: boolean) => {
  const [fresh, setFresh] = useState<SubscriptionStatus | null>(null)
  useEffect(() => {
    if (!justPaid) return
    let active = true
    api.payments.getSubscription()
      .then((current) => active && setFresh(current.subscription))
      .catch((error) => console.error('Could not read the subscription after paying:', error))
    return () => { active = false }
  }, [justPaid])
  return justPaid ? fresh : loaded
}

export const PlanConfirmed = ({
  subscription: loaded,
  justPaid,
  planName: pickedPlanName,
  kids,
  onHandPhone,
}: {
  subscription: SubscriptionStatus | null
  /** An M-Pesa payment has just gone through on this page. */
  justPaid: boolean
  planName?: string
  kids: FamilyProfile[]
  onHandPhone: (childId: string) => void
}) => {
  const subscription = useCurrentSubscription(loaded, justPaid)
  const planName = subscription?.plan?.name || pickedPlanName
  // is_trial alone can stay true after paying during a trial.
  const trial = Boolean(subscription?.is_trial && !subscription.plan)
  const multi = kids.length > 1
  const only = kids.length === 1 ? kids[0] : null
  const layout = multi ? `is-multi${kids.length > 3 ? ' is-k4' : ''}` : only ? 'is-one' : 'is-none'
  const until = subscription && (
    <p className="plc-l1">
      Lessons are open until<br /><b>{openUntil(subscription.ends_at)}</b>.
    </p>
  )

  const text = (
    <div className="plc-txt" role="status">
      <h1 className="plc-h">{trial ? 'Your free trial has started' : 'Payment confirmed'}</h1>
      {trial && <p className="plc-l1"><b>No money was taken.</b></p>}
      {until}
      {!trial && planName && <p className="plc-l2">{planName}</p>}
      {multi && <h2 className="plc-q">Who gets the phone?</h2>}
    </div>
  )

  return (
    <Stage className="plc-col">
      <div className={`plc ${layout}`}>
        <div className="plc-in">
          {multi ? (
            <>
              {text}
              <div className="plc-cols" style={{ '--c': kids.length > 3 ? 2 : 1 } as CSSProperties}>
                {kids.map((child, i) => (
                  <button
                    key={child.id}
                    type="button"
                    className="plc-world"
                    style={{ '--i': i } as CSSProperties}
                    aria-label={`Hand the phone to ${firstName(child.name)}`}
                    onClick={() => onHandPhone(child.id)}
                  >
                    <World child={child} />
                  </button>
                ))}
              </div>
            </>
          ) : (
            <>
              <div className="plc-world" aria-hidden="true">
                {only ? <World child={only} big /> : <Crowd />}
              </div>
              {text}
            </>
          )}
          <div className="plc-dock">
            {only && (
              <MainButton className="ph-main" onClick={() => onHandPhone(only.id)}>
                Hand the phone to {firstName(only.name)}
              </MainButton>
            )}
            {kids.length === 0 && <MainButton to="/profiles" className="ph-main">Add your child</MainButton>}
            <GhostButton to="/parent">Stay in parent area</GhostButton>
          </div>
        </div>
      </div>
    </Stage>
  )
}
