import type { JobStatus } from '@asyioflow/sdk'

const colorMap: Record<JobStatus, string> = {
  pending: 'bg-gray-100 text-gray-700',
  queued: 'bg-yellow-100 text-yellow-800',
  running: 'bg-blue-100 text-blue-800',
  completed: 'bg-green-100 text-green-800',
  failed: 'bg-red-100 text-red-800',
  dead: 'bg-red-200 text-red-900',
}

interface Props {
  status: JobStatus
}

export function JobStatusBadge({ status }: Props) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${colorMap[status]}`}>
      {status}
    </span>
  )
}
