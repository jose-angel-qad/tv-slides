# Cycles: business change (2026-12-08)

Source: business team, pasted by the user. Supersedes the two-target model in `cycles-brief.md` (active target and total target). Local reference, not committed.

## Current state (before)

- Cycle target duration: meant to be the full cycle (load, cook, unload). If a user goes faster, OEE exceeds 100%. Cycles are color coded by this target. Overruns are not tied to target OEE (anomaly to packing lines).
- Active target time: meant to be the "cook" time, the real active cycling time. Called TMIN (by Mike Williams), the minimum machine time needed. It has no effect on performance calculations. Some customers already use it as the target duration so load and unload time penalize OEE (100% is almost impossible, like packing lines).

## Proposal (after)

- Remove the active target value.
- Set total duration to TMIN, so OEE is calculated from TMIN.
- Active status can still be toggled to track the actual cook time. It can be compared to the total duration if desired.
- Use the location OEE target (or a product-specific OEE target) to calculate the overrun threshold.
  - Example: total duration (TMIN) = 30 min, target OEE = 50%, target cycle duration = 30 / 0.5 = 60 min.
  - Cycle under 60 min: green (on target).
  - Cycle over 60 min: overrun (amber).
  - Grace time is added to the 60 min to decide when a stoppage is generated for the user to allocate. Cycles past the grace period can be red.
  - A product can override the OEE target when load and unload times differ a lot (probably an edge case).

## Design decisions from the user (same day)

- One horizontal bar per asset (not two). One target line.
- To the right of the line: the overrun zone (amber when the bar crosses the line), then the overrun grace period (custom value set in the platform), where the bar turns red.
- Bar color: inside the target neutral blue, past the target amber (warning), past the grace period red.
- One right-hand column: time left, or time past the target. Amber when overrun, red when past the grace period.
- Remove the asset lot code (Lot 420, Lot 204). Add the product code, subtle, to the right of the product.
- Status badge icons: filled Material icons `play_arrow`, `pause`, `delete`, `block`.
