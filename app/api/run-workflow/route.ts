import { AysioFlowClient, WorkflowSchema, WorkflowStepFailedError, WorkflowTimeoutError } from '@asyioflow/sdk'

const ENGINE_URL = process.env.ENGINE_URL ?? 'http://localhost:8080'

export async function POST(req: Request) {
  let body: unknown
  try {
    body = await req.json()
  } catch {
    return Response.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const parsed = WorkflowSchema.safeParse(body)
  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues }, { status: 400 })
  }

  const client = new AysioFlowClient({ baseUrl: ENGINE_URL })
  try {
    const steps = await client.submitWorkflow(parsed.data)
    return Response.json({ steps, status: 'completed' })
  } catch (err) {
    if (err instanceof WorkflowStepFailedError) {
      return Response.json({
        steps: err.completedSteps,
        status: 'failed',
        failedStep: err.stepName,
        failedJobId: err.jobId,
      }, { status: 422 })
    }
    if (err instanceof WorkflowTimeoutError) {
      return Response.json({
        steps: {},
        status: 'timeout',
        timedOutStep: err.stepName,
      })
    }
    return Response.json({ error: 'Engine unreachable' }, { status: 502 })
  }
}
