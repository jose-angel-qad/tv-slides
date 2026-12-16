import type { Status } from '../../components/status/status'

// OEE (or OAE) of one asset in the Fast Cycles slides (Run and Shift). The server sends it per asset as a percent
// (0 to 100, can go above 100) over the run (Run) or the shift (Shift); null when the asset has no finished cycle (the
// server sends 0 then, which looks like a real zero, so the TV shows a dash instead). The TV shows whole numbers, and
// the state is judged on the ROUNDED values, so what the room reads is what decides the color.
// Three states against the target, no amber (the four level rule of the server does not reach the TV per asset):
// below target negative, at target neutral (no status), above target positive.
export const oeeStatus = (oee: number | null, target: number): Extract<Status, 'positive' | 'negative'> | undefined => {
  if (oee == null) return undefined
  const v = Math.round(oee)
  const t = Math.round(target)
  return v === t ? undefined : v > t ? 'positive' : 'negative'
}
export const oeeText = (oee: number | null) => (oee == null ? '\u2013' : `${Math.round(oee)}%`)
export const oeeStatusLabel = (oee: number | null, target: number) => {
  const st = oeeStatus(oee, target)
  return st === 'negative' ? 'Below target' : st === 'positive' ? 'Above target' : undefined
}
