'use client'

import { useState, useRef } from 'react'
import { WorkflowGraph } from '@/components/WorkflowGraph'
import { WorkflowSchema } from '@asyioflow/sdk'
import type { Job, WorkflowStep } from '@asyioflow/sdk'
import { ErrorBanner } from '@/components/ErrorBanner'

const EXAMPLE_WORKFLOW = JSON.stringify({
  name: 'my-pipeline',
  steps: [
    { name: 'fetch', jobType: 'http-fetch', payload: {}, dependsOn: [] },
    { name: 'transform', jobType: 'data-transform', payload: {}, dependsOn: ['fetch'] },
    { name: 'load', jobType: 'db-load', payload: {}, dependsOn: ['transform'] },
  ],
}, null, 2)

interface RunResult {
  steps: Record<string, Job>
  status: 'completed' | 'failed' | 'timeout'
  failedStep?: string
  timedOutStep?: string
}

export default function WorkflowsPage() {
  const [json, setJson] = useState(EXAMPLE_WORKFLOW)
  const [jsonError, setJsonError] = useState<string | null>(null)
  const [running, setRunning] = useState(false)
  const [result, setResult] = useState<RunResult | null>(null)
  const [serverError, setServerError] = useState<string | null>(null)
  const stepsRef = useRef<WorkflowStep[]>([])

  function handleChange(value: string) {
    setJson(value)
    try {
      const parsed = WorkflowSchema.safeParse(JSON.parse(value))
      if (!parsed.success) {
        setJsonError(parsed.error.message)
      } else {
        setJsonError(null)
        stepsRef.current = parsed.data.steps
      }
    } catch {
      setJsonError('Invalid JSON')
    }
  }

  async function handleRun() {
    if (jsonError) return
    setRunning(true)
    setResult(null)
    setServerError(null)
    try {
      const res = await fetch('/api/run-workflow', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: json,
      })
      if (res.status === 502) {
        setServerError('Engine unreachable')
        return
      }
      const data = await res.json() as RunResult
      setResult(data)
    } catch {
      setServerError('Network error')
    } finally {
      setRunning(false)
    }
  }

  // Pre-parse steps for graph (even before running)
  let currentSteps: WorkflowStep[] = stepsRef.current
  try {
    const parsed = WorkflowSchema.safeParse(JSON.parse(json))
    if (parsed.success) currentSteps = parsed.data.steps
  } catch { /* ignore */ }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Workflow Runner</h1>
      {serverError && <ErrorBanner message={serverError} />}
      {result?.status === 'timeout' && (
        <ErrorBanner message={`Workflow timed out waiting for step "${result.timedOutStep}"`} />
      )}
      <div className="grid grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium mb-2">Workflow JSON</label>
          <textarea
            className="w-full h-64 font-mono text-xs border border-gray-300 rounded p-3 focus:outline-none focus:ring-1 focus:ring-blue-500"
            value={json}
            onChange={(e) => handleChange(e.target.value)}
          />
          {jsonError && <p className="text-red-600 text-xs mt-1">{jsonError}</p>}
          <button
            onClick={handleRun}
            disabled={running || !!jsonError}
            className="mt-3 px-4 py-2 bg-blue-600 text-white rounded text-sm disabled:opacity-50 hover:bg-blue-700"
          >
            {running ? 'Running…' : 'Run Workflow'}
          </button>
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">DAG</label>
          <WorkflowGraph
            steps={currentSteps}
            stepJobs={result?.steps ?? {}}
          />
          {result?.status === 'failed' && (
            <p className="text-red-600 text-sm mt-2">
              Step <strong>{result.failedStep}</strong> failed.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
