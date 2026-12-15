# Slide workflow

The main Claude Code session is the coordinator. It runs four agents in a line and relays questions to the user. Agents never call each other, so a stopped agent can be resumed with the user's answer.

```
Ops (sync) > Researcher > Planner > Builder (first pass) > Reviewer <> Builder (up to 3 rounds) > user review > Builder (all scenarios) > user approval > Ops (close)
```

| Agent | File | Model | Job |
| --- | --- | --- | --- |
| Researcher | `.claude/agents/slide-researcher.md` | Sonnet | Reads the Redzone TV iOS code and the application server (read only). Explains how the slide and each metric work today, how it is configured, and checks the key question. Writes a technical note and a human note in `docs/agent/source-notes/` (gitignored). |
| Planner | `.claude/agents/slide-planner.md` | Opus | Understands the information and writes the plan. Stops if anything is missing. |
| Builder | `.claude/agents/slide-builder.md` | Sonnet | Builds the slide and components with `emil-design-eng`. First pass: base scenario and a negative or extreme case. |
| Reviewer | `.claude/agents/slide-reviewer.md` | Sonnet | Judges UI (`emil-design-eng`) and information (`design:design-critique`), and adds an advisory second opinion from Gemini (`docs/agent/gemini-review-prompt.md`). Returns PASS, RETURN or STOP. |
| Ops | `.claude/agents/slide-ops.md` | Haiku | Sync of the guide at the start; checks, commit, audit and docs at the close. |

Supporting files: `docs/agent/system-rules.md` (rules for Builder and Reviewer), `docs/agent/approved-slides.md` (graphic references), `docs/agent/slide-design-guide.md` (synced from the Google Doc).

## Steps

1. **Sync.** Ops (sync) refreshes the guide if the Google Doc changed.
1b. **Research.** The Researcher reads the code and writes `docs/agent/source-notes/<slide>.md` (technical, for the Planner) and `<slide>-how-it-works.md` (human, for the Google Doc). The Planner reads the technical note instead of the repositories. The human note goes into the doc only through Ops (close) with the user's approval. The Researcher never edits the doc and never rewrites the key question.
2. **Plan.** Planner writes the plan in the slide's `.vue` header. If it replies `BLOCKED`, the coordinator shows the questions to the user, then resumes the same Planner with the answers (SendMessage). Nothing advances while it is blocked.
3. **Build.** Builder, first pass. A `BLOCKED` reply goes to the user the same way. If the Builder shows the plan needs to change, the coordinator sends it back to the Planner with the problem.
4. **Review loop, up to 3 rounds.** Before each round the coordinator copies the slide folder to `docs/agent/review/<slide>/round-<n>/` (gitignored) and keeps the report. A fresh Reviewer reviews (from round 2 it also gets the previous report).
   - `PASS`: go to step 5.
   - `RETURN`: the Builder fixes the blocking findings, then a new Reviewer round.
   - `STOP`, or still `RETURN` after round 3: the coordinator stops and shows the user the three outputs (what each round changed, its verdict and findings, and the reviewer's alternatives). The user refines.
   - **Gemini opinion.** The Reviewer also asks Gemini (round 1, and the last round if the slide changed; at most two calls per slide). The coordinator gives the Reviewer the neutral slide context and the user's closed decisions for this slide, never the plan. Gemini is advisory: the Reviewer accepts or rejects each finding with a reason. If Gemini returns `QUESTION: AT RISK` or `WRONG`, the coordinator relays it to the user before more rounds. If Gemini is unavailable, the review goes on.
5. **User review.** The coordinator reports the Storybook URLs, what was built, the Reviewer's verdict and non-blocking findings. The user gives feedback.
6. **Feedback.** Information or intent feedback goes to the Planner (then Builder and Reviewer again). Visual feedback goes to the Builder, then one Reviewer round. While iterating, no docs, audit or commits (see "Closing").
7. **All scenarios.** When the user approves the first pass, the Builder builds every remaining scenario of the guide. One Reviewer round covers the new stories.
8. **Closing.** Only when the user explicitly approves the slide (or, at the end of a long session, the named slides), the coordinator runs Ops (close).

## Rules for the coordinator

- Give each agent only what it needs: the slide name, the paths of the files to read, and the user's answers. Do not paste long context into briefs.
- The Reviewer never receives the plan. Gemini receives only the key question, the must show list, neutral slide context, the user's closed decisions and the screenshots.
- Gemini runs through `agy` on the user's personal Google account with a weekly quota (about 3 to 5 percent per call). The coordinator runs `node scripts/gemini-quota.mjs` before a review loop (exit 0: 10 percent or more left; 1: less; 2: `agy` unavailable; 3: quota unreadable) and reports the remaining quota to the user when it is low or unreadable.
- Read `docs/agent/queue.md` at the start of a session and update it after each step (state, branch, pending question, date). `approved` and `published` belong to Ops: the coordinator never writes them.
- When an agent replies `BLOCKED`, copy its question and options into the `Pending question` column of `docs/agent/queue.md` until the user answers, then clear it.
- After each Reviewer round, save its report to `docs/agent/review/<slide-folder>/round-<n>/report.md` (gitignored), so the morning report can read it.
- Never run Ops (close) on its own initiative. Never write `Approved` anywhere except through Ops after the user's explicit approval.
- Report to the user in Spanish; docs and code in American English.
