export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

const ENGINE_URL = process.env.ENGINE_URL ?? 'http://localhost:8080'

export async function GET() {
  try {
    const upstream = await fetch(`${ENGINE_URL}/api/v1/jobs/stream`, {
      headers: { Accept: 'text/event-stream' },
      signal: AbortSignal.timeout(5000),
    })
    return new Response(upstream.body, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    })
  } catch {
    return new Response('data: {"error":"engine unreachable"}\n\n', {
      headers: { 'Content-Type': 'text/event-stream' },
    })
  }
}
