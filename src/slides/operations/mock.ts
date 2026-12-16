import type { OperationsData } from './types'

// Base: work waiting for a person, the run is behind schedule, shift OEE below target (amber).
export const operationsWorkWaiting: OperationsData = {
  location: 'Line 22',
  compliance: true,
  reliability: true,
  problemsWaiting: 7,
  dataSheetsOpen: 2,
  maintenanceOpen: 0,
  shift: { state: 'active' },
  shiftOee: 84.2,
  oeeLevel: 'amber',
  hasTargetOffsets: true,
  run: {
    product: 'RZ Apple Sauce Pouch 3.2 oz Cinnamon Variety 12 Pack',
    code: '76797',
    completed: 4210,
    planned: 12000,
    unit: 'POUCH',
    timeLeftMinutes: 425,
  },
  unitsVsSchedule: -390,
  hasTargetRate: true,
}

// Positive extreme: nothing waiting, the run is ahead of schedule, shift OEE above the stretch target (star).
export const operationsNothingWaiting: OperationsData = {
  ...operationsWorkWaiting,
  problemsWaiting: 0,
  dataSheetsOpen: 0,
  maintenanceOpen: 0,
  shiftOee: 96.0,
  oeeLevel: 'star',
  run: {
    product: 'RZ Apple Sauce Pouch 3.2 oz Cinnamon Variety 12 Pack',
    code: '76797',
    completed: 7960,
    planned: 12000,
    unit: 'POUCH',
    timeLeftMinutes: 262,
  },
  unitsVsSchedule: 3778,
}
