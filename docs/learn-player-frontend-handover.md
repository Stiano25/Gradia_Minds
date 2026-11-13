# Learn player: frontend handover

How the new Learn page works now that the system, not the child, picks what comes next. Branch `claude/project-thread-8e8cy0` (not merged into main yet). Grades 1 to 3, Numbers only, for now.

## In short

- The page is `/learner/learn` (`frontend/src/pages/learner/LearnPath.tsx`).
- The child never picks a mode. There are no Show me / Let me try / On my own buttons.
- The page asks the server "what next?", plays one short activity (about 3 questions), sends back one result for the whole round, then asks again.
- The server's rules engine (no AI) decides everything: which step, whether to show a worked example first (Show me), when to step back to something easier, and when to bring an old step back for a quick check.
- The frontend's job is to play what it is given and report the result. It should never decide what to teach.

## The loop

```
          ┌──────────────────────────────────────────────┐
          ▼                                              │
  GET /api/learner/path/next                             │
          │                                              │
   type = "none" ──► "You've finished everything for now"│
          │                                              │
   type = "step" or "review"                             │
          ▼                                              │
  Play activity.items in EngineLessonBlock (systemDriven)│
          │                                              │
          ▼                                              │
  POST /path/round   (or /path/review if activity.review)│
     body {stepId, correct, hinted}                      │
          │                                              │
   activity.why and not a review? ──► Why question       │
          │                          POST /path/why      │
          ▼                                              │
  Result card with one "Next" button ────────────────────┘
```

- `correct` is true when every scored (non-show) item was right.
- `hinted` is true when any hint was used.

## API endpoints and shapes

All endpoints are under `/api/learner` and need the learner's login.

### GET /path/next

```ts
{
  type: 'none' | 'step' | 'review'
  stepId?: string
  showMe?: boolean
  title?: string          // adult wording
  childTitle?: string     // child wording; use this on screen
  showReason?: 'new' | 'struggle' | null
  activity?: {
    stepId: string
    stageIndex: number
    stage: {...}          // sent but not needed by the UI
    showMe: boolean
    review?: boolean
    items: EngineLessonItem[]
    why?: { decision?: string; childPrompt?: string; explanation?: string }
  } | null
}
```

Each item is an engine item: `{ method | tool, task, mode: 'show' | 'try' | 'alone', numbers: {a, b, c?}, cpa, narration?: {intro, lines}, storyContext? }`.

- With `showMe`, the items are [show, try, try].
- Without it, there are 3 items: try at stage 0, on my own after that.
- A review gives 3 on-my-own items.
- `narration` (the Show me words) is written by the engine and uses the item's real numbers.
- `storyContext` (Kenyan names and things for word problems) comes only from stories an admin has approved.

### POST /path/round

Body `{ stepId, correct, hinted }`. Returns `{ state, finished, steppedBackTo, next }`. The page today uses only `finished` and `steppedBackTo`, then calls `/next` again.

### POST /path/review

Same body. Returns `{ state, next }`.

### POST /path/why

Body `{ stepId }`. Returns `{ state }`.

### Errors

- 401: not logged in.
- 400: no grade, or NOT_FINISHED.
- 404: UNKNOWN_STEP.
- 409: OUT_OF_SCOPE (outside Grades 1 to 3).
- 500: anything else.

## Screens and states

Phases: `loading → playing / none / error → saving → why (if any) → result → loading…`

**Headers**
- Review: "Quick check".
- Show me after struggling: "Let's try again together".
- Show me on a new step: "Let's learn: {childTitle}".
- Otherwise: "Let's practise: {childTitle}".

**Inside the activity** (EngineLessonBlock)
- Labels "Watch · n of N" and "Your turn · n of N".
- Buttons "Now you try", "Next one", "Done", and "Watch again".
- A miss adds one easier rescue example and turn (once per activity).

**Result card**
- Stepped back: "Let's practise something that helps first".
- Finished: "You did it!"
- Clean round: "Great job! You got them all right."
- Otherwise: "Nice trying! Let's keep going…"
- Review: "You remembered it!" or "Good try!"

**Other states**
- Nothing left: "You've finished everything for now".
- Error: "Oops, something went wrong" with "Try again".
- The page scrolls to the top on every phase change.

## Rules the UI must keep

1. No mode buttons. Tools hide them through `SystemDrivenContext` (`frontend/src/engine/core/SystemDriven.tsx`).
2. Never decide Show me on the client. Use `showMe` and `mode` from the server.
3. One "Next" button on the result card. No skipping or choosing steps.
4. Show each question once (DecisionCard hides its duplicate prompt in system-driven mode).
5. Send exactly one round result per activity.
6. Keep words short and plain, for a child who knows nothing yet.

### What the rules engine does

The frontend doesn't need to copy any of this. It's here to explain what the child sees.

- A clean round moves up a stage. 2 wrong in a row drops a stage and brings back Show me. 3 wrong in a row steps back to a prerequisite.
- A step is finished after 2 clean rounds at its last stage.
- Reviews are spaced by the engine: about 1 day at first, shorter after mistakes or hints, then longer after each clean check (1 hour to 60 days).
- Order: due reviews first, then steps in progress, then new steps whose prerequisites are done.

## Still changing, and where the code lives

**Still changing**
- Worst-case guardrails are in: a step steps back at most twice (then the child stays on it with Show me), double submits are ignored, and bad saved state is reset.
- Fixed: if POST /path/round (or /path/review) fails, "Try again" now re-sends that round instead of skipping it. The server ignores an identical round sent again within 2 seconds, so a double tap is safe.
- Not built yet in the UI: a progress map, a list of upcoming reviews, translated labels (they are hard-coded English for now).
- Learn rounds don't update the old BKT mastery scores yet.
- Grade 3 thousands (piece and column) is not built yet.

**Code**
- Page: `frontend/src/pages/learner/LearnPath.tsx`
- Player: `frontend/src/engine/core/EngineLessonBlock.tsx` (props `plan`, `systemDriven`, `onItemResult`, `onDone`)
- Mode hiding: `frontend/src/engine/core/SystemDriven.tsx`
- API client: `frontend/src/lib/api.ts`
- Server: `backend/learner/services/stepPathService.js`, `backend/learner/controllers/stepPathController.js`
- Rules: `backend/engine/rules/path.js`, `backend/engine/rules/activity.js`
- Skill map: `backend/engine/skillMap/steps.js`, `docs/skill-map-g1-3-numbers.md`
