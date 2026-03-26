interface Props {
  title: string
  value: number | undefined
}

export function MetricsCard({ title, value }: Props) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-5">
      <p className="text-sm text-gray-500 mb-1">{title}</p>
      <p className="text-3xl font-bold text-gray-900">
        {value !== undefined ? value.toLocaleString() : '—'}
      </p>
    </div>
  )
}
