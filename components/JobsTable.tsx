'use client'

import { useState } from 'react'
import type { Job, JobStatus } from '@asyioflow/sdk'
import { JobStatusBadge } from './JobStatusBadge'
import Link from 'next/link'
import { cancelJob } from '@/lib/api'

const TERMINAL: JobStatus[] = ['completed', 'failed', 'dead']
const ALL_STATUSES: Array<JobStatus | 'all'> = [
  'all', 'pending', 'queued', 'running', 'completed', 'failed', 'dead',
]

interface Props {
  jobs: Job[]
  maxRows?: number
}

export function JobsTable({ jobs, maxRows }: Props) {
  const [filter, setFilter] = useState<JobStatus | 'all'>('all')
  const [cancelError, setCancelError] = useState<string | null>(null)

  const visible = (filter === 'all' ? jobs : jobs.filter((j) => j.status === filter))
    .slice(0, maxRows)

  async function handleCancel(id: string) {
    setCancelError(null)
    try {
      await cancelJob(id)
    } catch {
      setCancelError(`Failed to cancel ${id}`)
    }
  }

  return (
    <div>
      {cancelError && <p className="text-red-600 text-sm mb-2">{cancelError}</p>}
      <div className="mb-3">
        <select
          aria-label="Filter by status"
          className="border border-gray-300 rounded px-2 py-1 text-sm"
          value={filter}
          onChange={(e) => setFilter(e.target.value as JobStatus | 'all')}
        >
          {ALL_STATUSES.map((s) => (
            <option key={s} value={s}>{s === 'all' ? 'All' : s.charAt(0).toUpperCase() + s.slice(1)}</option>
          ))}
        </select>
      </div>
      <table className="min-w-full divide-y divide-gray-200 text-sm">
        <thead className="bg-gray-50">
          <tr>
            {['ID', 'Type', 'Status', 'Priority', 'Attempts', 'Created', 'Actions'].map((h) => (
              <th key={h} className="px-4 py-2 text-left font-medium text-gray-500">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 bg-white">
          {visible.map((job) => (
            <tr key={job.id}>
              <td className="px-4 py-2 font-mono text-xs">
                <Link href={`/jobs/${job.id}`} className="hover:underline">{job.id.slice(0, 8)}</Link>
              </td>
              <td className="px-4 py-2">{job.type}</td>
              <td className="px-4 py-2"><JobStatusBadge status={job.status} /></td>
              <td className="px-4 py-2">{job.priority}</td>
              <td className="px-4 py-2">{job.attempts}/{job.max_retries}</td>
              <td className="px-4 py-2">{new Date(job.created_at).toLocaleString()}</td>
              <td className="px-4 py-2">
                {!TERMINAL.includes(job.status) && (
                  <button
                    onClick={() => handleCancel(job.id)}
                    className="text-xs text-red-600 hover:underline"
                  >
                    Cancel
                  </button>
                )}
              </td>
            </tr>
          ))}
          {visible.length === 0 && (
            <tr>
              <td colSpan={7} className="px-4 py-6 text-center text-gray-400">No jobs</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}
