import type { NewsData, NewsEntry } from './types'

// Categorized line log messages from the last 24 hours at a fictional plant (Northfield Foods),
// newest first. "Now" matches the header clock (Wed, Nov 18, 8:20 PM).
const at = (h: number, m = 0, day = 18) => new Date(2026, 10, day, h, m)
const now = at(20, 20)
const location = 'Packaging area'

const today: NewsEntry[] = [
  { id: 'n0', type: 'high-five', isNew: true, at: at(18, 45), text: 'Second shift closed the hold on Line 3 in 40 minutes. Nice work, Quality team.' },
  { id: 'n00', type: 'rally-cry', isNew: true, at: at(16, 10), text: 'Night shift: 1,200 cases left to hit today’s plan. Let’s finish strong.' },
  { id: 'n1', type: 'alert', at: at(14, 40), text: 'Metal detector on Line 3 rejected 4 packs in a row. Line 3 is on hold until Quality checks the last 30 minutes of product.' },
  { id: 'n2', type: 'high-five', at: at(14, 5), text: 'Great changeover on Line 3 today: done in 18 minutes, 7 under target. Thanks, Marcus and Sofía!' },
  { id: 'n3', type: 'good-catch', at: at(13, 20), text: 'Emily spotted a loose guard on the case packer before startup.\nMaintenance fixed it in 10 minutes. No one got hurt.' },
  { id: 'n4', type: 'rally-cry', at: at(12, 30), text: 'Let’s close the week at 95% OEE.\nWe are at 92.4% today. Every minute of uptime counts!' },
  { id: 'n5', type: 'alert', at: at(11, 15), text: 'Missed quality check: Line 1, metal detector. Complete it before the next run starts.' },
  { id: 'n6', type: 'high-five', at: at(9, 50), text: '5S audit scorecard: Packaging scored 96, the best score this quarter.' },
  { id: 'n7', type: 'good-catch', at: at(8, 10), text: 'Spill near dock door 4 found and cleaned before the forklift shift started.' },
  { id: 'n8', type: 'alert', at: at(22, 56, 17), text: 'Case sealer on Line 2 jammed twice on the night shift. Maintenance replaced the tape head.' },
  { id: 'n9', type: 'rally-cry', at: at(21, 30, 17), text: 'Great week so far: zero recordable injuries. Keep the walkways clear.' },
]

// Base case: a full day in the log. Two messages are new since the slide was last shown, two are from
// last night, and more than fits: the last row is cut.
export const newsDay: NewsData = { location, now, items: today }
// The one scroll, halfway through the slide's time.
export const newsDayScrolled: NewsData = { ...newsDay, scrolled: true }
// 1 to 4 messages: one card each. The newest is new.
export const newsFew: NewsData = { location, now, items: [today[0], today[2], today[5]] }
// Long messages with line breaks in the log: they wrap and keep the breaks.
export const newsLong: NewsData = {
  location,
  now,
  items: [
    {
      id: 'l1',
      type: 'alert',
      at: at(15, 2),
      text: 'Ammonia sensor in the compressor room reads above the warning level.\nStay out of the room until Maintenance confirms it is safe.\nUse the north corridor to reach the dock, and report any smell to your supervisor right away.',
    },
    {
      id: 'l2',
      type: 'rally-cry',
      at: at(14, 30),
      text: 'Customer audit tomorrow at 9:00 AM.\n1. Clean and label every station before the end of the shift.\n2. Keep the hold area closed and tagged.\n3. Have your training records ready.\nWe passed the last one with zero findings. Let’s do it again!',
    },
    today[3],
    today[2],
    today[5],
    today[7],
  ],
}
export const newsEmpty: NewsData = { location, items: [] }
export const newsLoading: NewsData = { location, items: [], loading: true }
