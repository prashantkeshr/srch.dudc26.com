import { useState } from 'react';
import { XIcon } from '../common/Icons';

const OPERATORS = [
  { op: '"exact phrase"', desc: 'Search for an exact phrase' },
  { op: '-exclude', desc: 'Exclude a word from results' },
  { op: 'site:example.com', desc: 'Search within a specific site' },
  { op: 'filetype:pdf', desc: 'Find specific file types' },
  { op: 'before:2024-01-01', desc: 'Results before a date' },
  { op: 'after:2024-01-01', desc: 'Results after a date' },
];

const TIPS = [
  'Combine operators: "machine learning" site:arxiv.org',
  'Use quotes for multi-word exact matches',
  'Exclude irrelevant terms with the minus sign',
  'Try different categories for more targeted results',
];

interface SearchTipsProps {
  onSearch?: (query: string) => void;
}

export function SearchTips({ onSearch }: SearchTipsProps) {
  const [open, setOpen] = useState(false);

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 text-xs text-[var(--text-tertiary)] hover:text-[var(--color-blue-600)] transition-colors"
        aria-label="Show search tips"
      >
        <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
          <path d="M12 17h.01" />
        </svg>
        Search tips
      </button>
    );
  }

  return (
    <div className="mb-4 rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border-primary)] bg-[var(--bg-secondary)]">
        <h3 className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-2">
          <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-[var(--color-blue-600)]">
            <circle cx="12" cy="12" r="10" />
            <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
            <path d="M12 17h.01" />
          </svg>
          Search Operators & Tips
        </h3>
        <button
          onClick={() => setOpen(false)}
          className="p-1 rounded-md text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)] transition-colors"
          aria-label="Close search tips"
        >
          <XIcon size={14} />
        </button>
      </div>

      <div className="p-4 grid gap-4 sm:grid-cols-2">
        <div>
          <p className="text-xs font-medium text-[var(--text-tertiary)] uppercase tracking-wider mb-2">Operators</p>
          <div className="space-y-2">
            {OPERATORS.map(({ op, desc }) => (
              <div key={op} className="flex items-start gap-2">
                <button
                  onClick={() => onSearch?.(op.split(':')[0] + ':')}
                  className="shrink-0 px-2 py-0.5 rounded-md text-xs font-mono font-medium bg-[var(--bg-secondary)] border border-[var(--border-primary)] text-[var(--color-blue-600)] hover:bg-[var(--bg-tertiary)] transition-colors cursor-pointer"
                >
                  {op}
                </button>
                <span className="text-xs text-[var(--text-secondary)] leading-relaxed pt-0.5">{desc}</span>
              </div>
            ))}
          </div>
        </div>

        <div>
          <p className="text-xs font-medium text-[var(--text-tertiary)] uppercase tracking-wider mb-2">Tips</p>
          <ul className="space-y-2">
            {TIPS.map((tip) => (
              <li key={tip} className="flex items-start gap-2 text-xs text-[var(--text-secondary)] leading-relaxed">
                <span className="shrink-0 mt-1 w-1 h-1 rounded-full bg-[var(--color-blue-600)]" />
                {tip}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
