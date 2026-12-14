# Line Balance: user brief and wireframe (2026-12-11)

Local reference, not committed. Wireframe image: `line-balance-wireframe.webp` (made by the user in Gemini). It shows the idea and the sample numbers, not our styles. Our design system, tokens and rules win over the wireframe's look. Section 5 of the user's prompt (the base dataset) was not included; the wireframe numbers are the dataset (see "Sample data in the wireframe").

## Scope of this iteration

Base state and one negative scenario only. Keep the data model ready for the handoff scenarios in section 6.

## 1. Domain context and purpose

The Line Balance slide represents a sequential discrete (step) location in Redzone during the current shift. Its only purpose is to show where work is accumulating along the assembly flow so line leaders and operators can spot bottlenecks and material starvation immediately.

- Scope: location-wide shift metrics (not one product or run).
- Host shell: no top navigation bar inside the slide (the TV shell provides logo, title, shift, clock).
- No step targets: steps do not have completion targets.

## 2. Information architecture

One main content container.

### A. Container header

- Left: title `Steps completed per station`.
- Right: location WIP alert rule summary: `WIP (Work In Progress) thresholds: Low <= {lowerWipWarning} • High >= {upperWipWarning} units`. Render it only when at least one threshold is configured.

### B. Sequential flow, left to right

Steps are ordered by physical process sequence.

1. Step completion bars: a vertical bar per station with the count of good units completed in the current shift (voided excluded). Integer value above the bar, step name below. Heights auto-scale to the highest value in the shift (or a clean rounded ceiling), with horizontal gridlines and a numeric Y axis on the left.
2. Continuous flow connectors and fixed-size WIP nodes: between each pair of adjacent steps (Step i to Step i+1) one continuous horizontal connector starting at the right edge of Step i's bar, passing behind a centered WIP node, ending with one arrowhead into the left edge of Step i+1's bar. All connectors and nodes share the same vertical alignment across the line, whatever the bar heights. `wipCount` = units that completed Step i and are waiting to enter Step i+1 (including paused units if step pausing is enabled). Every WIP node has the same fixed width and height in normal and alert states.
3. Bottleneck indicator: the station with the highest incoming WIP (`max(wipCount) > 0` entering it) shows a `Bottleneck` indicator directly above its completion count. Show it only when at least one WIP buffer has `wipCount > 0`.

## 3. Data and alert rules (location level, applies only to WIP nodes, never to bars)

Inclusive comparison. If both thresholds overlap, evaluate High first.

| Condition | State | Node content |
| --- | --- | --- |
| `upperWipWarning != null && wipCount >= upperWipWarning` | Alert | Line 1 `WIP: {n}`; line 2 warning icon + `High` |
| `lowerWipWarning != null && wipCount <= lowerWipWarning` | Alert | Line 1 `WIP: {n}`; line 2 warning icon + `Low` |
| Within range, or thresholds not configured | Neutral | One centered line `WIP: {n}` (no "Normal" label) |

## 4. Data interface

```ts
interface LineBalanceStep {
  id: string;
  name: string;
  sequenceOrder: number;
  stepsCompleted: number; // good units completed in current shift (excludes voided)
  incomingWip?: number;   // units waiting between previous step and this step (undefined for the first step)
}

interface LineBalanceData {
  steps: LineBalanceStep[];
  lowerWipWarning?: number | null;
  upperWipWarning?: number | null;
}
```

## 6. Future handoff scenarios (do not build yet, support in the architecture)

- High step count (10 to 14 steps, long names): compact spacing, multi-line label truncation without overlapping WIP nodes.
- Unconfigured thresholds (both null): hide the header summary, all WIP nodes neutral.
- Single bound configured (only upper or only lower): adjust the header string.
- Bottleneck tie: two or more stations share the same maximum incoming WIP (> 0).
- Start of shift / all zeros: suppress Bottleneck when max WIP is 0, handle the initial Low alert cleanly.
- Large WIP (>= 100): fixed-size nodes fit 3+ digits.
- Empty / no active shift / single-step location (< 2 steps): graceful fallback.

## Sample data in the wireframe

Steps: Framing 38, Welding 35, Wiring 23, Testing 23, Packaging 19. WIP between: Framing to Welding 3 (neutral), Welding to Wiring 12 (High), Wiring to Testing 0 (Low), Testing to Packaging 4 (neutral). Thresholds: Low <= 2, High >= 5 units. `Bottleneck` above Wiring (23). Y axis 0 to 40.

## Coordinator notes (from the first read of the wireframe)

- The wireframe numbers are an alert case, so they fit the negative scenario. The base scenario still has to be defined (suggested: a balanced line with all WIP inside the thresholds).
- Open design questions for the user are logged in `docs/agent/questions.md` by the Planner.
