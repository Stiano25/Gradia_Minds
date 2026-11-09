## Three kinds of user

## Learner

Follows a path of lessons for their grade, reads each lesson, then takes an adaptive quiz.

pages/learner /api/learner

## Parent

Should see how their child is doing. Today the screen shows sample data and can’t link a child.

pages/parent no parent API yet

## Admin

Loads the curriculum, generates lessons with AI, reviews and approves questions, reads learner reports.

pages/admin /api/admin


## What EduVibe is for, and what exists

The goal

Every subject, Grades11t010

The content today

Maths, Grades1to 3

Everything proposed later is designed for the full range. The first builds start where the content and templates already are.


## Content follows the CBC curriculum’s shape

## Curriculum design

one per grade, from the official PDF

## Subject

Mathematics,

Science...

## Strand

Numbers

## Sub-strand

Addition, with its learning outcomes

## Lesson

teaching blocks plus a quiz bank

## Units

One unit sub-strand, numbered in the order a

per

learner unlocks them. Table: units.

## Outcomes and prerequisites

Every learning outcome gets a key. Edges say which outcomes build on which. Tables: curriculum_outcomes, prerequisite_edges.


## What we store about each learner

| Table | in it |
| --- | --- |
| users, | account, role, grade, chosen learning preference |
| lesson_progress | per lesson: progress percentage and whether it’s complete |
| skill_attempts | every answer: outcome key, correct or not, time taken |
| skill_mastery | per outcome: status, plus a BKT probability of knowing it |
| question_bank_serves | which bank question was shown to whom |
| prerequisite_remediation_events | when a child was sent back to an earlier skill |
| adaptive_modality_signal_log | why each question was picked |

Answer times are already recorded, which most of the future ideas in this deck need.


## Read these first

| docs/quiz-systems-audit.md | the two quiz stores, and how scoring was decided |
| --- | --- |
| docs/quiz-generation-full-audit.md | how a quiz is generated, step by step |
| docs/unit-backend-state.md | units, unlocking and the learner path |
| docs/question-group-model-spec.md | where the question model is heading |
| backend/README.md | settings and admin endpoints, partly out of date |


## The generation pipeline


## Quiz questions come from two places

## Templates

Written in code. Each skill has a ladder of steps from easy to hard, and every question is made fresh with new numbers. The answer is right by construction.

Only Grade 1 to 3 addition, subtraction and number concepts so far.

## The question bank

Written by the AI in batches. Each question waits as “pending” until an admin approves it, then it’s attached to lessons that were waiting for it.

Used for everything templates don’t cover.


## Five kinds of question a child can answer

| Type | What the child does | Code |
| --- | --- | --- |
| multiple_choice | taps one of a few answers, sometimes pictures | quizOptions.js |
| numeric_entry | types a number on a big keypad | numericEntry.js |
| drag_to_target | drags objects into a box to count | countIntoBox.js |
| matching_pairs | joins each item to its partner | matchingPairs.js |
| odd_one_out | picks the one that doesn’t belong | oddOneOut.js |

Column addition and subtraction get their own layout and worked steps. Pictures are drawn from templates, not generated images.


## Alesson has two parts. Only one adapts.

## The teaching

Written once by the AI: two or three short text blocks and two pictures.

A strong child and a struggling child read exactly the same thing, and nothing changes if they don’t get it.

Same for child

every

## The quiz

A pool of questions. After each answer, the engine scores every unseen question and serves the best fit.

Two children taking the same lesson get a different order of questions.


## One quiz, answer by answer

2

3

1

The server builds a session and signs it.

4

The browser sends back the answer, the time taken and the session.

The server grades it, records the attempt and updates mastery.

It picks the next question: a retry, a twin, or the best-scoring new one.

This repeats until the main questions run out. Then the child sees a practice score, and the result is saved to lesson_progress.


## How the next question is chosen

| Every unseen question earns points if... | Points |
| --- | --- |
| its outcome hasn’t been covered yet | 50 |
| it’s the outcome the child just got wrong | 40 |
| it shows steps, after a wrong hard question | 35 |
| it’s at the level of thinking we want next | 20 |
| it suits a struggling or a strong child | 10 to 25 |
| it matches the preferred way to learn | 8 |
| its difficulty fits the child’s mastery | 5 |
| a little randomness | Oto3 |

The highest score is served next.

covering every outcome matters most; the learning preference barely counts


## What the quiz does after each answer

| When the child... | The quiz... |
| --- | --- |
| gets “4 + 3” wrong | stays on that skill, makes it easier or shows the steps, and uses new |
|   | numbers on the retry |
| answers wrong, or very fast, in Grade 1 | sends a “twin” question with new numbers a little later, to check it |
|   | wasn’t a guess |
| keeps getting a skill right | brings harder questions sooner |
| chose “how I like to learn” | leans slightly toward pictures, steps or practice |

The quiz can tell a child is struggling. All it can do about it is ask easier questions.


## Mastery, one outcome at a time

## What drives decisions

These five statuses. The quiz uses them to pick easier or harder questions.

## What runs alongside

A simple knowledge-tracing model (BKT) estimates the chance the child knows the skill. It’s stored but doesn’t steer anything yet.


## After the quiz, the pathis fixed

607

is

the first

a lesson

done.

The next

task

counts

as

in

curriculum

always

yet done,

unlocked

lesson

order.

not

is

shown in reports but

unlock one

after

another.

Mastery

which

change

doesn’t

lesson

next.

comes


## Stepping back exists, but it guesses

| After two fails | the lesson offers a similar, easier lesson from a lower grade, page found by the AI |
| --- | --- |
| Fixed links | come from curriculum order: earlier sub-strands in the same grade, and the same strand a grade below. They pair every later outcome with earlier one. every |
| Suggested links | come from fail streaks: the AI proposes a link to another topic, and it waits for an admin fo review it. |

None of these tests the child before sending them back. It’s one hop, chosen without evidence.


## What's worth keeping

- © No AI-written question reaches a child until a person approves it.

- © Grade 3 maths templates give a correct answer with fresh numbers every time.

- (© The twin question catches lucky guesses.

- © Wrong options already carry a tag for the mistake behind them.


## Some screens are still demos

XP, streaks, the parent dashboard and lesson discussion either live only in the child’s browser or show made-up children. A brand-new learner starts with a 3-day streak and 250 XP.

What a new parent sees

“Sarah Wanjiku, Grade 4”


## Subtraction marks right answers wrong

08-94=4 [|]

The said: “The answer is 192.” app

When a question has no formula and no operation set, the checker falls back to adding the two numbers.

fix thie first


## The score doesn’t match the answers

What the child got

What the app showed

“You know this one”

correct

If the score is wrong, the pass mark, the step-back and every parent report built on it are wrong too.


## A child who fails can’t try again

## “Keep going” goes nowhere.

After a low score there’s no retake, and only one lesson can be opened.

The children who struggle are the ones we most need to learn from, and right now

the ones who hit a wall.


## The activity doesn’t fit the numbers

The AI chooses the activity, and nothing checks whether it makes sense for


## What the pilot should tell us

| Did they learn? | The same 10-minute fest before and after. Paper is fine. |
| --- | --- |
| Where do they get stuck? | Which question, which activity, how many resets. |
| Does stepping back help? | Do children who retry or go back recover on that skill? |
| Do they come back? | Sessions per child, per week. |
| Did someone help? | One tap at the end of each session, so parent help doesn’t blur |
|   | the results. |
