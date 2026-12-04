interface SearchStatsProps {
  totalResults: number;
  searchTime: number;
  resultCount: number;
  fromCache: boolean;
  query: string;
}

export function SearchStats({ totalResults, searchTime, resultCount, fromCache, query }: SearchStatsProps) {
  if (resultCount === 0) return null;

  return (
    <footer className="mt-8 pt-6 border-t border-[var(--border-primary)]">
      <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-[var(--text-tertiary)]">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span>
            {totalResults > 0 ? `${totalResults.toLocaleString()} results` : `${resultCount} results shown`}
          </span>
          <span className="hidden sm:inline">&middot;</span>
          <span className="hidden sm:inline">{searchTime}ms</span>
          {fromCache && (
            <>
              <span className="hidden sm:inline">&middot;</span>
              <span className="hidden sm:inline text-green-600">cached</span>
            </>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          <svg width={12} height={12} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-green-600">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          </svg>
          <span>
            Privacy protected &middot; &ldquo;{query.length > 30 ? query.slice(0, 30) + '...' : query}&rdquo; never left your device
          </span>
        </div>
      </div>
    </footer>
  );
}
