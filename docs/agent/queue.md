# Slide queue

One row per slide: where it is in the pipeline and what is blocking it. The coordinator reads it at the start of a session and updates it after each step.

**Approval source.** The official source of approval is the audit sheet (Redzone TV Audit, tab Slides). `approved` and `published` are written only by Ops, after the user's explicit approval. The coordinator never writes them. Every `published` slide is approved, and the published list in `.storybook/main.ts` matches `docs/agent/approved-slides.md` (the Planner uses the approved slides as design references).

## States

| State | Meaning |
| --- | --- |
| not started | Nothing done beyond the definition in the guide. |
| researched | The Researcher has the code facts and the slide's captures, enough to design it fully. |
| planned | The Planner has written a plan at least once. |
| built | The Builder has built the first scenarios. |
| in review | The Reviewer (and Gemini) is on a round. |
| pending approval | Built and reviewed, waiting for the user. |
| approved | The user approved it (Ops writes this). |
| published | Approved and live on the personal site (Ops writes this). |

## Slides

Branch: `main` for published slides, `agent/slides` for the rest. Updated is the date the row last changed.

### Multiple location

| Slide | State | Branch | Pending question | Updated |
| --- | --- | --- | --- | --- |
| Scoreboard | not started | agent/slides | Back to research: the design predates the code context. Research with the code, re-plan from the data (no generic cards) and rebuild. | 2026-12-15 |
| Leaderboard | not started | agent/slides | Back to research: the design predates the code context. Research with the code, re-plan from the data (no generic cards) and rebuild. | 2026-12-15 |
| Shift Dashboard | not started | agent/slides | Back to research: the design predates the code context. Research with the code, re-plan from the data (no generic cards) and rebuild. | 2026-12-15 |
| Run Dashboard | not started | agent/slides | Back to research: the design predates the code context. Research with the code, re-plan from the data (no generic cards) and rebuild. | 2026-12-15 |
| Up/Down Stream | not started | agent/slides | Back to research: the design predates the code context. Research with the code, re-plan from the data (no generic cards) and rebuild. | 2026-12-15 |
| Throughput Dashboard | not started | agent/slides | Back to research: the design predates the code context. Research with the code, re-plan from the data (no generic cards) and rebuild. | 2026-12-15 |
| Maintenance Status | not started | agent/slides | Definition pending | 2026-12-14 |
| SPC Dashboard | not started | agent/slides | Definition pending | 2026-12-14 |

### Single location

| Slide | State | Branch | Pending question | Updated |
| --- | --- | --- | --- | --- |
| Pareto | not started | agent/slides | Back to research: the design predates the code context. Research with the code, re-plan from the data (no generic cards) and rebuild. | 2026-12-15 |
| Counts | published | main | - | 2026-12-14 |
| Hourly OEE | published | main | - | 2026-12-14 |
| Hourly Counts | published | main | - | 2026-12-14 |
| Units/Man Hour | published | main | - | 2026-12-14 |
| Run Speed | published | main | - | 2026-12-14 |
| Cycles | published | main | Updated to the shared cycle design (Cycle run card, state icon, solid bars). Still approved; the update goes out with the PR. | 2026-12-15 |
| Run (Fast Cycles) | approved | agent/slides | Approved by the user on 2026-12-15 (pending publication until the PR merges). | 2026-12-15 |
| Shift (Fast Cycles) | not started | agent/slides | Back to research: the design predates the code context. Research with the code, re-plan from the data (no generic cards) and rebuild. | 2026-12-15 |
| Discrete Location | published | main | - | 2026-12-14 |
| Discrete Station | published | main | - | 2026-12-14 |
| Line Balance | published | main | - | 2026-12-14 |
| Run Throughput | published | main | - | 2026-12-14 |
| Shift Throughput | published | main | - | 2026-12-14 |
| Operations | not started | agent/slides | Back to research: the design predates the code context. Research with the code, re-plan from the data (no generic cards) and rebuild. | 2026-12-15 |
| X-Bar R | not started | agent/slides | Back to research: the design predates the code context. Research with the code, re-plan from the data (no generic cards) and rebuild. | 2026-12-15 |

### Other

| Slide | State | Branch | Pending question | Updated |
| --- | --- | --- | --- | --- |
| News | published | main | - | 2026-12-14 |
| Company Update | published | main | - | 2026-12-14 |
| Welcome | published | main | - | 2026-12-14 |
| Highlight (with its Company Inherited Highlight variant) | published | main | - | 2026-12-14 |

## Notes

- The Cycles, Discrete, Hourly and Line Balance slides were redesigned with the five-agent pipeline. No slide is in `pending approval` right now.
- Slides sent back to `not started` on December 15, 2026 (Scoreboard, Leaderboard, Shift Dashboard, Run Dashboard, Up/Down Stream, Throughput Dashboard, Pareto, Run (Fast Cycles), Shift (Fast Cycles), Operations, X-Bar R): they were designed before the Researcher had the code context, and the Multiple location ones copy earlier slides and force cards where a table or another component may fit better. Each one goes through Researcher, Planner and Builder again; the old build is only a starting point.
- Highlight and Company Inherited Highlight are one slide with an inherited variant, as in Storybook.
