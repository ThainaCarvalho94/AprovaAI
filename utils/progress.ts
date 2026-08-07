/** Percentual com base em concluídos / total. */
export function percentDone(done: number, total: number): number {
  if (total <= 0) return 0
  return Math.round((done / total) * 100)
}
