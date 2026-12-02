import type { NewsType } from '../../components/content/NewsItem.vue'

/** A line log message with a category. Plain messages (no category) never reach News. */
export interface NewsEntry {
  id: string
  type: NewsType
  at: Date
  /** The message as written, line breaks included. */
  text: string
  /** First time the message is shown on this slide: highlighted, and its time reads "New, 6:45 PM". */
  isNew?: boolean
}

export interface NewsData {
  location: string
  /** Categorized messages from the last 24 hours, newest first. */
  items: NewsEntry[]
  /**
   * The one scroll: halfway through the slide's time on screen, a list taller than the page moves up
   * once so the first cut item sits at the top. It never scrolls again and never pages.
   */
  scrolled?: boolean
  /** Reference time for "Yesterday" (defaults to the current time). */
  now?: Date
  loading?: boolean
}
