export const dynamic = 'force-dynamic'

const ENGINE_URL = process.env.ENGINE_URL ?? 'http://localhost:8080'

export async function GET() {
  try {
    const res = await fetch(`${ENGINE_URL}/metrics`, { signal: AbortSignal.timeout(5000) })
    const text = await res.text()
    return new Response(text, {
      headers: { 'Content-Type': 'text/plain' },
    })
  } catch {
    return new Response('', { status: 502 })
  }
}
