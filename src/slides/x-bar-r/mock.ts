import type { XBarRData } from './types'

// Sample times are minutes after midnight on the run day; the last sample (8:12 PM) sits just before
// the shell clock of the stories (8:20 PM), so the slide never shows a sample from the future.
const day = new Date(2026, 10, 18).getTime()
const series = (minutes: number[], values: (number | null)[]) => minutes.map((m, i) => ({ t: new Date(day + m * 60_000), value: values[i] }))

// Base scenario: in control. 18 samples, no rule failed. Case weight in ounces, 2 decimals.
const inControlTimes = [931, 945, 962, 977, 993, 1006, 1024, 1039, 1055, 1072, 1086, 1102, 1117, 1135, 1149, 1165, 1197, 1212]
export const xBarRInControl: XBarRData = {
  location: 'Line 22',
  characteristic: 'Case weight [QA]',
  productName: 'Blueberry Shortcake 12 ct',
  decimals: 2,
  status: 'in-control',
  failedRules: [],
  xbar: series(inControlTimes, [57.4, 58.6, 56.9, 57.8, 59.1, 58.2, 56.5, 57.3, 58.9, 57.6, 56.8, 58.4, 57.1, 59.0, 57.9, 56.7, 57.5, 58.3]),
  range: series(inControlTimes, [4.1, 3.6, 4.8, 3.9, 4.4, 5.1, 3.7, 4.2, 4.6, 3.8, 4.5, 4.0, 5.0, 4.3, 3.9, 4.7, 3.6, 4.4]),
  limits: { ucl: 62.59, lcl: 53.28, target: 58.2, usl: 69.84, lsl: 46.56 },
  cp: 1.54,
  cpk: 1.47,
  runAverage: 57.76,
}

// Negative scenario: out of control. Long characteristic and product names, the latest mean above UCL
// (limit rule) and the last 9 means on the high side (pattern rule), wider ranges at the end.
const outTimes = [841, 856, 872, 886, 903, 919, 934, 947, 965, 981, 996, 1010, 1027, 1043, 1058, 1076, 1090, 1106, 1121, 1138, 1151, 1167, 1182, 1196, 1212]
export const xBarROutOfControl: XBarRData = {
  location: 'Bottling Line 22 North Hall Extension',
  characteristic: 'Fill weight, 12 oz bottle, nozzle bank B [QA]',
  productName: 'Lemon Mint Sparkling Water 12 oz, 24 pack',
  decimals: 2,
  status: 'out-of-control',
  failedRules: [
    { rule: 'above-ucl', direction: 'up' },
    { rule: 'nine-one-side', direction: 'up' },
  ],
  xbar: series(outTimes, [354.6, 355.1, 354.3, 354.9, 355.3, 354.5, 354.8, 355.0, 354.4, 355.2, 354.7, 354.6, 355.1, 354.5, 354.7, 354.8, 355.2, 355.4, 355.1, 355.6, 355.3, 355.7, 355.4, 355.9, 357.1]),
  range: series(outTimes, [1.4, 1.8, 1.5, 1.9, 1.6, 1.3, 1.7, 1.5, 2.0, 1.6, 1.4, 1.8, 1.5, 1.7, 1.6, 1.9, 2.3, 2.0, 2.6, 2.2, 2.8, 2.4, 2.7, 2.5, 3.3]),
  limits: { ucl: 356.8, lcl: 353.0, target: 355.0, usl: 359.0, lsl: 351.0 },
  cp: 1.21,
  cpk: 0.84,
  runAverage: 355.1,
}
