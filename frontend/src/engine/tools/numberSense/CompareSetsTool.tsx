import { useMemo } from "react";
import { ALL_MODES } from "../../core/modes";
import {
  RELATION_WORDS,
  compareScene,
} from "../../packs/maths/numberSense/compareSets";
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
  const { a, b: bb, w, size, relation } = scene;
  // one compact block: the two rows are close, so the matching lines are short
  const h = 48;
  const yA = 15;
  const yB = 33;
  const nameA = 6;
  const nameB = 44;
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

  return (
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
          {allMatched && relation !== "same" && (
            <text
              x={96}
              y={bigRow === "a" ? nameA : nameB}
              textAnchor="end"
              fontSize={4.2}
              fontWeight={700}
              fill={INK}
              className="font-brand"
            >
              left over
            </text>
          )}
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
      <NsFooter run={run} modes={modes} allowNew={allowNew} onNew={next} />
    </div>
  );
};
