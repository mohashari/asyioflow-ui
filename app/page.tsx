'use client'

import { useJobs } from '@/context/JobsContext'
import { JobsTable } from '@/components/JobsTable'
import { ErrorBanner } from '@/components/ErrorBanner'

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-5">
      <p className="text-sm text-gray-500 mb-1">{label}</p>
      <p className="text-3xl font-bold text-gray-900">{value.toLocaleString()}</p>
    </div>
  )
}

export default function DashboardPage() {
  const { jobs, loading, error } = useJobs()

  const total = jobs.length
  const active = jobs.filter((j) => j.status === 'queued' || j.status === 'running').length
  const failed = jobs.filter((j) => j.status === 'failed' || j.status === 'dead').length
  const completed = jobs.filter((j) => j.status === 'completed').length

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Dashboard</h1>
      {error && <ErrorBanner message={error} />}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatCard label="Total Jobs" value={total} />
        <StatCard label="Active" value={active} />
        <StatCard label="Completed" value={completed} />
        <StatCard label="Failed" value={failed} />
      </div>
      <h2 className="text-lg font-semibold mb-3">Recent Jobs</h2>
      {loading ? (
        <p className="text-gray-400">Loading...</p>
      ) : (
        <JobsTable jobs={jobs} maxRows={10} />
      )}
    </div>
  )
}
