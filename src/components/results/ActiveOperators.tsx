import { parseQuery } from '../../engines/query/parser';
import { XIcon } from '../common/Icons';

interface ActiveOperatorsProps {
  query: string;
  onSearch: (query: string) => void;
}

export function ActiveOperators({ query, onSearch }: ActiveOperatorsProps) {
  const parsed = parseQuery(query);
  const operators: Array<{ label: string; value: string; remove: () => string }> = [];

  if (parsed.site) {
    operators.push({
      label: 'Site',
      value: parsed.site,
      remove: () => query.replace(/site:\S+/i, '').trim(),
    });
  }

  if (parsed.fileType) {
    operators.push({
      label: 'File type',
      value: parsed.fileType,
      remove: () => query.replace(/filetype:\S+/i, '').trim(),
    });
  }

  if (parsed.before) {
    operators.push({
      label: 'Before',
      value: parsed.before,
      remove: () => query.replace(/before:\S+/i, '').trim(),
    });
  }

  if (parsed.after) {
    operators.push({
      label: 'After',
      value: parsed.after,
      remove: () => query.replace(/after:\S+/i, '').trim(),
    });
  }

  for (const phrase of parsed.exactPhrases) {
    operators.push({
      label: 'Exact',
      value: `"${phrase}"`,
      remove: () => query.replace(`"${phrase}"`, '').trim(),
    });
  }

  for (const term of parsed.excludedTerms) {
    operators.push({
      label: 'Exclude',
      value: term,
      remove: () => query.replace(`-${term}`, '').trim(),
    });
  }

  if (operators.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-1.5 mb-4" aria-label="Active search operators">
      {operators.map((op, i) => (
        <span
          key={`${op.label}-${i}`}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-[var(--color-blue-50)] text-[var(--color-blue-600)] border border-[var(--color-blue-100)]"
        >
          <span className="text-[var(--color-blue-400)]">{op.label}:</span>
          <span>{op.value}</span>
          <button
            onClick={() => onSearch(op.remove())}
            className="ml-0.5 p-0.5 rounded-full hover:bg-[var(--color-blue-100)] transition-colors"
            aria-label={`Remove ${op.label} filter`}
          >
            <XIcon size={10} />
          </button>
        </span>
      ))}
    </div>
  );
}
