import { useMemo, useRef, useState } from "react";
import { ALL_MODES } from "../../core/modes";
import { newDecisionState, pickDecision, decisionResult, type DecisionState } from "../../core/decision";
import {
  MATCH_RULE,
  RELATION_WORDS,
  compareScene,
  type CompareScene,
} from "../../packs/maths/numberSense/compareSets";
import { tapPoint } from "../../packs/maths/numberSense/shared";
import { DragTemplate, type DragRound } from "../../templates/DragTemplate";
import { ExerciseShell, type TurnCtx } from "../../templates/ExerciseShell";
import type { ToolEvent } from "../events";
import { ladderLevelOf } from "../../packs/maths/numberSense/items";
import { numberToWords } from "../../packs/maths/placeValue/numbers";
import { GROUP_COLOURS, Hit, INK, PURPLE, SUN, Stage, ThingAt } from "./art";
import { Ring, Tally, nextTarget, useSeed } from "./parts";
import { NsFooter, ToolTitle, type NsToolProps } from "./Shell";
import { useNsRun } from "./useNsRun";

const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/**
 * Comparing sets: more, fewer or the same. Two rows of things. By matching, a line joins each thing in the top row to a
 * partner below and what is left over has more. By counting, the child counts both rows and picks "more than", "fewer
 * than" or "the same as". Spread out against close together is a trap: size does not tell how many.
 */
export const CompareSetsTool = ({
  task = "compare_match",
  n,
  b,
  grade = 1,
  seed = 1,
  toolLevel,
  modes = ALL_MODES,
  allowNew = true,
  autoStart = false,
  onNew,
  onEvent,
}: NsToolProps) => {
  const { sd, next } = useSeed(seed, onNew);
  const level = toolLevel ?? ladderLevelOf("compare_sets", task as never);
  const scene = useMemo(
    () => compareScene({ task, grade, level, seed: sd, n, b }),
    [task, grade, level, sd, n, b],
  );
  const key = `compare_sets|${scene.task}|${grade}|${sd}|${scene.a}|${scene.b}`;
  if (scene.mode === "match")
    return <MatchGame scene={scene} task={task} grade={grade} level={level} sd={sd} itemKey={key} onEvent={onEvent} />;
  return <CompareRows scene={scene} sd={sd} level={level} itemKey={key} modes={modes} allowNew={allowNew} autoStart={autoStart} next={next} onEvent={onEvent} />;
};

const ALONE_TURNS = 3;
const METHOD = "compare_sets_compare_match";
const ART = (id: string) => (size: number) => <ThingAt id={id} x={0} y={0} size={size} />;

/** One very short sentence for a wrong tap (never the long reason). */
const wrongLine = (picked: string, s: CompareScene) => (picked === "same" ? "Some have no partner." : s.relation === "same" ? "Every one has a partner." : "That one has fewer.");

/**
 * The pick at the end of an alone turn: the child taps the set that has more (the sets themselves, no answer buttons), or the one
 * "same" sign when the two sets can be equal (a matching game can always give two equal sets). Vibe reacts in the centre.
 */
const MorePick = ({ scene, ctx, report, itemKey, seed, level }: { scene: CompareScene; ctx: TurnCtx; report: (e: ToolEvent) => void; itemKey: string; seed: number; level: number; }) => {
  const step = scene.steps.find((s) => s.id === "compare_which_more");
  const d = step?.decision;
  const [state, setState] = useState<DecisionState>(newDecisionState);
  const t0 = useRef(Date.now());
  if (!d) return null;
  const pick = (id: string) => {
    if (state.resolved || state.wrong.includes(id)) return;
    const r = pickDecision(d, state, id);
    setState(r.state);
    report({ type: "step_result", result: decisionResult(d, { itemId: itemKey, seed, mode: "alone", representation: "concrete", outcome: r.outcome, hintsUsed: r.state.wrong.length, ms: Date.now() - t0.current, toolLevel: level, methodId: METHOD }) });
    if (r.outcome === "wrong") ctx.react(Math.abs(scene.a - scene.b) === 1 && id !== "same" ? "close" : "wrong", wrongLine(id, scene));
    else if (r.state.helped) ctx.react("close", "This one has more.");
    else ctx.react("right");
    if (r.state.resolved) ctx.finishTurn();
  };
  const cls = (id: string) =>
    `flex min-h-16 flex-1 items-center justify-center rounded-2xl border-2 p-2 ${state.resolved && id === d.correct ? "border-[#F5A524] bg-[#FFF4DC]" : state.wrong.includes(id) ? "border-[#F5A524]/40 bg-[#FFF9EC] opacity-60" : "border-[#DED9EE] bg-white"}`;
  const set = (id: "a" | "b") => {
    const count = id === "a" ? scene.a : scene.b;
    const thing = id === "a" ? scene.thingA : scene.thingB;
    return (
      <button key={id} type="button" aria-label={`${count} ${thing.many}`} disabled={state.resolved || state.wrong.includes(id)} onClick={() => pick(id)} className={`${cls(id)} min-w-[40%] flex-wrap gap-1`}>
        {Array.from({ length: count }, (_, i) => (
          <svg key={i} viewBox="-6 -6 12 12" className="h-8 w-8" aria-hidden>
            <ThingAt id={thing.id} x={0} y={0} size={11} />
          </svg>
        ))}
      </button>
    );
  };
  return (
    <div className="flex flex-wrap items-stretch justify-center gap-3 px-2">
      {set("a")}
      {set("b")}
      <button type="button" aria-label="The same" disabled={state.resolved || state.wrong.includes("same")} onClick={() => pick("same")} className={`${cls("same")} min-w-16 flex-none font-brand text-3xl font-bold text-[#5B3FA8]`}>
        = <span className="text-base">the same</span>
      </button>
    </div>
  );
};

/**
 * Compare by matching on the exercise shell: Vibe matches one set to the other (demo), the child and Vibe do one, then the child
 * does three alone, dragging each thing to a partner. What is left over glows, and in the alone turns the child says which has more.
 * Reports the same step_result events as before (the match drop, then the "which has more" decision).
 */
const MatchGame = ({ scene, task, grade, level, sd, itemKey, onEvent }: { scene: CompareScene; task: string; grade: number; level: number; sd: number; itemKey: string; onEvent?: (e: ToolEvent) => void; }) => {
  const scenes = useMemo(
    () => Array.from({ length: ALONE_TURNS + 2 }, (_, t) => (t === 0 ? scene : compareScene({ task, grade, level, seed: sd + t * 7919 }))),
    [scene, task, grade, level, sd],
  );
  const sceneOf = useRef(new WeakMap<DragRound, CompareScene>());
  const point = useMemo(() => tapPoint("compare_match_up", "Match them up.", MATCH_RULE), []);
  const round = (t: number): DragRound => {
    const s = scenes[Math.min(t, scenes.length - 1)];
    const r: DragRound = {
      items: Array.from({ length: s.a }, (_, i) => ({ id: `a${i}`, art: ART(s.thingA.id), label: `${s.thingA.one} ${i + 1}` })),
      targets: Array.from({ length: s.b }, (_, i) => ({ id: `b${i}`, art: ART(s.thingB.id), label: `${s.thingB.one} ${i + 1}` })),
    };
    sceneOf.current.set(r, s);
    return r;
  };
  const emit = (e: ToolEvent) => onEvent?.(e);
  return (
    <DragTemplate
      title="Compare the sets"
      mode="match"
      turns={ALONE_TURNS}
      bubbles={{ demo: "Watch me match them up.", together: "Your turn with me. Drag one to a partner.", alone: "Match them all.", done: "All matched up." }}
      question="Which has *more*?"
      round={round}
      onEvent={onEvent}
      onPlace={(e) => {
        if (e.phase === "demo") return;
        emit({ type: "step_result", result: decisionResult(point, { itemId: itemKey, seed: sd, mode: e.phase === "alone" ? "alone" : "try", representation: "concrete", outcome: e.ok ? "correct" : "wrong", hintsUsed: 0, ms: e.ms, toolLevel: level, methodId: METHOD }) });
      }}
      doneSay={(r) => {
        const s = sceneOf.current.get(r);
        if (!s) return "";
        const diff = Math.abs(s.a - s.b);
        const big = s.a > s.b ? s.thingA : s.thingB;
        return s.relation === "same" ? "Every one has a partner. It is the same!" : `${diff} ${diff === 1 ? big.one : big.many} ${diff === 1 ? "has" : "have"} no partner. ${capital(big.many)} have more!`;
      }}
      answer={({ round: r, ctx }) => {
        const s = sceneOf.current.get(r);
        return s ? <MorePick key={ctx.turn} scene={s} ctx={ctx} report={emit} itemKey={itemKey} seed={sd} level={level} /> : null;
      }}
    />
  );
};

const CompareRows = ({
  scene,
  sd,
  level,
  itemKey: key,
  modes,
  allowNew,
  autoStart,
  next,
  onEvent,
}: {
  scene: CompareScene;
  sd: number;
  level: number;
  itemKey: string;
  modes: NsToolProps["modes"] & object;
  allowNew: boolean;
  autoStart: boolean;
  next: () => void;
  onEvent?: (e: ToolEvent) => void;
}) => {
  const run = useNsRun({
    steps: scene.steps,
    itemKey: key,
    seed: sd,
    representation: "concrete",
    toolLevel: level,
    methodId: `compare_sets_${scene.task}`,
    modes,
    autoStart,
    onEvent,
  });
  const target = nextTarget(run);
  const { a, b: bb, w, relation } = scene;
  // counting runs on the exercise shell: bigger things (as big as the spacing allows) in a slightly shorter picture
  const counting = scene.mode === "count";
  const gap = scene.posA.length > 1 ? scene.posA[1].x - scene.posA[0].x : 10;
  const size = counting ? Math.min(10, gap * 0.95) : scene.size;
  // one compact block: the two rows are close, so the matching lines are short
  const h = counting ? 44 : 48;
  const yA = counting ? 17 : 15;
  const yB = 33;
  const nameA = 6;
  const nameB = counting ? 43 : 44;
  const posA = scene.posA.map((p) => ({ x: p.x, y: yA }));
  const posB = scene.posB.map((p) => ({ x: p.x, y: yB }));
  const m = Math.min(a, bb);
  const matching = scene.mode !== "count";
  const matched = run.hist.filter((id) => id.startsWith("a-")).length;
  const allMatched = matching && matched >= m;
  const showA = matching ? run.done >= m + 2 : run.done >= 1;
  const showB = matching ? run.done >= m + 2 : run.done >= 2;
  const finished = run.done >= scene.steps.length;
  const bigRow = a > bb ? "a" : "b";
  const sentence =
    relation === "same"
      ? `${a} is the same as ${bb}`
      : `${a} is ${RELATION_WORDS[relation]} ${bb}`;
  const words =
    relation === "same"
      ? `${numberToWords(a)} is the same as ${numberToWords(bb)}`
      : `${numberToWords(a)} is ${RELATION_WORDS[relation]} ${numberToWords(bb)}`;
  const tIdx = target && target.startsWith("a-") ? Number(target.slice(2)) : -1;

  const picture = (
    <>
      <div className="mx-auto w-full max-w-xl">
        <Stage
          w={w}
          h={h}
          label={`${scene.thingA.many} above, ${scene.thingB.many} below`}
          hits={
            matching &&
            posA.map((p, i) => (
              <Hit
                key={i}
                w={w}
                h={h}
                x={p.x}
                y={p.y}
                size={size * 1.25}
                label={`${scene.thingA.one} ${i + 1}`}
                onClick={() => run.onTap(`a-${i}`)}
                refCb={run.refFor(`a-${i}`)}
                disabled={!run.tapping}
              />
            ))
          }
        >
          <text
            x={4}
            y={nameA}
            fontSize={5}
            fontWeight={700}
            fill={INK}
            className="font-brand"
          >
            {capital(scene.thingA.many)}
            {showA ? ` · ${a}` : ""}
          </text>
          <text
            x={4}
            y={nameB}
            fontSize={5}
            fontWeight={700}
            fill={INK}
            className="font-brand"
          >
            {capital(scene.thingB.many)}
            {showB ? ` · ${bb}` : ""}
          </text>
          {matching &&
            posA
              .slice(0, matched)
              .map((p, i) =>
                posB[i] ? (
                  <line
                    key={`l${i}`}
                    x1={p.x}
                    y1={p.y + size * 0.55}
                    x2={posB[i].x}
                    y2={posB[i].y - size * 0.55}
                    stroke={PURPLE}
                    strokeWidth={0.8}
                  />
                ) : null,
              )}
          {posA.map((p, i) => (
            <ThingAt
              key={`a${i}`}
              id={scene.thingA.id}
              x={p.x}
              y={p.y}
              size={size}
            />
          ))}
          {posB.map((p, i) => (
            <ThingAt
              key={`b${i}`}
              id={scene.thingB.id}
              x={p.x}
              y={p.y}
              size={size}
            />
          ))}
          {allMatched &&
            relation !== "same" &&
            (bigRow === "a" ? posA : posB)
              .slice(m)
              .map((p, i) => (
                <circle
                  key={`x${i}`}
                  cx={p.x}
                  cy={p.y}
                  r={size * 0.7}
                  fill="none"
                  stroke={SUN}
                  strokeWidth={1.1}
                  strokeDasharray="2.4 1.6"
                />
              ))}
          {tIdx >= 0 && posA[tIdx] && (
            <Ring x={posA[tIdx].x} y={posA[tIdx].y} r={size * 0.72} />
          )}
        </Stage>
      </div>
      {(showA || showB) && (
        <div className="space-y-1">
          {showA && (
            <Tally
              filled={a}
              colour={GROUP_COLOURS[0]}
              label={`${a} in the top row`}
            />
          )}
          {showB && (
            <Tally
              filled={bb}
              colour={GROUP_COLOURS[1]}
              label={`${bb} in the bottom row`}
            />
          )}
        </div>
      )}
    </>
  );
  const content = (
    <div className="space-y-3">
      <ToolTitle
        title={finished ? sentence : "Compare the sets"}
        say={run.S.sayNow}
      />
      {finished && (
        <p className="font-brand-body text-lg font-bold text-brand-purple">
          {capital(words)}.
        </p>
      )}
      {picture}
      <NsFooter run={run} modes={modes} allowNew={allowNew} onNew={next} />
    </div>
  );
  if (!counting) return content;
  const say = run.S.sayNow;
  return (
    <ExerciseShell
      title="Compare the sets"
      phase={run.mode === "show" ? "demo" : run.mode === "alone" ? "alone" : "together"}
      bubbles={{ demo: "Watch me count.", together: "Count each row.", alone: "Count each row." }}
      bubbleText={say.text || undefined}
      bubbleTone={say.tone === "bad" ? "soft" : say.tone === "good" ? "praise" : undefined}
      stage={() => (
        <div className="flex h-full flex-col justify-center gap-2 overflow-y-auto">
          {picture}
        </div>
      )}
      footer={<NsFooter run={run} modes={modes} allowNew={allowNew} onNew={next} />}
      onEvent={onEvent}
    />
  );
};
