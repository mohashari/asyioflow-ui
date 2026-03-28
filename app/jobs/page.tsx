'use client'

import { useJobs } from '@/context/JobsContext'
import { JobsTable } from '@/components/JobsTable'
import { ErrorBanner } from '@/components/ErrorBanner'

export default function JobsPage() {
  const { jobs, loading, error } = useJobs()

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Jobs</h1>
      {error && <ErrorBanner message={error} />}
      {loading ? (
        <p className="text-gray-400">Loading...</p>
      ) : (
        <JobsTable jobs={jobs} />
      )}
    </div>
  )
}
