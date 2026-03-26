import type { Metadata } from 'next'
import { JobsProvider } from '@/context/JobsContext'
import './globals.css'

export const metadata: Metadata = {
  title: 'AysioFlow',
  description: 'Real-time workflow monitoring dashboard',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-gray-50 text-gray-900">
        <JobsProvider>{children}</JobsProvider>
      </body>
    </html>
  )
}
