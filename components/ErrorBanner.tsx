interface Props {
  message: string
  onRetry?: () => void
}

export function ErrorBanner({ message, onRetry }: Props) {
  return (
    <div role="alert" className="bg-red-50 border border-red-200 rounded-md p-4 mb-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-red-700">{message}</p>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="text-sm text-red-700 underline ml-4"
          >
            Retry
          </button>
        )}
      </div>
    </div>
  )
}
