interface SearchMetaProps {
  totalResults?: number;
  searchTime?: number;
}

export function SearchMeta({ totalResults, searchTime }: SearchMetaProps) {
  if (!totalResults && !searchTime) return null;

  return (
    <div className="text-xs text-[var(--text-tertiary)] mb-4">
      {totalResults != null && <span>About {totalResults.toLocaleString()} results</span>}
      {searchTime != null && <span> ({(searchTime / 1000).toFixed(2)} seconds)</span>}
    </div>
  );
}
