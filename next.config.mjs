/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  // ENGINE_URL is intentionally NOT in the `env` block — it must stay server-only.
  // The `env` block embeds values into the client bundle; we never want the engine
  // host in the browser. API routes access it via process.env.ENGINE_URL directly.
}

export default nextConfig
