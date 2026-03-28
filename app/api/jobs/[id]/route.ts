export const dynamic = 'force-dynamic'

const ENGINE_URL = process.env.ENGINE_URL ?? 'http://localhost:8080'

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  try {
    const res = await fetch(`${ENGINE_URL}/api/v1/jobs/${params.id}`)
    const data = await res.json()
    return Response.json(data, { status: res.status })
  } catch {
    return Response.json({ error: 'Engine unreachable' }, { status: 502 })
  }
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  try {
    const res = await fetch(`${ENGINE_URL}/api/v1/jobs/${params.id}`, { method: 'DELETE' })
    return new Response(null, { status: res.status })
  } catch {
    return Response.json({ error: 'Engine unreachable' }, { status: 502 })
  }
}
