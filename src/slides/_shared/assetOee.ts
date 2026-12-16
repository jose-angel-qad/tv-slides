import type { Status } from '../../components/status/status'

// OEE (or OAE) of one asset in the Fast Cycles slides (Run and Shift). The server sends it per asset as a percent
// (0 to 100, can go above 100) over the run (Run) or the shift (Shift); null when the asset has no finished cycle (the
// server sends 0 then, which looks like a real zero, so the TV shows a dash instead). The TV shows whole numbers, and
// the state is judged on the ROUNDED values, so what the room reads is what decides the color.
// Two states plus a dash (user decision 2026-12-16, validated against the server's own rule: green at or above target,
// and our Cycles / Run rule, where meeting the target is success): below target negative (octagon), at or above target
// positive (check). The dash (no finished cycle, no data) has no status and no icon. No amber and no neutral state.
// Many assets on target mean many green checks (INFO-08): do not soften the status.
export const oeeStatus = (oee: number | null, target: number): Extract<Status, 'positive' | 'negative'> | undefined => {
  if (oee == null) return undefined
  return Math.round(oee) >= Math.round(target) ? 'positive' : 'negative'
}
export const oeeText = (oee: number | null) => (oee == null ? '\u2013' : `${Math.round(oee)}%`)
export const oeeStatusLabel = (oee: number | null, _target: number) => {
  const st = oeeStatus(oee, _target)
  return st === 'negative' ? 'Below target' : st === 'positive' ? 'At or above target' : undefined
}
