<script setup lang="ts">
import AttachmentView from '../../components/content/AttachmentView.vue'
import type { HighlightData } from './types'

// Design plan (round 2, from the user's definition of December 1)
//
// Highlight and Company inherited highlight are one slide. Both are created in TV Setup >
// TV Highlights. A Highlight is assigned to a TV configuration; a Company inherited highlight is not
// assigned: it comes from a parent site or organization and the location inherits it. Only the
// header title and one line under the text ("Inherited from <source>") change.
//
// Question: what is the company highlighting today?
// Answer (hero): the attachment, as large as the body allows.
// Slide type: content container. No positive or negative state.
//
// Must show, mapped:
// - One attachment, an image or a PDF, at any aspect ratio: Attachment view, contain fit, centered.
// - A PDF: the pages that fit in one view, at most 3, side by side.
// - Free text, any length, one style (content role, Inter 32), centered under the attachment. Long
//   text shrinks the attachment, which stays centered and keeps at least 40% of the body. The text
//   stops at 10 lines with an ellipsis; there is no scroll (not interactive).
// - Inherited: network_node icon (48 px) and "Inherited from <source>" under the text.
// - Empty and Loading.
//
// Not shown:
// - Headline or any text hierarchy: the field is one string.
// - Text only (no attachment): the product shows nothing today. Open question in questions.md.
//
// Layout: attachment on top and text below, one centered column (the current product's layout, kept
// because it already answers the question; the redesign adds the card finish, the text limits and the
// PDF rule). Same layout as Company update.
const props = defineProps<{ data: HighlightData }>()
</script>

<template>
  <AttachmentView
    :attachment="props.data.attachment"
    :text="props.data.text"
    :inherited-from="props.data.inheritedFrom"
    :loading="props.data.loading"
    empty-title="No file attached"
    empty-detail="Add an image or PDF to this highlight in TV Setup, or remove it from the slideshow."
    loading-title="Loading the highlight"
  />
</template>
