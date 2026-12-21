# Stuck lesson for parents: step-by-step walk-through, plan v1 (Dec 20, for the coordinator, then Stiano)

Stiano (Dec 20, 9:48), on the screen that opens from a stuck subject: the card lists "× first, then +", "Stuck", "Mistakes, most common first", "Added first ×6", "Left the answer top-heavy" and says nothing a parent can use. "You're supposed to guide them step by step. Show them." The "Next: Integers" link is hidden, so a parent doesn't know how to move on. And "Pick a time together" makes no sense while the parent is still looking at the mistake.
I looked at the screens myself (g0, g-work and g1 in app-concepts/parent-home-sentence-v2/).

My reading, for Stiano to confirm: walk the parent through the mistake one idea per screen, the same "understand first" way we teach learners. Show the question, what the child did, why it goes wrong, and the right way. Only then say what to do with the child.

## Target
- Who: a parent who may not remember this maths, and may be tired or not confident in English.
- Job: understand the one mistake well enough to say it in a sentence, and know one thing to do about it.
- Success: the parent can retell it ("Amani adds before multiplying") and does the one task with the child.

## Today X, becomes Y, because Z
1. One card that lists everything becomes a short walk-through with one idea per screen and Next at the bottom, with "Step 2 of 5" at the top. Because: understand-first teaching style, and Stiano's "step by step".
   - Screen 1, the question: "Amani keeps getting this one wrong", with the question large. Small line: "Needed for the next lesson, brackets with fractions."
   - Screen 2, what Amani does: Amani's own working plays out line by line (2/3 + 1/2 = 7/6, then × 3/4 = 7/8). A handwritten note with an arrow points at the + and says "added first". Small line: "6 of Amani's 9 tries went this way."
   - Screen 3, why: "× comes before +." A quick check for the parent: "Which part comes first?" The parent taps the × part, gets it right, and only then sees Next.
   - Screen 4, the right way: the fix plays out (1/2 × 3/4 = 3/8, then 2/3 + 3/8 = 1 1/24), taken from the lesson's own worked steps, unchanged.
   - Screen 5, how to help: one concrete thing to do, such as "Give Amani this question and ask: which part do you do first?" Two buttons: "Do it now" and "Remind me later". Only "Remind me later" opens the time wheel.
2. The "Mistakes, most common first" list with ×6 and ×2 is removed. The main mistake becomes screen 2, with its count in words. A second mistake appears only if it is common (more than a third of the tries), as its own short walk-through.
3. The tiny "Next: Integers" link becomes a clear end screen. After step 5 there is a full-width "Next: Subtracting integers" button and "Back to Amani" under it. The steps bar at the top is labelled, so the parent always knows where they are.
4. "Pick a time together" on every screen is removed. The action comes only on step 5, worded as the task itself.
5. "Needs a refresh" lessons (not stuck) get a shorter version with 3 screens: the question, the right way, and "Gradia brings it back in Amani's next lessons". There is no parent task, because Gradia handles these.

## Data (checked / to build)
- Real: the Order of steps lesson, its question and the worked fix (the current prototype's work screen), the Stuck rule (mastery.js stuck), and the child's wrong answer. The pool stores the learner's wrong answer.
- To build: the child's full working line by line. Gradia stores answers, not working. Screen 2 can rebuild the working from the known mistake pattern ("added first" gives 7/6, then 7/8), and should say "this is how 7/8 comes about", not claim it shows Amani's own writing. Decision for Stiano.
- "Do it now" means the parent hands the phone to the child for that one question. This is a new flow and needs a decision.

## Open decisions (for decisions-to-answer.md)
- Screen 2: show the working rebuilt from the answer (honest label), or only the answer?
- "Do it now": our pick is a prompt the parent asks aloud now, with the child's redo arriving in their own next lesson on their own login as the proof (flows-and-components-plan-v1 action A). The alternative is handing the phone to the child, which the earlier flows plan moved away from.
- Screen 2 pick: rebuild the working from the stored answer, labelled honestly.
