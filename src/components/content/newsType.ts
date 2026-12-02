import type { MaterialIconName } from '../icon/MaterialIcon.vue'
import type { Status } from '../status/status'

// The four line log categories that reach News, with their icon and tone.
// Rally cry uses status/info: informational, not a performance status.
export type NewsType = 'alert' | 'high-five' | 'good-catch' | 'rally-cry'
export type NewsTone = Status | 'info'

export const NEWS_TYPE: Record<NewsType, { label: string; icon: MaterialIconName; tone: NewsTone }> = {
  alert: { label: 'Alert', icon: 'warning_fill', tone: 'negative' },
  'high-five': { label: 'High five', icon: 'front_hand_fill', tone: 'positive' },
  'good-catch': { label: 'Good catch', icon: 'sports_handball_fill', tone: 'positive' },
  'rally-cry': { label: 'Rally cry', icon: 'campaign_fill', tone: 'info' },
}

/** CSS variables for a type's tone: content, subtle tint and subtle border. */
export function newsToneVars(type: NewsType): Record<string, string> {
  const tone = NEWS_TYPE[type].tone
  return {
    '--tone': `var(--rz-color-status-${tone}-content)`,
    '--tone-subtle': `var(--rz-color-status-${tone}-subtle)`,
    '--tone-border': `var(--rz-color-status-${tone}-subtle-border)`,
  }
}
