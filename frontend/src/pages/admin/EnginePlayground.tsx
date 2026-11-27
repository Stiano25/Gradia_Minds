import { useMemo, useState } from 'react'
import { Shapes } from 'lucide-react'
import { AdminPageHeader } from '@/components/admin/AdminPageHeader'
import {
  AnimatedThing,
  MOTION_STATES,
  EngineTool,
  getMethod,
  methodsForGrade,
  mathsLookAlikes,
  nextContrast,
  NUMBER_LINE_LADDER,
  THINGS,
  THING_CATEGORIES,
  ThingArt,
  ThingCopies,
  catalogProblems,
  getThing,
  thingArtSvg,
  thingName,
  MATHS_STORY_TYPES,
  REPRESENTATIONS,
  WORD_LADDER,
  NS_LADDERS,
  NS_TASK_LABELS,
  NS_TOOL_GRADES,
  NS_TOOL_IDS,
  NS_TOOL_LABELS,
  NS_TOOL_TASKS,
  GP_LADDERS,
  GP_TASK_GRADES,
  GP_TASK_LABELS,
  GP_TOOL_GRADES,
  GP_TOOL_IDS,
  GP_TOOL_LABELS,
  GP_TOOL_TASKS,
  FR_LADDERS,
  FR_TASK_GRADES,
  FR_TASK_LABELS,
  FR_TOOL_GRADES,
  FR_TOOL_IDS,
  FR_TOOL_LABELS,
  FR_TOOL_TASKS,
  PLACE_VALUE_LADDERS,
  PLACE_VALUE_TOOLS,
  TASK_LABELS,
  TOOL_GRADES,
  TOOL_TASKS,
  isTwoNumberTask,
  isValidPlaceValueItem,
  makePlaceValueItem,
  placeValueLookAlikes,
  type CompareContrastSet,
  type GpTask,
  type GpTool,
  type FrTask,
  type FrTool,
  type NsTask,
  type NsTool,
  type PlaceValueTask,
  type PlaceValueTool,
  type Representation,
  type CopiesLayout,
  type EngineNumbers,
  type MathsContrastSet,
  type EngineLang,
  type MotionState,
  type ThingCategory,
} from '@/engine'

const chipBase =
  'inline-flex items-center gap-2 rounded-full border-2 px-3 min-h-10 text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300'
const chipOn = 'border-gradia-deep bg-gradia-mint text-gradia-deep'
const chipOff = 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'

const Request = ({ value }: { value: unknown }) => (
  <div className="space-y-1">
    <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">What a lesson asks the engine for</p>
    <pre className="overflow-x-auto rounded-xl bg-gradia-mint px-3 py-2 text-xs text-slate-800">{JSON.stringify(value)}</pre>
  </div>
)

const Panel = ({ title, hint, children }: { title: string; hint: string; children: React.ReactNode }) => (
  <section className="space-y-4 rounded-3xl border border-slate-200 bg-white p-4 sm:p-6 shadow-sm">
    <div className="space-y-1">
      <h2 className="text-lg sm:text-xl font-bold text-slate-900">{title}</h2>
      <p className="text-sm text-slate-600 max-w-2xl">{hint}</p>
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
  const [methodId, setMethodId] = useState('jump_back_to_ten')
  const [grade, setGrade] = useState(3)
  const [numbers, setNumbers] = useState<EngineNumbers>(() => getMethod('jump_back_to_ten').random(3))
  const [wordGrade, setWordGrade] = useState(2)
  const [wordType, setWordType] = useState('joining')
  const [wordLevel, setWordLevel] = useState(3)
  const [wordRep, setWordRep] = useState<Representation>('pictorial')
  const [wordSeed, setWordSeed] = useState(7)
  const [lineLevel, setLineLevel] = useState(1)
  // Look-alikes: a set of items that look alike but need different decisions; the button steps through it.
  const [lookSet, setLookSet] = useState<MathsContrastSet | null>(null)
  const [lookIdx, setLookIdx] = useState(-1)
  const [lookSeed, setLookSeed] = useState(1)
  // Place value: three tools, each with jobs (tasks) and a ladder; comparing has look-alike pairs.
  const [pvGrade, setPvGrade] = useState(3)
  const [pvTool, setPvTool] = useState<PlaceValueTool>('bundles')
  const [pvTask, setPvTask] = useState<PlaceValueTask>('build')
  const [pvLevel, setPvLevel] = useState(0)
  const [pvSeed, setPvSeed] = useState(5)
  const [pvNumbers, setPvNumbers] = useState<{ a: number; b?: number }>(
    () => makePlaceValueItem({ tool: 'bundles', task: 'build', grade: 3, seed: 5, mode: 'show' })?.numbers ?? { a: 345 }
  )
  // Number concept: eight tools (quick looks, counting, comparing sets, bonds, sorting, patterns, ordinals, number words).
  const [nsGrade, setNsGrade] = useState(1)
  const [nsTool, setNsTool] = useState<NsTool>('counting')
  const [nsTask, setNsTask] = useState<NsTask>('count_line')
  const [nsLevel, setNsLevel] = useState(0)
  const [nsSeed, setNsSeed] = useState(3)
  const [nsMode, setNsMode] = useState<'all' | 'show' | 'try' | 'alone'>('all')
  const nsPickTool = (tool: NsTool) => {
    setNsTool(tool)
    setNsTask(NS_TOOL_TASKS[tool][0])
    setNsLevel(0)
  }
  // Equal groups and sharing: eight tools (equal groups, arrays, skip counting line, times ten, sharing plates, sharing or grouping, repeated subtraction, fact family).
  const [gpGrade, setGpGrade] = useState(1)
  const [gpTool, setGpTool] = useState<GpTool>('equal_groups')
  const [gpTask, setGpTask] = useState<GpTask>('groups_equal')
  const [gpLevel, setGpLevel] = useState(0)
  const [gpSeed, setGpSeed] = useState(3)
  const [gpMode, setGpMode] = useState<'all' | 'show' | 'try' | 'alone'>('all')
  const gpTasksAt = (tool: GpTool, g: number) => GP_TOOL_TASKS[tool].filter((k) => GP_TASK_GRADES[k].includes(g))
  const gpPickTool = (tool: GpTool) => {
    setGpTool(tool)
    setGpTask(gpTasksAt(tool, gpGrade)[0] ?? GP_TOOL_TASKS[tool][0])
    setGpLevel(0)
  }
  const gpPickGrade = (g: number) => {
    setGpGrade(g)
    if (!GP_TASK_GRADES[gpTask].includes(g)) setGpTask(gpTasksAt(gpTool, g)[0] ?? gpTask)
  }
  // Fractions: five tools (fair shares of a whole, is it a half?, a fraction of a group, fraction strips, comparing fractions). Grade 1 has no fractions in the seed.
  const [frGrade, setFrGrade] = useState(2)
  const [frTool, setFrTool] = useState<FrTool>('fair_shares')
  const [frTask, setFrTask] = useState<FrTask>('cut_shade')
  const [frLevel, setFrLevel] = useState(0)
  const [frSeed, setFrSeed] = useState(3)
  const [frMode, setFrMode] = useState<'all' | 'show' | 'try' | 'alone'>('all')
  const frToolsAt = (g: number) => FR_TOOL_IDS.filter((t) => FR_TOOL_GRADES[t].includes(g))
  const frTasksAt = (tool: FrTool, g: number) => FR_TOOL_TASKS[tool].filter((k) => FR_TASK_GRADES[k].includes(g))
  const frPickTool = (tool: FrTool) => {
    setFrTool(tool)
    setFrTask(frTasksAt(tool, frGrade)[0] ?? FR_TOOL_TASKS[tool][0])
    setFrLevel(0)
  }
  const frPickGrade = (g: number) => {
    setFrGrade(g)
    if (!FR_TOOL_GRADES[frTool].includes(g)) {
      const first = frToolsAt(g)[0]
      if (first) {
        setFrTool(first)
        setFrTask(frTasksAt(first, g)[0] ?? FR_TOOL_TASKS[first][0])
        setFrLevel(0)
      }
    } else if (!FR_TASK_GRADES[frTask].includes(g)) setFrTask(frTasksAt(frTool, g)[0] ?? frTask)
  }
  const [pvLook, setPvLook] = useState<CompareContrastSet | null>(null)
  const [pvLookIdx, setPvLookIdx] = useState(-1)
  const pvOk = isValidPlaceValueItem({ tool: pvTool, task: pvTask, numbers: pvNumbers, grade: pvGrade, mode: 'show' })
  const pvNew = (tool: PlaceValueTool, task: PlaceValueTask, g: number, seed: number) => {
    setPvLook(null)
    setPvLookIdx(-1)
    setPvNumbers(makePlaceValueItem({ tool, task, grade: g, seed, mode: 'show' })?.numbers ?? { a: 0 })
  }
  const pvPickTool = (tool: PlaceValueTool) => {
    const task = TOOL_TASKS[tool].includes(pvTask) ? pvTask : TOOL_TASKS[tool][0]
    setPvTool(tool)
    setPvTask(task)
    setPvLevel(0)
    pvNew(tool, task, pvGrade, pvSeed)
  }
  const pvPickTask = (task: PlaceValueTask) => {
    setPvTask(task)
    pvNew(pvTool, task, pvGrade, pvSeed)
  }
  const pvPickGrade = (g: number) => {
    setPvGrade(g)
    pvNew(pvTool, pvTask, g, pvSeed)
  }
  const pvLookAlike = () => {
    const set = pvLook ?? placeValueLookAlikes(pvSeed, pvGrade, pvTask)
    if (!set) return
    const next = nextContrast(set, pvLook ? pvLookIdx : -1)
    // After the last pair of a set, the next click starts a new set.
    if (pvLook && next.index === 0) {
      const fresh = placeValueLookAlikes(pvSeed + 1, pvGrade, pvTask)
      if (fresh) {
        setPvSeed(pvSeed + 1)
        setPvLook(fresh)
        setPvLookIdx(0)
        setPvNumbers(fresh.items[0].item)
        return
      }
    }
    setPvLook(set)
    setPvLookIdx(next.index)
    setPvNumbers(next.entry.item)
  }
  const method = getMethod(methodId)
  const hasLook = !!mathsLookAlikes(methodId, 1, grade)
  const numbersOk = method.isValid(numbers, grade)
  const gradeMethods = methodsForGrade(grade)
  const lookAlike = () => {
    const set = lookSet && lookSet.method === methodId ? lookSet : mathsLookAlikes(methodId, lookSeed, grade)
    if (!set) return
    const next = nextContrast(set, set === lookSet ? lookIdx : -1)
    // After the last item of a set, the next click starts a new set.
    if (set === lookSet && next.index === 0) {
      const fresh = mathsLookAlikes(methodId, lookSeed + 1, grade)
      if (fresh) {
        setLookSeed(lookSeed + 1)
        setLookSet(fresh)
        setLookIdx(0)
        setNumbers(fresh.items[0].item)
        return
      }
    }
    setLookSet(set)
    setLookIdx(next.index)
    setNumbers(next.entry.item)
  }
  const pickMethod = (id: string) => {
    setLookSet(null)
    setLookIdx(-1)
    setMethodId(id)
    setNumbers(getMethod(id).random(grade))
  }
  const pickGrade = (g: number) => {
    const id = methodsForGrade(g).some((mt) => mt.id === methodId) ? methodId : methodsForGrade(g)[0].id
    setLookSet(null)
    setLookIdx(-1)
    setGrade(g)
    setMethodId(id)
    setNumbers(getMethod(id).random(g))
  }
  const setNumber = (key: 'a' | 'b' | 'count' | 'c', raw: string) =>
    setNumbers((n) => ({ ...n, [key]: raw === '' ? Number.NaN : Number(raw) }))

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
    <div className="min-h-screen premium-mesh" style={{ fontFamily: 'Manrope, sans-serif' }}>
      <div className="p-[5px]">
        <div className="bg-white/30 backdrop-blur-2xl rounded-[24px] border-white/40 p-4 sm:p-6 max-w-6xl mx-auto space-y-5">
          <AdminPageHeader
            title="Teaching engine"
            subtitle="Things, motions, methods and tools, each stored once. Lessons use them through the planning step."
            icon={Shapes}
            iconClassName="from-gradia-yellow to-gradia-green"
            showWorkflow={false}
            actions={
              <div className="inline-flex overflow-hidden rounded-full border-2 border-slate-200 bg-white" role="group" aria-label="Language">
                {(['en', 'sw'] as const).map((l) => (
                  <button
                    key={l}
                    type="button"
                    aria-pressed={lang === l}
                    onClick={() => setLang(l)}
                    className={`px-4 min-h-10 text-sm font-bold ${lang === l ? 'bg-gradia-green text-gradia-ink' : 'text-slate-700'}`}
                  >
                    {l === 'en' ? 'English' : 'Kiswahili'}
                  </button>
                ))}
              </div>
            }
          />

          {problems.length > 0 && (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">
              {problems.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          )}

          <Panel title={`Things (${THINGS.length})`} hint="Each thing is one drawing with its names, tags and feel. Common things use Fluent Emoji by Microsoft (MIT licence); the rest are Gradia Minds drawings. Pick one to use it in the demos below.">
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
                className="min-h-10 flex-1 min-w-[180px] rounded-full border-2 border-slate-200 bg-white px-4 text-sm"
              />
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-8 gap-2">
              {visible.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => pickThing(t.id)}
                  aria-pressed={thingId === t.id}
                  className={`flex flex-col items-center gap-1 rounded-2xl border-2 p-2 text-center transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300 ${
                    thingId === t.id ? 'border-gradia-deep bg-gradia-mint' : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <ThingArt id={t.id} lang={lang} className="h-12 w-12" />
                  <span className="text-xs font-bold leading-tight text-slate-800">{thingName(t.id, 1, lang)}</span>
                </button>
              ))}
              {visible.length === 0 && <p className="col-span-full text-sm text-slate-500">No thing matches “{query}”.</p>}
            </div>
          </Panel>

          <Panel title="One thing, many states" hint="The same recipe runs on every thing, tuned by its feel. Try mango, ball and stone to feel the difference.">
            <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
              <div className="flex min-h-[260px] items-end justify-center rounded-2xl border border-slate-200 bg-gradient-to-b from-white to-slate-100 pb-6 pt-24">
                <AnimatedThing id={thingId} state={motion} playKey={playKey} size={120} />
              </div>
              <div className="space-y-3 min-w-0">
                <div>
                  <p className="text-xl font-bold text-slate-900">
                    {thing.names.en[0]} <span className="text-slate-400">·</span> {thing.names.sw[0]}
                  </p>
                  <p className="text-sm text-slate-600">
                    Plural: {thing.names.en[1]} · {thing.names.sw[1]}
                    {thing.value ? ` · Value KSh ${thing.value}` : ''}
                  </p>
                </div>
                <p className="text-sm text-slate-700">
                  Drawing:{' '}
                  <b>{thingArtSvg(thingId).source === 'fluent' ? 'Fluent Emoji (Microsoft, MIT licence)' : 'Gradia Minds code drawing'}</b>
                </p>
                <p className="text-sm text-slate-700">
                  Feel: <b>{thing.feel.say}</b> (mass {thing.feel.mass}, spring {thing.feel.spring}, squash {thing.feel.soft})
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {thing.tags.map((tag) => (
                    <span key={tag} className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700">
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
              <label htmlFor="engine-count" className="text-sm font-bold text-slate-700">
                How many: <span className="text-gradia-deep">{count}</span>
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
                className="w-48 accent-gradia-deep"
              />
              <span className="text-sm font-bold text-slate-700">Groups of</span>
              <div className="inline-flex overflow-hidden rounded-full border-2 border-slate-200 bg-white" role="group" aria-label="Group size">
                {[2, 3, 4, 5].map((g) => (
                  <button
                    key={g}
                    type="button"
                    aria-pressed={groupSize === g}
                    onClick={() => setGroupSize(g)}
                    className={`px-4 min-h-10 text-sm font-bold ${groupSize === g ? 'bg-gradia-green text-gradia-ink' : 'text-slate-700'}`}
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
                className="min-h-11 rounded-full bg-gradia-green px-5 font-bold text-gradia-ink hover:bg-gradia-green-hover"
              >
                Show them
              </button>
              <button type="button" onClick={() => setLayout('groups')} className="min-h-11 rounded-full border-2 border-gradia-deep bg-white px-5 font-bold text-gradia-deep hover:bg-gradia-mint">
                Put into groups
              </button>
              <button type="button" onClick={() => setCountKey((k) => k + 1)} className="min-h-11 rounded-full border-2 border-gradia-deep bg-white px-5 font-bold text-gradia-deep hover:bg-gradia-mint">
                Count them
              </button>
            </div>
            <Request value={{ thing: thingId, count, show: layout === 'groups' ? 'groups_of' : 'all', groupSize }} />
          </Panel>

          <Panel title="Methods and tools" hint="Pick any method and numbers. “Show me” plays the method (I do). “Let me try” lets the child do it with the next move pointed out (we do). “On my own” gives no help until a miss (you do).">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-sm font-bold text-slate-700">Grade</span>
              <div className="inline-flex overflow-hidden rounded-full border-2 border-slate-200 bg-white" role="group" aria-label="Grade">
                {[1, 2, 3].map((g) => (
                  <button
                    key={g}
                    type="button"
                    aria-pressed={grade === g}
                    onClick={() => pickGrade(g)}
                    className={`px-4 min-h-10 text-sm font-bold ${grade === g ? 'bg-gradia-green text-gradia-ink' : 'text-slate-700'}`}
                  >
                    Grade {g}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {gradeMethods.map((mt) => (
                <button
                  key={mt.id}
                  type="button"
                  aria-pressed={methodId === mt.id}
                  onClick={() => pickMethod(mt.id)}
                  className={`${chipBase} ${methodId === mt.id ? chipOn : chipOff}`}
                >
                  {mt.label}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-end gap-3">
              {(['a', 'b', ...(methodId === 'add_three' ? (['c'] as const) : []), ...(methodId === 'skip_count' ? (['count'] as const) : [])] as const).map((key) => (
                <label key={key} className="text-sm font-bold text-slate-700">
                  {key === 'a' ? (methodId === 'skip_count' ? 'Start' : 'First') : key === 'b' ? (methodId === 'skip_count' ? 'Jump size' : methodId === 'count_up_missing' ? 'Total' : 'Second') : key === 'c' ? 'Third' : 'Jumps'}
                  <input
                    type="number"
                    inputMode="numeric"
                    value={Number.isNaN(numbers[key]) ? '' : (numbers[key] ?? '')}
                    onChange={(e) => setNumber(key, e.target.value)}
                    className="mt-1 block min-h-10 w-24 rounded-xl border-2 border-slate-200 bg-white px-3 text-base"
                  />
                </label>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {method.tool === 'number_line' && (
                <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Number line level">
                  <span className="text-sm font-bold text-slate-700">Level</span>
                  {NUMBER_LINE_LADDER.map((l) => (
                    <button
                      key={l.level}
                      type="button"
                      disabled={l.status !== 'live'}
                      aria-pressed={lineLevel === l.level}
                      title={l.status === 'live' ? l.short : `${l.short} (planned)`}
                      onClick={() => setLineLevel(l.level)}
                      className={`${chipBase} ${lineLevel === l.level ? chipOn : chipOff} disabled:opacity-50`}
                    >
                      {l.level}: {l.label}
                    </button>
                  ))}
                </div>
              )}
              {hasLook && (
                <button type="button" onClick={lookAlike} className={`${chipBase} ${chipOff}`}>
                  Try a look-alike
                </button>
              )}
            </div>
            {hasLook && lookSet && lookIdx >= 0 && (
              <p className="rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-900">
                Look-alike {lookIdx + 1} of {lookSet.items.length}: {lookSet.items[lookIdx].note} {lookSet.why}
              </p>
            )}
            {numbersOk ? (
              <EngineTool
                key={`${methodId}-${grade}-${lineLevel}`}
                item={{ method: methodId, tool: method.tool, thing: thingId, numbers }}
                allowNew
                grade={grade}
                toolLevel={lineLevel}
                onNumbersChange={setNumbers}
              />
            ) : (
              <div className="rounded-2xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
                These numbers don't fit “{method.label}” for Grade {grade}.{' '}
                <button type="button" className="font-bold underline" onClick={() => setNumbers(method.random(grade))}>
                  Use numbers that fit
                </button>
              </div>
            )}
            <Request value={{ tool: method.tool, method: methodId, numbers, thing: thingId }} />
          </Panel>

          <Panel
            title="Place value"
            hint="Bundles of sticks, base-ten blocks, the place value chart, the hundred chart and the column board. Show me plays it (I do). Let me try asks the questions and points out the next move (we do). On my own gives no help until a miss (you do). Pick a grade, a tool, a job and a ladder level."
          >
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-sm font-bold text-slate-700">Grade</span>
              <div className="inline-flex overflow-hidden rounded-full border-2 border-slate-200 bg-white" role="group" aria-label="Place value grade">
                {[1, 2, 3].map((g) => (
                  <button
                    key={g}
                    type="button"
                    aria-pressed={pvGrade === g}
                    onClick={() => pvPickGrade(g)}
                    className={`px-4 min-h-10 text-sm font-bold ${pvGrade === g ? 'bg-gradia-green text-gradia-ink' : 'text-slate-700'}`}
                  >
                    Grade {g}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Place value tool">
              {PLACE_VALUE_TOOLS.map((t) => (
                <button key={t.id} type="button" aria-pressed={pvTool === t.id} onClick={() => pvPickTool(t.id as PlaceValueTool)} className={`${chipBase} ${pvTool === t.id ? chipOn : chipOff}`}>
                  {t.label}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Job">
              {TOOL_TASKS[pvTool].map((k) => (
                <button key={k} type="button" title={TASK_LABELS[k].short} aria-pressed={pvTask === k} onClick={() => pvPickTask(k)} className={`${chipBase} ${pvTask === k ? chipOn : chipOff}`}>
                  {TASK_LABELS[k].label}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Place value ladder level">
              <span className="self-center text-sm font-bold text-slate-700">Level</span>
              {PLACE_VALUE_LADDERS[pvTool].map((l) => (
                <button key={l.level} type="button" title={l.short} aria-pressed={pvLevel === l.level} onClick={() => setPvLevel(l.level)} className={`${chipBase} ${pvLevel === l.level ? chipOn : chipOff}`}>
                  {l.level}: {l.label}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-end gap-3">
              {(['a', ...(isTwoNumberTask(pvTask) ? (['b'] as const) : [])] as const).map((k) => (
                <label key={k} className="text-sm font-bold text-slate-700">
                  {isTwoNumberTask(pvTask) ? (k === 'a' ? 'First' : 'Second') : pvTask === 'find' || pvTask === 'move' || pvTask === 'missing' ? 'Start at' : 'Number'}
                  <input
                    type="number"
                    inputMode="numeric"
                    value={Number.isNaN(pvNumbers[k]) ? '' : (pvNumbers[k] ?? '')}
                    onChange={(e) => setPvNumbers((n) => ({ ...n, [k]: e.target.value === '' ? Number.NaN : Number(e.target.value) }))}
                    className="mt-1 block min-h-10 w-24 rounded-xl border-2 border-slate-200 bg-white px-3 text-base"
                  />
                </label>
              ))}
              {(pvTask === 'compare' || pvTask === 'column_add' || pvTask === 'column_subtract') && (
                <button type="button" onClick={pvLookAlike} className={`${chipBase} ${chipOff}`}>
                  Try a look-alike
                </button>
              )}
            </div>
            {pvLook && pvLookIdx >= 0 && (pvTask === 'compare' || pvTask === 'column_add' || pvTask === 'column_subtract') && (
              <p className="rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-900">
                Look-alike {pvLookIdx + 1} of {pvLook.items.length}: {pvLook.items[pvLookIdx].note} {pvLook.why}
              </p>
            )}
            {pvOk ? (
              <EngineTool
                key={`${pvTool}-${pvTask}-${pvGrade}-${pvLevel}`}
                item={{ method: pvTool, tool: pvTool, thing: '', numbers: { a: pvNumbers.a, b: pvNumbers.b ?? 0 }, task: pvTask, grade: pvGrade, seed: pvSeed }}
                allowNew
                grade={pvGrade}
                toolLevel={pvLevel}
                onNumbersChange={(n) => setPvNumbers(isTwoNumberTask(pvTask) ? n : { a: n.a })}
              />
            ) : (
              <div className="rounded-2xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
                {TOOL_GRADES[pvTool].includes(pvGrade) ? `These numbers don't fit this job for Grade ${pvGrade}.` : `This tool starts in Grade ${TOOL_GRADES[pvTool][0]}.`}{' '}
                <button type="button" className="font-bold underline" onClick={() => pvNew(pvTool, pvTask, pvGrade, pvSeed)}>
                  Use numbers that fit
                </button>
              </div>
            )}
            <Request value={{ tool: pvTool, task: pvTask, numbers: pvNumbers, grade: pvGrade, mode: 'show | try | alone' }} />
          </Panel>

          <Panel
            title="Number concept"
            hint="Quick looks, counting, comparing sets, number bonds, sorting, patterns, ordinal positions and number words. Show me plays it (I do). Let me try asks the questions and points out the next touch (we do). On my own gives no help until a miss (you do). Pick a grade, a tool, a job, a ladder level and a mode."
          >
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-sm font-bold text-slate-700">Grade</span>
              <div className="inline-flex overflow-hidden rounded-full border-2 border-slate-200 bg-white" role="group" aria-label="Number concept grade">
                {[1, 2, 3].map((g) => (
                  <button key={g} type="button" aria-pressed={nsGrade === g} onClick={() => setNsGrade(g)} className={`px-4 min-h-10 text-sm font-bold ${nsGrade === g ? 'bg-gradia-green text-gradia-ink' : 'text-slate-700'}`}>
                    Grade {g}
                  </button>
                ))}
              </div>
              <span className="text-sm font-bold text-slate-700">Mode</span>
              <div className="inline-flex overflow-hidden rounded-full border-2 border-slate-200 bg-white" role="group" aria-label="Number concept mode">
                {(['all', 'show', 'try', 'alone'] as const).map((m) => (
                  <button key={m} type="button" aria-pressed={nsMode === m} onClick={() => setNsMode(m)} className={`px-3 min-h-10 text-sm font-bold ${nsMode === m ? 'bg-gradia-green text-gradia-ink' : 'text-slate-700'}`}>
                    {m === 'all' ? 'All three' : m === 'show' ? 'Show me' : m === 'try' ? 'Let me try' : 'On my own'}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Number concept tool">
              {NS_TOOL_IDS.map((t) => (
                <button key={t} type="button" aria-pressed={nsTool === t} onClick={() => nsPickTool(t)} className={`${chipBase} ${nsTool === t ? chipOn : chipOff}`}>
                  {NS_TOOL_LABELS[t]}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Number concept job">
              {NS_TOOL_TASKS[nsTool].map((k) => (
                <button key={k} type="button" title={NS_TASK_LABELS[k].short} aria-pressed={nsTask === k} onClick={() => setNsTask(k)} className={`${chipBase} ${nsTask === k ? chipOn : chipOff}`}>
                  {NS_TASK_LABELS[k].label}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Number concept ladder level">
              <span className="self-center text-sm font-bold text-slate-700">Level</span>
              {NS_LADDERS[nsTool].map((l) => (
                <button key={l.level} type="button" title={l.short} aria-pressed={nsLevel === l.level} onClick={() => setNsLevel(l.level)} className={`${chipBase} ${nsLevel === l.level ? chipOn : chipOff}`}>
                  {l.level}: {l.label}
                </button>
              ))}
            </div>
            {NS_TOOL_GRADES[nsTool].includes(nsGrade) ? (
              <EngineTool
                key={`${nsTool}-${nsTask}-${nsGrade}-${nsLevel}-${nsSeed}-${nsMode}`}
                item={{ method: nsTool, tool: nsTool, thing: '', numbers: { a: 0, b: 0 }, task: nsTask, grade: nsGrade, seed: nsSeed }}
                modes={nsMode === 'all' ? undefined : [nsMode]}
                autoStart={nsMode !== 'all'}
                allowNew
                grade={nsGrade}
                toolLevel={nsLevel}
              />
            ) : (
              <div className="rounded-2xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">This tool starts in Grade {NS_TOOL_GRADES[nsTool][0]}.</div>
            )}
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" onClick={() => setNsSeed((v) => v + 1)} className={`${chipBase} ${chipOff}`}>
                New numbers (seed {nsSeed})
              </button>
            </div>
            <Request value={{ tool: nsTool, task: nsTask, grade: nsGrade, seed: nsSeed, level: nsLevel, mode: 'show | try | alone' }} />
          </Panel>

          <Panel
            title="Equal groups and sharing"
            hint="Equal groups, early multiplication and early division: are the groups equal, making groups equal, groups of, arrays (turn them: 3 × 5 = 5 × 3), skip counting and repeated addition on a line, times ten with bundles, sharing plates (12 ÷ 3 = 4), sharing or grouping, hops back (12 − 3 − 3 − 3 − 3 = 0) and the fact family. Grade 1 has no multiplication or division. Show me plays it (I do). Let me try asks the questions and points out the next touch (we do). On my own gives no help until a miss (you do)."
          >
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-sm font-bold text-slate-700">Grade</span>
              <div className="inline-flex overflow-hidden rounded-full border-2 border-slate-200 bg-white" role="group" aria-label="Equal groups and sharing grade">
                {[1, 2, 3].map((g) => (
                  <button key={g} type="button" aria-pressed={gpGrade === g} onClick={() => gpPickGrade(g)} className={`px-4 min-h-10 text-sm font-bold ${gpGrade === g ? 'bg-gradia-green text-gradia-ink' : 'text-slate-700'}`}>
                    Grade {g}
                  </button>
                ))}
              </div>
              <span className="text-sm font-bold text-slate-700">Mode</span>
              <div className="inline-flex overflow-hidden rounded-full border-2 border-slate-200 bg-white" role="group" aria-label="Equal groups and sharing mode">
                {(['all', 'show', 'try', 'alone'] as const).map((m) => (
                  <button key={m} type="button" aria-pressed={gpMode === m} onClick={() => setGpMode(m)} className={`px-3 min-h-10 text-sm font-bold ${gpMode === m ? 'bg-gradia-green text-gradia-ink' : 'text-slate-700'}`}>
                    {m === 'all' ? 'All three' : m === 'show' ? 'Show me' : m === 'try' ? 'Let me try' : 'On my own'}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Equal groups and sharing tool">
              {GP_TOOL_IDS.map((t) => (
                <button key={t} type="button" aria-pressed={gpTool === t} onClick={() => gpPickTool(t)} className={`${chipBase} ${gpTool === t ? chipOn : chipOff}`}>
                  {GP_TOOL_LABELS[t]}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Equal groups and sharing job">
              {GP_TOOL_TASKS[gpTool].map((k) => (
                <button
                  key={k}
                  type="button"
                  title={GP_TASK_LABELS[k].short}
                  disabled={!GP_TASK_GRADES[k].includes(gpGrade)}
                  aria-pressed={gpTask === k}
                  onClick={() => setGpTask(k)}
                  className={`${chipBase} ${gpTask === k ? chipOn : chipOff} disabled:opacity-40`}
                >
                  {GP_TASK_LABELS[k].label}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Equal groups and sharing ladder level">
              <span className="self-center text-sm font-bold text-slate-700">Level</span>
              {GP_LADDERS[gpTool].map((l) => (
                <button key={l.level} type="button" title={l.short} aria-pressed={gpLevel === l.level} onClick={() => setGpLevel(l.level)} className={`${chipBase} ${gpLevel === l.level ? chipOn : chipOff}`}>
                  {l.level}: {l.label}
                </button>
              ))}
            </div>
            {GP_TOOL_GRADES[gpTool].includes(gpGrade) && GP_TASK_GRADES[gpTask].includes(gpGrade) ? (
              <EngineTool
                key={`${gpTool}-${gpTask}-${gpGrade}-${gpLevel}-${gpSeed}-${gpMode}`}
                item={{ method: gpTool, tool: gpTool, thing: '', numbers: { a: 0, b: 0 }, task: gpTask, grade: gpGrade, seed: gpSeed }}
                modes={gpMode === 'all' ? undefined : [gpMode]}
                autoStart={gpMode !== 'all'}
                allowNew
                grade={gpGrade}
                toolLevel={gpLevel}
              />
            ) : (
              <div className="rounded-2xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
                {GP_TOOL_GRADES[gpTool].includes(gpGrade) ? 'This job starts in Grade 2 (Grade 1 has no multiplication or division).' : `This tool starts in Grade ${GP_TOOL_GRADES[gpTool][0]} (Grade 1 has no multiplication or division).`}
              </div>
            )}
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" onClick={() => setGpSeed((v) => v + 1)} className={`${chipBase} ${chipOff}`}>
                New numbers (seed {gpSeed})
              </button>
            </div>
            <Request value={{ tool: gpTool, task: gpTask, grade: gpGrade, seed: gpSeed, level: gpLevel, mode: 'show | try | alone' }} />
          </Panel>

          <Panel
            title="Fractions"
            hint="Halves, quarters and eighths. Cut a chapati, an orange or a bar into equal parts and shade one, decide if a cut is really a half (the parts must be the same size), find a fraction of a group (half of 8 is 4), line up fraction strips (2 quarters = 1 half) and compare unit fractions (Grade 3). Grade 1 has no fractions in the seed. Show me plays it (I do). Let me try asks the questions and points out the next touch (we do). On my own gives no help until a miss (you do)."
          >
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-sm font-bold text-slate-700">Grade</span>
              <div className="inline-flex overflow-hidden rounded-full border-2 border-slate-200 bg-white" role="group" aria-label="Fractions grade">
                {[1, 2, 3].map((g) => (
                  <button key={g} type="button" aria-pressed={frGrade === g} onClick={() => frPickGrade(g)} className={`px-4 min-h-10 text-sm font-bold ${frGrade === g ? 'bg-gradia-green text-gradia-ink' : 'text-slate-700'}`}>
                    Grade {g}
                  </button>
                ))}
              </div>
              <span className="text-sm font-bold text-slate-700">Mode</span>
              <div className="inline-flex overflow-hidden rounded-full border-2 border-slate-200 bg-white" role="group" aria-label="Fractions mode">
                {(['all', 'show', 'try', 'alone'] as const).map((m) => (
                  <button key={m} type="button" aria-pressed={frMode === m} onClick={() => setFrMode(m)} className={`px-3 min-h-10 text-sm font-bold ${frMode === m ? 'bg-gradia-green text-gradia-ink' : 'text-slate-700'}`}>
                    {m === 'all' ? 'All three' : m === 'show' ? 'Show me' : m === 'try' ? 'Let me try' : 'On my own'}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Fractions tool">
              {FR_TOOL_IDS.map((t) => (
                <button key={t} type="button" disabled={!FR_TOOL_GRADES[t].includes(frGrade)} aria-pressed={frTool === t} onClick={() => frPickTool(t)} className={`${chipBase} ${frTool === t ? chipOn : chipOff} disabled:opacity-40`}>
                  {FR_TOOL_LABELS[t]}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Fractions job">
              {FR_TOOL_TASKS[frTool].map((k) => (
                <button
                  key={k}
                  type="button"
                  title={FR_TASK_LABELS[k].short}
                  disabled={!FR_TASK_GRADES[k].includes(frGrade)}
                  aria-pressed={frTask === k}
                  onClick={() => setFrTask(k)}
                  className={`${chipBase} ${frTask === k ? chipOn : chipOff} disabled:opacity-40`}
                >
                  {FR_TASK_LABELS[k].label}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Fractions ladder level">
              <span className="self-center text-sm font-bold text-slate-700">Level</span>
              {FR_LADDERS[frTool].map((l) => (
                <button key={l.level} type="button" title={l.short} aria-pressed={frLevel === l.level} onClick={() => setFrLevel(l.level)} className={`${chipBase} ${frLevel === l.level ? chipOn : chipOff}`}>
                  {l.level}: {l.label}
                </button>
              ))}
            </div>
            {FR_TOOL_GRADES[frTool].includes(frGrade) && FR_TASK_GRADES[frTask].includes(frGrade) ? (
              <EngineTool
                key={`${frTool}-${frTask}-${frGrade}-${frLevel}-${frSeed}-${frMode}`}
                item={{ method: frTool, tool: frTool, thing: '', numbers: { a: 0, b: 0 }, task: frTask, grade: frGrade, seed: frSeed }}
                modes={frMode === 'all' ? undefined : [frMode]}
                autoStart={frMode !== 'all'}
                allowNew
                grade={frGrade}
                toolLevel={frLevel}
              />
            ) : (
              <div className="rounded-2xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
                {frGrade === 1 ? 'Grade 1 has no fractions in the seed, so the engine offers none.' : FR_TOOL_GRADES[frTool].includes(frGrade) ? `This job starts in Grade ${FR_TASK_GRADES[frTask][0]}.` : `This tool starts in Grade ${FR_TOOL_GRADES[frTool][0]}.`}
              </div>
            )}
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" onClick={() => setFrSeed((v) => v + 1)} className={`${chipBase} ${chipOff}`}>
                New numbers (seed {frSeed})
              </button>
            </div>
            <Request value={{ tool: frTool, task: frTask, grade: frGrade, seed: frSeed, level: frLevel, mode: 'show | try | alone' }} />
          </Panel>

          <Panel
            title="Maths words"
            hint="Word problems the engine writes itself, the same every time for the same seed. Words stay on screen with the picture and the sum. Pick a story type, a ladder level (0 symbols only, up to 6 where the child builds a story) and a way of showing it."
          >
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-sm font-bold text-slate-700">Grade</span>
              <div className="inline-flex overflow-hidden rounded-full border-2 border-slate-200 bg-white" role="group" aria-label="Word problem grade">
                {[1, 2, 3].map((g) => (
                  <button
                    key={g}
                    type="button"
                    aria-pressed={wordGrade === g}
                    onClick={() => {
                      setWordGrade(g)
                      if (g === 1 && wordLevel === 6) setWordLevel(5)
                    }}
                    className={`px-4 min-h-10 text-sm font-bold ${wordGrade === g ? 'bg-gradia-green text-gradia-ink' : 'text-slate-700'}`}
                  >
                    Grade {g}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Story type">
              {MATHS_STORY_TYPES.map((t) => (
                <button key={t.id} type="button" aria-pressed={wordType === t.id} onClick={() => setWordType(t.id)} className={`${chipBase} ${wordType === t.id ? chipOn : chipOff}`}>
                  {t.label}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Ladder level">
              {WORD_LADDER.filter((l) => l.grades.includes(wordGrade)).map((l) => (
                <button key={l.level} type="button" title={l.short} aria-pressed={wordLevel === l.level} onClick={() => setWordLevel(l.level)} className={`${chipBase} ${wordLevel === l.level ? chipOn : chipOff}`}>
                  {l.level} · {l.label}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Representation">
              {REPRESENTATIONS.map((r) => (
                <button key={r.id} type="button" title={r.short} aria-pressed={wordRep === r.id} onClick={() => setWordRep(r.id)} className={`${chipBase} ${wordRep === r.id ? chipOn : chipOff}`}>
                  {r.label}
                </button>
              ))}
            </div>
            <EngineTool
              key={`${wordType}-${wordGrade}-${wordLevel}-${wordRep}-${wordSeed}`}
              item={{ method: 'word_problem', tool: 'word_problem', thing: '', numbers: { a: 0, b: 0 }, storyType: wordType, ladderLevel: wordLevel, seed: wordSeed, grade: wordGrade, representation: wordRep }}
              allowNew
              grade={wordGrade}
              onNewStory={() => setWordSeed((s) => s + 1)}
            />
            <Request value={{ tool: 'word_problem', storyType: wordType, ladderLevel: wordLevel, grade: wordGrade, seed: wordSeed, mode: 'show | try | alone', representation: wordRep }} />
          </Panel>
        </div>
      </div>
    </div>
  )
}
