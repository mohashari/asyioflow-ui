/**
 * Parse Prometheus text format into a flat Record<metricName, value>.
 * Skips # HELP and # TYPE comment lines.
 * Handles simple label-free metrics only (e.g. `asyioflow_jobs_submitted_total 42`).
 */
export function parseMetrics(text: string): Record<string, number> {
  const result: Record<string, number> = {}
  for (const line of text.split('\n')) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const spaceIdx = trimmed.lastIndexOf(' ')
    if (spaceIdx === -1) continue
    const name = trimmed.slice(0, spaceIdx).trim()
    const value = parseFloat(trimmed.slice(spaceIdx + 1))
    if (!isNaN(value)) result[name] = value
  }
  return result
}
