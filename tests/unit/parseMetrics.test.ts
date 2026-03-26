import { parseMetrics } from '@/lib/parseMetrics'

const SAMPLE = `
# HELP asyioflow_jobs_submitted_total Total jobs submitted
# TYPE asyioflow_jobs_submitted_total counter
asyioflow_jobs_submitted_total 42
# HELP asyioflow_jobs_completed_total Total jobs completed
asyioflow_jobs_completed_total 38
asyioflow_jobs_failed_total 3
asyioflow_queue_depth 1
`

describe('parseMetrics', () => {
  it('extracts known counter values', () => {
    const m = parseMetrics(SAMPLE)
    expect(m['asyioflow_jobs_submitted_total']).toBe(42)
    expect(m['asyioflow_jobs_completed_total']).toBe(38)
    expect(m['asyioflow_jobs_failed_total']).toBe(3)
    expect(m['asyioflow_queue_depth']).toBe(1)
  })

  it('skips # HELP and # TYPE lines', () => {
    const m = parseMetrics(SAMPLE)
    expect(Object.keys(m).every(k => !k.startsWith('#'))).toBe(true)
  })

  it('returns undefined for unknown metric', () => {
    const m = parseMetrics(SAMPLE)
    expect(m['unknown_metric']).toBeUndefined()
  })

  it('handles empty string without throwing', () => {
    expect(() => parseMetrics('')).not.toThrow()
  })
})
