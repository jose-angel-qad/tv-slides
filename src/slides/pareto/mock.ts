import type { ParetoData } from './types'

// Base: packing line, 10 problems this shift (7 shown, "+3 more"). Speed loss first (no time), then a stop with a
// reason, a planned changeover, a "No reason" stop, a quality reject and a performance problem. Totals: 2,140 cases, 1h 52m.
export const paretoDefault: ParetoData = {
  location: 'Line 4 Case Packing',
  unit: { singular: 'case', plural: 'cases' },
  problems: [
    { id: 'speed', name: 'Speed loss', category: 'Performance', planned: false, isSpeedLoss: true, occurrences: 1, seconds: 0, potentialUnitsLost: 880 },
    { id: 'p2', name: 'Carton jam', asset: 'Case packer', category: 'Availability', planned: false, occurrences: 3, seconds: 1620, potentialUnitsLost: 380 },
    { id: 'p3', name: 'Changeover to 12 oz variety pack', category: 'Availability', planned: true, occurrences: 1, seconds: 1320, potentialUnitsLost: 250 },
    { id: 'p4', name: 'No reason', category: 'Availability', planned: false, noReason: true, occurrences: 2, seconds: 960, potentialUnitsLost: 190 },
    { id: 'p5', name: 'Underweight cartons', asset: 'Checkweigher', category: 'Quality', planned: false, occurrences: 5, seconds: 180, potentialUnitsLost: 150 },
    { id: 'p6', name: 'Label misfeed', asset: 'Carton labeler', category: 'Performance', planned: false, occurrences: 4, seconds: 420, potentialUnitsLost: 90 },
    { id: 'p7', name: 'Waiting for corrugate', category: 'Availability', planned: false, occurrences: 1, seconds: 600, potentialUnitsLost: 60 },
    { id: 'p8', name: 'Pallet wrap break', asset: 'Palletizer', category: 'Availability', planned: false, occurrences: 2, seconds: 900, potentialUnitsLost: 70 },
    { id: 'p9', name: 'Glue starvation', asset: 'Case erector', category: 'Availability', planned: false, occurrences: 3, seconds: 480, potentialUnitsLost: 45 },
    { id: 'p10', name: 'Film tear', asset: 'Stretch wrapper', category: 'Performance', planned: false, occurrences: 2, seconds: 240, potentialUnitsLost: 25 },
  ],
}

// Extreme: 14 problems, long asset-prefixed names that wrap, large values, a long location name and a time over 3 hours.
export const paretoMany: ParetoData = {
  location: 'Packaging Line 3 West Mezzanine, Case Packing Cell B',
  unit: { singular: 'case', plural: 'cases' },
  problems: [
    { id: 'm1', name: 'Star wheel jam at infeed during high speed bottle changeover', asset: 'Rotary capper', category: 'Availability', planned: false, occurrences: 6, seconds: 4020, potentialUnitsLost: 12480 },
    { id: 'm2', name: 'Speed loss', category: 'Performance', planned: false, isSpeedLoss: true, occurrences: 1, seconds: 0, potentialUnitsLost: 7210 },
    { id: 'm3', name: 'Product changeover to 12 oz variety pack', category: 'Availability', planned: true, occurrences: 2, seconds: 2400, potentialUnitsLost: 5860 },
    { id: 'm4', name: 'Seal integrity reject, film temperature out of range', asset: 'Heat sealer', category: 'Quality', planned: false, occurrences: 14, seconds: 1280, potentialUnitsLost: 3140 },
    { id: 'm5', name: 'No reason', category: 'Performance', planned: false, noReason: true, occurrences: 4, seconds: 1300, potentialUnitsLost: 2630 },
    { id: 'm6', name: 'Waiting for corrugate delivery from the warehouse', asset: 'Case erector', category: 'Availability', planned: false, occurrences: 1, seconds: 1040, potentialUnitsLost: 1980 },
    { id: 'm7', name: 'Label misfeed', asset: 'Pallet labeler', category: 'Performance', planned: false, occurrences: 9, seconds: 920, potentialUnitsLost: 1540 },
    { id: 'm8', name: 'Sanitation break', category: 'Availability', planned: true, occurrences: 1, seconds: 800, potentialUnitsLost: 1210 },
    { id: 'm9', name: 'Film splice', asset: 'Shrink wrapper', category: 'Availability', planned: false, occurrences: 5, seconds: 560, potentialUnitsLost: 880 },
    { id: 'm10', name: 'Short fill', asset: 'Filler', category: 'Quality', planned: false, occurrences: 7, seconds: 600, potentialUnitsLost: 720 },
    { id: 'm11', name: 'Operator break coverage', category: 'Availability', planned: true, occurrences: 2, seconds: 840, potentialUnitsLost: 590 },
    { id: 'm12', name: 'Conveyor photo-eye blocked', asset: 'Infeed conveyor', category: 'Availability', planned: false, occurrences: 8, seconds: 420, potentialUnitsLost: 340 },
    { id: 'm13', name: 'Date code printer out of ink', asset: 'Inkjet coder', category: 'Availability', planned: false, occurrences: 3, seconds: 300, potentialUnitsLost: 210 },
    { id: 'm14', name: 'Glue starvation', asset: 'Case sealer', category: 'Performance', planned: false, occurrences: 2, seconds: 180, potentialUnitsLost: 95 },
  ],
}

// No problems this shift: the empty sentence and a zero total.
export const paretoEmpty: ParetoData = {
  location: 'Line 4 Case Packing',
  unit: { singular: 'case', plural: 'cases' },
  problems: [],
}
