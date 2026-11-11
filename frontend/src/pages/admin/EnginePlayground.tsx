import { useMemo, useState } from 'react'
import { Shapes } from '@phosphor-icons/react'
import { AdminPageHeader } from '@/components/admin/AdminPageHeader'
import {
  AnimatedThing,
  MOTION_STATES,
  NumberLineTool,
  THINGS,
  THING_CATEGORIES,
  ThingArt,
  ThingCopies,
  catalogProblems,
  getThing,
  thingArtSvg,
  thingName,
  type CopiesLayout,
  type EngineLang,
  type MotionState,
  type ThingCategory,
} from '@/engine'
import { jumpBackToTen } from '@/engine'

const chipBase =
  'inline-flex items-center gap-2 rounded-full border px-3 min-h-10 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-purple-40'
const chipOn = 'border-brand-purple bg-brand-purple-10 text-brand-ink'
const chipOff = 'border-adm-line bg-white text-brand-ink hover:border-adm-line-strong'

const Request = ({ value }: { value: unknown }) => (
  <div className="space-y-1">
    <p className="text-[12px] font-extrabold uppercase tracking-wider text-adm-muted">What a lesson asks the engine for</p>
    <pre className="overflow-x-auto rounded-xl bg-brand-purple-10 px-3 py-2 text-xs text-brand-ink">{JSON.stringify(value)}</pre>
  </div>
)

const Panel = ({ title, hint, children }: { title: string; hint: string; children: React.ReactNode }) => (
  <section className="space-y-4 rounded-xl border border-adm-line bg-white p-4 sm:p-6 ">
    <div className="space-y-1">
      <h2 className="text-lg sm:text-xl font-semibold text-brand-ink">{title}</h2>
      <p className="text-sm text-adm-muted max-w-2xl">{hint}</p>
    </div>
    {children}
  </section>
)

export const AdminEnginePlayground = () => {
  const [lang, setLang] = useState<EngineLang>('en')
  const [category, setCategory] = useState<ThingCategory | 'all'>('all')
  const [query, setQuery] = useState('')
  const [thingId, setThingId] = useState('mango')
  const [motion, setMotion] = useState<MotionState>('rest')
  const [playKey, setPlayKey] = useState(0)
  const [count, setCount] = useState(12)
  const [groupSize, setGroupSize] = useState(3)
  const [layout, setLayout] = useState<CopiesLayout>('all')
  const [dropKey, setDropKey] = useState(0)
  const [countKey, setCountKey] = useState(0)
  const [numbers, setNumbers] = useState<jumpBackToTen.JumpBackNumbers>({ a: 34, b: 8 })

  const problems = useMemo(() => catalogProblems(), [])
  const thing = getThing(thingId)

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return THINGS.filter((t) => {
      if (category !== 'all' && t.category !== category) return false
      if (!q) return true
      return [...t.names.en, ...t.names.sw, t.id].some((s) => s.toLowerCase().includes(q))
    })
  }, [category, query])

  const pickThing = (id: string) => {
    setThingId(id)
    setMotion('pop')
    setPlayKey((k) => k + 1)
    setLayout('all')
    setDropKey((k) => k + 1)
  }

  const playState = (s: MotionState) => {
    setMotion(s)
    setPlayKey((k) => k + 1)
  }

  return (
    <div className="adm-rise">
      <div>
        <div>
          <AdminPageHeader
            title="Teaching engine"
            subtitle="Things, motions and tools, each stored once. Lessons don't use these yet."
            icon={Shapes}
            iconClassName="from-amber-500 to-brand-purple"
            showWorkflow={false}
            actions={
              <div className="inline-flex overflow-hidden rounded-full border border-adm-line bg-white" role="group" aria-label="Language">
                {(['en', 'sw'] as const).map((l) => (
                  <button
                    key={l}
                    type="button"
                    aria-pressed={lang === l}
                    onClick={() => setLang(l)}
                    className={`px-4 min-h-10 text-sm font-semibold ${lang === l ? 'bg-brand-purple text-white' : 'text-brand-ink'}`}
                  >
                    {l === 'en' ? 'English' : 'Kiswahili'}
                  </button>
                ))}
              </div>
            }
          />

          {problems.length > 0 && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">
              {problems.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          )}

          <Panel title={`Things (${THINGS.length})`} hint="Each thing is one drawing with its names, tags and feel. Common things use Fluent Emoji by Microsoft (MIT licence); the rest are EduVibe drawings. Pick one to use it in the demos below.">
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" className={`${chipBase} ${category === 'all' ? chipOn : chipOff}`} aria-pressed={category === 'all'} onClick={() => setCategory('all')}>
                All
              </button>
              {THING_CATEGORIES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={`${chipBase} ${category === c.id ? chipOn : chipOff}`}
                  aria-pressed={category === c.id}
                  onClick={() => setCategory(c.id)}
                >
                  {c.label}
                </button>
              ))}
              <label htmlFor="engine-thing-search" className="sr-only">
                Search things
              </label>
              <input
                id="engine-thing-search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search (English or Kiswahili)"
                className="min-h-10 flex-1 min-w-[180px] rounded-full border border-adm-line bg-white px-4 text-sm"
              />
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-8 gap-2">
              {visible.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => pickThing(t.id)}
                  aria-pressed={thingId === t.id}
                  className={`flex flex-col items-center gap-1 rounded-xl border p-2 text-center transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-purple-40 ${
                    thingId === t.id ? 'border-brand-purple bg-brand-purple-10' : 'border-adm-line bg-white hover:border-adm-line-strong'
                  }`}
                >
                  <ThingArt id={t.id} lang={lang} className="h-12 w-12" />
                  <span className="text-xs font-semibold leading-tight text-brand-ink">{thingName(t.id, 1, lang)}</span>
                </button>
              ))}
              {visible.length === 0 && <p className="col-span-full text-sm text-adm-muted">No thing matches “{query}”.</p>}
            </div>
          </Panel>

          <Panel title="One thing, many states" hint="The same recipe runs on every thing, tuned by its feel. Try mango, ball and stone to feel the difference.">
            <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
              <div className="flex min-h-[260px] items-end justify-center rounded-xl border border-adm-line bg-brand-purple pb-6 pt-24">
                <AnimatedThing id={thingId} state={motion} playKey={playKey} size={120} />
              </div>
              <div className="space-y-3 min-w-0">
                <div>
                  <p className="text-xl font-semibold text-brand-ink">
                    {thing.names.en[0]} <span className="text-adm-muted">·</span> {thing.names.sw[0]}
                  </p>
                  <p className="text-sm text-adm-muted">
                    Plural: {thing.names.en[1]} · {thing.names.sw[1]}
                    {thing.value ? ` · Value KSh ${thing.value}` : ''}
                  </p>
                </div>
                <p className="text-sm text-brand-ink">
                  Drawing:{' '}
                  <b>{thingArtSvg(thingId).source === 'fluent' ? 'Fluent Emoji (Microsoft, MIT licence)' : 'EduVibe code drawing'}</b>
                </p>
                <p className="text-sm text-brand-ink">
                  Feel: <b>{thing.feel.say}</b> (mass {thing.feel.mass}, spring {thing.feel.spring}, squash {thing.feel.soft})
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {thing.tags.map((tag) => (
                    <span key={tag} className="rounded-full bg-brand-purple-10 px-2.5 py-1 text-xs font-semibold text-brand-ink">
                      {tag}
                    </span>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2">
                  {MOTION_STATES.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      title={m.use}
                      aria-pressed={motion === m.id}
                      onClick={() => playState(m.id)}
                      className={`${chipBase} ${motion === m.id ? chipOn : chipOff}`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
                <Request value={{ thing: thingId, state: motion }} />
              </div>
            </div>
          </Panel>

          <Panel title="One drawing, shown many times" hint="Only one drawing is stored. The engine shows it as many times as the question needs, then moves the copies to show the maths.">
            <div className="flex flex-wrap items-center gap-4">
              <label htmlFor="engine-count" className="text-sm font-semibold text-brand-ink">
                How many: <span className="text-brand-purple">{count}</span>
              </label>
              <input
                id="engine-count"
                type="range"
                min={1}
                max={20}
                value={count}
                onChange={(e) => {
                  setCount(Number(e.target.value))
                  setLayout('all')
                }}
                className="w-48 accent-brand-purple"
              />
              <span className="text-sm font-semibold text-brand-ink">Groups of</span>
              <div className="inline-flex overflow-hidden rounded-full border border-adm-line bg-white" role="group" aria-label="Group size">
                {[2, 3, 4, 5].map((g) => (
                  <button
                    key={g}
                    type="button"
                    aria-pressed={groupSize === g}
                    onClick={() => setGroupSize(g)}
                    className={`px-4 min-h-10 text-sm font-semibold ${groupSize === g ? 'bg-brand-purple text-white' : 'text-brand-ink'}`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>
            <ThingCopies id={thingId} count={count} groupSize={groupSize} layout={layout} dropKey={dropKey} countKey={countKey} lang={lang} />
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setLayout('all')
                  setDropKey((k) => k + 1)
                }}
                className="min-h-11 rounded-full bg-brand-purple px-5 font-semibold text-white hover:bg-brand-ink"
              >
                Show them
              </button>
              <button type="button" onClick={() => setLayout('groups')} className="min-h-11 rounded-full border border-brand-purple bg-white px-5 font-semibold text-brand-purple hover:bg-brand-purple-10">
                Put into groups
              </button>
              <button type="button" onClick={() => setCountKey((k) => k + 1)} className="min-h-11 rounded-full border border-brand-purple bg-white px-5 font-semibold text-brand-purple hover:bg-brand-purple-10">
                Count them
              </button>
            </div>
            <Request value={{ thing: thingId, count, show: layout === 'groups' ? 'groups_of' : 'all', groupSize }} />
          </Panel>

          <Panel title="Tool: number line" hint="“Show me” plays the method one step per tap (I do). “Let me try” asks the child to tap where to jump (we do), with help after a miss.">
            <NumberLineTool thingId={thingId} numbers={numbers} onNumbersChange={setNumbers} />
            <Request value={{ tool: 'number_line', method: jumpBackToTen.METHOD_ID, numbers, thing: thingId }} />
          </Panel>
        </div>
      </div>
    </div>
  )
}
