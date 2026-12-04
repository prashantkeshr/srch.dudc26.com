import { useState } from 'react';
import type { SearchFilters as Filters } from '../../types/search';

interface SearchFiltersProps {
  filters: Filters;
  onChange: (filters: Filters) => void;
}

export function SearchFiltersBar({ filters, onChange }: SearchFiltersProps) {
  const [expanded, setExpanded] = useState(false);

  const dateRanges: { label: string; value: Filters['dateRange'] | undefined }[] = [
    { label: 'Any time', value: undefined },
    { label: 'Past day', value: 'day' },
    { label: 'Past week', value: 'week' },
    { label: 'Past month', value: 'month' },
    { label: 'Past year', value: 'year' },
  ];

  const activeCount = [filters.dateRange, filters.language, filters.sortBy].filter(Boolean).length;

  return (
    <div className="mb-4">
      <button
        onClick={() => setExpanded(!expanded)}
        className={`
          inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors
          ${activeCount > 0
            ? 'border-[var(--color-blue-500)] text-[var(--color-blue-600)] bg-[var(--color-blue-50)]'
            : 'border-[var(--border-primary)] text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)]'
          }
        `}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <line x1="4" y1="6" x2="20" y2="6" />
          <line x1="8" y1="12" x2="20" y2="12" />
          <line x1="12" y1="18" x2="20" y2="18" />
        </svg>
        Filters
        {activeCount > 0 && (
          <span className="w-4 h-4 rounded-full bg-[var(--color-blue-600)] text-white text-[10px] flex items-center justify-center">
            {activeCount}
          </span>
        )}
      </button>

      {expanded && (
        <div className="mt-3 p-4 rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] space-y-4">
          <div>
            <p className="text-xs font-medium text-[var(--text-tertiary)] uppercase tracking-wider mb-2">Time range</p>
            <div className="flex flex-wrap gap-1.5">
              {dateRanges.map(({ label, value }) => (
                <button
                  key={label}
                  onClick={() => onChange({ ...filters, dateRange: value })}
                  className={`
                    px-3 py-1.5 rounded-full text-xs font-medium transition-colors
                    ${filters.dateRange === value
                      ? 'bg-[var(--color-blue-600)] text-white'
                      : 'bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)]'
                    }
                  `}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-medium text-[var(--text-tertiary)] uppercase tracking-wider mb-2">Sort by</p>
            <div className="flex gap-1.5">
              {([undefined, 'date'] as const).map((val) => (
                <button
                  key={val ?? 'relevance'}
                  onClick={() => onChange({ ...filters, sortBy: val as Filters['sortBy'] })}
                  className={`
                    px-3 py-1.5 rounded-full text-xs font-medium transition-colors
                    ${filters.sortBy === val
                      ? 'bg-[var(--color-blue-600)] text-white'
                      : 'bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)]'
                    }
                  `}
                >
                  {val === 'date' ? 'Date' : 'Relevance'}
                </button>
              ))}
            </div>
          </div>

          {activeCount > 0 && (
            <button
              onClick={() => onChange({ safeSearch: filters.safeSearch })}
              className="text-xs text-[var(--color-blue-600)] hover:underline"
            >
              Clear all filters
            </button>
          )}
        </div>
      )}
    </div>
  );
}
