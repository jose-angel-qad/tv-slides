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
| Cycles | `src/slides/cycles/` | Single location | One bar per asset against one dashed target line, blue within target, amber in grace, red past it; one Target column; Inactive as a hatched bar colored by the same phase rule; product code in the header | Per-asset timing against one target with grace zones, state badge under the name, icon in a reserved slot so value and word columns align |
