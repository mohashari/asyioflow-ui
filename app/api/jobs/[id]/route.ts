export const dynamic = 'force-dynamic'

const ENGINE_URL = process.env.ENGINE_URL ?? 'http://localhost:8080'

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!/^[a-zA-Z0-9_-]+$/.test(id)) {
    return Response.json({ error: 'Invalid job id' }, { status: 400 })
  }
  try {
    const res = await fetch(`${ENGINE_URL}/api/v1/jobs/${id}`, { signal: AbortSignal.timeout(5000) })
    let data: unknown
    try {
      data = await res.json()
    } catch {
      return Response.json({ error: 'Invalid engine response' }, { status: 502 })
    }
    return Response.json(data, { status: res.status })
  } catch {
    return Response.json({ error: 'Engine unreachable' }, { status: 502 })
  }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!/^[a-zA-Z0-9_-]+$/.test(id)) {
    return Response.json({ error: 'Invalid job id' }, { status: 400 })
  }
  try {
    const res = await fetch(`${ENGINE_URL}/api/v1/jobs/${id}`, { method: 'DELETE', signal: AbortSignal.timeout(5000) })
    return new Response(null, { status: res.status })
  } catch {
    return Response.json({ error: 'Engine unreachable' }, { status: 502 })
  }
}
