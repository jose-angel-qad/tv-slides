# Cycles: user wireframe brief (option B3, made in Gemini)

Source: the user's own prompt, pasted on 2026-12-08, with the wireframe image `cycles-b3.webp` in this folder. This is the user's intent for the Cycles slide. Our rules (CLAUDE.md, guidelines, system-rules) win on tokens, status economy, type and finish; the wireframe's geometry and information design are the target. Any conflict is logged in `docs/agent/questions.md`, not silently resolved.

---

# Task: Build the Redesigned Redzone TV "Cycles" Slide (Base State Only)

Use our existing Design System (DS) components, typography, spacing, and semantic tokens. Do not invent custom styling: follow the color semantics noted below using our DS equivalents (supporting both light and dark modes).

> **SCOPE LIMITATION FOR THIS ITERATION:**
> Implement **ONLY the Base State** (1 active product run with 6 assets covering the core row scenarios listed below) so the user can review the layout, chart math, and visual hierarchy first. Do **not** implement multi-product layouts, overflow/pagination (>6 assets), unallocated assets sections, or empty/no-shift states yet. They are documented in the Handoff Checklist at the end for future iterations.

## 1. Domain Context & Slide Structure

In Redzone Cycles, each **Asset** (e.g., Kettle, Mixer, Oven) produces full batches/units in parallel toward a shared **Run** target. The slide displays the current snapshot of active cycles (it is **not** a live-ticking view).

**Do NOT render a top application header** (logo, slide title, shift, clock). The host TV shell already provides it.

### Layout (Top to Bottom)
1. **Run Summary Bar**
   - Product name (e.g., `K-24 Salsa Frosties`). Do **not** include a Run number badge.
   - Run progress bar + completed vs. planned count (e.g., `8 / 50 lots`).
   - Run historical averages: `Active Avg: 13m / 15m` and `Total Avg: 17m / 20m`.
2. **Assets Table (5 Columns)**
   - **Col 1, `ASSET`**: Asset name (primary text) with Lot number stacked directly underneath as secondary text (e.g., `Kettle 1` / `Lot 420`).
   - **Col 2, `STATUS`**: Icon + text only (**no pill, no background container, no border**).
   - **Col 3, `ACTIVE & TOTAL CYCLES`**: Overlapping horizontal bar chart (keep the column header clean: do **not** add target parentheses in this header).
   - **Col 4, `ACTIVE TIME (Target 15m)`**: Primary elapsed Active time aligned at the same vertical baseline across all rows, with an optional stacked secondary line below when overdue.
   - **Col 5, `TOTAL TIME (Target 20m)`**: Same format and alignment as Col 4.
3. **Footer Legend**
   - Minimal color swatch squares only:
     - **Blue square** = `Active time`
     - **Gray zebra square** = `Total time`
     - **Red square** = `Exceed target`
   - Do **not** include reference-line explanations in the legend.
   - Do **not** include a "Last updated" / live indicator.

## 2. Possible Asset Statuses (`STATUS` Column)

`STATUS` represents only the real system state of the asset/cycle. It must **never** change color to reflect lateness/overrun (the chart and time columns own performance alerts).

| Status | Visual (Icon + Text, no container/border) | Color | Behavior |
| :--- | :--- | :--- | :--- |
| **`Active`** | Play icon + `Active` | Blue icon, neutral text | Asset is actively running its primary cycle phase. Both Active and Total clocks accumulate. |
| **`Inactive`** | Pause icon + `Inactive` | Neutral gray icon and text | Cycle is open, asset is paused/waiting (load, unload, prep). Active time stops; Total time keeps accumulating. |
| **`Rejected`** | X / close icon + `Rejected` | Red icon and text | Operator marked the cycle as scrap. No bars; time columns show `--`. |
| **`No Product`** | Prohibited / slash icon + `No Product` | Neutral gray icon and text | Cycle ran without a product assigned. No bars; time columns show `--`. |

## 3. How the `ACTIVE & TOTAL CYCLES` Chart Works

### Shared Axis & Reference Lines
- All rows share a single horizontal time scale starting at `0` on the left.
- Render **two vertical reference lines** spanning vertically through all rows:
  1. **Active Target line** (dashed vertical line, labeled e.g. `15m` at the top of the chart column).
  2. **Total Target line** (solid vertical line, labeled e.g. `20m` at the top of the chart column).
- Reserve a subtle shaded **`excess zone`** to the right of the Total Target line so overrun bars visibly cross past the target instead of capping at 100%.

### Overlapping Bars Logic
Since `Total Time >= Active Time` always holds mathematically, both metrics share the same axis by layering two bars from `0`:
- **Front bar (Solid) = `Active Time`**
  - **Blue** when `activeTime <= activeTarget`.
  - **Completely Red** when `activeTime > activeTarget`.
  - Not rendered when `activeTime === 0`.
- **Back bar (Diagonal zebra stripes) = `Total Time`**
  - Rendered behind the Active bar from `0` to `totalTime`, so the visible striped portion protruding to the right directly represents wait/inactive time.
  - **Neutral Gray zebra** when `totalTime <= totalTarget`.
  - **Completely Red zebra** when `totalTime > totalTarget`.
- **Numeric label on the chart:** Show **only one number** on the chart: the **Total Time** (e.g., `12m`, `18m`, `23m`) placed right after the end of the Total bar. Do **not** render Active Time labels inside or next to the bar, and do **not** render helper text like "Awaiting / 0m active" inside the chart.
- **Terminal states (`Rejected` / `No Product`):** Render **no progress bars**. Show only a clean empty state label (e.g., `Rejected cycle (Scrap)` or `No product assigned`).

## 4. `ACTIVE TIME` & `TOTAL TIME` Columns Formatting

Both columns use the exact same format so primary values align cleanly down each column:
- **On target:** Neutral primary text only (e.g., `11m`, `12m`).
- **Overdue (`elapsed > target`):** Keep the primary elapsed time on line 1 (e.g., `17m`), and stack a secondary line directly underneath with a **red alert icon + `+Xm late`** in red (e.g., `▲ +2m late`).
- **Inactive row (`Inactive` status):**
  - `ACTIVE TIME`: Show `0m` or `--` (or actual elapsed active time if it was active before pausing).
  - `TOTAL TIME`: Show elapsed total time on line 1 (e.g., `18m`) with neutral secondary text `Inactive` stacked underneath. *(If `totalTime > totalTarget` while inactive, prioritize the red `▲ +Xm late` alert underneath).*
- **`Rejected` / `No Product`:** Show `--` in both columns.

## 5. Base State Mock Data to Implement Now (For Review)

Build the slide using these 6 rows under `K-24 Salsa Frosties` (`8 / 50 lots`, `Active Avg: 13m / 15m`, `Total Avg: 17m / 20m`, Targets: `15m` Active / `20m` Total):

1. **Both on target (`Active`)**: `Kettle 1` / `Lot 420` | `Active` | Active: `11m` (blue solid), Total: `12m` (gray zebra peeking past) | Col 4: `11m` | Col 5: `12m`
2. **Active exceeded, Total on target (`Active`)**: `Kettle 2` / `Lot 204` | `Active` | Active: `17m` (red solid crossing 15m), Total: `18m` (gray zebra before 20m) | Col 4: `17m` + `▲ +2m late` | Col 5: `18m`
3. **Active on target, Total exceeded (`Active`)**: `Kettle 3` / `Lot 205` | `Active` | Active: `8m` (blue solid before 15m), Total: `23m` (red zebra crossing 15m & 20m into excess zone) | Col 4: `8m` | Col 5: `23m` + `▲ +3m late`
4. **Both exceeded (`Active`)**: `Kettle 4` / `Lot 202` | `Active` | Active: `18m` (red solid crossing 15m), Total: `24m` (red zebra crossing 20m into excess zone) | Col 4: `18m` + `▲ +3m late` | Col 5: `24m` + `▲ +4m late`
5. **Waiting / Inactive (`Inactive`)**: `Kettle 5` / `Lot 208` | `Inactive` | Active: `0m` (no blue bar), Total: `18m` (gray zebra only, stopping before 20m) | Col 4: `--` | Col 5: `18m` + `Inactive`
6. **Rejected cycle (`Rejected`)**: `Kettle 6` / `Lot 203` | `Rejected` | No bars (`Rejected cycle (Scrap)`) | Col 4: `--` | Col 5: `--`

## 6. Future Handoff Scenarios (DO NOT Build Yet; Design Data Model to Support)

Keep the component props/data model flexible enough to support these in upcoming iterations:
- `No Product` status row
- `Inactive` row where `activeTime > 0` (paused mid-cycle) and/or `totalTime > totalTarget` (overdue while inactive)
- `Active == Total` (zero wait time; zebra bar completely hidden behind solid bar)
- Extreme overrun (e.g., `60m` vs `20m` target: bar clamping/truncation inside excess zone)
- Missing targets (Active Target and/or Total Target not configured: hide target lines and suppress overrun alerts)
- Missing Lot Code (optional secondary text under asset name)
- Zero completed cycles in current run (`Active Avg: -`, `Total Avg: -`)
- Multiple concurrent product runs on the same slide (stacked product sections)
- More than 6 assets (compact row density or auto-pagination/scroll)
- Unallocated assets list (assets in location not assigned to any run)
- Empty / No Shift / No active cycles state
