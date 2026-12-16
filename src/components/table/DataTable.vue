<script setup lang="ts">
import { computed } from 'vue'

// Inventory: "Data table" (Table). A general table in ONE card: header row and body rows share one CSS
// grid, so columns line up; rows are split by 1 px border/subtle dividers (one under the header, none
// after the last row). Card style: surface gradient, 1 px border/subtle, radius/lg, elevation/card.
// Use it when rows are compared as a set, or when something must run across rows (Cycles' target
// lines). Multiple location slides keep the Location table (one card per row).
// - Columns: `key`, `label`, `width` (grid track, default minmax(0, 1fr)), `align`. Cells have a 12 px
//   inline padding each side (24 px between columns); the first column adds 40 px at the card's left
//   edge and the last at its right edge (the sheet padding). Header: Inter 28, text/secondary, one
//   line; replace it with `head-<key>`. Cells render from `cell-<key>` (props: row); without a slot the
//   raw value shows. No first-column special case: the name is a normal slot.
// - `header` (default true): false removes the column header row (no empty strip; the rows start at the top edge).
// - Sunken section: columns with `sunken` share one deeper surface (surface/sunken, deeper than the card)
//   behind their cells and layers, header included. `divider` draws a thick 4 px line on a column's left edge.
// - Rows: `fill` shares the height between `rowMin` and `rowMax` (equal rows); without it rows hug
//   their content at `rowMin`.
// - Full-height layers: `overlayColumn` (a column key) places the `underlay` slot (behind the cells'
//   content) and the `overlay` slot (over it) in that column's track, spanning the header through the
//   last row (or in segments that skip the rows listed in `overlayBreaks`), with the column's own padding as insets and pointer events off. The card clips them to
//   its corners. `--layer-pad-r` tells the layer how much padding to run through to the column edge.
// - Group rows: a row with `group: true` is a full width header for the rows after it (one product strip per group in
//   Shift (Fast Cycles)). It renders the `group` slot (props: row) across every column, sized by its content, with a
//   page background and a thick top line from the second group on (no box), and it is not counted in the row height. The sunken section and the layers stop at
//   a group row and restart under it, and the `underlay` / `overlay` slots receive `group` (the id of the group
//   row the segment belongs to, null for the header row), so each group draws its own target line and zones.
export interface DataTableColumn {
  key: string
  label: string
  width?: string
  align?: 'start' | 'end' | 'center'
  /** Thick (4 px) border/subtle line on the column's left edge, header included (a vertical split between parts of the table). */
  divider?: boolean
  /** The column sits in the sunken section: contiguous sunken columns share one deeper background (surface/sunken). */
  sunken?: boolean
  /** No left padding in the cells and layers: content (a bar) starts at the column's left edge, right after a divider. */
  flush?: boolean
}
export interface DataTableRow {
  id: string
  /** A full width group header row (renders the `group` slot) instead of a cells row. */
  group?: boolean
  [key: string]: unknown
}
const props = withDefaults(
  defineProps<{
    columns: DataTableColumn[]
    rows: DataTableRow[]
    fill?: boolean
    rowMin?: number
    rowMax?: number
    overlayColumn?: string
    /** Row ids where the layers stop: they are drawn in segments around these rows (a row with a message band). */
    overlayBreaks?: string[]
    /** Minimum height of a group row, px (default 56; Shift (Fast Cycles) gives 72 when there is room). */
    groupMin?: number
    /** false: no column header row (the card title and the cells explain themselves, Pareto). Default true. */
    header?: boolean
  }>(),
  { header: true, fill: true, rowMin: 88, rowMax: 148, groupMin: 56 },
)
const tracks = computed(() => props.columns.map((c) => c.width ?? 'minmax(0, 1fr)').join(' '))
const overlayIndex = computed(() => (props.overlayColumn ? props.columns.findIndex((c) => c.key === props.overlayColumn) : -1))
// Layer segments as grid-row ranges: header through the last row, split at the break rows (skipped) and at the group
// rows (skipped, and each segment after one belongs to that group).
const segments = computed(() => {
  const out: { start: number; end: string; group: string | null }[] = []
  let start = 1
  let group: string | null = null
  props.rows.forEach((r, ri) => {
    const isBreak = !!r.group || !!props.overlayBreaks?.includes(r.id)
    if (!isBreak) return
    if (start < ri + 2) out.push({ start, end: String(ri + 2), group })
    start = ri + 3
    if (r.group) group = r.id
  })
  if (start <= props.rows.length + 1) out.push({ start, end: '-1', group })
  return out
})
// The sunken section is drawn in ranges too: it stops at every group row.
const sunkenSegments = computed(() => {
  const idx = props.columns.map((c, i) => (c.sunken ? i : -1)).filter((i) => i >= 0)
  if (!idx.length) return []
  const col = `${idx[0] + 1} / ${idx[idx.length - 1] + 2}`
  const out: { col: string; row: string }[] = []
  let start = 1
  props.rows.forEach((r, ri) => {
    if (!r.group) return
    if (start < ri + 2) out.push({ col, row: `${start} / ${ri + 2}` })
    start = ri + 3
  })
  if (start <= props.rows.length + 1) out.push({ col, row: `${start} / -1` })
  return out
})
// Row tracks: group rows hug their content, body rows share the height as before.
const rowTracks = computed(() =>
  props.rows.map((r) => (r.group ? 'auto' : props.fill ? 'minmax(var(--row-min), var(--row-max))' : 'var(--row-min)')).join(' '),
)
const layerFlags = computed(() => ({ flush: !!props.columns[overlayIndex.value]?.flush, divider: !!props.columns[overlayIndex.value]?.divider }))
const edge = (ci: number) => ({ first: ci === 0, last: ci === props.columns.length - 1 })
const layerPadR = computed(() => (overlayIndex.value === props.columns.length - 1 ? 'var(--rz-spacing-xl)' : 'var(--rz-spacing-sm)'))
</script>

<template>
  <div
    class="rz-data-table"
    :class="{ fill: props.fill, 'no-head': !props.header }"
    role="table"
    :style="{ '--tracks': tracks, '--row-tracks': rowTracks, '--group-min': `${props.groupMin}px`, '--row-min': `${props.rowMin}px`, '--row-max': `${props.rowMax}px` }"
  >
    <div v-for="(sg, si) in sunkenSegments" :key="`sunken-${si}`" class="sunken" aria-hidden="true" :style="{ gridColumn: sg.col, gridRow: sg.row }" />
    <div v-if="props.header" class="tr" role="row">
      <div
        v-for="(c, ci) in props.columns"
        :key="c.key"
        class="th"
        :class="[c.align, edge(ci), { divider: c.divider }]"
        role="columnheader"
        :style="{ gridColumn: ci + 1, gridRow: 1 }"
      >
        <slot :name="`head-${c.key}`">{{ c.label }}</slot>
      </div>
    </div>
    <div v-for="(r, ri) in props.rows" :key="r.id" class="tr" role="row">
      <div v-if="r.group" class="gtd" :class="{ first: ri === 0 }" role="cell" :style="{ gridColumn: '1 / -1', gridRow: ri + 2 }">
        <slot name="group" :row="r" />
      </div>
      <template v-else>
      <div
        v-for="(c, ci) in props.columns"
        :key="c.key"
        class="td"
        :class="[c.align, edge(ci), { divider: c.divider, flush: c.flush, 'after-group': !!props.rows[ri - 1]?.group }]"
        role="cell"
        :style="{ gridColumn: ci + 1, gridRow: ri + 2 }"
      >
        <slot :name="`cell-${c.key}`" :row="r">{{ r[c.key] }}</slot>
      </div>
      </template>
    </div>
    <template v-if="overlayIndex >= 0">
      <template v-for="g in segments" :key="g.start">
        <div v-if="$slots.underlay" class="layer under" :class="[edge(overlayIndex), layerFlags]" :style="{ gridColumn: overlayIndex + 1, gridRow: `${g.start} / ${g.end}`, '--layer-pad-r': layerPadR }">
          <div class="inner"><slot name="underlay" :group="g.group" /></div>
        </div>
        <div v-if="$slots.overlay" class="layer over" :class="[edge(overlayIndex), layerFlags]" :style="{ gridColumn: overlayIndex + 1, gridRow: `${g.start} / ${g.end}`, '--layer-pad-r': layerPadR }">
          <div class="inner"><slot name="overlay" :group="g.group" /></div>
        </div>
      </template>
    </template>
  </div>
</template>

<style scoped>
.rz-data-table {
  position: relative;
  display: grid;
  grid-template-columns: var(--tracks);
  grid-template-rows: auto var(--row-tracks);
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  border: 1px solid var(--rz-color-border-subtle);
  border-radius: var(--rz-radius-lg);
  background: var(--rz-gradient-surface-default);
  box-shadow: var(--rz-elevation-card);
}
.rz-data-table.fill {
  height: 100%;
  align-content: start;
}
.tr {
  display: contents;
}
.th,
.td {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  min-width: 0;
  padding: 0 var(--rz-spacing-sm);
}
.th.first,
.td.first {
  padding-left: var(--rz-spacing-xl);
}
.th.last,
.td.last {
  padding-right: var(--rz-spacing-xl);
}
.th {
  padding-top: var(--rz-spacing-sm);
  padding-bottom: var(--rz-spacing-sm);
  border-bottom: 1px solid var(--rz-color-border-subtle);
  font: var(--rz-tv-type-body);
  color: var(--rz-color-text-secondary);
  white-space: nowrap;
}
.td {
  font: var(--rz-tv-type-body);
  color: var(--rz-color-text-primary);
}
/* Dividers between body rows: a top border on every body cell except the first row's. */
.tr + .tr + .tr .td {
  border-top: 1px solid var(--rz-color-border-subtle);
}
.no-head .tr + .tr .td {
  border-top: 1px solid var(--rz-color-border-subtle); /* rz-raw: 1 px row divider, as the others */
}
.tr + .tr + .tr .td.after-group {
  border-top: 0;
}
/* Group row: full width section header on the page background (color/background/default), across every column
   including the sunken one, inline padding of the sheet. Under the table header no top line (the header has its own);
   from the second group on a thick 4 px border/subtle line (the vertical divider's line); 1 px line under the strip. */
.gtd {
  z-index: 1;
  display: flex;
  align-items: center;
  min-width: 0;
  min-height: var(--group-min);
  padding: 0 var(--rz-spacing-xl);
  border-top: 4px solid var(--rz-color-border-subtle); /* rz-raw: fixed geometry, the thick group line, same as the section divider */
  border-bottom: 1px solid var(--rz-color-border-subtle); /* rz-raw: 1 px line under the strip, as the row dividers */
  background: var(--rz-color-background-default);
}
.gtd.first {
  border-top: 0;
}
.td.flush {
  padding-left: 0;
}
.th.divider,
.td.divider {
  border-left: 4px solid var(--rz-color-border-subtle); /* rz-raw: fixed geometry, the thick section divider */
}
.sunken {
  z-index: 0;
  background: var(--rz-color-surface-sunken);
}
.end {
  justify-content: flex-end;
  text-align: end;
}
.center {
  justify-content: center;
  text-align: center;
}
.layer {
  display: flex;
  pointer-events: none;
  padding: 0 var(--rz-spacing-sm);
}
.layer.first {
  padding-left: var(--rz-spacing-xl);
}
.layer.flush {
  padding-left: 0;
}
.layer.flush.divider {
  padding-left: 4px; /* rz-raw: fixed geometry, the divider width: the track starts right after the line */
}
.layer.last {
  padding-right: var(--rz-spacing-xl);
}
.layer.under {
  z-index: 0;
}
.layer.over {
  z-index: 2;
}
.inner {
  position: relative;
  flex: 1;
  min-width: 0;
}
</style>
