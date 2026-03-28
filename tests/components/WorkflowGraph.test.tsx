import { render, screen } from '@testing-library/react'
import { WorkflowGraph } from '@/components/WorkflowGraph'
import type { WorkflowStep } from '@asyioflow/sdk'
import type { Job } from '@asyioflow/sdk'

const steps: WorkflowStep[] = [
  { name: 'fetch', jobType: 'http-fetch', payload: {}, dependsOn: [] },
  { name: 'load', jobType: 'db-load', payload: {}, dependsOn: ['fetch'] },
]

const stepJobs: Record<string, Job> = {
  fetch: {
    id: 'job-1', type: 'http-fetch', status: 'completed', priority: 5,
    attempts: 1, max_retries: 3, payload: {}, error: null, run_at: null,
    created_at: '2026-01-01T00:00:00Z', updated_at: '2026-01-01T00:00:00Z',
  },
}

// Note: React Flow renders SVG — we check data attributes rather than visual output
jest.mock('@xyflow/react', () => ({
  ReactFlow: ({ nodes }: { nodes: Array<{ id: string; data: { label: string; status: string }; style?: React.CSSProperties }> }) => (
    <div data-testid="react-flow">
      {nodes.map((n) => (
        <div
          key={n.id}
          data-testid={`node-${n.id}`}
          data-status={n.data.status}
          style={n.style}
        >
          {n.data.label}
        </div>
      ))}
    </div>
  ),
  ReactFlowProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  // useNodesState/useEdgesState return 3-tuples: [state, setState, onStateChange]
  useNodesState: (initial: unknown[]) => [initial, jest.fn(), jest.fn()],
  useEdgesState: (initial: unknown[]) => [initial, jest.fn(), jest.fn()],
  Background: () => null,
  Controls: () => null,
}))

describe('WorkflowGraph', () => {
  it('renders a node for each step', () => {
    render(<WorkflowGraph steps={steps} stepJobs={{}} />)
    expect(screen.getByTestId('node-fetch')).toBeInTheDocument()
    expect(screen.getByTestId('node-load')).toBeInTheDocument()
  })

  it('shows step name and job type in node label', () => {
    render(<WorkflowGraph steps={steps} stepJobs={{}} />)
    expect(screen.getByText(/http-fetch/)).toBeInTheDocument()
  })

  it('renders without throwing when stepJobs is populated', () => {
    expect(() => render(<WorkflowGraph steps={steps} stepJobs={stepJobs} />)).not.toThrow()
  })

  it('assigns correct background color per status', () => {
    render(<WorkflowGraph steps={steps} stepJobs={stepJobs} />)
    const fetchNode = screen.getByTestId('node-fetch')
    // fetch step has a completed job → green
    expect(fetchNode).toHaveStyle({ background: '#22c55e' })
  })

  it('updates node color when stepJobs prop changes', () => {
    const { rerender } = render(<WorkflowGraph steps={steps} stepJobs={{}} />)
    // Initially no job — not_started → grey
    expect(screen.getByTestId('node-fetch')).toHaveStyle({ background: '#94a3b8' })
    // After job completes → green
    rerender(<WorkflowGraph steps={steps} stepJobs={stepJobs} />)
    expect(screen.getByTestId('node-fetch')).toHaveStyle({ background: '#22c55e' })
  })
})
