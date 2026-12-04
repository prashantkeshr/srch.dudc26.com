import { SearchIcon } from '../common/Icons';

interface RelatedSearchesProps {
  query: string;
  suggestions: string[];
  onSearch: (query: string) => void;
}

function generateRelated(query: string, suggestions: string[]): string[] {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (terms.length === 0) return suggestions.slice(0, 8);

  const base = terms.join(' ');
  const prefixes = ['what is', 'how to', 'best', 'top', 'why', 'when was'];
  const suffixes = ['meaning', 'examples', 'vs', 'alternatives', 'tutorial', 'review'];

  const related: string[] = [];

  for (const s of suggestions) {
    if (s.toLowerCase() !== base && related.length < 8) related.push(s);
  }

  for (const p of prefixes) {
    if (related.length >= 8) break;
    const candidate = `${p} ${base}`;
    if (!related.some((r) => r.toLowerCase() === candidate)) related.push(candidate);
  }

  for (const s of suffixes) {
    if (related.length >= 8) break;
    const candidate = `${base} ${s}`;
    if (!related.some((r) => r.toLowerCase() === candidate)) related.push(candidate);
  }

  return related.slice(0, 8);
}

export function RelatedSearches({ query, suggestions, onSearch }: RelatedSearchesProps) {
  const related = generateRelated(query, suggestions);
  if (related.length === 0) return null;

  return (
    <section aria-label="Related searches" className="mt-10 pt-8 border-t border-[var(--border-primary)]">
      <h2 className="text-sm font-semibold text-[var(--text-primary)] mb-4">Related searches</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {related.map((term) => (
          <button
            key={term}
            onClick={() => onSearch(term)}
            className="flex items-center gap-3 px-4 py-3 rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:border-[var(--border-secondary)] transition-all text-left group"
          >
            <SearchIcon size={14} className="text-[var(--text-tertiary)] shrink-0 group-hover:text-[var(--color-blue-600)]" />
            <span className="truncate">{term}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
