// Locale-aware formatting. Whole numbers for counts, one decimal for rates.
export const LOCALE = 'en-US'

export const formatCount = (n: number, locale = LOCALE) =>
  new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(n)

export const formatRate = (n: number, locale = LOCALE) =>
  new Intl.NumberFormat(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(n)

export const formatTime = (d: Date, locale = LOCALE) =>
  new Intl.DateTimeFormat(locale, { hour: 'numeric', minute: '2-digit' }).format(d)

export const formatHour = (d: Date, locale = LOCALE) =>
  new Intl.DateTimeFormat(locale, { hour: 'numeric' }).format(d)

export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60)
  const m = Math.round(minutes % 60)
  if (!h) return `${m}m`
  return m ? `${h}h ${m}m` : `${h}h`
}

// "4:42 AM" -> { time: "4:42", period: "AM" }. Period is empty in 24-hour locales.
export function formatTimeParts(d: Date, locale = LOCALE): { time: string; period: string } {
  const parts = new Intl.DateTimeFormat(locale, { hour: 'numeric', minute: '2-digit' }).formatToParts(d)
  const period = parts.find((p) => p.type === 'dayPeriod')?.value ?? ''
  const time = parts
    .filter((p) => p.type !== 'dayPeriod')
    .map((p) => p.value)
    .join('')
    .trim()
  return { time, period }
}

// KPI counts: whole numbers up to 99,999,999; compact from 100 million ("123.4M").
export function formatKpiCount(n: number, locale = LOCALE): string {
  if (Math.abs(n) < 100_000_000) return formatCount(n, locale)
  return new Intl.NumberFormat(locale, { notation: 'compact', maximumFractionDigits: 1 }).format(n)
}

// Percentages: one decimal ("84.2%"). Whole percent for axis ticks ("80%").
export const formatPercent = (n: number, locale = LOCALE) =>
  new Intl.NumberFormat(locale, { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(n / 100)
export const formatPercentTick = (n: number, locale = LOCALE) =>
  new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 0 }).format(n / 100)

// Signed count ("+120", "-260").
export const formatSigned = (n: number, locale = LOCALE) =>
  new Intl.NumberFormat(locale, { maximumFractionDigits: 0, signDisplay: 'exceptZero' }).format(n)

// Clock duration for cycle and step times: "4:05" (m:ss) or "1:02:05" (h:mm:ss).
export function formatClock(seconds: number): string {
  const s = Math.round(Math.abs(seconds))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const ss = String(s % 60).padStart(2, '0')
  return h ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`
}

// Step and cycle time with its unit written, as two parts ("2:44" + "min", "1:42" + "h"): m:ss under
// one hour, h:mm from one hour (seconds are noise at hours). The unit names the first field, so the
// format is never ambiguous. Seconds round to the nearest whole second first, so 3599.6 s is "1:00 h".
export function formatStepTime(seconds: number): { value: string; unit: 'min' | 'h' } {
  const s = Math.round(Math.abs(seconds))
  if (s >= 3600) {
    const h = Math.floor(s / 3600)
    const m = Math.floor((s % 3600) / 60)
    return { value: `${h}:${String(m).padStart(2, '0')}`, unit: 'h' }
  }
  return { value: `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`, unit: 'min' }
}

// News item time: "2:40 PM" today, "Yesterday, 10:56 PM" for yesterday, "Nov 16, 10:56 PM" before that.
export function formatNewsTime(d: Date, now = new Date(), locale = LOCALE): string {
  const day = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime()
  const days = Math.round((day(now) - day(d)) / 86_400_000)
  if (days === 0) return formatTime(d, locale)
  if (days === 1) return `Yesterday, ${formatTime(d, locale)}`
  const date = new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric' }).format(d)
  return `${date}, ${formatTime(d, locale)}`
}

// Day part for a clock time against "now": same day "2:25 PM"; next day "Tomorrow 12:36 AM"; previous day
// "Yesterday 10:05 PM"; within 6 days a short weekday "Fri 3:10 PM"; further a short date "Dec 12, 3:10 PM".
export function formatDayPart(d: Date, now: Date, locale = LOCALE): string {
  const day = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime()
  const days = Math.round((day(d) - day(now)) / 86_400_000)
  const time = formatTime(d, locale)
  if (days === 0) return time
  if (days === 1) return `Tomorrow ${time}`
  if (days === -1) return `Yesterday ${time}`
  if (Math.abs(days) <= 6) return `${new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(d)} ${time}`
  return `${new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric' }).format(d)}, ${time}`
}
