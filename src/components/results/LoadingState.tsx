export function LoadingState() {
  return (
    <div className="space-y-7 animate-pulse">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i}>
          <div className="flex items-center gap-2.5 mb-2">
            <div className="w-7 h-7 rounded-full bg-[var(--bg-tertiary)]" />
            <div className="space-y-1.5">
              <div className="h-3 w-28 rounded bg-[var(--bg-tertiary)]" />
              <div className="h-2.5 w-44 rounded bg-[var(--bg-tertiary)]" />
            </div>
          </div>
          <div className="h-5 w-72 rounded bg-[var(--bg-tertiary)] mb-2" />
          <div className="h-3 w-full max-w-lg rounded bg-[var(--bg-tertiary)] mb-1.5" />
          <div className="h-3 w-3/4 max-w-md rounded bg-[var(--bg-tertiary)]" />
        </div>
      ))}
    </div>
  );
}

export function ImageLoadingState() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2 animate-pulse">
      {Array.from({ length: 18 }).map((_, i) => (
        <div key={i} className="rounded-xl overflow-hidden bg-[var(--bg-tertiary)]">
          <div className="aspect-[4/3]" />
          <div className="px-2.5 py-2 space-y-1.5">
            <div className="h-3 w-3/4 rounded bg-[var(--border-primary)]" />
            <div className="h-2 w-1/2 rounded bg-[var(--border-primary)]" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  const isOffline = !navigator.onLine;

  return (
    <div className="flex flex-col items-center justify-center py-16 text-center max-w-md mx-auto">
      <div className="w-20 h-20 rounded-full bg-gradient-to-br from-red-500/10 to-orange-500/10 flex items-center justify-center mb-5">
        {isOffline ? (
          <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className="text-red-400">
            <path d="M1 1l22 22" />
            <path d="M16.72 11.06A10.94 10.94 0 0 1 19 12.55" />
            <path d="M5 12.55a10.94 10.94 0 0 1 5.17-2.39" />
            <path d="M10.71 5.05A16 16 0 0 1 22.56 9" />
            <path d="M1.42 9a15.91 15.91 0 0 1 4.7-2.88" />
            <path d="M8.53 16.11a6 6 0 0 1 6.95 0" />
            <circle cx="12" cy="20" r="1" fill="currentColor" />
          </svg>
        ) : (
          <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className="text-red-400">
            <circle cx="12" cy="12" r="10" />
            <path d="M12 8v4" />
            <circle cx="12" cy="16" r="0.5" fill="currentColor" />
          </svg>
        )}
      </div>

      <h3 className="text-xl font-semibold font-display text-[var(--text-primary)] mb-2">
        {isOffline ? "You're offline" : 'Something went wrong'}
      </h3>

      <p className="text-sm text-[var(--text-secondary)] leading-relaxed mb-6">
        {isOffline
          ? 'Check your internet connection and try again. Dhurta Search needs a connection to fetch results.'
          : message
        }
      </p>

      {isOffline && (
        <div className="w-full rounded-xl border border-[var(--border-primary)] bg-[var(--bg-secondary)] p-4 mb-6 text-left">
          <p className="text-xs font-medium text-[var(--text-tertiary)] uppercase tracking-wider mb-3">Quick fixes</p>
          <ul className="space-y-2.5 text-sm text-[var(--text-secondary)]">
            <li className="flex items-start gap-2.5">
              <span className="mt-0.5 w-5 h-5 rounded-md bg-[var(--color-blue-600)]/10 flex items-center justify-center shrink-0">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--color-blue-600)" strokeWidth="2.5" strokeLinecap="round"><path d="M5 12.55a11 11 0 0 1 14.08 0"/><circle cx="12" cy="20" r="1" fill="currentColor"/></svg>
              </span>
              Check your Wi-Fi or mobile data connection
            </li>
            <li className="flex items-start gap-2.5">
              <span className="mt-0.5 w-5 h-5 rounded-md bg-[var(--color-blue-600)]/10 flex items-center justify-center shrink-0">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--color-blue-600)" strokeWidth="2.5" strokeLinecap="round"><rect x="2" y="2" width="20" height="8" rx="2"/><circle cx="6" cy="6" r="1" fill="currentColor"/></svg>
              </span>
              Restart your router or modem
            </li>
            <li className="flex items-start gap-2.5">
              <span className="mt-0.5 w-5 h-5 rounded-md bg-[var(--color-blue-600)]/10 flex items-center justify-center shrink-0">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--color-blue-600)" strokeWidth="2.5" strokeLinecap="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
              </span>
              Disable VPN or firewall temporarily
            </li>
          </ul>
        </div>
      )}

      <div className="flex items-center gap-3">
        {onRetry && (
          <button
            onClick={onRetry}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-gradient-to-r from-[var(--color-blue-600)] to-[var(--color-cyan-500)] rounded-full hover:opacity-90 transition-opacity"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M21 2v6h-6"/><path d="M3 12a9 9 0 0 1 15-6.7L21 8"/></svg>
            Try again
          </button>
        )}
      </div>
    </div>
  );
}
