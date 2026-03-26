import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'AysioFlow',
  description: 'AysioFlow monitoring dashboard',
}

// Stubs — will be replaced by real implementations in later tasks
function NavBar() {
  return <nav className="h-12 bg-gray-900 text-white flex items-center px-4">AysioFlow</nav>
}

function JobsProvider({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <NavBar />
        <JobsProvider>
          <main className="p-4">{children}</main>
        </JobsProvider>
      </body>
    </html>
  )
}
