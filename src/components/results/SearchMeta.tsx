interface SearchMetaProps {
  totalResults?: number;
  searchTime?: number;
  fromCache?: boolean;
}

export function SearchMeta({ totalResults, searchTime, fromCache }: SearchMetaProps) {
  if (!totalResults && !searchTime) return null;

  return (
    <div className="text-xs text-[var(--text-tertiary)] mb-4 flex items-center gap-2">
      {totalResults != null && <span>About {totalResults.toLocaleString()} results</span>}
      {searchTime != null && <span>({(searchTime / 1000).toFixed(2)} seconds)</span>}
      {fromCache && (
        <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-[var(--color-cyan-50)] text-[var(--color-cyan-700)] border border-[var(--color-cyan-200)]">
          cached
        </span>
      )}
    </div>
  );
}
