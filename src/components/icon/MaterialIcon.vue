<script setup lang="ts">
import { computed } from 'vue'
// Material Symbols, weight 600 (Rounded does not match the Redzone DS).
// Status glyphs are the filled versions so the shape reads at TV distance; navigation stays outlined.
import checkCircleFill from '@material-symbols/svg-600/outlined/check_circle-fill.svg?raw'
import warningFill from '@material-symbols/svg-600/outlined/warning-fill.svg?raw'
import dangerousFill from '@material-symbols/svg-600/outlined/dangerous-fill.svg?raw'
import remove600 from '@material-symbols/svg-600/outlined/remove.svg?raw'
import chevronLeft from '@material-symbols/svg-600/outlined/chevron_left.svg?raw'
import chevronRight from '@material-symbols/svg-600/outlined/chevron_right.svg?raw'
import settings from '@material-symbols/svg-600/outlined/settings.svg?raw'
// Content icons (Other slides): item types and empty states. Outlined, not filled: they are not status.
import campaign from '@material-symbols/svg-600/outlined/campaign.svg?raw'
import chat from '@material-symbols/svg-600/outlined/chat.svg?raw'
import celebration from '@material-symbols/svg-600/outlined/celebration.svg?raw'
import person from '@material-symbols/svg-600/outlined/person.svg?raw'
import image from '@material-symbols/svg-600/outlined/image.svg?raw'
import inbox from '@material-symbols/svg-600/outlined/inbox.svg?raw'
import checkCircle from '@material-symbols/svg-600/outlined/check_circle.svg?raw'
import checklist from '@material-symbols/svg-600/outlined/checklist.svg?raw'
// Label icon (Cycle run card): the clock before the average. Outlined, not status.
import schedule from '@material-symbols/svg-600/outlined/schedule.svg?raw'
// News types (line log categories): filled, like the badge icons.
import frontHandFill from '@material-symbols/svg-600/outlined/front_hand-fill.svg?raw'
import sportsHandballFill from '@material-symbols/svg-600/outlined/sports_handball-fill.svg?raw'
import campaignFill from '@material-symbols/svg-600/outlined/campaign-fill.svg?raw'
// Attachments (Highlight, Company update): inherited source and loading.
import networkNode from '@material-symbols/svg-600/outlined/network_node.svg?raw'
import progressActivity from '@material-symbols/svg-600/outlined/progress_activity.svg?raw'
// Run state icons (Run status badge): filled, like the status glyphs.
import playArrowFill from '@material-symbols/svg-600/outlined/play_arrow-fill.svg?raw'
import resumeFill from '@material-symbols/svg-600/outlined/resume-fill.svg?raw'
import trendingUpFill from '@material-symbols/svg-600/outlined/trending_up-fill.svg?raw'
import swapHorizFill from '@material-symbols/svg-600/outlined/swap_horiz-fill.svg?raw'
import stopFill from '@material-symbols/svg-600/outlined/stop-fill.svg?raw'
import errorFill from '@material-symbols/svg-600/outlined/error-fill.svg?raw'
import doNotDisturbOnFill from '@material-symbols/svg-600/outlined/do_not_disturb_on-fill.svg?raw'
import blockFill from '@material-symbols/svg-600/outlined/block-fill.svg?raw'
import deleteFill from '@material-symbols/svg-600/outlined/delete-fill.svg?raw'
import pauseFill from '@material-symbols/svg-600/outlined/pause-fill.svg?raw'
// Operations: row identity icons (outlined, not status) and the star level of the shift OEE (filled, like the status glyphs).
import flag from '@material-symbols/svg-600/outlined/flag.svg?raw'
import assignment from '@material-symbols/svg-600/outlined/assignment.svg?raw'
import build from '@material-symbols/svg-600/outlined/build.svg?raw'
import starFill from '@material-symbols/svg-600/outlined/star-fill.svg?raw'

// Inlined as SVG so they render crisply on TVs without a web font. Color is currentColor.
const ICONS = {
  check_circle_fill: checkCircleFill,
  warning_fill: warningFill,
  dangerous_fill: dangerousFill,
  remove: remove600,
  chevron_left: chevronLeft,
  chevron_right: chevronRight,
  settings,
  campaign,
  chat,
  celebration,
  person,
  image,
  inbox,
  check_circle: checkCircle,
  checklist,
  schedule,
  front_hand_fill: frontHandFill,
  sports_handball_fill: sportsHandballFill,
  campaign_fill: campaignFill,
  network_node: networkNode,
  progress_activity: progressActivity,
  play_arrow_fill: playArrowFill,
  resume_fill: resumeFill,
  trending_up_fill: trendingUpFill,
  swap_horiz_fill: swapHorizFill,
  stop_fill: stopFill,
  error_fill: errorFill,
  do_not_disturb_on_fill: doNotDisturbOnFill,
  block_fill: blockFill,
  delete_fill: deleteFill,
  pause_fill: pauseFill,
  flag,
  assignment,
  build,
  star_fill: starFill,
} as const
export type MaterialIconName = keyof typeof ICONS

const props = withDefaults(defineProps<{ name: MaterialIconName; size?: number; label?: string }>(), { size: 24 })

const svg = computed(() =>
  ICONS[props.name]
    .replace(/width="\d+"/, `width="${props.size}"`)
    .replace(/height="\d+"/, `height="${props.size}"`)
    .replace('<svg ', '<svg fill="currentColor" aria-hidden="true" focusable="false" '),
)
</script>

<template>
  <span
    class="rz-material-icon"
    :role="props.label ? 'img' : undefined"
    :aria-label="props.label"
    :aria-hidden="props.label ? undefined : 'true'"
    :style="{ width: `${props.size}px`, height: `${props.size}px` }"
    v-html="svg"
  />
</template>

<style scoped>
.rz-material-icon {
  flex: none;
  display: inline-flex;
  line-height: 0;
}
.rz-material-icon :deep(svg) {
  display: block;
}
</style>
