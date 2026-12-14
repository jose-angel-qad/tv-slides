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
| Scoreboard | pending approval | agent/slides | Assumptions in questions.md | 2026-12-14 |
| Leaderboard | pending approval | agent/slides | Assumptions in questions.md | 2026-12-14 |
| Shift Dashboard | pending approval | agent/slides | Assumptions in questions.md | 2026-12-14 |
| Run Dashboard | pending approval | agent/slides | Assumptions in questions.md | 2026-12-14 |
| Up/Down Stream | pending approval | agent/slides | Assumptions in questions.md | 2026-12-14 |
| Throughput Dashboard | pending approval | agent/slides | Assumptions in questions.md | 2026-12-14 |
| Maintenance Status | not started | agent/slides | Definition pending | 2026-12-14 |
| SPC Dashboard | not started | agent/slides | Definition pending | 2026-12-14 |

### Single location

| Slide | State | Branch | Pending question | Updated |
| --- | --- | --- | --- | --- |
| Pareto | pending approval | agent/slides | Assumptions in questions.md | 2026-12-14 |
| Counts | published | main | - | 2026-12-14 |
| Hourly OEE | published | main | - | 2026-12-14 |
| Hourly Counts | published | main | - | 2026-12-14 |
| Units/Man Hour | published | main | - | 2026-12-14 |
| Run Speed | published | main | - | 2026-12-14 |
| Cycles | published | main | - | 2026-12-14 |
| Run (Fast Cycles) | pending approval | agent/slides | Assumptions in questions.md | 2026-12-14 |
| Shift (Fast Cycles) | pending approval | agent/slides | Assumptions in questions.md | 2026-12-14 |
| Discrete Location | published | main | - | 2026-12-14 |
| Discrete Station | published | main | - | 2026-12-14 |
| Line Balance | published | main | - | 2026-12-14 |
| Run Throughput | published | main | - | 2026-12-14 |
| Shift Throughput | published | main | - | 2026-12-14 |
| Operations | pending approval | agent/slides | Assumptions in questions.md | 2026-12-14 |
| X-Bar R | pending approval | agent/slides | Assumptions in questions.md | 2026-12-14 |

### Other

| Slide | State | Branch | Pending question | Updated |
| --- | --- | --- | --- | --- |
| News | published | main | - | 2026-12-14 |
| Company Update | published | main | - | 2026-12-14 |
| Welcome | published | main | - | 2026-12-14 |
| Highlight (with its Company Inherited Highlight variant) | published | main | - | 2026-12-14 |

## Notes

- The Cycles, Discrete, Hourly and Line Balance slides were redesigned with the five-agent pipeline. The slides in `pending approval` are earlier round 2 drafts that have not gone through Researcher, Planner and the Gemini review yet.
- Highlight and Company Inherited Highlight are one slide with an inherited variant, as in Storybook.
