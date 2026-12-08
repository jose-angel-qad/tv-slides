<script setup lang="ts">
// =============================================================================================
// ROUND 10 (user decision "A", 2026-12-08). Latest word; rounds 9 and 8 below hold where not overridden.
// Nothing in the product exempts an Inactive asset from the target or the grace period (the total
// clock includes inactive time), so an Inactive cycle escalates by elapsed time like any other:
// - Bar: the 45 degree hatch stays (hatchCss; it says "not cooking") and takes the phase color:
//   text/secondary within T, status/warning/content past T up to T + G, status/negative/content past
//   T + G (same tokens as the solid bars). Hatch = state, color = timing.
// - Target cell: within T "Xm inactive" (neutral, no icon, reserved icon slot); past T "Xm overrun"
//   with the warning or negative icon and color, exactly like an Active row. The badge under the
//   name still says Inactive. The run average counts these cycles.
// - Legend: the "Inactive" hatch swatch stays neutral (the key for the hatch); the phase swatches
//   explain the color. Shown only when the run has an Inactive asset.
// ROUND 9 (user decisions), still valid: the Active badge icon (play_arrow) is green,
// status/positive/content (a deliberate exception to the status economy); Inactive stays gray; no
// NoTarget story (the no-target code path stays, not exposed). Round 9's "Inactive stays neutral
// past the target" is withdrawn by round 10.
// Round 8 edits: where it says "Bar: blue within T, amber past T, red past T + G", that holds for
// Active asset bars; an Inactive bar is the same colors as a hatch (round 10).
// =============================================================================================
// Design plan, ROUND 8 (business change, 2026-12-08). Overrides rounds 4 to 7 below wherever they
// differ; everything not named here stays (DataTable, fixed row heights 88 to 148, nothing touching
// card edges, token only, one card per run summary, Rejected and No product message band, badge
// under the name, end label with halo, clamp with cut mark, overlay breaks on band rows).
// Sources: docs/agent/wireframes/cycles-business-change.md (business change and user decisions,
// fixed), docs/agent/source-notes/cycles.md and run-fast-cycles.md (grace period source). Logged
// in docs/agent/questions.md, "Cycles (round 8 plan, business change)".
//
// Question (proposal for the guide, not edited): "Is each asset's cycle within its target time,
// and which ones are past the grace period?" Why: the active target is gone, so "on time" now has
// one meaning (elapsed cycle vs target cycle duration), and past grace is the point where the
// platform opens a stoppage someone must allocate: that is the action the floor takes.
//
// Understanding
// Data:
// - TMIN (ideal cycle, the product's total cycle duration after the change; per product and unit
//   of measure, cycle targets on the server). OEE target: location, or the product's override.
// - Target cycle duration T = TMIN / OEE target (30m / 0.5 = 60m). Computed once per run section,
//   rounded to whole minutes (the slide shows whole minutes; logged).
// - Grace period G (minutes): location preference cycleGracePeriod, or the product's grace on its
//   cycle target (run-fast-cycles.md). Business: "custom value from the platform". 0 when unset.
// - Per asset, newest cycle: elapsed (now - start, waiting included), state from the LATEST status
//   period (Active / Inactive) or result (Rejected / No product). Active time is no longer a measure
//   on this slide: it survives only as the Active / Inactive state.
// - Run: product name, SKU (run.product SKU, already in the data: "product code"), completed of
//   planned with unit, average cycle time of FINISHED cycles of the run (averageCycleSeconds).
// Intent: show which asset's cycle is running long (amber: overrun inside grace, still recoverable)
// and which is past grace (red: a stoppage is open and needs allocating), so the crew goes to that
// asset. Run summary gives context: progress and how finished cycles averaged vs the target.
// Required elements (business change + user decisions + guide items that still apply):
// - One bar per asset, one target line, overrun zone then grace zone right of it.
// - Bar: blue within T, amber past T, red past T + G. One right column: time left / time past T.
// - Asset state Active, Inactive, Rejected, No product (filled play_arrow, pause, delete, block).
// - Run progress (guide). Product code subtle, right of the product name. No lot code.
// - Average cycle time (guide; "average active" no longer has a target, see Not shown).
//
// Answer (hero): the chart column. Each bar against the one target line and the two tinted zones
// answers "within target, overrun, or past grace" from the back of the room; the right column is the
// precise reading. Row hero column = chart (system-rules: the chart answers, numbers secondary).
//
// Timing rule (cycleTiming.ts rewrite): phase = 'within' if elapsed <= T; 'overrun' if T < elapsed
// <= T + G; 'past-grace' if elapsed > T + G (strictly greater, whole minutes, as round 4). Delta =
// |T - elapsed| (time past the TARGET, not past grace, per user decision). G = 0: no overrun phase,
// past T is red at once (same as Fast Cycles and as the platform: stoppage at T + 0).
//
// Must show, mapped:
// - Within / overrun / past grace per asset -> bar color (data/neutral, status/warning/content,
//   status/negative/content; whole bar, not segments, as the brief's "completely red") + right
//   column delta with icon (below) + zone the bar end sits in.
// - Time left or time past target -> right column, one line.
// - Elapsed cycle time -> end label after the bar (only place it is written, one number on the chart).
// - Asset state -> RunStatusBadge plain compact under the name.
// - Run progress -> summary ProgressBar + "8 of 50 lots".
// - Average cycle time -> summary "Avg. cycle 56m".
// - Product code -> summary, right of the product name.
//
// Element specs (Builder)
// Run summary (one card, unchanged frame): product name (card-title, wraps) then the SKU on the same
//   line, body, text/secondary, spacing-sm gap, no separator glyph, no "SKU" label (data, not a
//   label). No SKU: nothing. Then progress (320 px) and count as round 7. Right: ONE average,
//   "Avg. cycle" label (body, text/secondary) + value (chart-value). Status by the same rule as the
//   bars: neutral within T; StatusIcon warning 32 + value in status/warning/content when overrun;
//   StatusIcon negative + status/negative/content past T + G. "-" when null. No "/ 60m".
// Table: DataTable, three columns: Asset | chart minmax(0, 1fr) | Target (end aligned).
//   Asset (width from the longest name and the "No product" badge, about 400 px, Builder measures;
//   freed width goes to the chart): line 1 name card-title; line 2 badge plain compact only. The
//   216 px badge slot is dropped (it aligned the lot codes, which are gone).
//   Target column header, one line: dashed line key (40 px, the chart's target stroke) + "Target
//   60m" (body, text/secondary). No target: "Target –".
//   Target cell, one line, 3-slot grid [icon 32][value][word], fixed slots so values share one right
//   edge and words one left edge in every row (round 7 balance kept):
//     within: empty icon slot, "18m" text/primary + "left" text/secondary.
//     overrun: StatusIcon warning (triangle) 32 + "4m overrun", status/warning/content.
//     past grace: StatusIcon negative (octagon) 32 + "17m overrun", status/negative/content.
//   Value slot sized for "1h 35m" (formatDuration switches to hours at 60m: a far overrun needs it);
//   Builder measures the column with "1h 35m overrun" and the header, one line each.
//   Rejected / No product: empty (band explains, round 5).
// Chart (CycleBars + CycleTargetGuides, both reworked; one bar, no hatch, no active bar):
//   Scale per run: max = (T + G) x CYCLE_SCALE_HEADROOM (1.25 kept); no target: from the longest
//   bar as today. Past max: clamp + cut mark, end label keeps the true value.
//   One bar (HBAR_THICKNESS 32), color by phase as above. End label chart-value with surface halo.
//   Target line: ONE vertical line at T, the shared dashed target line of the approved set
//   (TARGET_STROKE 3, TARGET_DASH 12 / 8, text/secondary), header top to last row, skips band rows.
//   The round 4 solid total line is retired (TOTAL_TARGET_STROKE, HATCH_TOTAL_CSS unused: remove).
//   Zones (replace the surface/raised excess zone), under the bars, same vertical span and breaks:
//     overrun zone [T, T + G]: status/warning/content at 14% (the approved soft warning band tint,
//       Counts / LineChart softBands); grace-passed zone [T + G, max]: status/negative/content at
//       9% (approved soft negative tint). Move both percentages to chartGeometry constants shared
//       with LineChart (one source). If amber reads beige in Light at 14%, use the non-soft 22%
//       (also approved) and note it. No grace line, no zone labels (user: one line).
//     G = 0: no overrun zone; the red zone starts at T.
// Legend (footer, ChartLegendItem squares): "Cycle time" (data/neutral), "Overrun" (warning, new
//   legend type, hidden when G = 0), "Past grace period (10m)" (negative; grace value written once,
//   here). "Active time" and "Total time" (hatch) are removed.
// Status badges (RUN_STATE, Cycles entries only; system-rules table rows updated by the Builder):
//   active play_arrow_fill (plainAccent kept: icon data/neutral, label text/primary); paused
//   pause_fill (neutral); scrap delete_fill (negative kept, user approved red); unassigned
//   block_fill (warning kept). Band icons match: Rejected band delete_fill, No product block_fill.
//   Fast Cycles' `rejected` / `no-product` and the line states are untouched.
// Row aria label: "Kettle 3: cycle 64m, 4m overrun, within grace period" / "... past the grace
//   period" / "... 18m left".
//
// Accessibility, amber vs red (A11Y, CLAUDE.md "every status has its icon"): the first pass uses
// the icons in a reserved slot on every row (above). The user asked in round 7 to remove the
// overrun icons for left / overrun balance; with three states the word alone no longer separates
// amber from red, so color would be the only signal. The reserved empty slot on "left" rows keeps
// the values and words aligned, which was the balance concern. USER QUESTION 1.
//
// Not shown (new in round 8):
// - Lot code (user decision). Active time per asset and the active bar (active target removed;
//   state kept as the badge). Active target line, total target solid line, hatch.
// - "Active avg." (no target to read it against; a neutral number nobody acts on). USER QUESTION 2.
// - TMIN and OEE target values (the target is the actionable number; how it is derived is
//   configuration). Whether T comes from the location or a product override (invisible on purpose).
// - Grace boundary line (one line only); grace value appears once, in the legend.
//
// Layout options:
// a) Round 7 table reshaped: Asset | one-bar chart with zones | one Target column. Chosen: same
//    question shape (one comparable answer per row against one shared threshold), user decisions.
// b) Bars with the delta written at the bar end, no right column: the user fixed one right column.
// c) Ranked list by time past target: reorders rows on every refresh; assets lose their place.
// Graphic references: Run Throughput (dashed target line, card), Counts (soft status band tints).
// Layout reuse: the slide's own round 7 table (same question, same data shape, one series now).
//
// Components: reused DataTable, ProgressBar, StatusIcon (adds the warning use), RunStatusBadge
// plain, ChartLegendItem, formatDuration, chartGeometry. Changed: CycleBars (one bar, three colors,
// no hatch / active bar), CycleTargetGuides (one dashed line, two zones, props target / grace /
// max), RUN_STATE Cycles icons, ChartLegendItem (warning square type), chartGeometry (shared band
// tints; drop total line and total hatch if unused elsewhere). New: none. Stories, DataViz / Status
// Docs and Changelog lines follow the changes.
// Data model (types.ts): CycleProduct { id, name, sku?, unit, completed, planned, averageMinutes:
// number | null, idealMinutes? (TMIN), oeeTarget? (0-1, product override already resolved),
// graceMinutes?, assets[] }; CycleAsset { id, name, state, elapsedMinutes?, finished? } (no
// lotCode, no activeMinutes). cycleTiming(a, p) -> { timed, target, phase, minutes } | null.
//
// Edge cases:
// - No TMIN or no OEE target (or OEE 0): no T. No line, no zones, all bars data/neutral, Target
//   cell "–" text/secondary, header "Target –", average neutral, legend shows "Cycle time" only.
// - No grace (0 or unset): as G = 0 above.
// - Product override: T is per run section (one product per section), so the header and line of
//   that section use its own T. Two sections may show different targets (handoff: multi run).
// - Bar far past grace: clamp + cut mark at max, end label true value ("2h 15m"), right cell
//   "1h 15m overrun" red.
// - Cycle in progress: as specified. Newest cycle finished with no new one open (asset idle between
//   cycles): bar frozen at its final duration in its phase color, Target cell "Finished"
//   text/secondary, no delta. Handoff, not in the first pass. USER QUESTION 4.
// - Inactive: bar keeps growing (elapsed counts waiting); badge says Inactive. Unchanged.
//
// Scenarios, first pass of round 8 (mock.ts rewrite):
// - Positive: "Salsa Frosties", SKU "K-24", 8 of 50 lots, TMIN 30m, OEE target 50% -> T 60m,
//   G 10m, Avg. cycle 56m (neutral). Kettle 1 Active 38m (22m left); Kettle 2 Active 57m (3m left,
//   just under the line); Kettle 3 Active 64m (4m overrun, amber, inside grace); Kettle 4 Inactive
//   77m (17m overrun, red, past grace); Kettle 5 Inactive 21m (39m left); Kettle 6 Rejected (band).
// - Negative: same run with the product's OEE override 75% -> T 40m, G 10m; Avg. cycle 58m (red,
//   past T + G); Kettle 3 Active 135m (clamp, "2h 15m" end label, "1h 35m overrun" red: widest
//   cell); Kettle 2 Active 46m (6m overrun, amber); Kettle 6 No product (warning band).
// - Later (after approval): G = 0, no target, finished cycle, multi run, more than 6 assets.
// =============================================================================================
import { computed } from 'vue'
import ProgressBar from '../../components/data-display/ProgressBar.vue'
import ChartLegendItem from '../../components/data-viz/ChartLegendItem.vue'
import CycleBars, { type CycleBarsMessage } from '../../components/data-viz/CycleBars.vue'
import CycleTargetGuides from '../../components/data-viz/CycleTargetGuides.vue'
import { cycleScaleMax } from '../../components/data-viz/chartGeometry'
import RunStatusBadge from '../../components/status/RunStatusBadge.vue'
import StatusIcon from '../../components/status/StatusIcon.vue'
import { STATUS_CONTENT_COLOR } from '../../components/status/status'
import DataTable from '../../components/table/DataTable.vue'
import { formatCount, formatDuration } from '../../utils/format'
import { cycleDelta, phaseOf, runTarget, type CyclePhase } from './cycleTiming'
import type { CycleAsset, CyclesData } from './types'

// ROUND 7 (user review): end labels unchanged; lot codes in one column (fixed 216 px badge slot); Active badge icon is
// the filled circular play; no icon in the overrun cells (the word "overrun" in red carries it: word plus color, not
// color alone); target lines and excess zone skip the Rejected and No product rows (Data table `overlayBreaks`);
// scale headroom 1.25 (shorter excess zone) with the freed width given to the asset column (472 px); run progress
// fill back to data/neutral. Shell footer: the pattern layer's 1929 px overflow now sits in its own clip box.
// =============================================================================================
// Design plan, ROUND 5 (user review of the round 4 build, 2026-12-08). Overrides round 4 below
// wherever they differ; everything not named here stays as in round 4. Logged in
// docs/agent/questions.md, "Cycles (round 5 plan)".
//
// Question: unchanged ("is each asset's cycle on time?"). Guide must show "remaining time or
// overrun per asset" is now met on every timed row (reviewer finding 1).
//
// R5-1 Right columns show time to target, not elapsed time (user decisions 1 and 2).
// - Two columns, Active and Total. Each cell is ONE line: delta to that clock's target.
//   Left (elapsed <= target): "4m left", neutral: value text/primary, word text/secondary, no icon.
//   Over (elapsed > target, strictly, whole minutes): StatusIcon negative 32 px + "2m overrun", value
//   and word in status/negative/content. Exactly at target: "0m left" (zero is data, INFO-20).
// - Words, not signs: no "-" or "+" prefix. On a TV a minus reads as a dash and "+" alone is the old
//   product's cryptic form; "left" and "overrun" (the system's own term, user decision 5) say it.
// - Type: value chart-value with tabular figures (A11Y-05); word body. Cell layout is a 3-part
//   inline grid [icon slot][value][word], word slot fixed to the width of "overrun" and left
//   aligned, so the values right align on one edge in every row whatever the word.
// - Inactive row: same rule on both clocks (active 0m -> "15m left"; total 18m -> "2m left"). The
//   round 4 "Inactive" note under Total is removed (the state is under the name now, R5-3).
// - No target configured for a clock: that column shows "–" text/secondary (no delta possible,
//   INFO-03 neutral). Handoff, data model already optional.
// - Absolute times: Total stays readable as the end label of the Total bar (kept, one number per
//   row, now the only place the elapsed total is written, so it no longer repeats a column). Active
//   absolute is read from the solid bar's length against the dashed line and from the delta
//   ("4m left" of 15m). Not written as a number: one number on the chart (brief section 3).
//
// R5-2 Headers: one line each, target carried once (user decision 2, correction c).
// - Active column header: dashed line key (3 px, 12 / 8, text/secondary, 40 px long, same stroke as
//   the chart line) + "Active target 15m". Total: solid line key + "Total target 20m". body,
//   text/secondary, nowrap; column width is sized so the header never wraps (about 300 px each,
//   Builder measures with the worst cell "40m overrun" too).
// - Chart column header: empty (the legend names the bars; a title would be the only two-line risk).
// - Line labels on the chart ("15m", "20m", round 4 CycleBarsAxis) are DROPPED: the header key ties
//   each line style to its target value once (INFO-16 intent "labels once"; see questions.md for the
//   note that the value now sits in the header, not on the line).
// - Asset column header: "Asset". Header row height = one body line + row padding.
//
// R5-3 Status under the asset name; Status column removed (user decision 3).
// - Asset cell: line 1 name (card-title, wraps, never cut). Line 2 (body): asset state as a subtle
//   badge with no box (RunStatusBadge variant plain: 28 px icon + label) then the lot code to its
//   right, separated by the spacing gap only (no dot, no "Lot" repeated twice: "Lot 420" as data).
//   Active: play_arrow in data/neutral, label text/secondary. Inactive: pause_circle and label in
//   text/secondary. Label text/secondary in both so the name stays the line-1 anchor.
// - Rejected and No product rows: line 2 shows the lot only; their state is written ONCE, in the
//   chart cell message (R5-4). Reason: one status per row (system-rules status economy) and no
//   word said twice in a row (round 4 reviewer finding 2).
// - The freed 232 px go to the chart column.
//
// R5-4 Message state in the chart cell for Rejected and No product (user decision 3).
// - A band that fills the chart cell's bar track area: full column width, height = bar thickness
//   x 2 (64 px, fixed geometry documented in CycleBars), radius md, background
//   status/{s}/subtle, 1 px status/{s}/subtle-border, icon 32 px + label body-strong in
//   status/{s}/content, left aligned with spacing-md inner padding.
//   Rejected: negative, cancel, "Rejected cycle (scrap)". Scrap is lost product: the failure to see
//   (system-rules already set it negative).
//   No product: WARNING (changes round 4 neutral), icon block kept, "No product assigned". Why: the
//   cycle ran but counts toward no run until someone assigns a product; that is "needs attention"
//   (system-rules: warning or negative only when attention is needed), not a loss (negative) and not
//   a normal state (neutral). Builder updates RUN_STATE and the system-rules table row.
// - Tokens: subtle and subtle-border with content, NOT fill and on-fill. fill is primary feedback,
//   reserved for the main KPI's Status band (CLAUDE.md). Rule conflict logged for the user.
// - Target lines and the excess zone pass OVER the band (they stay continuous, correction b); the
//   label must end left of the active target line at 1920 px (it does: about 400 px of ~1000 px
//   column, line at 15/28). If a future scale puts the line over the label, the label wins with a
//   surface halo gap, the line does not break elsewhere.
// - Time columns on these rows: empty. The band explains why there is no time (INFO-20, plain
//   sentence); dashes would only add noise next to it.
//
// R5-5 Run summary averages (user decision 4): "Active avg. 13m" and "Total avg. 17m", value only.
// No "/ 15m" "/ 20m" (the headers carry the targets once). Neutral when <= its own target; over its
// target: StatusIcon negative 32 px + value in status/negative/content, aria "Overrun". "-" when null.
//
// R5-6 Term "Overrun" everywhere (user decision 5): legend "Active time", "Total time", "Overrun"
// (red square); StatusIcon labels, row aria labels ("Kettle 2: active 2m overrun, total 2m left"),
// story names and Docs text. "late", "Over target", "Exceed target" are removed.
//
// R5-7 One table (correction a). New general component src/components/table/DataTable.vue:
// - Why not LocationTable: it draws one card per row (the multiple location row style) and has no
//   way to draw across rows. LocationTable stays unchanged for the other slides.
// - Offers: one card (card style: surface gradient, border/subtle, radius lg, elevation card)
//   holding a header row and body rows on ONE CSS grid (rows as subgrid or display contents) so
//   every column lines up; 1 px border/subtle dividers between rows (none above the first body row
//   other than the header divider, none after the last); props columns { key, label, width?, align?
//   } and rows { id, ... }, fill / rowMin / rowMax as LocationTable; slots head-<key>, cell-<key>
//   (row); optional `overlay` slot with prop `overlayColumn` (a column key): one layer placed in
//   that column's track spanning grid-row 1 / -1 (header through last row), pointer-events none,
//   with a `layer` choice (under rows content or over it). role table / row / columnheader / cell.
// - Needs a story (plain table, and one with an overlay column), a Table.mdx entry and a Changelog
//   line. No first-column special case: the Asset cell is a normal slot.
//
// R5-8 Target lines and excess zone through the whole table (correction b).
// - New overlay component (repurpose CycleBarsAxis into CycleTargetGuides, or a new file; Builder's
//   call, one component): one dashed active line and one solid total line, each ONE continuous
//   vertical stroke from the top of the header row to the bottom of the last row, at the shared
//   scale x; the excess zone (surface/raised) from the total line to the track end over the same
//   height. No labels (R5-2).
// - CycleBars drops its per-row line segments and zone; it keeps bars, end label, clamp, and gains
//   the message band (R5-4). It must use the same horizontal insets as the overlay so x matches.
// - Layering, bottom to top: excess zone, row content bars, target lines, end labels (halo),
//   message band label. Lines over bars as in round 4.
//
// Not shown (new in round 5): Status column; elapsed time in the right columns; "/ target" on the
// averages; chart line labels; "Inactive" note; dashes on Rejected and No product rows.
//
// Components (round 5): reused RunStatusBadge plain, StatusIcon, ProgressBar, ChartLegendItem,
// chartGeometry, formatDuration. Changed: CycleBars (no guides, message band), RUN_STATE (No product
// -> warning). New: DataTable, target guides overlay. Unchanged: LocationTable, MetricCell.
//
// Scenarios, first pass of round 5:
// - Positive (base): round 4 base rows. Expected right columns: K1 4m left / 8m left; K2 2m overrun
//   / 2m left; K3 7m left / 3m overrun; K4 3m overrun / 4m overrun; K5 (Inactive) 15m left / 2m left;
//   K6 Rejected band, empty time cells. Averages 13m and 17m neutral.
// - Extreme: Kettle 4 active 38m, total 60m (clamp, end label 60m, "23m overrun" / "40m overrun"
//   fit their column); Kettle 6 No product instead of Rejected, so the user sees the warning band;
//   Total avg. 22m (over 20m target, shows the red average).
// - Scale beyond 6 assets: handoff only (user decision 6).
// =============================================================================================
//
// Design plan (round 4, from the user's wireframe B3: docs/agent/wireframes/cycles-brief.md and
// cycles-b3.webp). The wireframe's information design is the target; our tokens, status economy,
// type and finish win. Every deviation is logged in docs/agent/questions.md, "Cycles (round 4 plan)".
// Scope of this pass: base state only (one run, six assets), as the brief scopes it.
//
// Question: is each asset's cycle on time? (guide, kept)
//
// ---------------------------------------------------------------------------------------------
// Understanding
// Data (field: source = docs/agent/source-notes/cycles.md):
// - Run (location summary, runData): product name, outCount, plannedQuantity, unit of measure name
//   ("8 of 50 lots" when the unit is "lot"). One section per current run.
// - Run averages (cycleSummary): averageCycleActiveSeconds, averageCycleSeconds = average of the
//   FINISHED good and rejected cycles of this run (total subtracts planned slowdown). "-" when 0.
//   They are not "historical" beyond the run and not the current cycle.
// - Per asset, newest cycle (asset cycles): asset name; lotCode (exists, optional); cycleResult GOOD /
//   REJECTED / NO_PRODUCT; statusPeriods ACTIVE / INACTIVE (current state = the LATEST period, not
//   the first one the product uses); active time = sum of ACTIVE periods; total time = now - start
//   (waiting included, so total >= active); cycleActiveTarget and totalCycleTarget (per product and
//   unit of measure, active < total; 0 when not configured = no target).
// - Targets per section: the brief shows one target pair per run (column headers, chart lines). The
//   data is per cycle, but cycles of one product share it unless a unit of measure target differs
//   (open question logged). Data model: targets on the run, optional.
// - Not in the data: nothing the base state needs. "Lot 420" = lotCode; "13m / 15m" = run average
//   over the product's active target (the target exists; the comparison is new, the product shows the
//   average alone). Snapshot: times are computed when the slide loads and do not tick.
//
// Intent: per asset, show which open cycle is late and on which clock (active work or total
// including waiting), so the crew acts on that asset; status column says what the asset is doing;
// the run bar gives context (progress and how finished cycles averaged against target).
//
// Required elements (guide Must show + user brief):
// - Remaining or overrun per asset (guide) -> "+Xm late" lines and red bars (brief: elapsed time,
//   not remaining; the late line carries the overrun).
// - Asset state Active, Inactive, Overrun, Rejected, No product (guide) -> Status column; Overrun is
//   a timing result (bars and late lines), never a status (brief section 2).
// - Run progress, completed of planned (guide) -> run summary bar.
// - Average active and total cycle time (guide) -> run summary bar, with their targets (brief).
// - Brief: lot under the asset name, overlapping Active and Total bars on one axis with two target
//   lines and an excess zone, Active time and Total time columns, swatch legend, no Last updated,
//   no app header inside the slide (the TvShell host keeps its header; the slide body adds none).
//
// ---------------------------------------------------------------------------------------------
// Answer (hero): the "Active and total cycles" chart column. Each row's bars against the two shared
// target lines answer "on time?" for both clocks at once, and red past a line is readable from the
// back of the room. Row hero column = the chart column (system-rules: when the chart answers the
// question it is the hero, widest column, numbers secondary). No Metric cell container this round:
// the time columns are plain secondary cells (brief layout).
//
// Must show, mapped:
// - Overrun per asset: whole bar red when its clock passes its target (chart) + "+2m late" line with
//   the negative status icon under the elapsed value (time columns).
// - Asset state: Status column, icon + text, no container.
// - Run progress: summary bar, ProgressBar (no caption row) + "8 of 50 lots".
// - Averages: summary bar, "Active avg. 13m / 15m" and "Total avg. 17m / 20m" (value, then target).
//   INFO-03: an average past its target takes the negative icon and color; on target stays neutral.
//
// ---------------------------------------------------------------------------------------------
// Element specs (for the Builder)
// Run summary bar (one card, card style, full width; one per run):
//   product name (card-title, wraps, never cut, INFO-23) | ProgressBar size sm, NOT hatched (hatch
//   means Total time on this slide) | "8 of 50 lots" (body, text/secondary for "of 50 lots") |
//   right: "Active avg." label (body, text/secondary) + "13m / 15m" (chart-value), same for Total.
//   No run number badge, no product image.
// Table: LocationTable with its header row ON (hideHead false), card rows, shared grid.
//   Col 1 Asset: name (card-title) + detail line "Lot 420" (body, text/secondary). No lot: no line.
//   Col 2 Status: icon 32 px + label (body), no pill. States and colors under "Status column".
//   Col 3 Active and total cycles (widest, minmax(0, 1fr)): CycleBars, see "Chart".
//   Col 4 Active time, Col 5 Total time: header label + second header line "Target 15m"
//   (text/secondary); cell value chart-value with tabular figures (A11Y-05), right aligned (system
//   rule for numbers; the wireframe centers them). Late: second line StatusIcon negative 28 px +
//   "+2m late" (body, status/negative/content). On target: value only, neutral.
//   Inactive row: Col 4 "0m" when the active time is 0 (zero is data, INFO-20); Col 5 value + "Inactive"
//   (body, text/secondary) unless total is late, then the late line wins (brief 4).
//   Rejected / No product: "–" in both columns, text/secondary.
// Status column (extend RunStatusBadge with a `plain` variant: icon + label, no background or border;
// RUN_STATE stays the single source of labels and icons):
//   Active: play_arrow filled, icon in data/neutral (our neutral data blue, the same blue as the
//   Active bar and its swatch; it is not a status color, so Active stays neutral in the status
//   economy and no row gets a positive icon), label text/primary.
//   Inactive (asset): new asset state `paused`, label "Inactive", pause_circle filled, text/secondary
//   icon and label. Not the line's do_not_disturb_on: in one column it reads too close to No
//   product's block (both circles with a bar).
//   Rejected: status negative, cancel filled (X in a circle, filled family per A11Y-11), icon and
//   label in status/negative/content. Changes the round 3 assumption (warning, delete) per the brief.
//   No product: neutral, block filled, text/secondary. Never colored for lateness.
// Chart (new component CycleBars, one per row, plus CycleBarsAxis in the column header):
//   Shared scale per run: 0 at the left to max = totalTarget x 1.4 (excess zone = last 2/7 of the
//   track; 24m fits at 20m target). Every row and the axis use the same scale, so lines align.
//   Back bar Total, 0 to total: hatch with the shared geometry (HATCH_PERIOD/STRIPE/TINT from
//   chartGeometry) in text/secondary; in status/negative/content when total > totalTarget.
//   Front bar Active, 0 to active: solid data/neutral; status/negative/content when active >
//   activeTarget. Not drawn when active = 0. Late is strictly greater than target (whole minutes; the
//   product's ring turns red at 100%, "+0m late" would be noise).
//   Bars: one thickness (HBAR_THICKNESS 32), end corners min(10, thickness x 0.15).
//   Active target line: dashed text/secondary, 3 px, 12 / 8 (shared target line). Total target line:
//   solid text/secondary, 3 px (new mark, documented in chartGeometry with its reason: two targets on
//   one axis need two line styles). Lines drawn as per-row segments at the shared x; they read as one
//   line down the table. Labels "15m" and "20m" once, in CycleBarsAxis under the column header
//   (INFO-16), never on a row.
//   Excess zone: right of the Total target line, surface/raised band, no label.
//   End label: Total time right after the Total bar (chart-value with surface halo); one number only.
//   Rejected / No product: no bars, no lines, no hatch; one line of body text/secondary
//   "Rejected cycle (scrap)" / "No product assigned".
//   Extreme overrun (past max): bar clamps at the track end with a cut mark (2 px surface gap), end
//   label shows the true value.
// Legend (footer of the slide body, left, ChartLegendItem): "Active time" (data/neutral square),
//   "Total time" (new legend type: text/secondary hatch), "Over target" (status/negative/content
//   square). No line explanations, no Last updated.
//
// Not shown:
// - Run number badge, product image: brief, not in Must show.
// - "excess zone" text and the hatched background behind the Rejected label (wireframe annotations;
//   hatch means Total time here).
// - "Last updated" / live indicator: brief; data is a snapshot refreshed per rotation.
// - Remaining time (product's "REMAINING"): replaced by elapsed + "+Xm late" (brief).
// - Unallocated assets, multiple runs, pages: handoff (brief section 6), data model supports them.
//
// Layout options:
// a) Grid of asset cards with mini bars: times do not line up, slow to compare.
// b) Run summary bar + 5-column asset table with a shared-axis chart column (wireframe B3). Chosen:
//    one shared scale makes both targets comparable down all rows at once; values line up.
// c) Round 3 (Metric cell hero, active target only): drops the total clock the user wants judged.
// Graphic references: Run Throughput (card, chart language, hatch, target line, value label halo),
// Run Speed (fact style for the averages). Layout reuse: LocationTable, because this is the same kind
// of question as the multiple location slides (one comparable answer per row).
//
// Components:
// - Reused: TvShell (host), LocationTable (header slots for two-line headers, detail line for the
//   lot), ProgressBar (run), StatusIcon (late lines), ChartLegendItem, chartGeometry, formatDuration.
// - Extended: RunStatusBadge `plain` variant; RUN_STATE asset state `paused` and Rejected -> negative
//   with cancel (only Cycles uses the asset states); ChartLegendItem type `total` (gray hatch);
//   chartGeometry: hatch helper with a color argument and the solid total target line constant.
// - New: src/components/data-viz/CycleBars.vue (overlapping active and total bars, two target
//   segments, excess zone, end label, clamp) and CycleBarsAxis.vue (target labels at the shared
//   scale). Why new: ProgressBar and BarList draw one series against one target; this is two layered
//   series, two targets and an excess zone. Needs a story, a DataViz Docs entry and a Changelog line.
// - Not reused: AssetCycleRows / assetCycles.ts (Fast Cycles: one total clock in seconds with grace
//   period); MetricCell (no container hero this round). Both stay unchanged.
// - Data model (types.ts): CycleProduct { id, name, unit, completed, planned, averageActiveMinutes |
//   null, averageTotalMinutes | null, activeTargetMinutes?, totalTargetMinutes?, assets[] };
//   CycleAsset { id, name, lotCode?, state 'active' | 'paused' | 'rejected' | 'no-product',
//   activeMinutes?, totalMinutes? }; CyclesData { location, products[], unallocated?: string[] }.
//   Targets optional (missing: no lines, no late alerts), averages nullable, products[] for more runs.
//
// Scenarios, first pass:
// - Positive (base): the brief's six rows exactly. "K-24 Salsa Frosties", 8 of 50 lots, averages
//   13m / 15m and 17m / 20m, targets 15m / 20m. Kettle 1 Lot 420 active 11 / 12; Kettle 2 Lot 204
//   17 / 18 (active late +2m); Kettle 3 Lot 205 8 / 23 (total late +3m); Kettle 4 Lot 202 18 / 24
//   (both late); Kettle 5 Lot 208 inactive 0 / 18; Kettle 6 Lot 203 rejected.
// - Extreme: same run, Kettle 4 at active 38m and total 60m (3x the total target). Picked because it
//   stresses the chart geometry the base state cannot test: clamp at the track end, true end label,
//   "+23m late" and "+40m late" lines. Other section 6 cases are handoff.
const props = defineProps<{ data: CyclesData }>()

// First pass draws one run; products[] already holds more.
const p = computed(() => props.data.products[0])
const unitName = computed(() => (p.value.planned === 1 ? p.value.unit.singular : p.value.unit.plural))
// T = TMIN / OEE target (whole minutes) and the grace period G, once per run.
const rt = computed(() => runTarget(p.value))
const target = computed(() => rt.value.target)
const grace = computed(() => rt.value.grace)
const scaleMax = computed(() =>
  cycleScaleMax(target.value, grace.value, p.value.assets.map((a) => a.elapsedMinutes ?? 0)),
)

const timed = (a: CycleAsset) => a.state === 'active' || a.state === 'paused'
const rows = computed(() =>
  p.value.assets.map((a) => ({ id: a.id, asset: a, delta: timed(a) ? cycleDelta(a.elapsedMinutes, target.value, grace.value) : null })),
)
// Fixed geometry (px): asset 400 holds the longest name and the "No product" badge (210); the target column is
// 360: icon 32 + value slot 136 ("1h 35m") + word slot 124 ("overrun") + gaps, plus the cell padding, and the
// header "Target 60m" with its 40 px key on one line. The chart takes the rest. Summary progress track: 320.
const columns = [
  { key: 'asset', label: 'Asset', width: '400px' },
  { key: 'chart', label: '', width: 'minmax(0, 1fr)' },
  { key: 'target', label: 'Target', width: '360px', align: 'end' as const },
]
type Row = { asset: CycleAsset; delta: ReturnType<typeof cycleDelta> }
const R = (r: unknown) => r as Row
const stateOf = (a: CycleAsset) =>
  a.state === 'paused' ? 'paused' : a.state === 'rejected' ? 'scrap' : a.state === 'no-product' ? 'unassigned' : 'active'
const message = (a: CycleAsset): CycleBarsMessage | undefined =>
  a.state === 'rejected'
    ? { text: 'Rejected cycle (scrap)', status: 'negative', icon: 'delete_fill' }
    : a.state === 'no-product'
      ? { text: 'No product assigned', status: 'warning', icon: 'block_fill' }
      : undefined
// Rows with a message band keep their chart cell clean: the target line and the zones skip them.
const breaks = computed(() => p.value.assets.filter((a) => !!message(a)).map((a) => a.id))

const PHASE_STATUS = { overrun: 'warning', 'past-grace': 'negative' } as const
const phaseLabel = (ph: CyclePhase) => (ph === 'overrun' ? 'Overrun, within the grace period' : grace.value ? 'Overrun, past the grace period' : 'Overrun')
const rowLabel = (r: Row) => {
  const a = r.asset
  const m = message(a)
  if (m) return `${a.name}: ${m.text}`
  const cycle = `${a.name}: cycle ${formatDuration(a.elapsedMinutes ?? 0)}`
  if (!r.delta) return `${cycle}, no target`
  return r.delta.over
    ? `${cycle}, ${formatDuration(r.delta.minutes)} ${phaseLabel(r.delta.phase).toLowerCase()}`
    : `${cycle}, ${formatDuration(r.delta.minutes)} left`
}
// Run average: the same thresholds as the bars (amber past T, red past T + G), icon and color only then.
const avgPhase = computed(() => (p.value.averageMinutes != null ? phaseOf(p.value.averageMinutes, target.value, grace.value) : 'within'))
const avgStatus = computed(() => (avgPhase.value === 'within' ? null : PHASE_STATUS[avgPhase.value]))
</script>

<template>
  <div class="rz-cycles" :data-location="props.data.location">
    <section class="summary" :aria-label="p.name">
      <h2 class="product">{{ p.name }}<span v-if="p.sku" class="sku">{{ p.sku }}</span></h2>
      <div class="progress">
        <ProgressBar size="sm" :value="p.completed" :max="p.planned" />
      </div>
      <span class="count"><strong>{{ formatCount(p.completed) }}</strong> of {{ formatCount(p.planned) }} {{ unitName }}</span>
      <div class="averages">
        <div class="avg" :style="avgStatus ? { color: STATUS_CONTENT_COLOR[avgStatus] } : undefined">
          <span class="avg-label">Avg. cycle</span>
          <StatusIcon v-if="avgStatus" :status="avgStatus" :size="32" :label="phaseLabel(avgPhase)" />
          <span class="avg-value" :class="{ tinted: avgStatus }">{{ p.averageMinutes != null ? formatDuration(p.averageMinutes) : '-' }}</span>
        </div>
      </div>
    </section>

    <DataTable class="table" :columns="columns" :rows="rows" overlay-column="chart" :overlay-breaks="breaks" :row-min="88" :row-max="148">
      <template #head-target>
        <span class="head-key"><span class="key" aria-hidden="true" />Target {{ target ? formatDuration(target) : '–' }}</span>
      </template>

      <template #underlay>
        <CycleTargetGuides part="zone" :target="target" :grace="grace" :max="scaleMax" />
      </template>
      <template #overlay>
        <CycleTargetGuides part="line" :target="target" :grace="grace" :max="scaleMax" />
      </template>

      <template #cell-asset="{ row }">
        <div class="asset">
          <span class="name">{{ R(row).asset.name }}</span>
          <span class="sub"><RunStatusBadge variant="plain" compact :state="stateOf(R(row).asset)" /></span>
        </div>
      </template>
      <template #cell-chart="{ row }">
        <CycleBars
          :elapsed-minutes="R(row).asset.elapsedMinutes"
          :target="target"
          :grace="grace"
          :max="scaleMax"
          :message="message(R(row).asset)"
          :inactive="R(row).asset.state === 'paused'"
          :label="rowLabel(R(row))"
        />
      </template>
      <template #cell-target="{ row }">
        <span v-if="R(row).asset.state === 'paused' && !R(row).delta?.over" class="delta inactive">
          <span class="icon-slot" />
          <span class="num">{{ formatDuration(R(row).asset.elapsedMinutes ?? 0) }}</span>
          <span class="word">inactive</span>
        </span>
        <template v-else-if="timed(R(row).asset)">
          <span v-if="!R(row).delta" class="delta none">–</span>
          <span v-else class="delta" :class="R(row).delta!.over ? PHASE_STATUS[R(row).delta!.phase as 'overrun' | 'past-grace'] : ''">
            <StatusIcon v-if="R(row).delta!.over" :status="PHASE_STATUS[R(row).delta!.phase as 'overrun' | 'past-grace']" :size="32" :label="phaseLabel(R(row).delta!.phase)" />
            <span v-else class="icon-slot" />
            <span class="num">{{ formatDuration(R(row).delta!.minutes) }}</span>
            <span class="word">{{ R(row).delta!.over ? 'overrun' : 'left' }}</span>
          </span>
        </template>
      </template>
    </DataTable>

    <ul class="legend" aria-label="Legend">
      <ChartLegendItem type="on-target" label="Cycle time" />
      <ChartLegendItem v-if="p.assets.some((a) => a.state === 'paused')" type="inactive" label="Inactive" />
      <ChartLegendItem v-if="target && grace" type="overrun" label="Overrun" />
      <ChartLegendItem v-if="target" type="below-target" :label="grace ? `Past grace period (${formatDuration(grace)})` : 'Overrun'" />
    </ul>
  </div>
</template>

<style scoped>
.rz-cycles {
  position: absolute;
  inset: 0;
  padding: var(--rz-spacing-md) var(--rz-spacing-xl) var(--rz-spacing-lg);
  display: flex;
  flex-direction: column;
  gap: var(--rz-spacing-md);
}
/* Run summary: one card (card style), product and code | progress | count ... the average. */
.summary {
  display: flex;
  align-items: center;
  gap: var(--rz-spacing-lg);
  padding: var(--rz-spacing-sm) var(--rz-spacing-xl);
  border: 1px solid var(--rz-color-border-subtle);
  border-radius: var(--rz-radius-lg);
  background: var(--rz-gradient-surface-default);
  box-shadow: var(--rz-elevation-card);
}
.product {
  display: flex;
  align-items: baseline;
  gap: var(--rz-spacing-sm);
  margin: 0;
  font: var(--rz-tv-type-card-title);
  letter-spacing: var(--rz-tv-tracking-card-title);
  color: var(--rz-color-text-primary);
}
.sku {
  font: var(--rz-tv-type-body);
  letter-spacing: normal;
  color: var(--rz-color-text-secondary);
  white-space: nowrap;
}
/* Fixed geometry: the progress track is 320 px so it reads as a bar, not a line. */
.progress {
  flex: none;
  width: 320px;
}
.count {
  font: var(--rz-tv-type-body);
  color: var(--rz-color-text-secondary);
  white-space: nowrap;
}
.count strong {
  font: var(--rz-tv-type-body-strong);
  color: var(--rz-color-text-primary);
}
.averages {
  margin-left: auto;
  display: flex;
}
.avg {
  display: flex;
  align-items: center;
  gap: var(--rz-spacing-xs);
  white-space: nowrap;
}
.avg-label {
  font: var(--rz-tv-type-body);
  color: var(--rz-color-text-secondary);
}
.avg-value {
  font: var(--rz-tv-type-chart-value);
  color: var(--rz-color-text-primary);
}
.avg-value.tinted {
  color: inherit;
}
.table {
  flex: 1;
  min-height: 0;
}
/* Header key: the line style of the chart (dashed) then the target, on one line. */
.head-key {
  display: inline-flex;
  align-items: center;
  gap: var(--rz-spacing-xs);
}
/* Fixed geometry: 40 px long, 3 px thick, the chart line's stroke (chartGeometry TARGET_STROKE, dash 12 / 8). */
.key {
  flex: none;
  width: 40px;
  height: 3px;
  background: repeating-linear-gradient(90deg, var(--rz-color-text-secondary) 0 12px, transparent 12px 20px);
}
.asset {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.name {
  font: var(--rz-tv-type-card-title);
  letter-spacing: var(--rz-tv-tracking-card-title);
  color: var(--rz-color-text-primary);
}
.sub {
  display: flex;
  align-items: center;
  font: var(--rz-tv-type-content);
  color: var(--rz-color-text-secondary);
  white-space: nowrap;
}
/* Time to target, one line: [icon 32][value][word], all slots fixed, so values share one right edge and words one
   left edge in every row, and the icon slot is reserved on "left" rows. Fixed geometry: value 136 px ("1h 35m"),
   word 124 px ("overrun" in content, 32 px). Amber and red rows carry the warning and negative icon (A11Y). */
.delta {
  display: grid;
  grid-template-columns: 32px 136px 124px;
  align-items: center;
  column-gap: var(--rz-spacing-2xs);
  color: var(--rz-color-text-secondary);
}
.delta .num {
  justify-self: end;
  font: var(--rz-tv-type-chart-value);
  font-variant-numeric: var(--rz-tv-figures-table);
  color: var(--rz-color-text-primary);
}
.delta .word {
  text-align: start;
  font: var(--rz-tv-type-content);
}
.delta.warning,
.delta.warning .num {
  color: var(--rz-color-status-warning-content);
}
.delta.negative,
.delta.negative .num {
  color: var(--rz-color-status-negative-content);
}
.delta.inactive .num {
  color: var(--rz-color-text-secondary);
}
.delta.none {
  display: block;
  font: var(--rz-tv-type-body);
}
.legend {
  display: flex;
  gap: var(--rz-spacing-xl);
  margin: 0;
  padding: 0;
  list-style: none;
}
</style>
