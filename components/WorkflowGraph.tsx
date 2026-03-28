'use client'

import { useEffect } from 'react'
import {
  ReactFlow,
  ReactFlowProvider,
  useNodesState,
  useEdgesState,
  Background,
  Controls,
  type Node,
  type Edge,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import type { Job, WorkflowStep } from '@asyioflow/sdk'

type StepStatus = 'not_started' | 'running' | 'completed' | 'failed'

const STATUS_COLORS: Record<StepStatus, string> = {
  not_started: '#94a3b8',
  running: '#3b82f6',
  completed: '#22c55e',
  failed: '#ef4444',
}

function jobStatusToStepStatus(job: Job | undefined): StepStatus {
  if (!job) return 'not_started'
  if (job.status === 'running') return 'running'
  if (job.status === 'completed') return 'completed'
  if (job.status === 'failed' || job.status === 'dead') return 'failed'
  return 'not_started'
}

function buildGraph(steps: WorkflowStep[], stepJobs: Record<string, Job>): { nodes: Node[]; edges: Edge[] } {
  const nodes: Node[] = steps.map((step, i) => {
    const job = stepJobs[step.name]
    const status = jobStatusToStepStatus(job)
    return {
      id: step.name,
      position: { x: 200 * (i % 4), y: 120 * Math.floor(i / 4) },
      data: {
        label: `${step.name}\n${step.jobType}`,
        status,
        jobId: job?.id,
        attempts: job?.attempts,
        error: job?.error,
      },
      style: {
        background: STATUS_COLORS[status],
        color: '#fff',
        borderRadius: 8,
        border: 'none',
        padding: 12,
        minWidth: 140,
      },
    }
  })

  const edges: Edge[] = steps.flatMap((step) =>
    step.dependsOn.map((dep) => ({
      id: `${dep}-${step.name}`,
      source: dep,
      target: step.name,
    }))
  )

  return { nodes, edges }
}

interface Props {
  steps: WorkflowStep[]
  stepJobs: Record<string, Job>
}

function Flow({ steps, stepJobs }: Props) {
  const { nodes: initialNodes, edges: initialEdges } = buildGraph(steps, stepJobs)
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes)
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges)

  useEffect(() => {
    const { nodes: updated } = buildGraph(steps, stepJobs)
    setNodes(updated)
  }, [steps, stepJobs, setNodes])

  useEffect(() => {
    const { edges: updated } = buildGraph(steps, stepJobs)
    setEdges(updated)
  }, [steps, stepJobs, setEdges])

  return (
    <ReactFlow nodes={nodes} edges={edges} onNodesChange={onNodesChange} onEdgesChange={onEdgesChange} fitView>
      <Background />
      <Controls />
    </ReactFlow>
  )
}

export function WorkflowGraph({ steps, stepJobs }: Props) {
  return (
    <ReactFlowProvider>
      <div style={{ height: 400 }}>
        <Flow steps={steps} stepJobs={stepJobs} />
      </div>
    </ReactFlowProvider>
  )
}
