# Round done: the message system, v1 (draft for the coordinator, then Stiano)

Every line is two parts: a short heading with energy, and a small line under it with the fact or the next move.
No line claims mastery after one round. No line blames the learner.
Rule set aside: rule 17 (no clever slogans) does not apply to learner celebrations, because Stiano asked for Duolingo-style energy.

## 1. Moments: when a line applies (each has a real trigger)
Checked in code: the player knows the 5 marks in order (right, close, wrong), the score, roundCount (all rounds on this lesson) and visitRoundCount (rounds this visit) (useLessonPlayer.ts:93-98, 159-161). Build item = the app doesn't have it yet.

The most specific moment wins, in this order:
1. **Learned** [BUILD: server signal]. The earned-card moment, its own screen.
2. **Comeback**: this round is 4-5 and the last round was 0-3 [BUILD: keep the last round's score].
3. **Perfect first try**: 5/5 on the very first round of the lesson (roundCount = 1).
4. **Perfect**: 5/5.
5. **So close to perfect**: 4 right + 1 close.
6. **Strong finish**: 4/5 with the miss early, last 3 right.
7. **Strong**: 4/5.
8. **Keeps going**: 3rd round or more in this visit (visitRoundCount >= 3) and 3/5 or less.
9. **Good**: 3/5.
10. **Ended on a right one**: 0-2, but the last answer right.
11. **Tough**: 0-2.

## 2. Lines per moment
**Learned** (sub: "{lesson} is now in your deck.")
- It's yours!
- Card earned!
- You earned this one!
- Look what you've built!

**Comeback** (sub: "From {last} to {n} in one round.")
- What a comeback!
- Now that's a turnaround!
- You came back swinging!
- Look at that jump!

**Perfect first try** (sub: "5 of 5, first time out.")
- First try, perfect!
- Straight in, no slips!
- Nailed it first time!

**Perfect** (sub: "5 of 5 right on the first try.")
- Perfect round!
- Five for five!
- Clean sweep!
- Not a single slip!
- Flawless!
- Every single one!

**So close to perfect** (sub: "4 right, and one was so close.")
- So close to perfect!
- A whisker from five!
- Almost a clean sweep!

**Strong finish** (sub: "Last 3 right in a row.")
- Strong finish!
- You found your rhythm!
- Finished on fire!

**Strong** (sub: "4 of 5 right on the first try.")
- Brilliant work!
- You're on a roll!
- Sharp thinking!
- Look at you go!
- That's the way!
- Big round!

**Keeps going** (sub: "Round {visitRound} today. That's real work.")
- Look at you sticking with it!
- You keep showing up!

**Good** (sub: "Next round practises step {step}.")
- Good going!
- Solid work!
- Getting stronger!
- Keep that energy!
- You're building it!

**Ended on a right one** (sub: "That last one was spot on.")
- Ended on a high!
- That last one? Spot on!
- Now you're warming up!

**Tough** (sub: "Here's the idea once more.")
- We'll crack this together!
- Stick with it, you've got this!
- Let's go through it again together.

## 3. Never repeating ourselves
- **Shuffle bag per moment:** every line in a moment's list shows once before any line comes back, and never the same line twice in a row. Remembered per learner on the device [BUILD: shuffle memory].
- **Specific beats generic:** because the most specific moment wins, a learner sees varied moments, not only "Strong".
- **Light touch on rare moments:** Comeback, Perfect first try and Learned are rare, so they feel special.

## 4. Being creative: changing the words
- **Slots** in the sub line use the round's real facts: {n}, {lesson}, {step}, {last}, {visitRound}.
- **Topic flavour lines (proposal):** each lesson family gets 2 or 3 extra lines that play on its own topic, used only for Perfect and Strong. They are written once per family [BUILD: written via DeepSeek, then reviewed]. Examples:
  - Ratio: "Perfectly in proportion!"
  - Integers: "Positive results all round!"
  - Fractions: "No half measures here!"
  - Indices: "Power moves!"
- **Kiswahili sprinkle (option for Stiano):** now and then, a Kiswahili praise word in place of an English heading: "Safi sana!", "Hongera!", "Poa kabisa!". This is a question for Stiano; nothing is decided.
- **Copy checks** apply to every line: would a teen say it aloud? Could it read as blame? Does it claim mastery?
