'use client'

import { useEffect, useState, useCallback } from 'react'
import { MetricsCard } from '@/components/MetricsCard'
import { ErrorBanner } from '@/components/ErrorBanner'
import { getMetrics } from '@/lib/api'
import { parseMetrics } from '@/lib/parseMetrics'

const METRIC_CARDS = [
  { key: 'asyioflow_jobs_submitted_total', title: 'Jobs Submitted' },
  { key: 'asyioflow_jobs_completed_total', title: 'Jobs Completed' },
  { key: 'asyioflow_jobs_failed_total', title: 'Jobs Failed' },
  { key: 'asyioflow_queue_depth', title: 'Queue Depth' },
]

export default function MetricsPage() {
  const [data, setData] = useState<Record<string, number>>({})
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    try {
      const text = await getMetrics()
      setData(parseMetrics(text))
      setError(null)
    } catch {
      setError('Cannot fetch metrics — engine may be unreachable')
    }
  }, [])

  useEffect(() => {
    load()
    const interval = setInterval(load, 30_000)
    return () => clearInterval(interval)
  }, [load])

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Metrics</h1>
        <button onClick={load} className="text-sm text-blue-600 hover:underline">Refresh</button>
      </div>
      {error && <ErrorBanner message={error} />}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {METRIC_CARDS.map((card) => (
          <MetricsCard key={card.key} title={card.title} value={data[card.key]} />
        ))}
      </div>
    </div>
  )
}
