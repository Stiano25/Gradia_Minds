# Task: "We do" wrong-answer explainer lines (DeepSeek)

You are working in the Gradia Minds repo (`E:\EduVibe Ke`). Stiano reviews everything. Do NOT commit or push. Do NOT run `git checkout`, `switch`, `reset`, `clean`, `stash` or `pull`. Never write the word "claude".

## What this is for
In the lesson player, a "We do" item asks the learner to type an answer (for example "Simplify 8 : 20. Type the numbers with and."). When the answer is not right yet, the screen keeps the learner's answer in yellow and shows ONE short explainer line in place of the keypad, then a "Try again" button. The lesson files have no such lines today. You write them.

The line must help the child understand what went wrong with the thinking, using the numbers in the item. It is shown in a handwritten-style font at about 22px on a phone, so it must be short.

## Files you may read
- `backend/concept-brain/lessons/<NODE>.md`: section `## We do` (the items, each with its step tags like `(s2, s3)` and its right answer) and `## Mistake map` (named mistakes: wrong answer for the I do example, what the child did, failing step, feedback).
- `backend/concept-brain/lessons/<NODE>.screens.json`: key `weDoInstructions` (the text the child sees for each We do item, in order).
- `backend/concept-brain/lessons/FORMAT.md`: the lesson file format.
- Read nothing else. Do not read `node_modules`, `tmp-*` folders or the frontend.

## Files you may write
- ONLY new files: `handover/wedo-lines-out/<NODE>.json`, one per node. Do not edit any lesson file, template, pool, player-data or code. (Stiano and the coordinator wire the lines in afterwards.)

## Scope
The nodes to do, and the batch size, are given to you by Stiano in the message that pastes this file (default: 10 nodes per run; every node that has a `## We do` section with items). Skip a node with no We do items and say so.

## What to write per We do item
For each We do item (1-based `item` number, same order as `weDoInstructions`):
1. Work out the right answer yourself and confirm it equals the answer written in the `.md`. If they differ, write no lines for that item and report it under `problems`.
2. List 2 to 4 likely wrong answers for THIS item, found by applying each relevant mistake in the Mistake map (match on the item's step tags and on what the child did) to the item's own numbers. Work the wrong answer out step by step in your head or by code; never guess it. Skip a mistake that does not apply to this item.
3. For each wrong answer write one `line` that says what the child likely did and what is true instead, with this item's numbers.
4. Also write one `fallback` line for the item, used when the typed answer matches none of the listed wrong answers. It must be true for any wrong answer, so it names the idea (not a number the child typed) and points at the first step to check.

## Output JSON schema (one file per node)
```json
{
  "nodeId": "RATIO-8.01",
  "items": [
    {
      "item": 1,
      "prompt": "Simplify 8 : 20. Type the numbers with and.",
      "rightAnswer": "2 and 5",
      "wrong": [
        {
          "answer": "4 and 10",
          "mistakeId": "RATIO-8.01/m4",
          "failingStep": "s4",
          "line": "4 and 10 can still be halved. Divide until nothing shares a factor."
        }
      ],
      "fallback": "Check the GCD first. Then divide both parts by it."
    }
  ],
  "problems": []
}
```
- `answer` uses the same form the child types: numbers joined with "and" (for example "3 and 4 and 7"), money as plain numbers, no units unless the item asks for them.
- `mistakeId` must exist in that node's Mistake map. `failingStep` must be a step id suffix (s1, s2 ...) listed in that node's Step boxes table.
- `problems` lists anything you skipped or were unsure about, as plain sentences.

## Tone rules (teaching style)
- Understand first. Say what is true about the maths idea, then what to look at. Never only restate the right answer.
- No blame. Never say "wrong", "mistake", "error", "fail", "incorrect", "you forgot", "you should have", "you didn't". Say what the number does, or what the answer shows: "4 and 10 still both halve."
- No chore words or orders: avoid "just", "simply", "easy", "obviously", "remember", "be careful", "make sure", "you must", "you need to", "try harder".
- Do not use "we" as a nag and do not praise ("good try", "nearly").
- Plain short English for ages 7 to 14 (match the lesson's own level). Present tense. No jargon beyond the lesson's own terms.
- 6 to 16 words per line, one sentence or two very short ones. Fallback: 6 to 14 words.
- Use the item's real numbers, never the I do example's numbers. Use `:` for ratios as the lesson does, "and" for lists, and "÷" and "×" signs. Rounded decimals keep their zeros (12.70, not 12.7).
- No emoji, no mascots, no red-alert wording, no exclamation marks.
- Never reveal the right answer in a `wrong[].line` or the `fallback`. Name the idea or the step instead.

## Validation checklist (do all, then paste the result in your report)
1. Write a throwaway Node script OUTSIDE the repo folders `backend/` and `frontend/` (for example `handover/wedo-lines-out/check.mjs`) that, for every output file, checks:
   - valid JSON matching the schema; every We do item in the `.md` has an entry; `item` numbers are 1..N in order;
   - `rightAnswer` equals the `.md` answer; each `wrong[].answer` differs from `rightAnswer` and from the other wrong answers of that item;
   - each wrong answer was recomputed by code from the item's numbers and the mistake's described action, and matches;
   - word count of each line is within the limits above; no banned word from the tone rules appears (case-insensitive); no `!`; the right answer text does not appear inside `line` or `fallback`;
   - every `mistakeId` and `failingStep` exists in that node's lesson file.
2. Print 3 random items per node as: prompt, wrong answer, line. Read them yourself. Fix any line that is false, odd or blaming.
3. Report: nodes done, number of items, number of wrong-answer lines, anything skipped and why, and the checker's output.

## Report format (short)
Files written, counts per node, the checker result, `problems` collected, and anything you were unsure about.
