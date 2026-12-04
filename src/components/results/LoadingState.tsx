export function LoadingState() {
  return (
    <div className="space-y-6 animate-pulse">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="space-y-2">
          <div className="h-3 w-32 rounded bg-[var(--bg-tertiary)]" />
          <div className="h-5 w-80 rounded bg-[var(--bg-tertiary)]" />
          <div className="h-3 w-full max-w-lg rounded bg-[var(--bg-tertiary)]" />
          <div className="h-3 w-3/4 max-w-md rounded bg-[var(--bg-tertiary)]" />
        </div>
      ))}
    </div>
  );
}

export function ImageLoadingState() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 animate-pulse">
      {Array.from({ length: 15 }).map((_, i) => (
        <div key={i} className="rounded-xl overflow-hidden bg-[var(--bg-tertiary)]">
          <div className="aspect-[4/3]" />
          <div className="p-3 space-y-1.5">
            <div className="h-3 w-3/4 rounded bg-[var(--border-primary)]" />
            <div className="h-2 w-1/2 rounded bg-[var(--border-primary)]" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="w-16 h-16 rounded-full bg-red-50 dark:bg-red-900/20 flex items-center justify-center mb-4">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-red-500">
          <circle cx="12" cy="12" r="10" />
          <path d="M12 8v4m0 4h.01" />
        </svg>
      </div>
      <p className="text-sm text-[var(--text-secondary)] max-w-sm">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-4 px-4 py-2 text-sm font-medium text-white bg-[var(--color-blue-600)] rounded-lg hover:opacity-90 transition-opacity"
        >
          Try again
        </button>
      )}
    </div>
  );
}
