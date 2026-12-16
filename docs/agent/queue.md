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
| Scoreboard | researched | agent/slides | Researcher notes ready (source-notes). Next: Planner, which picks the form from the data. | 2026-12-15 |
| Leaderboard | researched | agent/slides | Researcher notes ready (source-notes). Next: Planner, which picks the form from the data. | 2026-12-15 |
| Shift Dashboard | researched | agent/slides | Researcher notes ready (source-notes). Next: Planner, which picks the form from the data. | 2026-12-15 |
| Run Dashboard | researched | agent/slides | Researcher notes ready (source-notes, with proposed key question). Next: Planner, which picks the form from the data. | 2026-12-15 |
| Up/Down Stream | researched | agent/slides | Researcher notes ready (source-notes, with proposed key question). Next: Planner, which picks the form from the data. | 2026-12-15 |
| Throughput Dashboard | researched | agent/slides | Researcher notes ready (source-notes, with proposed key question). Next: Planner, which picks the form from the data. | 2026-12-15 |
| Maintenance Status | not started | agent/slides | Blocked: not in the Knowledge Base and never researched. Researcher pass started 2026-12-16 to find what the code answers and which questions go to the product owner. | 2026-12-16 |
| SPC Dashboard | not started | agent/slides | Blocked: not in the Knowledge Base and never researched. Researcher pass started 2026-12-16 to find what the code answers and which questions go to the product owner. | 2026-12-16 |

### Single location

| Slide | State | Branch | Pending question | Updated |
| --- | --- | --- | --- | --- |
| Pareto | published | main | - | 2026-12-16 |
| Counts | published | main | - | 2026-12-14 |
| Hourly OEE | published | main | - | 2026-12-14 |
| Hourly Counts | published | main | - | 2026-12-14 |
| Units/Man Hour | published | main | - | 2026-12-14 |
| Run Speed | published | main | - | 2026-12-14 |
| Cycles | published | main | Updated to the shared cycle design (Cycle run card, state icon, solid bars). Still approved; the update goes out with the PR. | 2026-12-15 |
| Run (Fast Cycles) | published | main | - | 2026-12-16 |
| Shift (Fast Cycles) | published | main | - | 2026-12-16 |
| Discrete Location | published | main | - | 2026-12-14 |
| Discrete Station | published | main | - | 2026-12-14 |
| Line Balance | published | main | - | 2026-12-14 |
| Run Throughput | published | main | - | 2026-12-14 |
| Shift Throughput | published | main | - | 2026-12-14 |
| Operations | researched | agent/slides | Researcher notes ready (source-notes, with proposed key question). Next: Planner, which picks the form from the data. | 2026-12-15 |
| X-Bar R | researched | agent/slides | Researcher notes ready (source-notes, with proposed key question). Next: Planner, which picks the form from the data. | 2026-12-15 |

### Other

| Slide | State | Branch | Pending question | Updated |
| --- | --- | --- | --- | --- |
| News | published | main | - | 2026-12-14 |
| Company Update | published | main | - | 2026-12-14 |
| Welcome | published | main | - | 2026-12-14 |
| Highlight (with its Company Inherited Highlight variant) | published | main | - | 2026-12-14 |

## Notes

- The Cycles, Discrete, Hourly and Line Balance slides were redesigned with the five-agent pipeline. No slide is in `pending approval` right now.
- Slides sent back to `not started` on December 15, 2026 (Scoreboard, Leaderboard, Shift Dashboard, Run Dashboard, Up/Down Stream, Throughput Dashboard, Pareto, Run (Fast Cycles), Shift (Fast Cycles), Operations, X-Bar R), then researched the same day; Run (Fast Cycles) and Shift (Fast Cycles) were rebuilt and published on December 16, 2026: they were designed before the Researcher had the code context, and the Multiple location ones copy earlier slides and force cards where a table or another component may fit better. Each one goes through Researcher, Planner and Builder again; the old build is only a starting point.
- SPC Dashboard stays under Multiple location (it already is in this table and in the Slide Design Guide).
- Highlight and Company Inherited Highlight are one slide with an inherited variant, as in Storybook.
