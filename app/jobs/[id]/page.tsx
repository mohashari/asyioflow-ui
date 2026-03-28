'use client'

import { useEffect, useState } from 'react'
import { useJobs } from '@/context/JobsContext'
import { JobStatusBadge } from '@/components/JobStatusBadge'
import { ErrorBanner } from '@/components/ErrorBanner'
import { getJob, cancelJob } from '@/lib/api'
import type { Job } from '@asyioflow/sdk'
import Link from 'next/link'

const TERMINAL = ['completed', 'failed', 'dead'] as const

interface Props {
  params: { id: string } | Promise<{ id: string }>
}

export default function JobDetailPage({ params }: Props) {
  const [id, setId] = useState<string | null>(null)
  const [job, setJob] = useState<Job | null>(null)
  const [notFound, setNotFound] = useState(false)
  const [cancelErr, setCancelErr] = useState<string | null>(null)
  const { jobs } = useJobs()

  // Resolve params (may be a Promise in Next.js 15, plain object in 14 + tests)
  useEffect(() => {
    Promise.resolve(params).then((p) => setId(p.id))
  }, [params])

  // Initial fetch
  useEffect(() => {
    if (!id) return
    getJob(id)
      .then(setJob)
      .catch((e: Error) => {
        if (e.message.includes('API error 404')) setNotFound(true)
        else setCancelErr('Failed to load job')
      })
  }, [id])

  // Live update from context
  useEffect(() => {
    if (!id) return
    const live = jobs.find((j) => j.id === id)
    if (live) setJob(live)
  }, [jobs, id])

  if (!id || (!job && !notFound)) return <p className="text-gray-400">Loading...</p>

  if (notFound) {
    return (
      <div>
        <p className="text-gray-500">Job not found.</p>
        <Link href="/jobs" className="text-blue-600 hover:underline text-sm">← Back to Jobs</Link>
      </div>
    )
  }

  if (!job) return <p className="text-gray-400">Loading...</p>

  const isTerminal = (TERMINAL as readonly string[]).includes(job.status)

  async function handleCancel() {
    setCancelErr(null)
    try {
      await cancelJob(id!)
    } catch {
      setCancelErr('Failed to cancel job')
    }
  }

  return (
    <div className="max-w-2xl">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold">{job.type}</h1>
          <JobStatusBadge status={job.status} />
        </div>
        {!isTerminal && (
          <button
            onClick={handleCancel}
            className="px-3 py-1 text-sm bg-red-50 text-red-700 rounded border border-red-200 hover:bg-red-100"
          >
            Cancel
          </button>
        )}
      </div>

      {cancelErr && <ErrorBanner message={cancelErr} />}

      {job.error && (
        <div role="alert" className="bg-red-50 border border-red-200 rounded p-4 mb-4">
          <p className="text-sm text-red-700 font-medium">Error</p>
          <p className="text-sm text-red-600 mt-1">{job.error}</p>
        </div>
      )}

      <dl className="grid grid-cols-2 gap-4 text-sm mb-6">
        {[
          ['ID', job.id],
          ['Type', job.type],
          ['Priority', job.priority],
          ['Max Retries', job.max_retries],
          ['Attempts', job.attempts],
          ['Run At', job.run_at ?? '—'],
          ['Created', new Date(job.created_at).toLocaleString()],
          ['Updated', new Date(job.updated_at).toLocaleString()],
        ].map(([label, value]) => (
          <div key={String(label)}>
            <dt className="text-gray-500">{label}</dt>
            <dd className="font-medium">{String(value)}</dd>
          </div>
        ))}
      </dl>

      <div>
        <h2 className="text-sm font-medium text-gray-500 mb-2">Payload</h2>
        <pre className="bg-gray-50 border rounded p-3 text-xs overflow-auto">
          {JSON.stringify(job.payload, null, 2)}
        </pre>
      </div>

      <div className="mt-4">
        <Link href="/jobs" className="text-blue-600 hover:underline text-sm">← Back to Jobs</Link>
      </div>
    </div>
  )
}
