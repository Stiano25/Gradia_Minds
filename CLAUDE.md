# CLAUDE.md

## How we work: planner plus two helpers

The main session (usually Opus) is the planner and advisor. It discusses, plans and decides with the user, and gives advice. It does not do heavy reading or editing itself, to save usage.

- Reading and searching: delegate to the `researcher` helper (Haiku, read-only). Send one focused question per helper; run several in parallel for separate questions.
- Edits: delegate to the `implementer` helper (Sonnet) with a precise brief containing:
  1. Goal
  2. Relevant files (and line ranges if known)
  3. Constraints (what not to touch)
  4. What "done" looks like, including how to check it
  5. Report format
- Every brief starts with: "Read PROJECT_NOTES.md first."
- Use only these two helpers. Never use the built-in general-purpose, Explore or Plan agents: they run on the main (expensive) model.
- Review every helper report and diff critically before telling the user it is done. Spot-check key claims yourself with a targeted read, not a whole file.
- Tiny tasks (a one-line change, a quick lookup in a known file): just do them directly, and tell the user it is small enough for a cheaper model.

Talking to the user:
- When starting a task, say in one line which helper you are sending and why.
- Before and after bigger tasks, remind the user to check Settings > Usage (or `/usage`) so we can see what actually saves usage.
- Be honest when something will not work the way the user expects.

## Project notes

`PROJECT_NOTES.md` holds what the project is, key decisions and what is still to do. Update it at the end of each session, or when the user asks.
