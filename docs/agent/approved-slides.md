# Approved slides

Graphic references for the Planner, Builder and Reviewer. Only slides the user approved are listed. The user (or Ops, on the user's explicit approval) adds a row when a slide is approved.

How to use them:

- **Graphic reference only**: shell, tokens, type roles, card style, radii, spacing rhythm and chart language. Look at them to match the finish, never to copy content or elements.
- **Layout reuse**: allowed only when the new slide answers the same kind of question with the same shape of data. The plan must say so and why.
- Each slide's design plan is in the header comment of its `.vue` file.

| Slide | Folder | Group | Form | Good graphic reference for |
| --- | --- | --- | --- | --- |
| Run Throughput | `src/slides/run-throughput/` | Single location | Hero KPI with support tiles and an hourly bar chart | KPI tiles, status band, hourly bar chart language |
| Company Update | `src/slides/company-update/` | Other | Content container with one attachment | Attachment view, empty and loading states |
| Highlight | `src/slides/highlight/` | Other | Content container with attachment and text | Attachment plus text composition, inherited line |
| News | `src/slides/news/` | Other | Compact log in one card | Rows, categories, cut last row with fade |
| Welcome | `src/slides/welcome/` | Other | Spotlight container with top bar and people grid | Container with top bar, portraits, layouts by count |
| Run Speed | `src/slides/run-speed/` | Single location | Gauge hero with value and pace line, status band, race track with ghost car, time column and 3-fact list | Gauge hero with a pace marker, race-track gamification, time column timeline |
| Counts | `src/slides/counts/` | Single location | Single-trend line chart with a planned-rate reference, stops and slowdowns marked as bands, current rate in the card header | Single trend line with a planned-rate reference, marked periods and the current value in the chart card header |
| Cycles | `src/slides/cycles/` | Single location | Shared Cycle run card on top (average against target, whole minutes), one table with the asset and its state icon before the name, Current cycle bars against one dashed target line (blue within target, amber in grace, red past it), and a delta column with its icon in a reserved slot; Inactive is a solid bar, no hatch | Per-asset timing against one target with grace zones, the shared run card, state icon before the name |
| Run (Fast Cycles) | `src/slides/run-fast-cycles/` | Single location | Shared run card on top (product, progress, average cycle against target); one table in three parts: Asset with its state icon, Current cycle bars on a sunken section, This run with the N of M within target card and the last 12 finished cycles as color squares, a divider between the parts | Per-asset cycle timing with a run card, a sunken section for the live cycle, 12 history squares with one result per asset |
| Discrete location | `src/slides/discrete-location/` | Single location | Hero KPI tile with the Status band, OEE stat tile with its target in the footer, stacked fact card, hourly bar chart with a target step | Hero tile with a verdict in words, stat tile with a target footer, stacked fact card |
| Hourly counts | `src/slides/hourly-counts/` | Single location | One hourly bar chart in a chart card, each bar against its own hour's target step; metric-only 44 px title, verdict on the right | Hourly bar chart with per-hour targets, large chart title with a quiet verdict |
| Hourly OEE | `src/slides/hourly-oee/` | Single location | One hourly bar chart in a chart card, each bar against its own hour's OEE target; metric-only 44 px title, verdict on the right | Hourly bar chart with per-hour OEE targets, title on the same baseline as the verdict |
| Units per man hour | `src/slides/units-man-hour/` | Single location | One hourly bar chart in a chart card, each bar against its own hour's target rate; metric-only 44 px title, verdict on the right | Hourly bar chart with per-hour rate targets, the same chart card header as the other hourly slides |
| Discrete station | `src/slides/discrete-station/` | Single location | Hero KPI tile with the timer and its unit, Average step time stat tile with an Under or Over target footer, one fact card (Steps completed, Quality), Top problems compact pareto with neutral bars and a marker per planned problem, hourly bar chart | Hero timer with its unit, stat tile with a target footer, compact ranked bars with a marker and a legend |
| Shift throughput | `src/slides/shift-throughput/` | Single location | Hero KPI tile with units of the shift plan and the gap in the Status band, a crew size tile at one third of the width, and the units per hour chart | Hero tile at two thirds with a secondary tile at one third, Status band verdict, crew size indicator |
| Line Balance | `src/slides/line-balance/` | Single location | One chart card: steps completed per station as blue bars, fixed-size WIP cards on one connector between them with High and Low alerts, the bottleneck bar in red, two quiet gridlines, alert rule on the right | Flow between stations with fixed-size nodes on a shared connector, alert cards with the KPI gradient, one quiet highlight bar |
