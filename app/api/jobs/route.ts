export const dynamic = 'force-dynamic'

const ENGINE_URL = process.env.ENGINE_URL ?? 'http://localhost:8080'

export async function GET() {
  try {
    const res = await fetch(`${ENGINE_URL}/api/v1/jobs`, { signal: AbortSignal.timeout(5000) })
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
