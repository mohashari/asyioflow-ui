import Link from 'next/link'

const links = [
  { href: '/', label: 'Dashboard' },
  { href: '/jobs', label: 'Jobs' },
  { href: '/workflows', label: 'Workflows' },
  { href: '/metrics', label: 'Metrics' },
]

export function NavBar() {
  return (
    <nav aria-label="Main navigation" className="bg-white border-b border-gray-200 px-6 py-3 flex items-center gap-6">
      <span className="font-bold text-gray-900 mr-4">AysioFlow</span>
      {links.map((l) => (
        <Link key={l.href} href={l.href} className="text-sm text-gray-600 hover:text-gray-900">
          {l.label}
        </Link>
      ))}
    </nav>
  )
}
