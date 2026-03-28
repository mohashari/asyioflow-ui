import { render, screen, fireEvent } from '@testing-library/react'
import { JobsTable } from '@/components/JobsTable'
import type { Job } from '@asyioflow/sdk'

const mockJobs: Job[] = [
  {
    id: 'aaaa-0000', type: 'email', status: 'running', priority: 5,
    attempts: 1, max_retries: 3, payload: {}, created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-01-01T00:00:00Z', error: null, run_at: null,
  },
  {
    id: 'bbbb-1111', type: 'report', status: 'completed', priority: 5,
    attempts: 1, max_retries: 3, payload: {}, created_at: '2026-01-01T00:01:00Z',
    updated_at: '2026-01-01T00:01:00Z', error: null, run_at: null,
  },
  {
    id: 'cccc-2222', type: 'sync', status: 'failed', priority: 1,
    attempts: 3, max_retries: 3, payload: {}, created_at: '2026-01-01T00:02:00Z',
    updated_at: '2026-01-01T00:02:00Z', error: 'connection refused', run_at: null,
  },
]

describe('JobsTable', () => {
  it('renders a row per job', () => {
    render(<JobsTable jobs={mockJobs} />)
    expect(screen.getAllByRole('row')).toHaveLength(4) // header + 3
  })

  it('shows job type in each row', () => {
    render(<JobsTable jobs={mockJobs} />)
    expect(screen.getByText('email')).toBeInTheDocument()
    expect(screen.getByText('report')).toBeInTheDocument()
  })

  it('filters by status when filter selected', () => {
    render(<JobsTable jobs={mockJobs} />)
    const select = screen.getByRole('combobox')
    fireEvent.change(select, { target: { value: 'running' } })
    expect(screen.getAllByRole('row')).toHaveLength(2) // header + 1
    expect(screen.getByText('email')).toBeInTheDocument()
    expect(screen.queryByText('report')).not.toBeInTheDocument()
  })

  it('hides cancel button for terminal jobs', () => {
    render(<JobsTable jobs={mockJobs} />)
    // completed job row should not have cancel
    const rows = screen.getAllByRole('row').slice(1)
    const completedRow = rows[1]
    expect(completedRow.textContent).not.toMatch(/cancel/i)
  })

  it('re-render with updated jobs reflects UPSERT_JOB result', () => {
    const { rerender } = render(<JobsTable jobs={mockJobs} />)
    // Simulate a UPSERT_JOB dispatch result: running → completed
    const updatedJobs: Job[] = mockJobs.map((j) =>
      j.id === 'aaaa-0000' ? { ...j, status: 'completed' as const } : j
    )
    rerender(<JobsTable jobs={updatedJobs} />)
    expect(screen.getAllByText('completed')).toHaveLength(2) // aaaa-0000 updated + bbbb-1111 unchanged
  })
})
