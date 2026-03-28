import { render, screen } from '@testing-library/react'
import JobDetailPage from '@/app/jobs/[id]/page'

const failedJob = {
  id: 'dddd-3333', type: 'sync', status: 'failed', priority: 5,
  attempts: 3, max_retries: 3, payload: { key: 'val' },
  created_at: '2026-01-01T00:00:00Z', updated_at: '2026-01-01T00:01:00Z',
  error: 'connection refused', run_at: null,
}

const completedJob = { ...failedJob, id: 'eeee-4444', status: 'completed', error: null }

jest.mock('@/context/JobsContext', () => ({
  useJobs: () => ({ jobs: [], loading: false, error: null }),
}))

jest.mock('@/lib/api', () => ({
  getJob: jest.fn(),
  cancelJob: jest.fn(),
}))

import { getJob } from '@/lib/api'
const mockGetJob = getJob as jest.MockedFunction<typeof getJob>

describe('JobDetail', () => {
  it('shows error alert when job has error', async () => {
    mockGetJob.mockResolvedValue(failedJob as any)
    render(<JobDetailPage params={{ id: 'dddd-3333' }} />)
    // wait for async fetch
    expect(await screen.findByText(/connection refused/i)).toBeInTheDocument()
  })

  it('hides error section when error is null', async () => {
    mockGetJob.mockResolvedValue(completedJob as any)
    render(<JobDetailPage params={{ id: 'eeee-4444' }} />)
    await screen.findByText('completed')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('hides cancel button for terminal statuses', async () => {
    mockGetJob.mockResolvedValue(completedJob as any)
    render(<JobDetailPage params={{ id: 'eeee-4444' }} />)
    await screen.findByText('completed')
    expect(screen.queryByRole('button', { name: /cancel/i })).not.toBeInTheDocument()
  })
})
