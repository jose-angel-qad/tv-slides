<script setup lang="ts">
import AttachmentView from '../../components/content/AttachmentView.vue'
import type { CompanyUpdateData } from './types'

// Design plan (round 2, from the user's definition of December 1)
//
// Question: what is the company sharing today?
// Answer (hero): the attached image or PDF, as large as the body allows.
// Slide type: content container. No positive or negative state, and no text field.
//
// Must show, mapped:
// - One image or one PDF at any aspect ratio: Attachment view, contain fit, centered, with the card
//   finish on the file.
// - A PDF: the pages that fit in one view, at most 3, side by side.
// - Empty and Loading.
//
// Layout: the Highlight layout without the text, so the file takes the whole body.
const props = defineProps<{ data: CompanyUpdateData }>()
</script>

<template>
  <AttachmentView
    :attachment="props.data.attachment"
    :loading="props.data.loading"
    empty-title="No file attached"
    empty-detail="Add an image or PDF to this update in TV Setup, or remove it from the slideshow."
    loading-title="Loading the update"
  />
</template>
