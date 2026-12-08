<script setup lang="ts">
// Inventory: "Chart card" (Card). Holds a chart: title on the left, legend (actions slot) on the right.
// Solid surface.default, padding 40, gap 24, radius 24, 1 px border.subtle, elevation/card.
// The title wraps (a product name is never cut, INFO-23); short titles render as before.
// Optional subtitle (prop or `subtitle` slot, for a two-tone line) under the title, same left edge.
// `oneLine`: the title stays on one line and is cut with an ellipsis; the full text is the element's
// title attribute. Off by default, so product names still wrap (INFO-23). Only Run speed's track header
// uses it, an accepted exception decided by the user (the header sits above a two-lane track that needs
// the height).
// `large`: title in the slide-title role (lg, 44 px bold) for a slide whose card title names the measure (Counts).
// Off by default, so other slides do not shift.
// `baseline`: the title and the actions slot share one text baseline (a large title with a one-line verdict on the right). Off by default.
const props = defineProps<{ title: string; subtitle?: string; oneLine?: boolean; large?: boolean; baseline?: boolean }>()
</script>

<template>
  <section class="rz-chart-card">
    <header class="header" :class="{ baseline: props.baseline }">
      <div class="heading">
        <h2 class="title" :class="{ 'one-line': props.oneLine, large: props.large }" :title="props.oneLine ? props.title : undefined"><slot name="title">{{ props.title }}</slot></h2>
        <p v-if="props.subtitle || $slots.subtitle" class="subtitle"><slot name="subtitle">{{ props.subtitle }}</slot></p>
      </div>
      <div class="actions"><slot name="actions" /></div>
    </header>
    <div class="body"><slot /></div>
  </section>
</template>

<style scoped>
.rz-chart-card {
  display: flex;
  flex-direction: column;
  gap: var(--rz-spacing-md);
  min-height: 0;
  min-width: 0;
  padding: var(--rz-spacing-xl);
  overflow: hidden;
  border: 1px solid var(--rz-color-border-subtle);
  border-radius: var(--rz-radius-lg);
  background: var(--rz-color-surface-default);
  box-shadow: var(--rz-elevation-card);
}
.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--rz-spacing-lg);
}
.header.baseline {
  align-items: baseline;
}
.heading {
  display: flex;
  flex-direction: column;
  gap: var(--rz-spacing-3xs);
  min-width: 0;
}
.subtitle {
  margin: 0;
  font: var(--rz-tv-type-body);
  color: var(--rz-color-text-secondary);
}
.title {
  margin: 0;
  font: var(--rz-tv-type-chart-title);
  letter-spacing: var(--rz-tv-tracking-card-title);
  color: var(--rz-color-text-primary);
  min-width: 0;
}
.title.large {
  font: var(--rz-tv-type-slide-title);
}
.one-line {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.actions {
  flex: none;
}
.actions:empty {
  display: none;
}
.body {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
}
</style>
