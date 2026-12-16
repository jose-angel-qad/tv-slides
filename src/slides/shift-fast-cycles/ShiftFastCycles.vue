<script setup lang="ts">
// =============================================================================================
// ROUND 4.4 (2026-12-16, user feedback on the published slide). Latest word.
// - OEE has TWO states plus a dash: below target (rounded values) red with the octagon, AT OR ABOVE target success with
//   the check (the server's rule is green at or above target; our Cycles / Run rule counts meeting the target as success).
//   Same in the top OEE card and the asset badges. Only the dash (no finished cycle, no data) has no icon. Many assets on
//   target show many green checks (INFO-08): the status is not softened. The target stays in the top OEE card
//   (provisional); the column header only says OEE.
// - Top KPI order carries the hierarchy: OEE PRIMARY (first), Shift units SECONDARY (second), Problems TERTIARY (third).
//   The three cards keep the same width (equal thirds), height, value size and weight; no tint, status color only on the
//   OEE value and icon. No width or type size is used for the hierarchy (user decision).
// - The stories Positive, Negative and Many assets show only assets that belong to a product group. A machine with no
//   product cannot belong to a product group (its cycles have no target to judge against), so unassigned machines go to
//   a final neutral "No product" section (name only strip, same 4 px separator) instead of hanging under the last
//   product. That case is shown on its own, in the story "Assets without a product", not in Positive or Negative.
// - The badge size follows the real row budget: compact only when rows plus strips exceed 7 (the rows are then reduced
//   to 64 px); Positive and Negative (5 rows, 2 strips) are identical in badge, row and strip heights.
// =============================================================================================
// =============================================================================================
// ROUND 4.3 (2026-12-16, business decision after Chief feedback): OEE PER ASSET REPLACES "On target / Completed", as
// Run (Fast Cycles) round 5.9 (same cell, same column widths). The cell is the asset's OEE (OAE per company setting)
// as a whole percent in the MetricCell badge: below target red with the octagon, at target (rounded) neutral no icon,
// above target positive with the check, a dash when the asset has no finished cycle. All assets are judged against
// the ONE shift target of the top OEE card ("Target 80%"), so the column header is just the metric name. TENTATIVE and
// an OPEN QUESTION for the business: the shift target is a weighted average of the run targets and may differ per
// asset (per product) in a multi product shift; if the server sends it per asset the badge compares to that one.
// The top OEE card now reads whole percent too ("82%", state judged on the rounded values). Columns: Asset the rest,
// OEE 288, Last 12 cycles 470 (wider cells), Current cycle 460. The compact density badge stays for the Many assets story.
// =============================================================================================
// =============================================================================================
// ROUND 4.2c (2026-12-16, user decisions): the base scenarios (Positive and Negative) show 5 asset rows, 3 on the first
// product and 2 on the second, so the table has room. The On target / Completed badge is back to the Run size there;
// the compact size stays in code for the extreme case (more than 7 rows plus strips), shown by the story "Many assets
// (6, compact)". The product strip is 72 px tall (was 56; 56 in the dense case) so the product name and code have room; the long name stays
// on one line.
// =============================================================================================
// =============================================================================================
// ROUND 4.2b (2026-12-16, user decisions): THE SHIFT TOTAL HERO IS REMOVED (reverses round 4.1's hero: a shift can run
// different products, so a shift wide count of cycles on target means nothing; it matters per machine, in the row
// cells). Key question unchanged: "Is each asset keeping its cycles within target this shift?". Must show no longer
// has the shift total. Top row = THREE equal Fact cards (compact): Shift units with start, OEE with target (three
// states, positive restrained), Problems (types), value with its label to its right on one line. Height: the top row
// hugs its content (about 84 px instead of 100), and the legend has its normal 24 px gap back; the rest goes to the
// table rows. Current cycle column 460 px (one line for "Rejected cycle (scrap)"), taken from Asset, same as Run.
// Density: with more than 6 rows (assets + strips) the On target / Completed badge uses MetricCell size "compact".
// =============================================================================================
// =============================================================================================
// ROUND 4.2 (2026-12-16, user decision with the Gemini spec): SIMPLIFIED CURRENT CYCLE, as Run (Fast Cycles) round 5.8.
// The Current cycle column is text only (CurrentCycleText: one text, "1m 18s left", with a warning or negative
// icon and "11s overrun" past T, muted states for no cycle, no product, rejected). The bars, the per group target
// lines and zones, and the delta column are gone, so the table no longer uses the DataTable layers. T is each group's
// own target (tentative). Time format: formatCycleTime ("48s", "2m 12s", "3m 02s", "1h 05m"). Columns: Asset the rest,
// On target / Completed 360, Last 12 cycles 400, Current cycle 400 (sunken, thick divider, one time only). The legend stays (the
// history cells use the same colors). No alternative with bars for Shift (not approved yet).
// =============================================================================================
// =============================================================================================
// ROUND 4.1 (user feedback on the round 4 first pass, 2026-12-16). Latest word; round 4 below holds where not
// overridden. Logged in docs/agent/questions.md, "Shift (Fast Cycles) (round 4.1 plan)".
//
// Question (final, narrowed): "Is each asset keeping its cycles within target this shift?" (the shift scale of Run).
// OEE, units and problem types are shift context, not the question. Why narrowed: the user asked what the slide
// really answers; with two halves (assets and OEE) the top row had three equal cards and no answer.
//
// Hero (slide level): the SHIFT TOTAL "On target / Completed": finished GOOD cycles of the shift within the T of
// their own product, over all finished GOOD cycles of the shift, all assets (Rejected and No product excluded). It is
// the sum of the row cells, so the top answer and the rows always agree. Same rule (>= 80% with at least 1 cycle:
// success check badge; 50 to 80% amber triangle; under 50% red octagon; amber and red only from 5 cycles; 80 / 50 / 5
// provisional), same MetricCell badge look and icons as the row cell. No percentage, as the row cell (user decision
// 5.4: the status says how good the ratio is).
// Evaluated and rejected as hero:
// - Average cycle against target per product (the strips): with two products there are two values and no single
//   answer; an average also hides the spread (one very long cycle and many fast ones read "on target"). It stays in
//   the strips, where each one has one target.
// - OEE against target: output based (zero without a unit conversion, absent when OAE cannot be computed), frozen
//   server figure, and it does not match the rows. Since T = TMIN / OEE target, a cycle within T is a cycle at or
//   above the OEE target pace, so the hero is the cycle level reading of the same target. OEE stays as context.
// - Coordinator's recommendation (shift total) accepted for these reasons, without the share.
//
// Top row (fixed 100 px tall, one row, gap spacing/md):
// - Hero card (left, the widest, about 1fr, min 640 px): MetricCell badge look at card scale: [StatusIcon 44]
//   "112 / 130" (kpi-primary-unit, Geist 44 / 52, tabular) then "cycles on target this shift" (body, text/secondary),
//   one line, vertically centered. Tint and icon by the rule above (positive soft gradient with check; amber and red
//   tint). No finished cycle: "No cycles yet" (text/secondary), icon slot kept.
// - Three compact KPI cards to its right, hugging content, plain card style (surface gradient, border/subtle,
//   radius/lg), two lines each: label (body, text/secondary) over value (chart-value 32 / 36) + detail (body):
//   "Shift units" / "2,406 lb" + "since 6:00 AM"; "OEE" / "71.3%" + "Target 80%"; "Problems" / "5 types".
//   OEE status: negative icon and content color below target, NEUTRAL at or above (status economy: the hero already
//   carries the slide's one positive check; a second green check would dilute it). Not red / neutral / positive.
// Why the hero dominates: it is the only tinted container, the widest card, the only 44 px value and icon; the KPIs
//   use 32 px values with no tint. A larger hero value (104 px) needs a 150 px row, which only fits by dropping the
//   legend or a row (see budget), so 44 px is the chosen trade.
//
// Height budget (1080 canvas, measured on the first pass): slide header 96 (24 + 72), footer 92 (sheet ends at 988),
// so the body is 892 px.
//   top padding 24 + top row 100 + gap 24
//   + table: header 66 + 2 strips x 56 + 6 rows x 80 + hairlines and the thick group line about 12   = 670
//   + gap 16 + legend 40 + bottom 16 (the legend clears the 60 px sheet corner at x 40)
//   = 24 + 100 + 24 + 670 + 16 + 40 + 16 = 890 <= 892. Fits with 2 px to spare.
// Max 6 assets in up to 2 groups. Rows back to row-min 80 (Run), row-max 140; with fewer assets rows grow. The top
// row stays 100 px in every scenario (one layout, also with a single product). Strip 56 = card-title line 40 +
// spacing 8 top and bottom. If the Builder measures more than 892, the first thing to give is the legend gap and
// bottom (16 -> 12), never the row height; report before changing anything else.
//
// Product groups, separation (Light and Dark, existing tokens only):
// - Strip row background color/background/default (the page tone: darker than the card in Dark, a grey band in
//   Light), across every column including the sunken Current cycle column, so the strip reads as a section header.
// - A thick 4 px border/subtle line on top of every strip after the first (the same thick line as the vertical
//   Current cycle divider); none under the table header, which has its own line. 1 px border/subtle under the strip.
// - The Current cycle divider and guides stop at the strip (the strip is a break for the overlay layers), so each
//   group's target line visibly starts and ends inside its group.
// - Strip content unchanged: product name (card-title, wraps) + code | Avg. cycle against its T with status icon.
//
// Last 12 cycles: KEPT. Open item: the user checks with the business whether On target / Completed covers it.
//
// Must show, revised: shift total on target / completed (primary, hero); per asset: state, product (strip), on
// target / completed this shift, last 12 cycles (open), current cycle with time left or overrun; average cycle
// against target per product (strips); shift units with start, OEE or OAE with target, problem types (secondary).
//
// Components: MetricCell gets a card size (44 px value and icon) for the hero, or the hero is a card wrapping the
// same badge pieces; the Builder picks the one that keeps one badge look and documents it (story, Docs, Changelog).
// KPI cards: StatTile or FactCard in a compact form; reuse first, report if neither holds 100 px. DataTable group
// rows get the strip background and the thick top line.
//
// Scenarios, first pass (same data as round 4; the hero is the sum of the row cells, never typed by hand):
// Positive 81 / 91 (89%, check), OEE 82.4% neutral; Negative 50 / 89 (56%, amber), OEE 71.3% red. Both with two
// groups and 6 assets (the worst case of the budget).
// =============================================================================================
// Design plan, ROUND 4 (2026-12-15). Replaces round 3 (in git history; the Builder rewrote the slide from this plan). Sources: docs/agent/source-notes/shift-fast-cycles.md (and -how-it-works), the guide
// section, audit Slide Analysis row, kb-examples/shift-fast-cycles-1.png, the approved Run (Fast Cycles) plan rounds
// 5 to 5.7 (src/slides/run-fast-cycles/RunFastCycles.vue) and Cycles round 11. Logged in docs/agent/questions.md,
// "Shift (Fast Cycles) (round 4 plan)".
//
// Question (final, adjusted from the Researcher's): "Is each asset keeping its cycles within target this shift, and
// is the shift producing at its target?"
// Why adjusted: the Researcher's "Is this shift producing at its target, and which assets are running late right
// now?" is kept in substance, but the per asset part takes the Run (Fast Cycles) wording the user approved, so the
// pair of slides asks the same thing at two scopes (run, shift). "Running late right now" stays as the Current cycle
// column (secondary, as in Run).
//
// ---------------------------------------------------------------------------------------------
// Understanding
// Data (field: source):
// - Shift: start time, location unit, shift units = outCount (finished GOOD cycles converted to the location unit,
//   decimals are real; today printed raw: 9.0, 3915.18, 109755.31) (note calc 1-2; capture; audit).
// - OEE or OAE (enterprise setting targetsAreOAE; OAE may be absent, "–") and its target offsetTarget (theoretical
//   quantity weighted average of the run targets of the shift's cycles) (note calc 3-5).
// - Problems: count of problem TYPES in the shift, plus possibly one unaccounted loss row (note calc 6).
// - Yield: never computed for cycle locations, always 0% (note calc 6). Not usable.
// - Per asset, every cycle of the shift (cycles by asset, sorted by start): start, end, result GOOD / REJECTED /
//   NO_PRODUCT, product (SKU and name) and totalCycleTarget of that cycle, statusPeriods (Active / Inactive, the
//   dependency confirmed for Run) (note calc 9-11; Run plan data).
// - Products change inside the shift, and several assets can run different products at the same time (note calc
//   11, "Products can change inside the shift"; capture shows the product on every tile).
// - [proposal, same as Run] T per product = TMIN / OEE target of that product's run; G = location grace (0 when
//   unset). Not in the payload today (Run open 1 and 2 stand). Rule from src/slides/_shared/cycleTiming.ts.
// - Snapshot: read once per appearance; only clocks tick (note, edge cases; Run open 6 stands).
// Intent: per asset, whether its finished cycles this shift hold their target (who needs help over the shift);
//   which current cycle is running long now (act now); and whether the shift as a whole produces at its target
//   (OEE against target). Units and problem types are shift context.
// Required elements:
// - Shift units, rounded, with the shift start (guide; Researcher; audit "formatted consistently").
// - OEE or OAE with its target and status (guide; Researcher; replaces the always green badge).
// - Number of problem types (guide; Researcher).
// - Average cycle time against target, one clean definition (guide; Researcher).
// - Per asset: name, state, product, current cycle against its target with time left or overrun, result of the
//   shift's finished cycles, recent cycles (guide "current cycle per asset"; Researcher; Run family).
//
// ---------------------------------------------------------------------------------------------
// Answer (hero): the "On target / Completed" card in each row, now over THIS SHIFT: finished GOOD cycles of the
// asset in the shift within their own T / finished GOOD cycles of the asset in the shift. Each cycle is judged
// against the T of ITS product, so the ratio stays valid when the asset changed product during the shift. Same
// MetricCell badge, rule and thresholds as Run (>= 80% check with at least 1 cycle; amber 50 to 80% and red under 50%
// only with 5 or more; 80 / 50 / 5 provisional). Row hero column = that card.
// The shift card's OEE answers the second half; it is a secondary value (status only when below target).
//
// What differs from Run (Fast Cycles), decided here:
// 1. Products: GROUP THE TABLE BY THE PRODUCT OF THE ASSET'S CURRENT CYCLE. Each group opens with a product strip
//    (CycleRunCard in a new frameless `strip` form, no progress bar): product name + code | clock "Avg. cycle 3:24 •
//    Target 3:30 m" for that product. Why grouping and not a product line per row: inside a group all bars share
//    ONE T, so the shared dashed line and the zones stay true (the Run language), and the strip is the Run card
//    repeated per product, as the user anticipated. Why no progress: the shift payload has no planned quantity per
//    run, and the shift's own result is OEE in the shift card.
//    - Group order: by the location order of each group's first asset; rows inside a group keep location order.
//    - Assets with nothing to judge against (no cycle running, or a No product cycle running) go LAST, after the
//      groups, with no strip (their row message says it; the guides skip them). A Rejected cycle running keeps its
//      product group (it has a product).
//    - One product in the shift (the common case): one strip, which reads like the Run card.
// 2. Average against target: per product, in the strip (finished GOOD cycles of that product in this shift, all
//    assets, total time, against that product's T; status icon past T amber, past T + G red, as Run). No shift wide
//    average: with two products there is no single target to read it against. Open cycles never count (fixes the
//    product's mixed sets).
// 3. Top card is the shift, not the run (FactCard, see Layout).
// 4. "On target / Completed" and "Last 12 cycles" count the shift, not the run.
// 5. One time scale for the whole table (absolute seconds): max over groups of (T + G) x 1.1; each group draws its
//    own dashed line and zones at its own T, so bars stay comparable in seconds across groups.
//
// Must show, mapped:
// - Shift units with start -> shift card fact 1 ("3,915" + "lb since 6:00 AM").
// - OEE or OAE with target and status -> shift card fact 2 ("82.4%" + "Target 80%"; below target: negative icon and
//   content color; above target: positive check; at target: neutral. Decided 2026-12-15, see open 3).
// - Problem types -> shift card fact 3 ("2" + "problem types").
// - Average against target -> product strip per group.
// - Asset name and state -> Asset column (state icon before the name, four states as Run).
// - Product -> group strip.
// - Shift result per asset -> On target / Completed card (hero). Recent cycles -> Last 12 cycles cells.
// - Current cycle vs T, time left or overrun -> Current cycle (sunken) + delta columns, as Run.
//
// Not shown:
// - Yield: never computed for cycle locations (always 0%); showing it misleads.
// - The green badge: replaced by OEE with its target and a status that follows the sign.
// - The "+2.4 pts" distance itself: value and target side by side already say it; one number less.
// - Separate Avg. time and Avg. to target figures: replaced by the per product average against its T.
// - A shift wide average and a shift total "On target / Completed": no single target / sum of the row heroes
//   (subtraction rule).
// - Run id, run progress: not in the shift payload; the shift result is OEE.
// - Shift name as a sub-header: the start time sits with the units.
// - Empty white panels: removed.
// - Game elements: none in the data (note). Carried over in the form they have: the Last 12 cycles cells read as a
//   streak and the check badge rewards a good shift. No points or ranking added (no data for them).
//
// ---------------------------------------------------------------------------------------------
// Layout
// Options:
// a) Shift card on top (FactCard `columns`, three facts, one short full width card) + one DataTable grouped by
//    current product (strip rows) with the Run columns: Asset | On target / Completed | Last 12 cycles | Current
//    cycle (sunken, thick divider, one time only) | delta; legend in the footer. CHOSEN.
// b) Same table, product as a second line under each asset name, one table wide target line: false when two
//    products have different T (the line would sit wrong for some rows); per row ticks lose the shared line.
// c) Round 3 (hero KpiTile + FactCard left, asset rows right): a shift average with mixed targets as hero, and it
//    breaks the family with Run.
// Why a): same question shape and data shape as Run at another scope (one judged history per asset plus one open
// cycle against T), so the Run layout is reused on purpose; grouping is the only way the shared target line stays
// true with several products.
// Graphic references: Run (Fast Cycles) (table, cards, cells, sunken current cycle, delta, legend), Cycles (same
// grammar), Run Speed / Operations (FactCard facts).
//
// Element specs (Builder):
// - Shell: TvShell + SlideHeader as the approved set.
// - Shift card: FactCard layout="columns", full width, short (detail after the value). Facts: "Shift units" 3,915
//   "lb since 6:00 AM" (whole number with thousands separator; one decimal under 10; unit singular / plural; start
//   in the location's short time); "OEE" (or "OAE") 82.4% "Target 80%" (one decimal; absent "–" neutral);
//   "Problems" 2 "problem types" ("problem type" for 1).
// - Product strip: full table width row, no card frame (the table is the container), same inner content as the Run
//   card minus progress: name (card-title, wraps) + code (body, text/secondary) | schedule icon, "Avg. cycle", value
//   (chart-value, tabular), "•", "Target 3:30" (round 4 times; now with units, see open 6). Status icon replaces the clock past T. No finished
//   cycle of that product yet: "–". No T: "Avg. cycle 3:24" alone. Height about 56 px; a faint top hairline
//   (border/subtle) between groups, no box (BRAND-08).
// - Columns, widths, cells, row heights, delta, messages, state icons: exactly as Run round 5.7, header "On target /
//   Completed" (the strip says the product, the card counts the shift).
// - Guides: CycleTargetGuides per group segment (zone in the underlay, line in the overlay), at the group's T; the
//   trailing no-product rows are breaks.
// - Legend: Within target, Overrun (hidden when G = 0), Past grace period. No Target entry (the strips write it).
// - Row aria label as Run, "This shift" instead of "This run", with the product.
// - Row budget: up to 6 asset rows with up to 2 strips in the first pass; the Builder measures the 1080 canvas and
//   reports if 6 rows + 2 strips do not fit at row-min 80 (open question below).
//
// Components
// - Reused: TvShell, SlideHeader, FactCard (`columns`), DataTable, MetricCell, CycleHistoryCells, CycleBars,
//   CycleTargetGuides, ChartLegendItem, MaterialIcon, StatusIcon, cycleTiming (_shared).
// - Extended: CycleRunCard gets a frameless `strip` form with progress optional (completed / planned optional);
//   DataTable gets group rows (a full width group header slot) with overlay layers per group (each group's T),
//   which also serves Cycles' products[] later. Story, Docs and Changelog lines for both.
// - New: none.
// - Shared type: FastCycleAssetRow moves from run-fast-cycles/types.ts to src/slides/_shared (both slides use it).
// - Retired after the build (Builder greps imports first): src/slides/_shared/AssetCycleRows.vue, assetCycles.ts,
//   FastCycleAssets.vue, fastCycles.ts (Shift is their last user; Run and Cycles no longer import them). KpiTile
//   use here goes away (the component stays).
// - Data model (types.ts): ShiftFastCyclesData { location, shiftStart (ISO), unit { singular, plural }, shiftUnits,
//   metric: 'OEE' | 'OAE', metricValue: number | null, metricTarget, problemTypes, graceSeconds, groups: { id,
//   product, sku?, targetSeconds | null, averageSeconds | null, assets: FastCycleAssetRow[] }[], unassigned:
//   FastCycleAssetRow[] } with withinCount / finishedCount / history counted over the shift.
//
// Scenarios, first pass
// - Base: Northfield Foods "Kitchen", shift since 6:00 AM, 3,915 lb, OEE 82.4% (Target 80%, neutral), 2 problem
//   types, G 0:30. Group "Buttery pecan mix" BPM-340, T 3:30, Avg. 3:24: Kettle 1 Active 2:12 (1:18 left), 17 / 19
//   check; Kettle 2 Active 3:41 (0:11 overrun), 14 / 18 amber; Kettle 3 Active 0:48, 18 / 18; Kettle 4 Inactive
//   3:02 (0:28 left), 16 / 17. Group "Almond cranberry granola clusters, family size" ACG-310 (long name wraps), T
//   4:30, Avg. 4:12: Kettle 5 Active 1:40, 4 / 4 (too few, 8 empty cells; it switched product mid shift, its cells
//   mix both products). Last: Kettle 6 no cycle running, 12 / 15.
// - Negative / extreme: same shift, 2,406 lb, OEE 71.3% below 80% (negative icon), 5 problem types. Pecan T 2:38
//   (OEE override 80%), Avg. 4:05 past grace (red icon): Kettle 2 3:41 (1:03 overrun, red), 6 / 18 red; Kettle 3
//   Inactive 12:40 (clamp, "10:02 overrun"); Kettle 4 2:51 (0:13 overrun), 9 / 17 amber. Granola Avg. 4:48 amber:
//   Kettle 5 Rejected band. Last: Kettle 6 No product assigned. Kettle 1 within, to show contrast.
// - Later, after approval: one product only (one strip), product changeover mid slide, G = 0, no T for a product,
//   no finished cycle, OAE absent, units under 10, very long cycle ("1h 05m"), more than 6 assets, no current shift,
//   Light and Dark each.
//
// Open (not blocking the first pass):
// 1. More than 6 assets (guide handoff "many assets"): page the rows, or shrink row-min? (Run open 4.)
// 2. T per product and G in the payload (server), as Run.
// 3. [DECIDED 2026-12-15, replaces the two-state proposal] The OEE status has THREE states: below target negative (red,
//    icon), at target neutral, above target positive (success style, check). Base scenario = positive, Negative = red.
// 4. [DECIDED 2026-12-15] Max 6 assets shown for now (the rest are cut; the many assets case is planned later).
// 5. [DECIDED 2026-12-15] T per product and G stay tentative (the server does not send them yet).
// 6. [DECIDED 2026-12-15] Times carry their units, one style in Cycles, Run and Shift: "48s", "3m 24s", "1h 35m"
//    (formatCycleTime in _shared/cycleTiming.ts); the card writes "Avg. cycle 3m 24s • Target 3m 30s", no lone "m".
// =============================================================================================
import { computed } from 'vue'
import CycleRunCard from '../../components/card/CycleRunCard.vue'
import FactCard, { type Fact } from '../../components/card/FactCard.vue'
import ChartLegendItem from '../../components/data-viz/ChartLegendItem.vue'
import CurrentCycleText from '../../components/data-viz/CurrentCycleText.vue'
import CycleHistoryCells from '../../components/data-viz/CycleHistoryCells.vue'
import MaterialIcon from '../../components/icon/MaterialIcon.vue'
import DataTable from '../../components/table/DataTable.vue'
import MetricCell from '../../components/table/MetricCell.vue'
import { formatCount, formatTime } from '../../utils/format'
import type { FastCycleAssetRow } from '../_shared/cycleAssets'
import { oeeStatus, oeeStatusLabel, oeeText } from '../_shared/assetOee'
import { formatCycleTime, phaseOf, type CyclePhase } from '../_shared/cycleTiming'
import type { ShiftFastCyclesData, ShiftFastCyclesGroup } from './types'

const props = defineProps<{ data: ShiftFastCyclesData }>()
// At most 6 asset rows for now (user decision 2026-12-15; more assets are planned later): the first 6 in table order,
// groups first, then the assets with nothing to judge. A group left without assets drops its strip.
const MAX_ASSETS = 6
const d = computed(() => {
  let left = MAX_ASSETS
  const groups = props.data.groups
    .map((g) => {
      const assets = g.assets.slice(0, left)
      left -= assets.length
      return { ...g, assets }
    })
    .filter((g) => g.assets.length)
  return { ...props.data, groups, unassigned: props.data.unassigned.slice(0, left) }
})
const grace = computed(() => d.value.graceSeconds)
const elapsedOf = (a: FastCycleAssetRow) => (a.current && 'elapsedSeconds' in a.current ? a.current.elapsedSeconds : undefined)

// Shift card (FactCard columns). Units: whole number with thousands separator, one decimal under 10.
const units = computed(() => d.value.shiftUnits)
const unitsText = computed(() => (units.value < 10 ? units.value.toFixed(1) : formatCount(Math.round(units.value))))
const unitName = computed(() => (units.value === 1 ? d.value.unit.singular : d.value.unit.plural))
// OEE status, three states (user decision 2026-12-15): below target negative (icon), at target neutral, above target
// positive (success check).
const metricStatus = computed(() => oeeStatus(d.value.metricValue, d.value.metricTarget))
// Three small context cards (Fact card, compact), one fact each. OEE keeps THREE states (user decision, overrides the
// planner's two): below target negative (red, icon), at target neutral, above target positive but RESTRAINED: the value
// takes the success content color with no icon, so it never competes with the hero's check.
const unitFact = computed<Fact>(() => ({ label: 'Shift units', value: `${unitsText.value} ${unitName.value}`, detail: `since ${formatTime(new Date(d.value.shiftStart))}` }))
const metricFact = computed<Fact>(() => ({
  label: d.value.metric,
  value: oeeText(d.value.metricValue),
  detail: `Target ${d.value.metricTarget}%`,
  status: metricStatus.value,
  statusLabel: oeeStatusLabel(d.value.metricValue, d.value.metricTarget),
}))
const problemFact = computed<Fact>(() => ({ label: 'Problems', value: String(d.value.problemTypes), detail: d.value.problemTypes === 1 ? 'type' : 'types' }))

type Row = { asset: FastCycleAssetRow; target: number | null }
type GroupRow = { group: true; g: ShiftFastCyclesGroup }
const R = (r: unknown) => r as Row
const G = (r: unknown) => (r as GroupRow).g
const assetRow = (a: FastCycleAssetRow, g?: ShiftFastCyclesGroup) => ({ id: a.id, asset: a, target: g?.targetSeconds ?? null })
// Group rows (the product strips), each followed by its assets; then the assets with nothing to judge, no strip.
// The assets with nothing to judge sit in their own trailing group, a neutral strip "No product" (name only), so they
// never read as part of the product above.
const rows = computed(() => [
  ...d.value.groups.flatMap((g) => [{ id: `group-${g.id}`, group: true, g }, ...g.assets.map((a) => assetRow(a, g))]),
  ...(d.value.unassigned.length
    ? [{ id: 'group-none', group: true, g: { id: 'none', product: 'No product', targetSeconds: null, averageSeconds: null, assets: d.value.unassigned } as ShiftFastCyclesGroup }, ...d.value.unassigned.map((a) => assetRow(a))]
    : []),
])
// Columns (px): Asset takes the rest (a long name stays on one line); On target / Completed 340 and Last 12 cycles 400
// keep the sizes of Run (the badge fills 340; 12 cells of 22 + 11 gaps of 4 = 308 plus padding); the sunken Current cycle
// column is 400 (icon 32 + "10m 02s overrun" + padding), text only (round 4.2).
const columns = computed(() => [
  { key: 'asset', label: 'Asset', width: 'minmax(0, 1fr)' },
  { key: 'oee', label: d.value.metric, width: '288px' },
  { key: 'history', label: 'Last 12 cycles', width: '470px' },
  { key: 'chart', label: 'Current cycle', width: '460px', divider: true, sunken: true },
])

// Density: rows plus strips over the budget (more than 7, for example 6 assets in 2 groups) make the table tight on
// height, so the OEE badge steps down to the compact size (clear margin to the row edges). The base
// scenarios (5 rows, 2 strips = 7) keep the Run size.
const assetStatus = (a: FastCycleAssetRow) => oeeStatus(a.oee, d.value.metricTarget)
const dense = computed(() => d.value.groups.reduce((n, g) => n + g.assets.length, d.value.unassigned.length) + d.value.groups.length + (d.value.unassigned.length ? 1 : 0) > 7)
const STATE_ICON = {
  active: { name: 'play_arrow_fill', label: 'Active' },
  inactive: { name: 'pause_fill', label: 'Inactive' },
  rejected: { name: 'delete_fill', label: 'Rejected' },
  'no-product': { name: 'block_fill', label: 'No product' },
} as const

// Muted states of the open cycle (text view): nothing running, no product to judge against, or a rejected cycle.
const mutedOf = (a: FastCycleAssetRow) =>
  !a.current
    ? { text: 'No cycle running', icon: 'pause_fill' as const }
    : 'message' in a.current
      ? a.current.message === 'no-product'
        ? { text: 'No product assigned', icon: 'block_fill' as const }
        : { text: 'Rejected cycle (scrap)', icon: 'delete_fill' as const }
      : undefined

const PHASE_STATUS = { overrun: 'warning', 'past-grace': 'negative' } as const
const phaseLabel = (ph: CyclePhase) => (ph === 'overrun' ? 'Overrun, within the grace period' : grace.value ? 'Overrun, past the grace period' : 'Overrun')
// Product average of the shift's finished cycles: amber past T, red past T + G, icon and color only then.
const avgPhase = (g: ShiftFastCyclesGroup) => (g.averageSeconds != null && g.targetSeconds ? phaseOf(g.averageSeconds, g.targetSeconds, grace.value) : 'within')
const avgStatus = (g: ShiftFastCyclesGroup) => (avgPhase(g) === 'within' ? undefined : PHASE_STATUS[avgPhase(g) as 'overrun' | 'past-grace'])
const anyTarget = computed(() => d.value.groups.some((g) => g.targetSeconds))
</script>

<template>
  <div class="rz-shift-fast-cycles" :data-location="d.location">
    <div class="top">
      <FactCard compact :facts="[metricFact]" />
      <FactCard compact :facts="[unitFact]" />
      <FactCard compact :facts="[problemFact]" />
    </div>

    <DataTable class="table" :columns="columns" :rows="rows" :row-min="dense ? 64 : 80" :row-max="140" :group-min="dense ? 52 : 72">
      <template #head-chart>
        <span class="head-chart">Current cycle</span>
      </template>

      <template #group="{ row }">
        <CycleRunCard
          strip
          :product="G(row).product"
          :code="G(row).sku"
          :average="G(row).id === 'none' ? undefined : G(row).averageSeconds != null ? formatCycleTime(G(row).averageSeconds!) : null"
          :target="G(row).targetSeconds ? formatCycleTime(G(row).targetSeconds!) : undefined"
          :average-status="avgStatus(G(row))"
          :average-status-label="phaseLabel(avgPhase(G(row)))"
        />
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
            :size="dense ? 'compact' : 'cell'"
            :tint="assetStatus(R(row).asset) === 'negative'"
            :soft="assetStatus(R(row).asset) !== 'negative'"
            fixed
            reserve-icon
            :value="oeeText(R(row).asset.oee)"
            :status="assetStatus(R(row).asset)"
            :label="oeeStatusLabel(R(row).asset.oee, d.metricTarget)"
          />
        </div>
      </template>
      <template #cell-history="{ row }">
        <div class="history"><CycleHistoryCells :cycles="R(row).asset.history" :slots="12" fill /></div>
      </template>
      <template #cell-chart="{ row }">
        <div class="now">
          <CurrentCycleText :elapsed="elapsedOf(R(row).asset)" :target="R(row).target" :grace="grace" :format="formatCycleTime" :muted="mutedOf(R(row).asset)" />
        </div>
      </template>
    </DataTable>

    <ul class="legend" aria-label="Legend">
      <ChartLegendItem type="on-target" label="Within target" />
      <ChartLegendItem v-if="anyTarget && grace" type="overrun" label="Overrun" />
      <ChartLegendItem v-if="anyTarget" type="past-grace" :label="grace ? `Past grace period (${formatCycleTime(grace)})` : 'Overrun'" />
    </ul>
  </div>
</template>

<style scoped>
.rz-shift-fast-cycles {
  position: absolute;
  inset: 0;
  /* The top row is now three compact cards (no hero), so the legend gets its normal gap back. */
  padding: var(--rz-spacing-md) var(--rz-spacing-xl) var(--rz-spacing-sm);
  display: flex;
  flex-direction: column;
  gap: var(--rz-spacing-md);
}

/* Top row, fixed 100 px: the hero (the only tinted card, the widest) then three small context cards that hug their content. */
.top {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--rz-spacing-md);
  flex: none;
}
.table {
  flex: 1;
  min-height: 0;
}
.head-chart {
  /* Aligned with the icon slot of the values below (same margin as .now). */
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
/* The content starts a little after the thick divider. */
.now {
  margin-left: var(--rz-spacing-md);
}
.card {
  width: 100%;
}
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
/* Dense table: the compact badge keeps clear margin to the row's top and bottom edges. */
.card :deep(.rz-metric-cell.compact) {
  padding-top: var(--rz-spacing-2xs);
  padding-bottom: var(--rz-spacing-2xs);
}
.legend {
  display: flex;
  gap: var(--rz-spacing-xl);
  margin: 0;
  padding: 0;
  list-style: none;
}
</style>
