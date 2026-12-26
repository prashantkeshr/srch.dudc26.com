interface SearchMetaProps {
  totalResults?: number;
  searchTime?: number;
  fromCache?: boolean;
}

export function SearchMeta({ totalResults, searchTime, fromCache }: SearchMetaProps) {
  if (!totalResults && !searchTime) return null;

  return (
    <div role="status" aria-live="polite" className="text-xs text-[var(--text-tertiary)] mb-3 flex items-center gap-2">
      {totalResults != null && <span>About {totalResults.toLocaleString()} results</span>}
      {searchTime != null && <span>({(searchTime / 1000).toFixed(2)} seconds)</span>}
      {fromCache && (
        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-[var(--bg-secondary)] text-[var(--text-tertiary)] border border-[var(--border-primary)]">
          cached
        </span>
      )}
    </div>
  );
}
