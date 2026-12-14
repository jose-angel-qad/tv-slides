import type { LineBalanceData } from './types'

// Balanced line: each buffer holds what the previous step finished and the next has not taken yet
// (42 - 39 = 3, 39 - 35 = 4, ...). All inside the thresholds, so every node is neutral.
export const lineBalanceBalanced: LineBalanceData = {
  location: 'Enclosure Assembly 2',
  lowerWipWarning: 2,
  upperWipWarning: 5,
  steps: [
    { id: 'framing', name: 'Framing', sequenceOrder: 1, stepsCompleted: 42 },
    { id: 'welding', name: 'Welding', sequenceOrder: 2, stepsCompleted: 39, incomingWip: 3 },
    { id: 'wiring', name: 'Wiring', sequenceOrder: 3, stepsCompleted: 35, incomingWip: 4 },
    { id: 'testing', name: 'Testing', sequenceOrder: 4, stepsCompleted: 32, incomingWip: 3 },
    { id: 'packaging', name: 'Packaging', sequenceOrder: 5, stepsCompleted: 29, incomingWip: 3 },
  ],
}

// Pile-up before Wiring (the user's wireframe): 12 units wait for Wiring (High), nothing waits for Testing (Low).
export const lineBalancePileUp: LineBalanceData = {
  location: 'Enclosure Assembly 2',
  lowerWipWarning: 2,
  upperWipWarning: 5,
  steps: [
    { id: 'framing', name: 'Framing', sequenceOrder: 1, stepsCompleted: 38 },
    { id: 'welding', name: 'Welding', sequenceOrder: 2, stepsCompleted: 35, incomingWip: 3 },
    { id: 'wiring', name: 'Wiring', sequenceOrder: 3, stepsCompleted: 23, incomingWip: 12 },
    { id: 'testing', name: 'Testing', sequenceOrder: 4, stepsCompleted: 23, incomingWip: 0 },
    { id: 'packaging', name: 'Packaging', sequenceOrder: 5, stepsCompleted: 19, incomingWip: 4 },
  ],
}
