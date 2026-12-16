<script setup lang="ts">
// =============================================================================================
// ROUND 5.10 (2026-12-16, user feedback on the published slide). Latest word, over 5.9 where they differ.
// - OEE has TWO states plus a dash: below target (rounded values) red with the octagon, AT OR ABOVE target positive with
//   the check (the server's rule is green at or above target, and our Cycles / Run rule counts meeting the target as
//   success). No neutral state, no amber. Only the dash (no finished cycle) has no icon. Many assets on target show many
//   green checks (INFO-08, "values on target stay quiet" in InformationDesign.mdx): the status is not softened.
// - The OEE target moves from the run card to the OEE column header: "OEE" plus a muted "Target 60%" on one line, where
//   the values are compared. The run card is back to one line with its previous content ("Avg. cycle ... Target ...",
//   progress 320 px); Cycles is unchanged.
// =============================================================================================
// =============================================================================================
// ROUND 5.9 (2026-12-16, business decision after Chief feedback): OEE PER ASSET REPLACES "On target / Completed".
// The per asset cell is the asset's OEE (OAE when the company setting says so: `metric` on the data) in the same
// MetricCell badge, whole percent ("82%"), judged against the run's target. Three states, same rule and look as the
// Shift top OEE card: below target red with the octagon, at target (rounded equal) neutral without icon, above target
// positive with the success check. No amber (the server's four level rule does not reach the TV per asset). An asset
// with no finished cycle reads a dash (the server sends 0, which a real 0 also is), neutral, no icon, no state.
// The target is the run's, shared by all assets, so it is written ONCE in the run card: "Avg. cycle 3m 24s - Target
// cycle 3m 30s - Target OEE 60%" (the cycle target is relabeled "Target cycle" only when the OEE target is given, so
// Cycles is unchanged). The old column (360 px) is gone: Last 12 cycles grows to 470 px (wider cells, same height;
// the strip fills its cell) and the OEE column is 288 px; Asset keeps the rest. The 80 / 50 / 5 provisional rules and
// the withinCount / finishedCount fields are removed. Open questions for the business: OEE vs OAE label bug in the TV,
// rounding, 0 vs dash. Logged in docs/agent/questions.md.
// =============================================================================================
// =============================================================================================
// ROUND 5.8 (2026-12-16, user decision with the Gemini spec): SIMPLIFIED CURRENT CYCLE. This is the FINAL design.
// - The Current cycle column is text only (CurrentCycleText): no bars, no target line, no zones, no separate delta
//   column. Per asset, in this priority: no cycle running (muted "No cycle running"); no product / rejected (muted,
//   existing wording and icons); no target (neutral, the elapsed time); within T (neutral, "1m 18s left"; no second time); overrun within grace (warning icon, "11s overrun"); past grace (negative icon, "1m 03s overrun";
//   with grace 0 any overrun is critical). T = round(TMIN / OEE target), null without TMIN; grace from the location
//   (0 when unset). The mock keeps T and grace as given (tentative, the server does not send them yet).
// - Time format (cycleTiming.formatCycleTime): "48s", "2m 12s", "3m 02s", "1h 05m" (also in the run card, "Avg. cycle 3m
//   24s • Target 3m 30s", and the legend "Past grace period (30s)"). Cycles keeps its minute format.
// - Layout: Asset takes the freed width (the rest), On target / Completed 340 and Last 12 cycles 400 keep their sizes,
//   Current cycle is one sunken column of 400 px with the thick divider (round 5.8b: ONE time only, the elapsed time is dropped). Open: the Asset column is wide for short
//   names; a future column (for example the product or the cycle start) could use it.
// - The legend stays: the Last 12 cycles cells still use within, overrun and past grace colors.
// - SECONDARY OPTION: the previous design (bars, one target line, zones, delta) stays in this component behind the prop
//   currentCycleView="bars", published as the stories "Alternative with bars, Positive / Negative".
// =============================================================================================
// =============================================================================================
// ROUND 5.7: bar labels are back to the right of the bar always, with a text halo in the sunken surface (CycleBars `halo`).
//   The delta is [icon][time][word], time and word left aligned in two columns close together. CycleRunCard emphasizes
//   only the Target number and shows one muted "m" unit at the end of the avg/target group.
// =============================================================================================
// ROUND 5.6 (Reviewer round 1): the delta column is 316 px and its word slot is right aligned, so "left" and "overrun"
//   end on one edge and nothing touches the card edge. The mock is coherent: running cycles belong to Active assets;
//   the one Inactive asset (Kettle 4, Positive) shows "No cycle running". Negative's average is 3:12 (Positive 3:24).
//   CycleBars: a within-target bar that ends right before the line puts its time INSIDE the bar end (before the line),
//   not over the grace zone (shared with Cycles; its within bars near the line change the same way).
// =============================================================================================
// ROUND 5.5 (color unification, 2026-12-15). Every chart mark of a state is ONE color: data/neutral (within target),
// status/warning/fill (overrun), status/negative/fill (past grace). CycleBars (bars and the Inactive hatch),
// CycleTargetGuides (zone tints), CycleHistoryCells and the legend swatches (new ChartLegendItem type `past-grace`)
// use them; text and icons (delta, average, "On target / Completed", state icons) keep the content tokens for
// contrast. CycleBars and CycleTargetGuides are shared with the approved Cycles slide and the DataViz stories, whose
// bar and zone colors change too (accepted by the user; Cycles gets updated after Fast Cycles is published; its own
// legend still uses `below-target`, content red, until then). Tokens: status/negative/fill #E6492E, on-fill #330A02,
// data/neutral Light #2E7BEA.
// =============================================================================================
// ROUND 5.4 (copy and rule change in the within target column, approved by the user, 2026-12-15). Latest word.
// - Column header "On target / Completed" (was "Cycles within target"); card value "17 / 19": finished good cycles
//   within target / finished good cycles of this run (Rejected and No product excluded). No "of", no percentage, no
//   unit. Why a slash: "91 of 120 batches" in the run card is progress toward a plan; the slash says this is a
//   ratio of finished cycles, a different kind of number, so the two never read alike.
// - Color rule, still computed from the ratio (80 / 50 / 5 provisional, pending business confirmation): ratio >= 80%
//   with at least ONE finished cycle shows the success check badge, whatever the count. Amber (50 to 80%) and red
//   (under 50%) only apply with 5 or more finished cycles; with fewer, a ratio under 80% stays neutral without icon.
//   The icon slot is always reserved so the numbers line up. No finished cycle at all: "No cycles yet" in
//   text/secondary, same badge shape and icon slot.
// =============================================================================================
// ROUND 5.3 (final user refinements, 2026-12-15). Latest word; 5.2, 5.1 and the round 5 plan hold where not overridden.
// - The Current cycle section sits on a NEW semantic surface token, color/surface/sunken (Dark #1A1B1F, between the
//   card and the page; Light #ECEEF1, unchanged from before).
// - Current cycle is narrower (the room goes to the left part) and the bar STARTS AT THE DIVIDER: the column is
//   `flush` (no left padding, the layers start right after the 4 px line). The delta order is [status icon][time]
//   [word], the icon slot reserved on "left" rows so the reading does not shift. Cells on the left keep a little
//   less room to the right than before.
// - Cycles within target: a fine row (>= 80% with 5 or more cycles) shows the success badge: check icon
//   (status/positive), neutral border, and a subtler gradient (gradient/surface/subtle at 55%). Amber and red keep
//   tint and icon. Every row keeps its badge; rows without an icon reserve the slot so the numbers line up.
// - Asset state: four states, always an icon, no box, same x on every row: Active (play, positive), Inactive (pause,
//   text/secondary), Rejected (delete, negative) and No product (block, text/secondary). The model carries the
//   state on every asset; Rejected and No product keep their message in Current cycle. No legend entries for them.
// =============================================================================================
// ROUND 5.2 (user refinements on the round 5.1 build, 2026-12-15). Latest word; 5.1 and the round 5 plan hold where
// not overridden.
// - Run card progress: ProgressBar sm (the bar of the approved slides), thinner and less round than lg.
// - Asset: the Active / Inactive icon is back at the START of the name, in a small tinted badge (rounded square,
//   radius/sm; Active status/positive subtle, Inactive status/neutral subtle, the Welcome avatar's rounded-square
//   shape). The slot is reserved on rows without a state, so every name aligns.
// - Cycles within target: EVERY row has the badge so the numbers align. Fine rows (>= 80% or fewer than 5 cycles) use
//   MetricCell `soft`: border/subtle border and the new gradient/surface/subtle (surface/raised fading out, a subtler
//   version of the card gradient for small cards). Amber and red rows keep tint and icon. No finished cycle: "–".
// - Last 12 cycles: CycleHistoryCells (renamed from CycleHistorySquares): Productivity style strip, left end
//   rounded, right end flat, newest against the right edge (so the history ends where the current cycle begins);
//   fewer than 12: the missing oldest slots are outlines on the left.
// - ONE thick (4 px) divider between Last 12 cycles and Current cycle (the zero axis line is off), with a wider gap
//   to its left. The bars start right after it.
// - Current cycle and its delta form a sunken section (background/default, darker than the card; Light checked).
//   Narrower: scale (T + G) x 1.1, 92 px gutter, past grace zone contained to the track. The delta is inline again
//   to the right of the bar: time, then icon and "left" / "overrun", in aligned columns. The room goes to This run.
// - Legend: Within target, Overrun, Past grace period. Active / Inactive entries removed.
// =============================================================================================
// ROUND 5.1 (user refinements, 2026-12-15). Latest word; the round 5 plan below holds where not overridden.
// - Run card: ONE line (CycleRunCard): name + code | progress with "91 of 120 batches" beside it | clock, average,
//   target. Shorter card, more room for the rows.
// - Asset: no subtitle (dropped from the model); the Active / Inactive icon sits RIGHT of the name (secondary);
//   long names wrap to two lines.
// - Column order: Asset | This run | Last 12 cycles | Current cycle | delta. The run answer comes first, the
//   squares end on the right and the current cycle follows (past, then now). The vertical divider is between the
//   squares and the current cycle.
// - This run and Last 12 cycles are two separate headers, no divider between them. The card header says what the
//   number means ("Cycles within target"), so the card shows only "17 of 19" (no repeated "within target"). Neutral
//   (>= 80% or fewer than 5 cycles): no tint, no icon, plain text on surface/raised; amber and red keep tint and
//   icon (rule 80 / 50 / 5 unchanged, provisional). The card is the most prominent element of the row.
// - History cells: vertical, 20 x 36 px (taller than wide), radius 6, gap 6, color only, empty slots outlined.
// - Current cycle: smaller. The past-grace zone ends at the track end (CycleTargetGuides `contained`) instead of
//   running through the label gutter. The delta is a stack: time on top, then icon + "left" / "overrun" below,
//   left aligned, in a narrow column. The target line and zones are cut on every row that shows a message
//   ("No cycle running", "No product assigned", "Rejected cycle (scrap)").
// - Legend: Within target (squares and bars), Overrun, Past grace period, Active, Inactive. The dashed Target
//   entry is gone (the run card already writes the target).
// =============================================================================================
// Design plan, ROUND 5 (2026-12-15). Replaces round 4 (logged in docs/agent/questions.md, "Run (Fast
// Cycles) (round 4 plan)"). The code below this header is the earlier build, kept as a fallback; the
// Builder rewrites it from this plan. Sources: the user's mockup and answers (round 5, via the
// coordinator), docs/agent/source-notes/run-fast-cycles.md, cycles.md, the approved Cycles plan
// (rounds 8 to 10), server CycleOperations.scala generateCycleExtensionObjects (CycleEx carries
// statusPeriods, runningPeriods and asset.description per cycle), iOS Cycle.swift
// (statusPeriods, getCurrentStatusPeriod). Parts that depend on the business change are [proposal].
// Logged in docs/agent/questions.md, "Run (Fast Cycles) (round 5 plan, user mockup)".
//
// Question (unchanged from round 4): "Is each asset keeping its cycles within target on this run?"
// Round 5 moves the answer to the run part: the "This run" card per asset is the hero; the current
// cycle is where the crew acts now (secondary).
//
// ---------------------------------------------------------------------------------------------
// Understanding
// Data (field: source):
// - Run (location summary, runData.run): product name, SKU (product code), outCount, plannedQuantity,
//   unit (count may be 0 without a unit conversion, open question U). One run per view; several
//   current runs share the slide time (note, calc 1 and 8).
// - Per asset, every cycle of the run (runData.cycleSummary asset mappings, server CycleEx): start,
//   end (none while open), result GOOD / REJECTED / NO_PRODUCT, totalCycleTarget, statusPeriods
//   (ACTIVE / INACTIVE, the open one included), asset { name, description }. Only assets with a
//   cycle in the run appear, in the location's asset order (note, data shape).
// - Asset state (Active / Inactive): CONFIRMED dependency (user: being added to the TV in the
//   product now). Expected field: the open cycle's current status period,
//   Cycle.getCurrentStatusPeriod()?.status (statusPeriods, period with no end time), already in the
//   payload, unused by TV today. Alternative signal in the same payload: Cycle.runningPeriods
//   (AVAILABLE / UNAVAILABLE, behind the CycleDowntime feature flag). Engineering confirms which.
// - Asset subtitle: asset.description (free text, often empty; "Steam jacketed 400 gal").
// - Run average: averageCycleSeconds (finished cycles, total time) (note, calc 2).
// - [proposal] T = TMIN / OEE target (2:06 / 60% = 3:30); G = grace from the platform; within T
//   on target, T to T + G overrun (amber), past T + G the platform opens a stoppage (red). T and G
//   are not in the payload today (round 4 open 1 and 2 stand).
// - Data is read once per slide appearance (note, edge cases): the bar, the state and the history
//   freeze until the slide shows again (round 4 open 6 stands).
// Intent: per asset, say whether its finished cycles in this run are holding the target (the card),
//   which asset's cycle is running long right now (the bar), and the recent pattern (12 squares).
// Required elements:
// - Product, product code, units done of planned, average cycle against target (guide; mockup).
// - Per asset: name, optional subtitle, Active / Inactive icon (mockup, user).
// - Per asset: current cycle against T with overrun and past grace zones, time left or overrun
//   with its icon (guide "current cycle time and status per asset"; mockup).
// - Per asset: run result "N of M within target" with a status (mockup; user: answers the question).
// - Per asset: last 12 finished cycles as squares (mockup; Researcher: the only trend signal).
//
// ---------------------------------------------------------------------------------------------
// Answer (hero): the "This run" card in each row. "17 of 19 within target" says whether the asset
// keeps its cycles within target over the run, which is the key question; its tint makes the
// answer readable from the back (blue fine, amber or red needs a look). Row hero column = part 3,
// the card (system-rules: one hero per row, given a container).
//
// "This run" rule [proposal, the business must confirm]:
//   share = finished GOOD cycles of the run with duration <= T / finished GOOD cycles of the run.
//   share >= 80%: neutral (status/info/subtle fill + subtle-border, value text/primary, no icon).
//   50% <= share < 80%: warning (status/warning/subtle fill, warning icon, value warning content).
//   share < 50%: negative (status/negative/subtle fill, negative icon, value negative content).
//   Fewer than 5 finished cycles: neutral, no status (too few to judge). 0 finished: "No finished
//   cycles yet" in text/secondary, no tint.
//   80 / 50 / 5 are PLACEHOLDERS. Why this rule: the color agrees with the number the card shows.
//   Evaluated alternatives (questions.md): run average vs T (ties to the OEE target directly, but
//   then the card's number should be the average, not N of M); share >= OEE target (no logical
//   link, rejected); count of cycles past grace (stoppages opened; good as a negative trigger, open).
// Rejected and No product (user decision 2026-12-15): neither counts in N of M, and neither appears
// in the history. A Rejected or No product cycle in progress shows in the current cycle section.
//
// Cycle vocabulary (shared with Cycles and Shift (Fast Cycles), src/slides/_shared/cycleTiming.ts,
// seconds): within (<= T, data/neutral blue), overrun (T < x <= T + G, warning), past grace
// (> T + G, negative). G = 0: red right past T. No T: no line, no zones, neutral, card "–".
//
// Must show, mapped:
// - Product, code, units done of planned, average vs target -> shared Cycle run card (top).
// - Asset name, subtitle, state -> part 1 Asset.
// - Current cycle vs T, time left or overrun -> part 2 Current cycle.
// - Run result -> part 3 "This run" card (hero). Recent pattern -> part 3 squares.
//
// Not shown:
// - Run id and reference, the active average, today's "Avg. to target" (round 4 reasons stand).
// - Rejected and No product in the history and in N of M (user decision: lost time, quality not
//   timing; red would collide with past grace).
// - A mark inside squares (too small; color only, user decision), so no Rejected mark question.
// - Hatch on Inactive bars (Cycles has it): the state icon already says it; one signal is enough
//   (decision for Cycles listed below).
// - The target value in the table header: written once, in the run card.
// - Game elements: none in the data (note). The 12 squares read like a streak; no points added.
//
// ---------------------------------------------------------------------------------------------
// Layout
// Options:
// a) Run card on top + one DataTable in three parts: Asset | Current cycle | This run & last 12
//    cycles, a vertical divider between parts 2 and 3. CHOSEN (the user's mockup).
// b) Round 4 table (Asset | chart | To target | This run | Last 12 as mini bars): five columns, the
//    run answer squeezed between two charts, mini bars hard to read at TV distance.
// c) Grid of asset cards (today): each card its own target line, no shared comparison.
// Why a): the run answer gets its own section and container; the current cycle keeps one shared
// target line through every row (pre-attentive "who is past it"); squares read by color alone.
// Layout reuse: the Cycles table for part 2 (same question shape: one open cycle per asset against
// one T and one G). Graphic references: Cycles (bars, zones, delta grid, legend), Run Throughput
// (card, dashed target), Metric cell (hero container), ChartLegendItem squares (square language).
//
// Element specs (Builder):
// - Shell: TvShell + SlideHeader as the approved set. Up to 6 asset rows (round 4 open 4).
// - Cycle run card (NEW shared component, full width): left: line 1 product name (card-title) +
//   code after it (body, text/secondary); line 2 ProgressBar lg (320 px) + "87 of 120 batches"
//   (count body-strong, rest body text/secondary; no unit word when the run has none). Right:
//   [clock icon 32, text/secondary] "Avg. cycle" (body, text/secondary) "3:24" (chart-value,
//   tabular) " • " "Target 3:30" (body, text/secondary). Average past T: the status icon (warning
//   past T, negative past T + G) takes the clock icon's slot and the value takes the status content
//   color (today's rule kept). No T: "Avg. cycle 3:24" only. No finished cycle: "–".
// - Part 1 Asset (about 360 px): [state icon 32] name (card-title, wraps to 2 lines, never cut),
//   subtitle under it (body, text/secondary, one line, ellipsis allowed: free text, not data).
//   Active: play_arrow_fill (status/positive/content, Cycles user decision round 9). Inactive:
//   pause_fill (text/secondary). aria-label "Active" / "Inactive". No open cycle, Rejected or No
//   product current cycle: empty icon slot (the state belongs to a running cycle).
// - Part 2 Current cycle (minmax(0, 1fr)), header "Current cycle": CycleBars track (32 px bar, end
//   label m:ss with halo) with the shared dashed target line and the overrun and past grace zones
//   (CycleTargetGuides), then the delta slot on the same line, right of the track: [icon 32]
//   [value chart-value tabular][word body] "1:18 left" (neutral, empty icon slot) / "0:11 overrun"
//   (warning) / "0:55 overrun" (negative); sized for "10:02 overrun". Messages instead of a bar:
//   Rejected (negative band, delete_fill, as round 4), "No product assigned" (flat, block_fill),
//   "No cycle running" (flat text/secondary). Scale per run (T + G) x 1.25, clamp with cut mark.
// - Divider: 1 px border/subtle, full row height, between parts 2 and 3 (header included).
// - Part 3 "This run & last 12 cycles" (about 640 px): the This run card (about 216 px wide,
//   MetricCell shape: line 1 [status icon 32] "17 of 19" chart-value tabular; line 2 "within
//   target" body; radius/md; tint per the rule above), then the squares row, vertically centered.
//   Squares: 28 x 28 px, radius 6 px (the ChartLegendItem swatch radius), gap 6 px, 12 slots,
//   oldest left, newest right. Colors: within data/neutral, overrun status/warning/fill, past grace
//   status/negative/fill. Only finished GOOD cycles; Rejected and No product are skipped and the
//   next older cycle fills the slot. Fewer than 12: filled from the left, empty slots as a 2 px
//   border/subtle outline (no fill), so the row length stays fixed. No icons inside.
// - Legend (footer, ChartLegendItem): Within target, Overrun (hidden when G = 0), Past grace period
//   (0:30), Target (dashed), Active (icon), Inactive (icon, only when an asset is Inactive).
// - Row aria label: "Kettle 2, Active: cycle 3:41, 0:11 overrun, within grace period. This run 14
//   of 18 cycles within target, below target. Last 12: 9 within, 2 overrun, 1 past grace."
//
// Components
// - Reused: TvShell, SlideHeader, DataTable, ProgressBar, StatusIcon, MetricCell (extended),
//   CycleBars, CycleTargetGuides, ChartLegendItem (extended), MaterialIcon, chartGeometry,
//   cycleTiming (_shared).
// - New: CycleRunCard (src/components/card/): no existing card holds product + progress + an
//   average against a target with a status slot; three slides need the same one. API (formatting
//   stays in each slide, so Cycles keeps minutes and Fast Cycles m:ss):
//     product: string; code?: string; completed: number; planned: number;
//     unit?: { singular: string; plural: string }; average: string | null; target?: string;
//     averageStatus?: 'warning' | 'negative'; averageStatusLabel?: string
//   CycleHistorySquares (src/components/data-viz/): no component draws a row of status cells
//   (MiniHourlyBars draws heights; ChartLegendItem is one swatch). Props: cycles: ('within' |
//   'overrun' | 'past-grace')[] (oldest first, max slots), slots = 12, label (aria). Story, Docs
//   and Changelog for both.
// - Extended: MetricCell `tint` (status subtle fill + subtle-border, info for the neutral good
//   state); ChartLegendItem icon type (state icons); DataTable column `divider` (left border).
//   MaterialIcon: add `schedule` (outlined, label icon, not status).
// - Retired after the build: MiniHourlyBars status use here; the _shared AssetCycleRows /
//   FastCycleAssets / assetCycles once Shift (Fast Cycles) moves (Builder checks imports first).
// - Data model (types.ts): RunFastCyclesData { location, product, sku?, unit?, completed,
//   planned, averageSeconds | null, targetSeconds | null [proposal: server sends T], graceSeconds,
//   assets[] }; asset { id, name, subtitle?, state?: 'active' | 'inactive' (current status
//   period of the open cycle), current: { elapsedSeconds } | { message: 'rejected' | 'no-product' }
//   | null, history: CyclePhase[] (last 12 finished GOOD, oldest first), withinCount,
//   finishedCount (finished GOOD cycles of the run) }.
//
// Cycles, later (NOT now; when the user says to publish Fast Cycles):
// - Summary section -> CycleRunCard (minutes strings; progress lg instead of sm; count beside the
//   bar as here). "Target 60m" moves from the Target column header to the card.
// - Asset state: RunStatusBadge plain (icon + label) under the name -> state icon before the name
//   (Active, Inactive) + legend icons. Rejected and No product stay as message bands.
// - Legend labels aligned: "Cycle time" -> "Within target"; add Active / Inactive icons.
// - Inactive bar hatch: drop (icon says it) or keep (user decides).
// - Rejected red delete (Cycles) vs Fast Cycles' warning `rejected`: align to one (round 8 Q5).
// - No history squares on Cycles (long cycles; not in its must show).
//
// Scenarios, first pass
// - Base: "Buttery pecan mix", code "BPM-340", 87 of 120 batches, T 3:30 (TMIN 2:06 / OEE 60%),
//   G 0:30, Avg. cycle 3:24 (neutral). Six kettles, two with subtitles ("Steam jacketed 400 gal"):
//   K1 Active 2:12 (1:18 left), 17 of 19 (blue), squares mostly blue; K2 Active 3:41 (0:11
//   overrun), 14 of 18 (amber, 78%); K3 Active 0:48 (2:42 left), 18 of 18; K4 no cycle running,
//   12 of 15; K5 Inactive 3:02 (0:28 left), 16 of 17; K6 Active 1:40, 4 of 4 (neutral, too few,
//   8 empty squares).
// - Negative / extreme: same run, product OEE override 80% -> T 2:38, Avg. cycle 3:24 (red, past
//   T + G). K2 3:41 (1:03 overrun, red), 6 of 18 (red, 33%); K3 Inactive 12:40 (clamp, "10:02
//   overrun", widest cell); K4 Rejected band; K5 2:51 (0:13 overrun), 9 of 17 (amber); K6 No
//   product assigned; squares mostly amber and red.
// - Later, after approval: G = 0, no T, 0 finished cycles, several current runs, no current run,
//   long names and subtitles, Light and Dark each.
// =============================================================================================
import { computed } from 'vue'
import CycleRunCard from '../../components/card/CycleRunCard.vue'
import ChartLegendItem from '../../components/data-viz/ChartLegendItem.vue'
import CycleBars, { type CycleBarsMessage } from '../../components/data-viz/CycleBars.vue'
import CurrentCycleText from '../../components/data-viz/CurrentCycleText.vue'
import CycleHistoryCells from '../../components/data-viz/CycleHistoryCells.vue'
import CycleTargetGuides from '../../components/data-viz/CycleTargetGuides.vue'
import MaterialIcon from '../../components/icon/MaterialIcon.vue'
import StatusIcon from '../../components/status/StatusIcon.vue'
import DataTable from '../../components/table/DataTable.vue'
import MetricCell from '../../components/table/MetricCell.vue'
import { oeeStatus, oeeStatusLabel, oeeText } from '../_shared/assetOee'
import { cycleDelta, formatCycleTime, phaseOf, type CyclePhase } from '../_shared/cycleTiming'
import type { FastCycleAssetRow, RunFastCyclesData } from './types'

// currentCycleView: 'text' (default, the FINAL design, user decision 2026-12-16): the Current cycle column is text only.
// 'bars': the previous design (bars, one target line, zones, inline delta), kept as the secondary alternative.
const props = withDefaults(defineProps<{ data: RunFastCyclesData; currentCycleView?: 'text' | 'bars' }>(), { currentCycleView: 'text' })
const bars = computed(() => props.currentCycleView === 'bars')
const d = computed(() => props.data)
const target = computed(() => d.value.targetSeconds)
const oeeName = computed(() => d.value.metric)
const grace = computed(() => d.value.graceSeconds)
const elapsedOf = (a: FastCycleAssetRow) => (a.current && 'elapsedSeconds' in a.current ? a.current.elapsedSeconds : undefined)
// One time scale for the whole run: 0 to (T + G) x 1.25 (the longest bar when there is no target).
// Narrower than the Cycles scale (x 1.25): headroom x 1.1, so the section stays compact; a longer bar clamps with the cut mark.
const SCALE_HEADROOM = 1.1
const GUTTER = 128 // px, room for a clamped bar's label ("12m 40s")
const scaleMax = computed(() => (target.value ? (target.value + grace.value) * SCALE_HEADROOM : Math.max(...d.value.assets.map((a) => elapsedOf(a) ?? 0), 1) * 1.25))

const rows = computed(() =>
  d.value.assets.map((a) => {
    const elapsed = elapsedOf(a)
    return { id: a.id, asset: a, delta: elapsed != null ? cycleDelta(elapsed, target.value, grace.value) : null }
  }),
)
// Fixed geometry (px), left to right: Asset 370 (state icon 32, name wraps to two lines); On target / Completed 340
// (the badge fills it); Last 12 cycles 400 (12 cells of 22 + 11 gaps of 4 = 308, the cell padding and a gap to the
// divider); then the sunken Current cycle section: the chart (the rest, thick divider on its left, flush so the bar
// starts at the line) and the inline delta 316 (icon 32 + time 92 + word 132, right aligned + gaps, the cell padding and the sheet
// padding at the right edge).
// The target value ("Target 3:30") is written once, in the run card.
const barsColumns = computed(() => [
  { key: 'asset', label: 'Asset', width: '370px' },
  { key: 'oee', label: oeeName.value, width: '288px' },
  { key: 'history', label: 'Last 12 cycles', width: '360px' },
  { key: 'chart', label: 'Current cycle', width: 'minmax(0, 1fr)', divider: true, sunken: true, flush: true },
  { key: 'delta', label: '', width: '328px', sunken: true }, // wide enough for "10m 02s overrun"
])
// Text view: the bars and the delta are gone, so one sunken Current cycle column of 460 px (icon 32 + "Rejected cycle (scrap)" on ONE line + padding) and the freed width goes to the Asset column (a long name stays on one line). The run card and
// the history keep their sizes.
const textColumns = computed(() => [
  { key: 'asset', label: 'Asset', width: 'minmax(0, 1fr)' },
  { key: 'oee', label: oeeName.value, width: '288px' },
  { key: 'history', label: 'Last 12 cycles', width: '470px' },
  { key: 'chart', label: 'Current cycle', width: '460px', divider: true, sunken: true },
])
const columns = computed(() => (bars.value ? barsColumns.value : textColumns.value))
// Text view: muted state of the open cycle (no cycle, no product, rejected), else undefined.
const mutedOf = (a: FastCycleAssetRow) => {
  const f = flat(a)
  if (f) return { text: f.text, icon: f.icon ?? ('pause_fill' as const) }
  return message(a) ? { text: message(a)!.text, icon: message(a)!.icon } : undefined
}
type Row = { asset: FastCycleAssetRow; delta: ReturnType<typeof cycleDelta> }
const R = (r: unknown) => r as Row

// OEE per asset (business decision after Chief feedback, 2026-12-16): replaces On target / Completed. The target is the
// run's, shared by every asset, so it is written once, in the run card. Whole percent, three states (below target red,
// at target neutral, above target positive), a dash when the asset has no finished cycle. Shared with Shift (assetOee.ts).
// Asset state icon (always one): Active, Inactive, Rejected, No product.
const STATE_ICON = {
  active: { name: 'play_arrow_fill', label: 'Active' },
  inactive: { name: 'pause_fill', label: 'Inactive' },
  rejected: { name: 'delete_fill', label: 'Rejected' },
  'no-product': { name: 'block_fill', label: 'No product' },
} as const

// Flat states in the chart cell (no bar, no status color): nothing running, or no product to judge against.
const flat = (a: FastCycleAssetRow) =>
  !a.current ? { text: 'No cycle running', icon: undefined } : 'message' in a.current && a.current.message === 'no-product' ? { text: 'No product assigned', icon: 'block_fill' as const } : undefined
// Rejected is a status band (negative); it is the only message band.
const message = (a: FastCycleAssetRow): CycleBarsMessage | undefined =>
  a.current && 'message' in a.current && a.current.message === 'rejected' ? { text: 'Rejected cycle (scrap)', status: 'negative', icon: 'delete_fill' } : undefined
// Every row that shows a message ("No cycle running", "No product assigned", Rejected) keeps its chart cell clean: the
// target line and the zones skip it, so the line never crosses text.
const breaks = computed(() => d.value.assets.filter((a) => !!message(a) || !!flat(a)).map((a) => a.id))

const PHASE_STATUS = { overrun: 'warning', 'past-grace': 'negative' } as const
const phaseLabel = (ph: CyclePhase) => (ph === 'overrun' ? 'Overrun, within the grace period' : grace.value ? 'Overrun, past the grace period' : 'Overrun')
const rowLabel = (r: Row) => {
  const a = r.asset
  const m = message(a) ?? flat(a)
  const state = `, ${STATE_ICON[a.state].label}`
  let now: string
  if (m) now = m.text
  else if (!r.delta) now = `cycle ${formatCycleTime(elapsedOf(a)!)}, no target`
  else now = `cycle ${formatCycleTime(elapsedOf(a)!)}, ${formatCycleTime(r.delta.amount)} ${r.delta.over ? phaseLabel(r.delta.phase).toLowerCase() : 'left'}`
  const count = (p: CyclePhase) => a.history.filter((x) => x === p).length
  const run = a.oee == null ? `No ${d.value.metric} yet.` : `${d.value.metric} ${oeeText(a.oee)}${oeeStatusLabel(a.oee, d.value.metricTarget) ? `, ${oeeStatusLabel(a.oee, d.value.metricTarget)!.toLowerCase()}` : ', at target'}.`
  return `${a.name}${state}: ${now}. ${run} Last ${a.history.length}: ${count('within')} within, ${count('overrun')} overrun, ${count('past-grace')} past grace.`
}
// Run average of finished cycles: the same thresholds as the bars (amber past T, red past T + G), icon and color only then.
const avgPhase = computed(() => (d.value.averageSeconds != null ? phaseOf(d.value.averageSeconds, target.value, grace.value) : 'within'))
const avgStatus = computed(() => (avgPhase.value === 'within' ? undefined : PHASE_STATUS[avgPhase.value]))
</script>

<template>
  <div class="rz-run-fast-cycles" :data-location="d.location">
    <CycleRunCard
      :product="d.product"
      :code="d.sku"
      :completed="d.completed"
      :planned="d.planned"
      :unit="d.unit"
      :average="d.averageSeconds != null ? formatCycleTime(d.averageSeconds) : null"
      :target="target ? formatCycleTime(target) : undefined"
      :average-status="avgStatus"
      :average-status-label="phaseLabel(avgPhase)"
    />

    <DataTable class="table" :columns="columns" :rows="rows" :overlay-column="bars ? 'chart' : undefined" :overlay-breaks="breaks" :row-min="80" :row-max="140">
      <template v-if="bars" #underlay>
        <CycleTargetGuides part="zone" :target="target" :grace="grace" :max="scaleMax" :gutter="GUTTER" contained />
      </template>
      <template v-if="bars" #overlay>
        <CycleTargetGuides part="line" :target="target" :grace="grace" :max="scaleMax" :gutter="GUTTER" :axis="false" />
      </template>

      <template #head-oee>
        <span class="head-oee">{{ d.metric }}<span class="head-target">Target {{ d.metricTarget }}%</span></span>
      </template>

      <template #head-chart>
        <span class="head-chart" :class="{ now: !bars }">Current cycle</span>
      </template>

      <template #cell-asset="{ row }">
        <div class="asset">
          <MaterialIcon class="state" :class="R(row).asset.state" :name="STATE_ICON[R(row).asset.state].name" :size="32" :label="STATE_ICON[R(row).asset.state].label" />
          <span class="name">{{ R(row).asset.name }}</span>
        </div>
      </template>
      <template #cell-oee="{ row }">
        <div class="card" :class="{ empty: R(row).asset.oee == null }">
          <MetricCell
            :tint="oeeStatus(R(row).asset.oee, d.metricTarget) === 'negative'"
            :soft="oeeStatus(R(row).asset.oee, d.metricTarget) !== 'negative'"
            fixed
            reserve-icon
            :value="oeeText(R(row).asset.oee)"
            :status="oeeStatus(R(row).asset.oee, d.metricTarget)"
            :label="oeeStatusLabel(R(row).asset.oee, d.metricTarget)"
          />
        </div>
      </template>
      <template #cell-history="{ row }">
        <div class="history"><CycleHistoryCells :cycles="R(row).asset.history" :slots="12" :fill="!bars" /></div>
      </template>
      <template #cell-chart="{ row }">
        <div v-if="!bars" class="now">
          <CurrentCycleText :elapsed="elapsedOf(R(row).asset)" :target="target" :grace="grace" :format="formatCycleTime" :muted="mutedOf(R(row).asset)" />
        </div>
        <div v-else-if="flat(R(row).asset)" class="idle" role="img" :aria-label="rowLabel(R(row))">
          <MaterialIcon v-if="flat(R(row).asset)!.icon" :name="flat(R(row).asset)!.icon!" :size="32" />
          <span>{{ flat(R(row).asset)!.text }}</span>
        </div>
        <CycleBars
          v-else
          :elapsed="elapsedOf(R(row).asset)"
          :target="target"
          :grace="grace"
          :max="scaleMax"
          :gutter="GUTTER"
          halo="var(--rz-color-surface-sunken)"
          :format="formatCycleTime"
          :message="message(R(row).asset)"
          :label="rowLabel(R(row))"
        />
      </template>
      <template #cell-delta="{ row }">
        <span v-if="R(row).delta" class="delta" :class="R(row).delta!.over ? PHASE_STATUS[R(row).delta!.phase as 'overrun' | 'past-grace'] : ''">
          <StatusIcon v-if="R(row).delta!.over" :status="PHASE_STATUS[R(row).delta!.phase as 'overrun' | 'past-grace']" :size="32" :label="phaseLabel(R(row).delta!.phase)" />
          <span v-else class="icon-slot" />
          <span class="txt"><span class="num">{{ formatCycleTime(R(row).delta!.amount) }}</span><span class="word">{{ R(row).delta!.over ? 'overrun' : 'left' }}</span></span>
        </span>
      </template>
    </DataTable>

    <ul class="legend" aria-label="Legend">
      <ChartLegendItem type="on-target" label="Within target" />
      <ChartLegendItem v-if="target && grace" type="overrun" label="Overrun" />
      <ChartLegendItem v-if="target" type="past-grace" :label="grace ? `Past grace period (${formatCycleTime(grace)})` : 'Overrun'" />
    </ul>
  </div>
</template>

<style scoped>
.rz-run-fast-cycles {
  position: absolute;
  inset: 0;
  padding: var(--rz-spacing-md) var(--rz-spacing-xl) var(--rz-spacing-lg);
  display: flex;
  flex-direction: column;
  gap: var(--rz-spacing-md);
}
.table {
  flex: 1;
  min-height: 0;
}
.head-oee {
  display: inline-flex;
  align-items: baseline;
  gap: var(--rz-spacing-xs);
  white-space: nowrap;
}
/* The run's OEE target, written once where the asset values are compared (muted, same line as the column name). */
.head-target {
  color: var(--rz-color-text-secondary);
}
.head-chart {
  margin-left: var(--rz-spacing-xs);
}
/* Text view: the content starts a little after the thick divider. */
.now {
  margin-left: var(--rz-spacing-md);
}
.asset {
  display: flex;
  align-items: center;
  gap: var(--rz-spacing-xs);
  min-width: 0;
}
/* Asset state: an icon in its state color, no box, always present (32 px) so every name starts at the same x. */
.state {
  flex: none;
}
.state.active {
  color: var(--rz-color-status-positive-content);
}
.state.inactive,
.state.no-product {
  color: var(--rz-color-text-secondary);
}
.state.rejected {
  color: var(--rz-color-status-negative-content);
}
.name {
  min-width: 0;
  font: var(--rz-tv-type-card-title);
  letter-spacing: var(--rz-tv-tracking-card-title);
  color: var(--rz-color-text-primary);
}
/* Flat state in the chart cell: plain text where the bar would be, no status. Same 64 px block as the bars. */
.idle {
  display: flex;
  align-items: center;
  flex: 1;
  gap: var(--rz-spacing-xs);
  height: 64px; /* rz-raw: fixed geometry, the 64 px bar block of CycleBars */
  margin-left: var(--rz-spacing-md);
  font: var(--rz-tv-type-body);
  color: var(--rz-color-text-secondary);
}
/* Time to target, inline right of the bar: [icon][time][word], fixed slots so the times share one right edge, the
   icons one column and the words one left edge in every row. The icon slot is reserved on "left" rows.
   Fixed geometry: icon 32 px, time 92 px ("10:02"), word 132 px ("overrun"), right aligned so "left" and "overrun" end at the same x. */
.delta {
  display: grid;
  grid-template-columns: 32px max-content; /* rz-raw: fixed geometry, icon slot; time and word are one inline group */
  align-items: center;
  column-gap: var(--rz-spacing-2xs);
  color: var(--rz-color-text-secondary);
}
/* Time and word: one inline group with a fixed gap, so the gap is the same on every row. */
.delta .txt {
  display: inline-flex;
  align-items: baseline;
  gap: var(--rz-spacing-xs);
  white-space: nowrap;
}
.delta .num {
  font: var(--rz-tv-type-chart-value);
  font-variant-numeric: var(--rz-tv-figures-table);
  color: var(--rz-color-text-primary);
}
.delta .word {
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
/* The This run card fills its column and is the tallest thing in the row: generous vertical padding. */
.card {
  width: 100%;
}
/* A wider gap between the last cell and the divider, so the two charts do not look joined. */
.history {
  width: 100%;
  box-sizing: border-box;
  padding-right: var(--rz-spacing-md);
}
.card.empty :deep(.value) {
  color: var(--rz-color-text-secondary); /* the dash: no finished cycle, no state */
}
.card :deep(.rz-metric-cell) {
  padding-top: var(--rz-spacing-sm);
  padding-bottom: var(--rz-spacing-sm);
}
.legend {
  display: flex;
  gap: var(--rz-spacing-xl);
  margin: 0;
  padding: 0;
  list-style: none;
}
</style>
