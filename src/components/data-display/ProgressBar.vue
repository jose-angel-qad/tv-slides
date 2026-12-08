<script setup lang="ts">
import { computed } from 'vue'
import { STATUS_FILL_COLOR, type FillStatus } from '../status/status'

// Inventory: "Run progress bar" (Data display). Completed of planned for a run, a cycle or a step.
// Text never sits on the fill (audit: text overlapped the fill in Light mode): the caption row
// above holds the label on the left and "15,400 of 22,900 cases" on the right.
// Fill data/neutral; track surface/raised. An optional marker (pace, target) is a 4 px
// text/primary line with its label below the track, so it never meets the caption. Status color is not used here: the status
// of the run belongs to its KPI (INFO-05, INFO-06).
// Target and overrun (Cycles, Run and Shift Fast Cycles): `target` draws the 4 px mark at that value and
// lets `value` pass it. The scale is `max` (put it past the target, for example target x 1.5, so every
// row of a list shares one scale); the part of the fill beyond the target is the overrun segment in
// status/{overrunStatus}/fill. Without `target` the bar clamps at 100% as before.
// Fixed geometry: track 64 px (xl, the one view a slide is about), 48 px (lg, a slide's main progress view), 32 px (md) or 20 px (sm); marker 4 px wide.
const props = withDefaults(
  defineProps<{
    value: number
    max: number
    label?: string
    /** Right-hand caption, for example "15,400 of 22,900 cases". */
    valueText?: string
    marker?: number
    markerLabel?: string
    size?: 'xl' | 'lg' | 'md' | 'sm'
    /** Hatched fill, for something still in progress (like the current hour). */
    inProgress?: boolean
    /** Value of the target mark. Values past it draw an overrun segment (needs `max` > target). */
    target?: number
    /** Status color of the overrun segment. */
    overrunStatus?: Exclude<FillStatus, 'positive'>
  }>(),
  { size: 'md', inProgress: false, overrunStatus: 'negative' },
)
const pct = (n: number) => `${Math.max(0, Math.min(100, (n / (props.max || 1)) * 100))}%`
const fill = computed(() => pct(props.target != null ? Math.min(props.value, props.target) : props.value))
const overrun = computed(() =>
  props.target != null && props.value > props.target
    ? { left: pct(props.target), width: `${Math.max(0, Math.min(100, (props.value / (props.max || 1)) * 100) - Math.min(100, (props.target / (props.max || 1)) * 100))}%` }
    : null,
)
const markAt = computed(() => props.target ?? props.marker)
</script>

<template>
  <div class="rz-progress" :class="props.size">
    <div v-if="props.label || props.valueText || $slots.value" class="caption">
      <span v-if="props.label" class="label">{{ props.label }}</span>
      <span v-if="props.valueText || $slots.value" class="value"><slot name="value">{{ props.valueText }}</slot></span>
    </div>
    <div class="track-wrap">
      <div class="track">
        <div class="fill" :class="{ hatched: props.inProgress, capped: overrun }" :style="{ width: fill }" />
        <div v-if="overrun" class="overrun" :style="{ left: overrun.left, width: overrun.width, background: STATUS_FILL_COLOR[props.overrunStatus] }" />
      </div>
      <div v-if="markAt != null" class="marker" :style="{ left: pct(markAt) }">
        <span v-if="props.markerLabel" class="marker-label">{{ props.markerLabel }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.rz-progress {
  display: flex;
  flex-direction: column;
  gap: var(--rz-spacing-xs);
  min-width: 0;
}
.caption {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: var(--rz-spacing-md);
}
.label {
  flex: 1;
  min-width: 0;
  font: var(--rz-tv-type-body-strong);
  color: var(--rz-color-text-primary);
}
.value {
  font: var(--rz-tv-type-chart-value);
  color: var(--rz-color-text-primary);
  white-space: nowrap;
}
.track-wrap {
  position: relative;
}
.track-wrap:has(.marker-label) {
  margin-bottom: var(--rz-spacing-xl);
}
.track {
  position: relative;
  height: 32px;
  overflow: hidden;
  border-radius: var(--rz-radius-sm);
  background: var(--rz-color-surface-raised);
}
.sm .track {
  height: 20px;
}
.lg .track {
  height: 48px;
  border-radius: var(--rz-radius-md);
}
.lg .fill {
  border-radius: var(--rz-radius-md);
}
.xl .track {
  height: 64px;
  border-radius: var(--rz-radius-md);
}
.xl .fill {
  border-radius: var(--rz-radius-md);
}
.xl .caption {
  justify-content: flex-start;
  align-items: center;
}
.xl .label {
  flex: none;
  font: var(--rz-tv-type-body);
  color: var(--rz-color-text-secondary);
}
.xl .marker-label {
  font: var(--rz-tv-type-body-strong);
  color: var(--rz-color-text-primary);
}
.xl .rz-progress,
.rz-progress.xl {
  gap: var(--rz-spacing-md);
}
.lg .caption {
  justify-content: flex-start;
  align-items: center;
}
.lg .label {
  flex: none;
  font: var(--rz-tv-type-body);
  color: var(--rz-color-text-secondary);
}
.lg .value {
  display: inline-flex;
  align-items: center;
  gap: var(--rz-spacing-2xs);
}
.fill {
  height: 100%;
  border-radius: var(--rz-radius-sm);
  background: var(--rz-color-data-neutral);
}
.fill.capped {
  /* Square end: the overrun segment continues from the target mark. */
  border-top-right-radius: 0;
  border-bottom-right-radius: 0;
}
.overrun {
  position: absolute;
  top: 0;
  bottom: 0;
}
.fill.hatched {
  /* Same hatching as the charts (chartGeometry HATCH_CSS). */
  background: repeating-linear-gradient(
    -45deg,
    var(--rz-color-data-neutral) 0 6px,
    color-mix(in srgb, var(--rz-color-data-neutral) 22%, transparent) 6px 16px
  );
}
.marker {
  position: absolute;
  top: calc(-1 * var(--rz-spacing-2xs));
  bottom: calc(-1 * var(--rz-spacing-2xs));
  width: 4px;
  margin-left: -2px;
  border-radius: var(--rz-radius-full);
  background: var(--rz-color-text-primary);
}
.marker-label {
  position: absolute;
  top: 100%;
  left: 50%;
  transform: translateX(-50%);
  padding-top: var(--rz-spacing-2xs);
  font: var(--rz-tv-type-body);
  color: var(--rz-color-text-secondary);
  white-space: nowrap;
}
</style>
